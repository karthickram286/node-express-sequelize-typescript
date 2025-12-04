import sequelize from '../config/database';
import JobRepository from '../repositories/job.repository';
import ProfileRepository from '../repositories/profile.repository';
import ContractRepository from '../repositories/contract.repository';
import Job from '../models/Job';

export class JobService {
  private readonly jobRepository = new JobRepository();
  private readonly profileRepository = new ProfileRepository();
  private readonly contractRepository = new ContractRepository();

  async getUnpaidJobsForProfile(profileId: number): Promise<Job[]> {
    return this.jobRepository.findUnpaidForActiveContracts(profileId);
  }

  async payForJob(jobId: number, clientProfileId: number) {
    const jobWithContract = await this.jobRepository.findByIdWithContract(jobId);
    if (!jobWithContract || !jobWithContract.Contract) {
      throw new Error('Job not found');
    }

    const contract = jobWithContract.Contract;

    if (contract.ClientId !== clientProfileId) {
      const error: any = new Error('Only the client can pay for a job');
      error.statusCode = 403;
      throw error;
    }

    if (jobWithContract.paid) {
      const error: any = new Error('Job is already paid');
      error.statusCode = 400;
      throw error;
    }

    const t = await sequelize.transaction();

    try {
      const client = await this.profileRepository.lockById(contract.ClientId, t);
      const contractor = await this.profileRepository.lockById(contract.ContractorId, t);

      if (!client || !contractor) {
        const error: any = new Error('Client or contractor not found');
        error.statusCode = 404;
        throw error;
      }

      const price = Number(jobWithContract.price);

      if (Number(client.balance) < price) {
        const error: any = new Error('Insufficient client balance');
        error.statusCode = 400;
        throw error;
      }

      client.balance = Number(client.balance) - price;
      contractor.balance = Number(contractor.balance) + price;

      jobWithContract.paid = true;
      jobWithContract.paymentDate = new Date();

      await this.profileRepository.save(client, t);
      await this.profileRepository.save(contractor, t);
      await this.jobRepository.save(jobWithContract, t);

      await t.commit();

      return jobWithContract;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

export default JobService;



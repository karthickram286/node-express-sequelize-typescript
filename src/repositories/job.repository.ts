import { Op, Transaction } from 'sequelize';
import Job from '../models/Job';
import Contract from '../models/Contract';

export class JobRepository {
  async findUnpaidForActiveContracts(profileId: number): Promise<Job[]> {
    const contracts = await Contract.findAll({
      where: {
        status: 'in_progress',
        [Op.or]: [{ ClientId: profileId }, { ContractorId: profileId }],
      },
    });

    const contractIds = contracts.map((c) => c.id);
    if (!contractIds.length) return [];

    return Job.findAll({
      where: {
        ContractId: contractIds,
        paid: false,
      },
    });
  }

  async findByIdWithContract(jobId: number): Promise<(Job & { Contract?: Contract | null }) | null> {
    const job = await Job.findByPk(jobId, {
      include: [{ model: Contract, as: 'Contract' }],
    });
    return job as Job & { Contract?: Contract | null } | null;
  }

  async save(job: Job, transaction?: Transaction): Promise<Job> {
    return job.save({ transaction });
  }
}

export default JobRepository;



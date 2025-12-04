import sequelize from '../config/database';
import ProfileRepository from '../repositories/profile.repository';

export class BalanceService {
  private readonly profileRepository = new ProfileRepository();

  async depositToClientBalance(
    authenticatedProfileId: number,
    userId: number,
    amount: number
  ): Promise<number> {
    if (authenticatedProfileId !== userId) {
      const error: any = new Error('Cannot deposit into another user balance');
      error.statusCode = 403;
      throw error;
    }

    const profile = await this.profileRepository.findById(userId);
    if (!profile) {
      const error: any = new Error('Profile not found');
      error.statusCode = 404;
      throw error;
    }

    if (profile.type !== 'client') {
      const error: any = new Error('Only clients can receive deposits');
      error.statusCode = 403;
      throw error;
    }

    if (!amount || amount <= 0) {
      const error: any = new Error('Amount must be positive');
      error.statusCode = 400;
      throw error;
    }

    const totalToPay = await this.profileRepository.getClientUnpaidJobsTotal(profile.id);

    if (totalToPay <= 0) {
      const error: any = new Error('No unpaid jobs, cannot deposit');
      error.statusCode = 400;
      throw error;
    }

    const maxDeposit = totalToPay * 0.25;

    if (amount > maxDeposit) {
      const error: any = new Error(
        `Cannot deposit more than 25% of total unpaid jobs (${maxDeposit})`
      );
      error.statusCode = 400;
      throw error;
    }

    const t = await sequelize.transaction();

    try {
      const freshProfile = await this.profileRepository.lockById(profile.id, t);
      if (!freshProfile) {
        const error: any = new Error('Profile not found');
        error.statusCode = 404;
        throw error;
      }

      freshProfile.balance = Number(freshProfile.balance) + amount;
      await this.profileRepository.save(freshProfile, t);

      await t.commit();

      return Number(freshProfile.balance);
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }
}

export default BalanceService;



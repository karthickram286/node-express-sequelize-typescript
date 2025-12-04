import Profile, { ProfileAttributes } from '../models/Profile';
import Contract from '../models/Contract';
import Job from '../models/Job';
import { fn, col } from 'sequelize';

export class ProfileRepository {
  async findById(id: number): Promise<Profile | null> {
    return Profile.findByPk(id);
  }

  async lockById(id: number, transaction: any): Promise<Profile | null> {
    return Profile.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
  }

  async save(profile: Profile, transaction?: any): Promise<Profile> {
    return profile.save({ transaction });
  }

  async getClientUnpaidJobsTotal(clientId: number): Promise<number> {
    const contracts = await Contract.findAll({
      where: { ClientId: clientId },
    });

    const contractIds = contracts.map((c) => c.id);
    if (!contractIds.length) return 0;

    const unpaidSumResult = await Job.findOne({
      attributes: [[fn('SUM', col('price')), 'total']],
      where: {
        ContractId: contractIds,
        paid: false,
      },
      raw: true,
    });

    const totalToPay = Number((unpaidSumResult as any)?.total || 0);
    return totalToPay;
  }
}

export default ProfileRepository;



import { Op, fn, col } from 'sequelize';
import Job from '../models/Job';
import Contract from '../models/Contract';
import Profile from '../models/Profile';

export class AdminRepository {
  async getBestProfessionBetween(start: Date, end: Date): Promise<{
    profession: string;
    totalEarned: number;
  } | null> {
    const results = await Job.findAll({
      attributes: [[fn('SUM', col('price')), 'totalEarned']],
      where: {
        paid: true,
        paymentDate: {
          [Op.between]: [start, end],
        },
      },
      include: [
        {
          model: Contract,
          as: 'Contract',
          attributes: [],
          include: [
            {
              model: Profile,
              as: 'Contractor',
              attributes: ['profession'],
            },
          ],
        },
      ],
      group: ['Contract.Contractor.profession'],
      order: [[fn('SUM', col('price')), 'DESC']],
      raw: true,
    });

    if (!results.length) return null;

    const best = results[0] as any;
    return {
      profession: best['Contract.Contractor.profession'],
      totalEarned: Number(best.totalEarned),
    };
  }
}

export default AdminRepository;



import { Router } from 'express';
import { Op, fn, col } from 'sequelize';
import Job from '../models/Job';
import Contract from '../models/Contract';
import Profile from '../models/Profile';

const router = Router();

// GET /admin/best-profession?start=<date>&end=<date>
router.get('/best-profession', async (req, res) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ success: false, message: 'start and end query params are required' });
  }

  const startDate = new Date(String(start));
  const endDate = new Date(String(end));

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Invalid date format' });
  }

  const results = await Job.findAll({
    attributes: [[fn('SUM', col('price')), 'totalEarned']],
    where: {
      paid: true,
      paymentDate: {
        [Op.between]: [startDate, endDate],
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

  if (!results.length) {
    return res.status(404).json({ success: false, message: 'No paid jobs in given period' });
  }

  const best = results[0] as any;

  return res.json({
    success: true,
    profession: best['Contract.Contractor.profession'],
    totalEarned: best.totalEarned,
  });
});

export default router;

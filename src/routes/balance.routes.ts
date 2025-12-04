import { Router } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import { getProfile, ProfileRequest } from '../middleware/getProfile';
import Profile from '../models/Profile';
import Contract from '../models/Contract';
import Job from '../models/Job';
import sequelize from '../config/database';

const router = Router();

// POST /balances/deposit/:userId
router.post('/deposit/:userId', getProfile, async (req: ProfileRequest, res) => {
  const profile = req.profile!;
  const userId = Number(req.params.userId);

  if (Number.isNaN(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid userId' });
  }

  if (profile.id !== userId) {
    return res.status(403).json({ success: false, message: 'Cannot deposit into another user balance' });
  }

  if (profile.type !== 'client') {
    return res.status(403).json({ success: false, message: 'Only clients can receive deposits' });
  }

  const amount = Number(req.body.amount);
  if (!amount || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Amount must be positive' });
  }

  // Total unpaid jobs amount for this client (including terminated contracts)
  const contracts = await Contract.findAll({
    where: {
      ClientId: profile.id,
    },
  });

  const contractIds = contracts.map((c) => c.id);

  if (!contractIds.length) {
    return res.status(400).json({ success: false, message: 'No jobs to pay, cannot deposit' });
  }

  const unpaidSumResult = await Job.findOne({
    attributes: [[fn('SUM', col('price')), 'total']],
    where: {
      ContractId: contractIds,
      paid: false,
    },
    raw: true,
  });

  const totalToPay = Number((unpaidSumResult as any)?.total || 0);

  if (totalToPay <= 0) {
    return res.status(400).json({ success: false, message: 'No unpaid jobs, cannot deposit' });
  }

  const maxDeposit = totalToPay * 0.25;

  if (amount > maxDeposit) {
    return res.status(400).json({
      success: false,
      message: `Cannot deposit more than 25% of total unpaid jobs (${maxDeposit})`,
    });
  }

  const t = await sequelize.transaction();

  try {
    const freshProfile = await Profile.findByPk(profile.id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!freshProfile) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    freshProfile.balance = Number(freshProfile.balance) + amount;
    await freshProfile.save({ transaction: t });

    await t.commit();

    return res.json({ success: true, balance: freshProfile.balance });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to deposit',
    });
  }
});

export default router;

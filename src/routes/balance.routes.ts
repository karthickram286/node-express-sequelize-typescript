import { Router } from 'express';
import { getProfile, ProfileRequest } from '../middleware/getProfile';
import BalanceService from '../services/balance.service';

const router = Router();
const balanceService = new BalanceService();

// POST /balances/deposit/:userId
router.post('/deposit/:userId', getProfile, async (req: ProfileRequest, res) => {
  const profile = req.profile!;
  const userId = Number(req.params.userId);

  if (Number.isNaN(userId)) {
    return res.status(400).json({ success: false, message: 'Invalid userId' });
  }

  const amount = Number(req.body.amount);
  try {
    const newBalance = await balanceService.depositToClientBalance(
      profile.id,
      userId,
      amount
    );

    return res.json({ success: true, balance: newBalance });
  } catch (error) {
    const statusCode = (error as any)?.statusCode ?? 500;

    return res.status(statusCode).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to deposit',
    });
  }
});

export default router;

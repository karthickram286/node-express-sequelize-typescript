import { Router } from 'express';
import AdminService from '../services/admin.service';

const router = Router();
const adminService = new AdminService();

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

  try {
    const best = await adminService.getBestProfession(startDate, endDate);

    if (!best) {
      return res
        .status(404)
        .json({ success: false, message: 'No paid jobs in given period' });
    }

    return res.json({
      success: true,
      profession: best.profession,
      totalEarned: best.totalEarned,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch best profession',
    });
  }
});

export default router;

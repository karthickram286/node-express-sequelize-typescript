import { Router } from 'express';
import { getProfile, ProfileRequest } from '../middleware/getProfile';
import JobService from '../services/job.service';

const router = Router();
const jobService = new JobService();

// GET /jobs/unpaid - unpaid jobs for active contracts for current user
router.get('/unpaid', getProfile, async (req: ProfileRequest, res) => {
  const profile = req.profile!;

  try {
    const jobs = await jobService.getUnpaidJobsForProfile(profile.id);
    return res.json(jobs);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch jobs',
    });
  }
});

// POST /jobs/:job_id/pay - client pays contractor
router.post('/:job_id/pay', getProfile, async (req: ProfileRequest, res) => {
  const jobId = Number(req.params.job_id);
  if (Number.isNaN(jobId)) {
    return res.status(400).json({ success: false, message: 'Invalid job id' });
  }

  const profile = req.profile!;

  try {
    const job = await jobService.payForJob(jobId, profile.id);
    return res.json({ success: true, job });
  } catch (error) {
    const statusCode =
      (error as any)?.statusCode ??
      (error instanceof Error && error.message === 'Job not found' ? 404 : 500);

    return res.status(statusCode).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to pay for job',
    });
  }
});

export default router;

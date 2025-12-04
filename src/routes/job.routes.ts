import { Router } from 'express';
import { Op } from 'sequelize';
import { getProfile, ProfileRequest } from '../middleware/getProfile';
import Contract from '../models/Contract';
import Job from '../models/Job';
import Profile from '../models/Profile';
import sequelize from '../config/database';

const router = Router();

// GET /jobs/unpaid - unpaid jobs for active contracts for current user
router.get('/unpaid', getProfile, async (req: ProfileRequest, res) => {
  const profile = req.profile!;

  const contracts = await Contract.findAll({
    where: {
      status: 'in_progress',
      [Op.or]: [{ ClientId: profile.id }, { ContractorId: profile.id }],
    },
  });

  const contractIds = contracts.map((c) => c.id);

  if (!contractIds.length) {
    return res.json([]);
  }

  const jobs = await Job.findAll({
    where: {
      ContractId: contractIds,
      paid: false,
    },
  });

  return res.json(jobs);
});

// POST /jobs/:job_id/pay - client pays contractor
router.post('/:job_id/pay', getProfile, async (req: ProfileRequest, res) => {
  const jobId = Number(req.params.job_id);
  if (Number.isNaN(jobId)) {
    return res.status(400).json({ success: false, message: 'Invalid job id' });
  }

  const profile = req.profile!;

  const job = await Job.findByPk(jobId, {
    include: [{ model: Contract, as: 'Contract' }],
  });

  const jobWithContract = job as Job & { Contract?: Contract | null };

  if (!jobWithContract || !jobWithContract.Contract) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  const contract = jobWithContract.Contract;

  if (contract.ClientId !== profile.id) {
    return res.status(403).json({ success: false, message: 'Only the client can pay for a job' });
  }

  if (jobWithContract.paid) {
    return res.status(400).json({ success: false, message: 'Job is already paid' });
  }

  const t = await sequelize.transaction();

  try {
    const client = await Profile.findByPk(contract.ClientId, { transaction: t, lock: t.LOCK.UPDATE });
    const contractor = await Profile.findByPk(contract.ContractorId, { transaction: t, lock: t.LOCK.UPDATE });

    if (!client || !contractor) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Client or contractor not found' });
    }

    const price = Number(jobWithContract.price);

    if (Number(client.balance) < price) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'Insufficient client balance' });
    }

    client.balance = Number(client.balance) - price;
    contractor.balance = Number(contractor.balance) + price;

    jobWithContract.paid = true;
    jobWithContract.paymentDate = new Date();

    await client.save({ transaction: t });
    await contractor.save({ transaction: t });
    await jobWithContract.save({ transaction: t });

    await t.commit();

    return res.json({ success: true, job });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to pay for job',
    });
  }
});

export default router;

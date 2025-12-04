import { Router } from 'express';
import { getProfile, ProfileRequest } from '../middleware/getProfile';
import Contract from '../models/Contract';

const router = Router();

// GET /contracts/:id - only if belongs to calling profile
router.get('/:id', getProfile, async (req: ProfileRequest, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ success: false, message: 'Invalid contract id' });
  }

  const profile = req.profile!;

  const contract = await Contract.findOne({
    where: {
      id,
    },
  });

  if (!contract || (contract.ClientId !== profile.id && contract.ContractorId !== profile.id)) {
    return res.status(404).json({ success: false, message: 'Contract not found' });
  }

  return res.json(contract);
});

// GET /contracts - non-terminated contracts for calling profile
router.get('/', getProfile, async (req: ProfileRequest, res) => {
  const profile = req.profile!;

  const contracts = await Contract.findAll({
    where: {
      status: ['new', 'in_progress'],
    } as any,
  });

  const filtered = contracts.filter(
    (c) => c.ClientId === profile.id || c.ContractorId === profile.id
  );

  return res.json(filtered);
});

export default router;

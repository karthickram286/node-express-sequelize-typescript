import { Router } from 'express';
import { getProfile, ProfileRequest } from '../middleware/getProfile';
import ContractService from '../services/contract.service';

const router = Router();
const contractService = new ContractService();

// GET /contracts/:id - only if belongs to calling profile
router.get('/:id', getProfile, async (req: ProfileRequest, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ success: false, message: 'Invalid contract id' });
  }

  const profile = req.profile!;

  try {
    const contract = await contractService.getContractForProfile(id, profile.id);

    if (!contract) {
      return res.status(404).json({ success: false, message: 'Contract not found' });
    }

    return res.json(contract);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch contract',
    });
  }
});

// GET /contracts - non-terminated contracts for calling profile
router.get('/', getProfile, async (req: ProfileRequest, res) => {
  const profile = req.profile!;

  try {
    const contracts = await contractService.listNonTerminatedForProfile(profile.id);
    return res.json(contracts);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch contracts',
    });
  }
});

export default router;

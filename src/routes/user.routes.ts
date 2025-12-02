import { Router } from 'express';
import { UserController } from '../controllers/user.controller';

const router = Router();
const userController = new UserController();

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id/balance', userController.updateBalance);
router.post('/:id/balance/add', userController.addBalance);
router.post('/:id/balance/deduct', userController.deductBalance);
router.post('/transfer', userController.transferBalance);

export default router;


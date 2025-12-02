import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { CreateUserDto, UpdateBalanceDto, TransferBalanceDto } from '../types/user.types';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const users = await this.userService.getAllUsers();
      res.status(200).json({ success: true, data: users });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch users',
      });
    }
  };

  getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ success: false, message: 'Invalid user ID' });
        return;
      }

      const user = await this.userService.getUserById(id);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      const statusCode = error instanceof Error && error.message === 'User not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch user',
      });
    }
  };

  createUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const data: CreateUserDto = req.body;

      if (!data.name || !data.email) {
        res.status(400).json({ success: false, message: 'Name and email are required' });
        return;
      }

      const user = await this.userService.createUser(data);
      res.status(201).json({ success: true, data: user });
    } catch (error) {
      const statusCode =
        error instanceof Error && error.message.includes('already exists') ? 409 : 500;
      res.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create user',
      });
    }
  };

  updateBalance = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ success: false, message: 'Invalid user ID' });
        return;
      }

      const data: UpdateBalanceDto = req.body;
      if (typeof data.amount !== 'number') {
        res.status(400).json({ success: false, message: 'Amount must be a number' });
        return;
      }

      const user = await this.userService.updateBalance(id, data);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      const statusCode =
        error instanceof Error && error.message === 'User not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update balance',
      });
    }
  };

  addBalance = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ success: false, message: 'Invalid user ID' });
        return;
      }

      const { amount } = req.body;
      if (typeof amount !== 'number' || amount <= 0) {
        res.status(400).json({ success: false, message: 'Amount must be a positive number' });
        return;
      }

      const user = await this.userService.addBalance(id, amount);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      const statusCode =
        error instanceof Error && error.message === 'User not found' ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to add balance',
      });
    }
  };

  deductBalance = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        res.status(400).json({ success: false, message: 'Invalid user ID' });
        return;
      }

      const { amount } = req.body;
      if (typeof amount !== 'number' || amount <= 0) {
        res.status(400).json({ success: false, message: 'Amount must be a positive number' });
        return;
      }

      const user = await this.userService.deductBalance(id, amount);
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      const statusCode =
        error instanceof Error && (error.message === 'User not found' || error.message === 'Insufficient balance')
          ? 404
          : 400;
      res.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to deduct balance',
      });
    }
  };

  transferBalance = async (req: Request, res: Response): Promise<void> => {
    try {
      const data: TransferBalanceDto = req.body;

      if (
        typeof data.fromUserId !== 'number' ||
        typeof data.toUserId !== 'number' ||
        typeof data.amount !== 'number'
      ) {
        res.status(400).json({
          success: false,
          message: 'fromUserId, toUserId, and amount are required and must be numbers',
        });
        return;
      }

      const result = await this.userService.transferBalance(data);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const statusCode =
        error instanceof Error &&
        (error.message.includes('not found') || error.message.includes('Insufficient'))
          ? 404
          : 400;
      res.status(statusCode).json({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to transfer balance',
      });
    }
  };
}


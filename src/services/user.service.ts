import { Transaction } from 'sequelize';
import sequelize from '../config/database';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserDto, UpdateBalanceDto, TransferBalanceDto, UserResponse } from '../types/user.types';
import User from '../models/User';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async getAllUsers(): Promise<UserResponse[]> {
    const users = await this.userRepository.findAll();
    return users.map(this.mapToResponse);
  }

  async getUserById(id: number): Promise<UserResponse> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return this.mapToResponse(user);
  }

  async createUser(data: CreateUserDto): Promise<UserResponse> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const user = await this.userRepository.create(data);
    return this.mapToResponse(user);
  }

  async updateBalance(id: number, data: UpdateBalanceDto): Promise<UserResponse> {
    if (data.amount < 0) {
      throw new Error('Balance cannot be negative');
    }

    const [affectedCount] = await this.userRepository.updateBalance(id, data);
    if (affectedCount === 0) {
      throw new Error('User not found');
    }

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return this.mapToResponse(user);
  }

  async addBalance(id: number, amount: number): Promise<UserResponse> {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    await this.userRepository.incrementBalance(id, amount);
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return this.mapToResponse(user);
  }

  async deductBalance(id: number, amount: number): Promise<UserResponse> {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    await this.userRepository.decrementBalance(id, amount);
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return this.mapToResponse(user);
  }

  async transferBalance(data: TransferBalanceDto): Promise<{ fromUser: UserResponse; toUser: UserResponse }> {
    if (data.amount <= 0) {
      throw new Error('Transfer amount must be positive');
    }

    if (data.fromUserId === data.toUserId) {
      throw new Error('Cannot transfer to the same user');
    }

    const transaction = await sequelize.transaction();

    try {
      const fromUser = await this.userRepository.findById(data.fromUserId);
      const toUser = await this.userRepository.findById(data.toUserId);

      if (!fromUser) {
        throw new Error('Source user not found');
      }
      if (!toUser) {
        throw new Error('Destination user not found');
      }

      if (Number(fromUser.balance) < data.amount) {
        throw new Error('Insufficient balance');
      }

      await this.userRepository.decrementBalance(data.fromUserId, data.amount, transaction);
      await this.userRepository.incrementBalance(data.toUserId, data.amount, transaction);

      await transaction.commit();

      const updatedFromUser = await this.userRepository.findById(data.fromUserId);
      const updatedToUser = await this.userRepository.findById(data.toUserId);

      if (!updatedFromUser || !updatedToUser) {
        throw new Error('Failed to retrieve updated users');
      }

      return {
        fromUser: this.mapToResponse(updatedFromUser),
        toUser: this.mapToResponse(updatedToUser),
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  private mapToResponse(user: User): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      balance: Number(user.balance),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}


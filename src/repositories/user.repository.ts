import { Transaction } from 'sequelize';
import User from '../models/User';
import { CreateUserDto, UpdateBalanceDto } from '../types/user.types';

export class UserRepository {
  
  async findById(id: number): Promise<User | null> {
    return await User.findByPk(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async findAll(): Promise<User[]> {
    return await User.findAll({ order: [['createdAt', 'DESC']] });
  }

  async create(data: CreateUserDto, transaction?: Transaction): Promise<User> {
    return await User.create(
      {
        name: data.name,
        email: data.email,
        balance: data.balance ?? 0,
      },
      { transaction }
    );
  }

  async updateBalance(
    id: number,
    data: UpdateBalanceDto,
    transaction?: Transaction
  ): Promise<[affectedCount: number]> {
    return await User.update(
      {
        balance: data.amount,
      },
      {
        where: { id },
        transaction,
      }
    );
  }

  async incrementBalance(
    id: number,
    amount: number,
    transaction?: Transaction
  ): Promise<User> {
    const user = await User.findByPk(id, { transaction });
    if (!user) {
      throw new Error('User not found');
    }

    const newBalance = Number(user.balance) + amount;
    if (newBalance < 0) {
      throw new Error('Insufficient balance');
    }

    const [updatedUser] = await User.upsert(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        balance: newBalance,
      },
      { transaction }
    );
    return updatedUser;
  }

  async decrementBalance(
    id: number,
    amount: number,
    transaction?: Transaction
  ): Promise<User> {
    return await this.incrementBalance(id, -amount, transaction);
  }
}


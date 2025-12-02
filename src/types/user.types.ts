export interface CreateUserDto {
  name: string;
  email: string;
  balance?: number;
}

export interface UpdateBalanceDto {
  amount: number;
}

export interface TransferBalanceDto {
  fromUserId: number;
  toUserId: number;
  amount: number;
}

export interface UserResponse {
  id: number;
  name: string;
  email: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}


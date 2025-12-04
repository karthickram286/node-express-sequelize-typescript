import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Contract from './Contract';

export interface JobAttributes {
  id: number;
  description: string;
  price: number;
  paid: boolean;
  paymentDate?: Date | null;
  ContractId: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type JobCreationAttributes = Optional<
  JobAttributes,
  'id' | 'paid' | 'paymentDate' | 'createdAt' | 'updatedAt'
>;

export class Job
  extends Model<JobAttributes, JobCreationAttributes>
  implements JobAttributes
{
  declare id: number;
  declare description: string;
  declare price: number;
  declare paid: boolean;
  declare paymentDate: Date | null;
  declare ContractId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Job.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    paid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    paymentDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ContractId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Job',
    tableName: 'Jobs',
  }
);

Job.belongsTo(Contract, { as: 'Contract', foreignKey: 'ContractId' });
Contract.hasMany(Job, { as: 'Jobs', foreignKey: 'ContractId' });

export default Job;

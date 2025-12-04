import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Profile from './Profile';

export type ContractStatus = 'new' | 'in_progress' | 'terminated';

export interface ContractAttributes {
  id: number;
  terms: string;
  status: ContractStatus;
  ClientId: number;
  ContractorId: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ContractCreationAttributes = Optional<
  ContractAttributes,
  'id' | 'createdAt' | 'updatedAt'
>;

export class Contract
  extends Model<ContractAttributes, ContractCreationAttributes>
  implements ContractAttributes
{
  declare id: number;
  declare terms: string;
  declare status: ContractStatus;
  declare ClientId: number;
  declare ContractorId: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Contract.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    terms: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('new', 'in_progress', 'terminated'),
      allowNull: false,
    },
    ClientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ContractorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Contract',
    tableName: 'Contracts',
  }
);

Contract.belongsTo(Profile, { as: 'Client', foreignKey: 'ClientId' });
Contract.belongsTo(Profile, { as: 'Contractor', foreignKey: 'ContractorId' });

Profile.hasMany(Contract, { as: 'ClientContracts', foreignKey: 'ClientId' });
Profile.hasMany(Contract, { as: 'ContractorContracts', foreignKey: 'ContractorId' });

export default Contract;

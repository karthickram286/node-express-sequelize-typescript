import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type ProfileType = 'client' | 'contractor';

export interface ProfileAttributes {
  id: number;
  firstName: string;
  lastName: string;
  profession: string;
  type: ProfileType;
  balance: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ProfileCreationAttributes = Optional<
  ProfileAttributes,
  'id' | 'balance' | 'createdAt' | 'updatedAt'
>;

export class Profile
  extends Model<ProfileAttributes>
  implements ProfileAttributes
{
  declare id: number;
  declare firstName: string;
  declare lastName: string;
  declare profession: string;
  declare type: ProfileType;
  declare balance: number;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Profile.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    profession: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('client', 'contractor'),
      allowNull: false,
    },
    balance: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Profile',
    tableName: 'Profiles',
  }
);

export default Profile;

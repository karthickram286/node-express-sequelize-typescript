import { Op } from 'sequelize';
import Contract from '../models/Contract';

export class ContractRepository {
  async findById(id: number): Promise<Contract | null> {
    return Contract.findByPk(id);
  }

  async findByIdForProfile(id: number, profileId: number): Promise<Contract | null> {
    const contract = await Contract.findByPk(id);
    if (!contract) return null;
    if (contract.ClientId !== profileId && contract.ContractorId !== profileId) {
      return null;
    }
    return contract;
  }

  async findNonTerminatedForProfile(profileId: number): Promise<Contract[]> {
    return Contract.findAll({
      where: {
        status: ['new', 'in_progress'] as any,
        [Op.or]: [{ ClientId: profileId }, { ContractorId: profileId }],
      },
    });
  }
}

export default ContractRepository;



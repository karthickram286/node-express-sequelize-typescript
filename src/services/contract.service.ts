import ContractRepository from '../repositories/contract.repository';
import Contract from '../models/Contract';

export class ContractService {
  private readonly contractRepository = new ContractRepository();

  async getContractForProfile(contractId: number, profileId: number): Promise<Contract | null> {
    return this.contractRepository.findByIdForProfile(contractId, profileId);
  }

  async listNonTerminatedForProfile(profileId: number): Promise<Contract[]> {
    return this.contractRepository.findNonTerminatedForProfile(profileId);
  }
}

export default ContractService;



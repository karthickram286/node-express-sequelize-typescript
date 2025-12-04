import AdminRepository from '../repositories/admin.repository';

export class AdminService {
  private readonly adminRepository = new AdminRepository();

  async getBestProfession(start: Date, end: Date) {
    const best = await this.adminRepository.getBestProfessionBetween(start, end);
    return best;
  }
}

export default AdminService;



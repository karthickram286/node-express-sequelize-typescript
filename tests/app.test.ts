import request from 'supertest';
import app from '../src/server';
import sequelize from '../src/config/database';
import Profile from '../src/models/Profile';
import Contract from '../src/models/Contract';
import Job from '../src/models/Job';

async function seedBasicData() {
  await sequelize.sync({ force: true });

  const client = await Profile.create({
    firstName: 'Client',
    lastName: 'One',
    profession: 'Business',
    type: 'client',
    balance: 500,
  });

  const contractor1 = await Profile.create({
    firstName: 'Dev',
    lastName: 'One',
    profession: 'Programmer',
    type: 'contractor',
    balance: 0,
  });

  const contractor2 = await Profile.create({
    firstName: 'Designer',
    lastName: 'One',
    profession: 'Designer',
    type: 'contractor',
    balance: 0,
  });

  const activeContract = await Contract.create({
    terms: 'Active contract terms',
    status: 'in_progress',
    ClientId: client.id,
    ContractorId: contractor1.id,
  });

  const newContract = await Contract.create({
    terms: 'New contract terms',
    status: 'new',
    ClientId: client.id,
    ContractorId: contractor1.id,
  });

  const terminatedContract = await Contract.create({
    terms: 'Terminated contract terms',
    status: 'terminated',
    ClientId: client.id,
    ContractorId: contractor2.id,
  });

  // Jobs:
  // - job1: unpaid, active contract
  // - job2: paid, active contract (for best-profession)
  // - job3: unpaid, new contract
  // - job4: unpaid, terminated contract
  // - job5: paid, terminated contract for contractor2 (smaller to keep programmer best)
  const job1 = await Job.create({
    description: 'Unpaid active job',
    price: 100,
    paid: false,
    ContractId: activeContract.id,
  });

  await Job.create({
    description: 'Paid active job',
    price: 200,
    paid: true,
    paymentDate: new Date('2020-08-17T10:00:00Z'),
    ContractId: activeContract.id,
  });

  await Job.create({
    description: 'Unpaid new contract job',
    price: 50,
    paid: false,
    ContractId: newContract.id,
  });

  await Job.create({
    description: 'Unpaid terminated contract job',
    price: 400,
    paid: false,
    ContractId: terminatedContract.id,
  });

  await Job.create({
    description: 'Paid terminated job for contractor2',
    price: 50,
    paid: true,
    paymentDate: new Date('2020-08-18T10:00:00Z'),
    ContractId: terminatedContract.id,
  });

  return {
    client,
    contractor1,
    contractor2,
    activeContract,
    newContract,
    terminatedContract,
    job1,
  };
}

describe('Contracts routes', () => {
  it('GET /contracts/:id returns contract only if it belongs to the calling profile', async () => {
    const { client, contractor1, contractor2, activeContract } = await seedBasicData();

    const resClient = await request(app)
      .get(`/contracts/${activeContract.id}`)
      .set('profile_id', String(client.id));

    expect(resClient.status).toBe(200);
    expect(resClient.body.id).toBe(activeContract.id);

    const resContractor = await request(app)
      .get(`/contracts/${activeContract.id}`)
      .set('profile_id', String(contractor1.id));

    expect(resContractor.status).toBe(200);

    const resOther = await request(app)
      .get(`/contracts/${activeContract.id}`)
      .set('profile_id', String(contractor2.id));

    expect(resOther.status).toBe(404);
  });

  it('GET /contracts returns non-terminated contracts for the calling profile', async () => {
    const { client } = await seedBasicData();

    const res = await request(app)
      .get('/contracts')
      .set('profile_id', String(client.id));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const statuses = res.body.map((c: any) => c.status);
    expect(statuses).toContain('new');
    expect(statuses).toContain('in_progress');
    expect(statuses).not.toContain('terminated');
  });
});

describe('Jobs routes', () => {
  it('GET /jobs/unpaid returns unpaid jobs for active contracts only', async () => {
    const { client } = await seedBasicData();

    const res = await request(app)
      .get('/jobs/unpaid')
      .set('profile_id', String(client.id));

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].description).toBe('Unpaid active job');
  });

  it('POST /jobs/:job_id/pay moves balance from client to contractor and marks job as paid', async () => {
    const { client, contractor1, job1 } = await seedBasicData();

    const res = await request(app)
      .post(`/jobs/${job1.id}/pay`)
      .set('profile_id', String(client.id));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.job.paid).toBe(true);

    const freshClient = await Profile.findByPk(client.id);
    const freshContractor = await Profile.findByPk(contractor1.id);

    expect(Number(freshClient?.balance)).toBe(400); // 500 - 100
    expect(Number(freshContractor?.balance)).toBe(100);
  });

  it('POST /jobs/:job_id/pay fails if caller is not the client', async () => {
    const { contractor1, job1 } = await seedBasicData();

    const res = await request(app)
      .post(`/jobs/${job1.id}/pay`)
      .set('profile_id', String(contractor1.id));

    expect(res.status).toBe(403);
  });
});

describe('Balance routes', () => {
  it('POST /balances/deposit/:userId enforces 25% of total unpaid jobs limit', async () => {
    const { client } = await seedBasicData();

    // Total unpaid = 100 + 50 + 400 = 550; 25% = 137.5
    const tooMuch = await request(app)
      .post(`/balances/deposit/${client.id}`)
      .set('profile_id', String(client.id))
      .send({ amount: 200 });

    expect(tooMuch.status).toBe(400);

    const ok = await request(app)
      .post(`/balances/deposit/${client.id}`)
      .set('profile_id', String(client.id))
      .send({ amount: 100 });

    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(Number(ok.body.balance)).toBe(600); // 500 + 100
  });

  it('POST /balances/deposit/:userId forbids depositing into another user balance', async () => {
    const { client, contractor1 } = await seedBasicData();

    const res = await request(app)
      .post(`/balances/deposit/${client.id}`)
      .set('profile_id', String(contractor1.id))
      .send({ amount: 50 });

    expect(res.status).toBe(403);
  });
});

describe('Admin routes', () => {
  it('GET /admin/best-profession returns the profession that earned the most in the period', async () => {
    await seedBasicData();

    const res = await request(app).get(
      '/admin/best-profession?start=2020-08-10&end=2020-08-20'
    );

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.profession).toBe('Programmer');
    expect(Number(res.body.totalEarned)).toBe(200);
  });
});



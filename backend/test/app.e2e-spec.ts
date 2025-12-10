import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    // Ensure same global prefix as in main.ts
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/projects (GET) should return 200 and data object', async () => {
    const res = await request(app.getHttpServer()).get('/api/projects').expect(200);
    expect(res.body).toHaveProperty('data');
  });

  it('Full flow: register ONG, login, create project, create certificate', async () => {
    // 1) register ong
    const ongPayload = { email: `e2e-ong+${Date.now()}@example.local`, password: 'password123', name: 'E2E ONG' };
    const reg = await request(app.getHttpServer()).post('/api/auth/register/ong').send(ongPayload).expect(201);
    expect(reg.body).toHaveProperty('access_token');
    const token = reg.body.access_token;

    // 2) create project
    const projectPayload = {
      title: 'E2E Event',
      description: 'E2E description',
      location: 'Test City',
      startDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0,10),
      endDate: new Date(Date.now() + 8 * 86400000).toISOString().slice(0,10),
      volunteersNeeded: 5,
      category: 'E2E'
    };

    const projectRes = await request(app.getHttpServer())
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send(projectPayload)
      .expect(201);

    expect(projectRes.body).toHaveProperty('id');
    const projectId = projectRes.body.id;

    // 3) register volunteer
    const volPayload = { email: `e2e-vol+${Date.now()}@example.local`, password: 'password123', name: 'E2E Vol' };
    const volReg = await request(app.getHttpServer()).post('/api/auth/register/volunteer').send(volPayload).expect(201);
    const volunteerId = volReg.body.user.id;

    // 4) create certificate (send orgId to satisfy validation)
    const certPayload = {
      title: 'E2E Cert',
      description: 'E2E cert description',
      volunteerId: volunteerId,
      projectId: projectId,
      orgId: reg.body.user.id,
      template: 'default'
    };

    const certRes = await request(app.getHttpServer())
      .post('/api/certificates')
      .set('Authorization', `Bearer ${token}`)
      .send(certPayload)
      .expect(201);

    expect(certRes.body).toHaveProperty('id');
  }, 20000);
});

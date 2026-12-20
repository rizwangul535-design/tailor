import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/auth.routes';
import { LicenseModel } from '../models/License.model';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

jest.mock('../models/License.model');

describe('Auth Integration Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should reject an unknown license', async () => {
    (LicenseModel.findOne as jest.Mock).mockResolvedValue(null);

    const res = await request(app).post('/api/auth/activate').send({
      licenseKey: 'TEST-KEY',
      password: 'secret'
    });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should reject an invalid password', async () => {
    (LicenseModel.findOne as jest.Mock).mockResolvedValue({
      licenseKey: 'TEST-KEY',
      tenantId: 'tenant_TESTKEY',
      password: 'correct',
      status: 'ACTIVE'
    });

    const res = await request(app).post('/api/auth/activate').send({
      licenseKey: 'TEST-KEY',
      password: 'wrong'
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should activate an available license successfully', async () => {
    const mockSave = jest.fn().mockResolvedValue(undefined);
    (LicenseModel.findOne as jest.Mock).mockResolvedValue({
      licenseKey: 'TEST-KEY',
      tenantId: 'tenant_TESTKEY',
      password: 'secret',
      plan: 'monthly',
      status: 'AVAILABLE',
      save: mockSave
    });

    const res = await request(app).post('/api/auth/activate').send({
      licenseKey: 'TEST-KEY',
      password: 'secret'
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockSave).toHaveBeenCalled();
  });
});

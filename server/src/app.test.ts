import { expect } from 'chai';
import request from 'supertest';

import { app } from './app';

describe('GET /api/v1/health', () => {
  it('returns status code 200', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal({ data: { status: 'ok' } });
  });

  it('returns status code 404 for unknown route', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).to.equal(404);
    expect(res.body.error.code).to.equal('NOT_FOUND');
  });
});

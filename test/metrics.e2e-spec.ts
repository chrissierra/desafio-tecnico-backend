import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('/metrics/:username (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /metrics/octocat → 200 with correct shape', async () => {
    const res = await request(app.getHttpServer())
      .get('/metrics/octocat')
      .expect(200);

    expect(res.body).toHaveProperty('username', 'octocat');
    expect(res.body).toHaveProperty('metrics');
    expect(res.body.metrics).toHaveProperty('totalStars');
    expect(res.body.metrics).toHaveProperty('followersToReposRatio');
    expect(res.body.metrics).toHaveProperty('lastPushDaysAgo');

    expect(typeof res.body.metrics.totalStars).toBe('number');
    expect(typeof res.body.metrics.followersToReposRatio).toBe('number');
    expect(
      res.body.metrics.lastPushDaysAgo === null ||
        typeof res.body.metrics.lastPushDaysAgo === 'number',
    ).toBe(true);
  });

  it('GET /metrics/-invalid → 400 bad request', async () => {
    await request(app.getHttpServer())
      .get('/metrics/-invalid')
      .expect(400);
  });

  it('GET /metrics/thisuserdoesnotexist999xyz → 404 not found', async () => {
    await request(app.getHttpServer())
      .get('/metrics/thisuserdoesnotexist999xyz')
      .expect(404);
  });

  it('GET /health → 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/health')
      .expect(200);

    expect(res.body).toHaveProperty('status', 'ok');
  });

  it('GET /profiles/octocat → 200 with correct shape', async () => {
    const res = await request(app.getHttpServer())
      .get('/profiles/octocat')
      .expect(200);

    expect(res.body).toHaveProperty('username', 'octocat');
    expect(res.body).toHaveProperty('avatarUrl');
    expect(res.body).toHaveProperty('publicRepos');
    expect(res.body).toHaveProperty('followers');
    expect(res.body).toHaveProperty('profileUrl');
  });
});

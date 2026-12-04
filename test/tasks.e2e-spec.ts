import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter.js';
import { TransformResponseInterceptor } from '../src/common/interceptors/transform-response.interceptor.js';

describe('Tasks CRUD (e2e)', () => {
  let app: INestApplication<App>;
  let createdId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new TransformResponseInterceptor());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/tasks - creates a task', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .send({ title: 'First task', description: 'CRUD test' })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('First task');
    expect(res.body.data.status).toBe('OPEN');
    createdId = res.body.data.id;
  });

  it('POST /api/v1/tasks - rejects invalid payload', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .send({ title: '' })
      .expect(400);

    expect(res.body.success).toBe(false);
    expect(res.body.statusCode).toBe(400);
  });

  it('GET /api/v1/tasks - lists tasks with pagination meta', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/tasks?page=1&limit=10')
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });

  it('GET /api/v1/tasks/:id - gets a single task', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/tasks/${createdId}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe(createdId);
  });

  it('PATCH /api/v1/tasks/:id - updates a task', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/tasks/${createdId}`)
      .send({ status: 'DONE' })
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('DONE');
  });

  it('DELETE /api/v1/tasks/:id - deletes a task', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/v1/tasks/${createdId}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({ deleted: true, id: createdId });

    await request(app.getHttpServer())
      .get(`/api/v1/tasks/${createdId}`)
      .expect(404);
  });
});

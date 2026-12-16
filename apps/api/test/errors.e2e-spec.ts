import { Body, Controller, Get, type INestApplication, Post } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt, IsString, Min, MinLength, ValidateNested } from 'class-validator';
import request from 'supertest';
import { createTestApp } from './utils/create-test-app';

class AddressDto {
  @IsString()
  @MinLength(2)
  city!: string;
}

class ProbeDto {
  @IsString()
  @MinLength(3)
  name!: string;

  @IsInt()
  @Min(1)
  capacity!: number;

  @ValidateNested()
  @Type(() => AddressDto)
  address!: AddressDto;
}

/** Test-only routes that exercise validation and error handling. Not part of the app. */
@Controller('__test')
class ProbeController {
  @Post('echo')
  echo(@Body() body: ProbeDto): ProbeDto {
    return body;
  }

  @Get('boom')
  boom(): never {
    throw new Error('internal detail: db host 10.0.0.5');
  }
}

describe('Error responses and validation (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp({ controllers: [ProbeController] });
  });
  afterAll(async () => {
    await app?.close();
  });

  const expectErrorShape = (body: Record<string, unknown>) =>
    expect(body).toEqual(
      expect.objectContaining({
        statusCode: expect.any(Number),
        code: expect.any(String),
        error: expect.any(String),
        message: expect.any(String),
        path: expect.any(String),
        timestamp: expect.any(String),
        requestId: expect.any(String),
      }),
    );

  it('returns a consistent 404 for unknown routes', async () => {
    const response = await request(app.getHttpServer()).get('/api/nope').expect(404);
    expectErrorShape(response.body);
    expect(response.body).toMatchObject({
      code: 'NOT_FOUND',
      error: 'Not Found',
      path: '/api/nope',
    });
    expect(response.body.requestId).toBe(response.headers['x-request-id']);
  });

  it('accepts a valid body and transforms it', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/__test/echo')
      .send({ name: 'Rooftop', capacity: 20, address: { city: 'Leeds' } })
      .expect(201);
    expect(response.body).toEqual({ name: 'Rooftop', capacity: 20, address: { city: 'Leeds' } });
  });

  it('rejects an invalid body with field-level details', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/__test/echo')
      .send({ name: 'ab', capacity: 0, address: { city: '' }, extra: true })
      .expect(400);
    expectErrorShape(response.body);
    expect(response.body).toMatchObject({ code: 'VALIDATION_FAILED', statusCode: 400 });
    const fields = (response.body.details as { field: string }[]).map((d) => d.field).sort();
    expect(fields).toEqual(['address.city', 'capacity', 'extra', 'name']);
  });

  it('rejects malformed JSON with a 400', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/__test/echo')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);
    expectErrorShape(response.body);
    expect(response.body.code).toBe('BAD_REQUEST');
  });

  it('hides internal error details behind a generic 500', async () => {
    const response = await request(app.getHttpServer()).get('/api/__test/boom').expect(500);
    expectErrorShape(response.body);
    expect(response.body).toMatchObject({
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    });
    expect(JSON.stringify(response.body)).not.toContain('10.0.0.5');
  });
});

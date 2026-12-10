const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
afterEach(async () => {
  await Expense.deleteMany({});
});

const valid = { title: 'Lunch', amount: 120.5, category: 'Food' };

describe('POST /api/expenses', () => {
  it('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
    expect(await Expense.countDocuments()).toBe(1);
  });
  it('rejects missing title', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 10 });
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain('Title is required');
  });
  it('rejects non-positive amount', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, amount: 0 });
    expect(res.status).toBe(400);
  });
  it('rejects invalid category', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, category: 'Nope' });
    expect(res.status).toBe(400);
  });
  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  it('lists and filters by category', async () => {
    await Expense.create([valid, { title: 'Bus', amount: 20, category: 'Transport' }]);
    const all = await request(app).get('/api/expenses');
    expect(all.body).toHaveLength(2);
    const food = await request(app).get('/api/expenses?category=Food');
    expect(food.body).toHaveLength(1);
    expect(food.body[0].title).toBe('Lunch');
  });

  it('filters by from date only', async () => {
    await Expense.create([
      { ...valid, title: 'Day 1', date: '2025-01-01' },
      { ...valid, title: 'Day 2', date: '2025-01-03' },
    ]);
    const res = await request(app).get('/api/expenses?from=2025-01-02');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Day 2');
  });

  it('filters by to date only', async () => {
    await Expense.create([
      { ...valid, title: 'Day 1', date: '2025-01-01' },
      { ...valid, title: 'Day 2', date: '2025-01-03' },
    ]);
    const res = await request(app).get('/api/expenses?to=2025-01-02');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Day 1');
  });

  it('filters by both from and to dates', async () => {
    await Expense.create([
      { ...valid, title: 'Day 1', date: '2025-01-01' },
      { ...valid, title: 'Day 2', date: '2025-01-02' },
      { ...valid, title: 'Day 3', date: '2025-01-03' },
    ]);
    const res = await request(app).get('/api/expenses?from=2025-01-02&to=2025-01-03');
    expect(res.body).toHaveLength(2);
    expect(res.body.map(e => e.title).sort()).toEqual(['Day 2', 'Day 3']);
  });

  it('includes expense dated exactly on the to date (inclusive upper bound)', async () => {
    await Expense.create([
      { ...valid, title: 'Before', date: '2025-01-01' },
      { ...valid, title: 'On To', date: '2025-01-05' },
      { ...valid, title: 'After', date: '2025-01-06' },
    ]);
    const res = await request(app).get('/api/expenses?to=2025-01-05');
    expect(res.body).toHaveLength(2);
    expect(res.body.map(e => e.title).sort()).toEqual(['Before', 'On To']);
  });
});

describe('PUT /api/expenses/:id', () => {
  it('updates an expense', async () => {
    const e = await Expense.create(valid);
    const res = await request(app).put(`/api/expenses/${e._id}`).send({ amount: 99 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(99);
  });
  it('validates on update', async () => {
    const e = await Expense.create(valid);
    const res = await request(app).put(`/api/expenses/${e._id}`).send({ amount: -5 });
    expect(res.status).toBe(400);
  });
  it('returns 404 for unknown id', async () => {
    const res = await request(app)
      .put(`/api/expenses/${new mongoose.Types.ObjectId()}`)
      .send({ amount: 5 });
    expect(res.status).toBe(404);
  });
  it('returns 400 for malformed id', async () => {
    const res = await request(app).put('/api/expenses/123').send({ amount: 5 });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/expenses/:id', () => {
  it('deletes an expense', async () => {
    const e = await Expense.create(valid);
    const res = await request(app).delete(`/api/expenses/${e._id}`);
    expect(res.status).toBe(200);
    expect(await Expense.countDocuments()).toBe(0);
  });
  it('returns 404 when already deleted', async () => {
    const res = await request(app).delete(`/api/expenses/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/expenses/summary', () => {
  it('returns totals per category', async () => {
    await Expense.create([
      { title: 'A', amount: 100, category: 'Food' },
      { title: 'B', amount: 50, category: 'Food' },
      { title: 'C', amount: 30, category: 'Bills' },
    ]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(180);
    expect(res.body.byCategory[0]).toMatchObject({ category: 'Food', total: 150, count: 2 });
  });
});

describe('GET /api/expenses date range', () => {
  beforeEach(async () => {
    await Expense.create([
      { title: 'Old', amount: 10, date: new Date('2026-12-01T00:00:00Z') },
      { title: 'Mid', amount: 20, date: new Date('2026-12-05T00:00:00Z') },
      { title: 'LateOnTo', amount: 30, date: new Date('2026-12-10T15:00:00Z') },
    ]);
  });

  it('filters with only from', async () => {
    const res = await request(app).get('/api/expenses?from=2026-12-05');
    expect(res.body.map((e) => e.title).sort()).toEqual(['LateOnTo', 'Mid']);
  });
  it('filters with only to', async () => {
    const res = await request(app).get('/api/expenses?to=2026-12-05');
    expect(res.body.map((e) => e.title).sort()).toEqual(['Mid', 'Old']);
  });
  it('filters with both from and to', async () => {
    const res = await request(app).get('/api/expenses?from=2026-12-02&to=2026-12-09');
    expect(res.body.map((e) => e.title)).toEqual(['Mid']);
  });
  it('includes an expense later in the day on the to date', async () => {
    const res = await request(app).get('/api/expenses?to=2026-12-10');
    expect(res.body.map((e) => e.title)).toContain('LateOnTo');
  });
  it('rejects an invalid date string', async () => {
    const res = await request(app).get('/api/expenses?from=garbage');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid from/to date format');
  });
  it('rejects from later than to', async () => {
    const res = await request(app).get('/api/expenses?from=2026-12-09&to=2026-12-01');
    expect(res.status).toBe(400);
  });
});

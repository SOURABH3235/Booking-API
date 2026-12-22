const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Slot = require('../src/models/Slot');
const Booking = require('../src/models/Booking');

let replSet;
let providerToken;
let userToken;
let providerId;
let slotId;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
  process.env.NODE_ENV = 'test';
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replSet.getUri());
});

afterEach(async () => {
  await Promise.all([User.deleteMany({}), Slot.deleteMany({}), Booking.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (replSet) await replSet.stop();
});

async function register(role, email) {
  const response = await request(app).post('/api/auth/register').send({
    name: role, email, password: 'password123', role
  });
  return response.body;
}

test('registers users and enforces provider-only slot creation', async () => {
  const provider = await register('provider', 'provider@example.com');
  const user = await register('user', 'user@example.com');
  const start = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const end = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const denied = await request(app).post('/api/slots')
    .set('Authorization', `Bearer ${user.token}`).send({ startTime: start, endTime: end });
  expect(denied.status).toBe(403);

  const created = await request(app).post('/api/slots')
    .set('Authorization', `Bearer ${provider.token}`).send({ startTime: start, endTime: end });
  expect(created.status).toBe(201);
});

test('books a slot once and makes it unavailable', async () => {
  const provider = await register('provider', 'provider@example.com');
  const user = await register('user', 'user@example.com');
  const slot = await Slot.create({
    provider: (await User.findOne({ email: 'provider@example.com' }))._id,
    startTime: new Date(Date.now() + 3600000),
    endTime: new Date(Date.now() + 5400000)
  });

  const first = await request(app).post(`/api/bookings/${slot._id}`)
    .set('Authorization', `Bearer ${user.token}`);
  expect(first.status).toBe(201);

  const secondUser = await register('user', 'second@example.com');
  const second = await request(app).post(`/api/bookings/${slot._id}`)
    .set('Authorization', `Bearer ${secondUser.token}`);
  expect(second.status).toBe(409);

  const available = await request(app).get('/api/slots/available');
  expect(available.body.count).toBe(0);
});

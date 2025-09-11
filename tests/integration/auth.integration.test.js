const request = require('supertest');
const app = require('../../src/app');
const mongoose = require('mongoose');
const User = require('../../src/models/User');

const MONGODB_TEST_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/user_management_test';

beforeAll(async () => {
  await mongoose.connect(MONGODB_TEST_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

afterEach(async () => {
  await User.deleteMany();
});

describe('Integration Tests - Auth Endpoints', () => {
  describe('POST /auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app)
        .post('/auth/register')
        .send({
          email: 'integration@test.com',
          password: 'Password123',
          profile: { firstName: 'Integration', lastName: 'Test' },
        });
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('message', 'User registered successfully');
      expect(res.body.user).toHaveProperty('email', 'integration@test.com');
      expect(res.body.user).not.toHaveProperty('passwordHash');
    });

    it('should not register user with existing email', async () => {
      await User.create({ email: 'integration@test.com', passwordHash: 'hashedpassword' });
      const res = await request(app)
        .post('/auth/register')
        .send({ email: 'integration@test.com', password: 'Password123' });
      expect(res.statusCode).toBeGreaterThanOrEqual(400);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('POST /auth/login', () => {
    beforeEach(async () => {
      const user = new User({
        email: 'loginintegration@test.com',
        passwordHash: 'Password123', // Will be hashed on save
      });
      await user.save();
    });

    it('should login successfully with valid credentials', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'loginintegration@test.com', password: 'Password123' });
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('email', 'loginintegration@test.com');
    });

    it('should fail login with incorrect password', async () => {
      const res = await request(app)
        .post('/auth/login')
        .send({ email: 'loginintegration@test.com', password: 'WrongPassword' });
      expect(res.statusCode).toBeGreaterThanOrEqual(400);
      expect(res.body).toHaveProperty('message');
    });
  });
});
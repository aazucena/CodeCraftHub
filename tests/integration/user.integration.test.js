const request = require('supertest');
const app = require('../../src/app');
const mongoose = require('mongoose');
const User = require('../../src/models/User');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../../src/config/auth');

const MONGODB_TEST_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/user_management_test';

let token;
let userId;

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

describe('Integration Tests - User Endpoints', () => {
  beforeEach(async () => {
    const user = new User({
      email: 'userintegration@test.com',
      passwordHash: 'Password123', // Will be hashed
      roles: ['learner'],
      profile: { firstName: 'User', lastName: 'Integration' },
    });
    await user.save();
    userId = user._id.toString();
    token = jwt.sign({ sub: userId, roles: user.roles }, jwtSecret, { expiresIn: '1h' });
  });

  describe('GET /users/me', () => {
    it('should return user profile when authenticated', async () => {
      const res = await request(app)
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('email', 'userintegration@test.com');
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('should return 401 when no token provided', async () => {
      const res = await request(app).get('/users/me');
      expect(res.statusCode).toBe(401);
    });
  });

  describe('PUT /users/me', () => {
    it('should update user profile successfully', async () => {
      const res = await request(app)
        .put('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ firstName: 'Updated', bio: 'Integration test bio' });
      expect(res.statusCode).toBe(200);
      expect(res.body.profile).toMatchObject({ firstName: 'Updated', bio: 'Integration test bio' });
    });

    it('should return 400 for invalid avatarUrl', async () => {
      const res = await request(app)
        .put('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ avatarUrl: 'invalid-url' });
      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });
  });

  describe('PUT /users/:id/roles', () => {
    let adminToken;
    let otherUserId;

    beforeEach(async () => {
      const adminUser = new User({
        email: 'adminintegration@test.com',
        passwordHash: 'Password123',
        roles: ['admin'],
      });
      await adminUser.save();
      adminToken = jwt.sign({ sub: adminUser._id.toString(), roles: ['admin'] }, jwtSecret, { expiresIn: '1h' });

      const otherUser = new User({
        email: 'otherintegration@test.com',
        passwordHash: 'Password123',
        roles: ['learner'],
      });
      await otherUser.save();
      otherUserId = otherUser._id.toString();
    });

    it('should update roles when user is admin', async () => {
      const res = await request(app)
        .put(`/users/${otherUserId}/roles`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ roles: ['instructor'] });
      expect(res.statusCode).toBe(200);
      expect(res.body.roles).toContain('instructor');
    });

    it('should deny access when user is not admin', async () => {
      const res = await request(app)
        .put(`/users/${otherUserId}/roles`)
        .set('Authorization', `Bearer ${token}`)
        .send({ roles: ['admin'] });
      expect(res.statusCode).toBe(403);
    });

    it('should reject invalid roles', async () => {
      const res = await request(app)
        .put(`/users/${otherUserId}/roles`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ roles: ['invalidrole'] });
      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('errors');
    });
  });
});
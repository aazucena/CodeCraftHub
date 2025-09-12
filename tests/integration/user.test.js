const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../../src/app');
const User = require('../../src/models/User');
const { StatusCodes } = require('http-status-codes');

chai.use(chaiHttp);
const { expect } = chai;

describe('User API Integration Tests', () => {
  let authToken;
  let testUser;

  before(async () => {
    // Clear users collection before tests
    await User.deleteMany({});
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test123!',
        passwordConfirm: 'Test123!',
        name: {
          first: 'John',
          last: 'Doe'
        }
      };

      const res = await chai.request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(res).to.have.status(StatusCodes.CREATED);
      expect(res.body).to.have.property('token');
      expect(res.body.data.user).to.have.property('email', 'test@example.com');
      
      authToken = res.body.token;
      testUser = res.body.data.user;
    });

    it('should not register user with existing email', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test123!',
        passwordConfirm: 'Test123!',
        name: {
          first: 'Jane',
          last: 'Smith'
        }
      };

      const res = await chai.request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(res).to.have.status(StatusCodes.BAD_REQUEST);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'Test123!'
      };

      const res = await chai.request(app)
        .post('/api/v1/auth/login')
        .send(loginData);

      expect(res).to.have.status(StatusCodes.OK);
      expect(res.body).to.have.property('token');
    });

    it('should not login with invalid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'WrongPassword!'
      };

      const res = await chai.request(app)
        .post('/api/v1/auth/login')
        .send(loginData);

      expect(res).to.have.status(StatusCodes.UNAUTHORIZED);
    });
  });

  describe('GET /api/v1/users/me', () => {
    it('should get current user profile', async () => {
      const res = await chai.request(app)
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res).to.have.status(StatusCodes.OK);
      expect(res.body.data.user).to.have.property('email', 'test@example.com');
    });

    it('should not get profile without authentication', async () => {
      const res = await chai.request(app)
        .get('/api/v1/users/me');

      expect(res).to.have.status(StatusCodes.UNAUTHORIZED);
    });
  });

  describe('PATCH /api/v1/users/me', () => {
    it('should update user profile', async () => {
      const updateData = {
        name: {
          first: 'Johnny',
          last: 'Test'
        },
        bio: 'Software developer'
      };

      const res = await chai.request(app)
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(res).to.have.status(StatusCodes.OK);
      expect(res.body.data.user.name.first).to.equal('Johnny');
      expect(res.body.data.user.bio).to.equal('Software developer');
    });
  });

  describe('DELETE /api/v1/users/me', () => {
    it('should deactivate user account', async () => {
      const res = await chai.request(app)
        .delete('/api/v1/users/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res).to.have.status(StatusCodes.NO_CONTENT);
    });
  });
});

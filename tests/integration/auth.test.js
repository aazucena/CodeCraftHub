const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../../src/app');
const User = require('../../src/models/User');
const { StatusCodes } = require('http-status-codes');

chai.use(chaiHttp);
const { expect } = chai;

describe('Auth API Integration Tests', () => {
  let authToken;
  let testUserId;

  before(async () => {
    await User.deleteMany({});
  });

  beforeEach(async () => {
    // Create a test user before each test
    const userData = {
      email: 'auth_test@example.com',
      password: 'Test123!',
      passwordConfirm: 'Test123!',
      name: {
        first: 'Auth',
        last: 'Test'
      }
    };

    const res = await chai.request(app)
      .post('/api/v1/auth/register')
      .send(userData);

    authToken = res.body.token;
    testUserId = res.body.data.user._id;
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  describe('Password Management', () => {
    it('should update user password', async () => {
      const passwordData = {
        currentPassword: 'Test123!',
        newPassword: 'NewPassword123!',
        newPasswordConfirm: 'NewPassword123!'
      };

      const res = await chai.request(app)
        .patch('/api/v1/auth/updatepassword')
        .set('Authorization', `Bearer ${authToken}`)
        .send(passwordData);

      expect(res).to.have.status(StatusCodes.OK);
    });

    it('should not update password with wrong current password', async () => {
      const passwordData = {
        currentPassword: 'WrongPassword!',
        newPassword: 'NewPassword123!',
        newPasswordConfirm: 'NewPassword123!'
      };

      const res = await chai.request(app)
        .patch('/api/v1/auth/updatepassword')
        .set('Authorization', `Bearer ${authToken}`)
        .send(passwordData);

      expect(res).to.have.status(StatusCodes.UNAUTHORIZED);
    });
  });

  describe('Logout', () => {
    it('should logout successfully', async () => {
      const res = await chai.request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res).to.have.status(StatusCodes.OK);
      expect(res.body.message).to.equal('Logged out successfully');
    });
  });

  describe('Rate Limiting', () => {
    it('should rate limit login attempts', async () => {
      const loginData = {
        email: 'auth_test@example.com',
        password: 'WrongPassword!'
      };

      // Make multiple failed login attempts
      for (let i = 0; i < 6; i++) {
        const res = await chai.request(app)
          .post('/api/v1/auth/login')
          .send(loginData);

        if (i >= 5) {
          // Should be rate limited after 5 attempts
          expect(res).to.have.status(StatusCodes.TOO_MANY_REQUESTS);
        }
      }
    });
  });

  describe('Input Validation', () => {
    it('should reject invalid email format', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'Test123!',
        passwordConfirm: 'Test123!',
        name: {
          first: 'Test',
          last: 'User'
        }
      };

      const res = await chai.request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(res).to.have.status(StatusCodes.BAD_REQUEST);
    });

    it('should reject weak password', async () => {
      const userData = {
        email: 'weakpass@example.com',
        password: 'weak',
        passwordConfirm: 'weak',
        name: {
          first: 'Test',
          last: 'User'
        }
      };

      const res = await chai.request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(res).to.have.status(StatusCodes.BAD_REQUEST);
    });
  });
});

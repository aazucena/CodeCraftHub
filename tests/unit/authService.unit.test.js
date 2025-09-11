const authService = require('../../src/services/authService');
const User = require('../../src/models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

jest.mock('../../src/models/User');

describe('Unit Tests - authService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    it('should throw error if email already exists', async () => {
      User.findOne.mockResolvedValue(true);
      await expect(authService.registerUser({ email: 'exists@test.com', password: 'pass' }))
        .rejects.toThrow('Email already in use');
    });

    it('should create and save a new user', async () => {
      User.findOne.mockResolvedValue(null);
      const mockSave = jest.fn().mockResolvedValue(true);
      User.mockImplementation(() => ({ save: mockSave }));

      const user = await authService.registerUser({ email: 'new@test.com', password: 'pass' });
      expect(mockSave).toHaveBeenCalled();
      expect(user).toBeDefined();
    });
  });

  describe('authenticateUser', () => {
    it('should throw error if user not found', async () => {
      User.findOne.mockResolvedValue(null);
      await expect(authService.authenticateUser('notfound@test.com', 'pass')).rejects.toThrow('Invalid email or password');
    });

    it('should throw error if password does not match', async () => {
      const user = {
        comparePassword: jest.fn().mockResolvedValue(false),
      };
      User.findOne.mockResolvedValue(user);
      await expect(authService.authenticateUser('user@test.com', 'wrongpass')).rejects.toThrow('Invalid email or password');
    });

    it('should return user and token if valid', async () => {
      const user = {
        _id: 'someid',
        roles: ['learner'],
        comparePassword: jest.fn().mockResolvedValue(true),
      };
      User.findOne.mockResolvedValue(user);
      const result = await authService.authenticateUser('user@test.com', 'correctpass');
      expect(result.user).toBe(user);
      expect(result.token).toBeDefined();
    });
  });

  describe('generatePasswordResetToken', () => {
    it('should generate and save a password reset token', async () => {
      const user = {
        save: jest.fn(),
      };
      const token = await authService.generatePasswordResetToken(user);
      expect(typeof token).toBe('string');
      expect(user.passwordResetToken).toBeDefined();
      expect(user.passwordResetExpires).toBeDefined();
      expect(user.save).toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('should throw error if token invalid or expired', async () => {
      User.findOne.mockResolvedValue(null);
      await expect(authService.resetPassword('invalidtoken', 'newpass')).rejects.toThrow('Invalid or expired password reset token');
    });

    it('should reset password if token valid', async () => {
      const user = {
        save: jest.fn(),
      };
      User.findOne.mockResolvedValue(user);
      await authService.resetPassword('validtoken', 'newpass');
      expect(user.passwordResetToken).toBeUndefined();
      expect(user.passwordResetExpires).toBeUndefined();
      expect(user.passwordHash).toBe('newpass'); // Note: hashed in pre-save hook
      expect(user.save).toHaveBeenCalled();
    });
  });
});
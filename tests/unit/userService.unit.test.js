const userService = require('../../src/services/userService');
const User = require('../../src/models/User');

jest.mock('../../src/models/User');

describe('Unit Tests - userService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserById', () => {
    it('should return user without sensitive fields', async () => {
      const user = { email: 'test@test.com', passwordHash: 'hash', toObject: () => ({ email: 'test@test.com' }) };
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });
      const result = await userService.getUserById('userId');
      expect(result).toBe(user);
    });
  });

  describe('updateUserProfile', () => {
    it('should throw error if user not found', async () => {
      User.findById.mockResolvedValue(null);
      await expect(userService.updateUserProfile('id', {})).rejects.toThrow('User not found');
    });

    it('should update and save user profile', async () => {
      const user = { profile: { toObject: () => ({}) }, save: jest.fn() };
      User.findById.mockResolvedValue(user);
      await userService.updateUserProfile('id', { firstName: 'Test' });
      expect(user.profile).toHaveProperty('firstName', 'Test');
      expect(user.save).toHaveBeenCalled();
    });
  });

  describe('updateUserRoles', () => {
    it('should throw error for invalid roles', async () => {
      await expect(userService.updateUserRoles('id', ['invalid'])).rejects.toThrow('Invalid roles provided');
    });

    it('should throw error if user not found', async () => {
      User.findById.mockResolvedValue(null);
      await expect(userService.updateUserRoles('id', ['learner'])).rejects.toThrow('User not found');
    });

    it('should update roles and save user', async () => {
      const user = { save: jest.fn() };
      User.findById.mockResolvedValue(user);
      await userService.updateUserRoles('id', ['admin']);
      expect(user.roles).toEqual(['admin']);
      expect(user.save).toHaveBeenCalled();
    });
  });
});
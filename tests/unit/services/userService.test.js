const chai = require('chai');
const sinon = require('sinon');
const User = require('../../../src/models/User');
const UserService = require('../../../src/services/userService');
const APIError = require('../../../src/utils/APIError');
const { StatusCodes } = require('http-status-codes');

const { expect } = chai;

describe('User Service Unit Tests', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('filterObj', () => {
    it('should filter object to include only allowed fields', () => {
      const input = {
        name: 'John',
        email: 'john@example.com',
        password: 'secret',
        role: 'admin',
        extraField: 'should be removed'
      };

      const result = UserService.filterObj(input, 'name', 'email', 'role');

      expect(result).to.deep.equal({
        name: 'John',
        email: 'john@example.com',
        role: 'admin'
      });
      expect(result).to.not.have.property('password');
      expect(result).to.not.have.property('extraField');
    });
  });

  describe('getUserById', () => {
    it('should return user when found', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        name: { first: 'John', last: 'Doe' }
      };

      sinon.stub(User, 'findById').resolves(mockUser);

      const result = await UserService.getUserById('507f1f77bcf86cd799439011');

      expect(result).to.deep.equal(mockUser);
      expect(User.findById.calledOnce).to.be.true;
    });

    it('should throw APIError when user not found', async () => {
      sinon.stub(User, 'findById').resolves(null);

      try {
        await UserService.getUserById('nonexistentid');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(APIError);
        expect(error.statusCode).to.equal(StatusCodes.NOT_FOUND);
        expect(error.message).to.equal('User not found');
      }
    });
  });

  describe('getUserByEmail', () => {
    it('should return user when found by email', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        name: { first: 'John', last: 'Doe' }
      };

      sinon.stub(User, 'findByEmail').resolves(mockUser);

      const result = await UserService.getUserByEmail('test@example.com');

      expect(result).to.deep.equal(mockUser);
      expect(User.findByEmail.calledOnce).to.be.true;
    });

    it('should throw APIError when user not found by email', async () => {
      sinon.stub(User, 'findByEmail').resolves(null);

      try {
        await UserService.getUserByEmail('nonexistent@example.com');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(APIError);
        expect(error.statusCode).to.equal(StatusCodes.NOT_FOUND);
        expect(error.message).to.equal('User not found');
      }
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        name: { first: 'John', last: 'Doe' }
      };

      const updateData = { name: { first: 'Johnny', last: 'Test' } };
      const updatedUser = { ...mockUser, ...updateData };

      sinon.stub(User, 'findByIdAndUpdate').resolves(updatedUser);

      const result = await UserService.updateUser('507f1f77bcf86cd799439011', updateData);

      expect(result).to.deep.equal(updatedUser);
      expect(User.findByIdAndUpdate.calledOnce).to.be.true;
    });

    it('should throw APIError when updating non-existent user', async () => {
      sinon.stub(User, 'findByIdAndUpdate').resolves(null);

      try {
        await UserService.updateUser('nonexistentid', { name: 'Test' });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(APIError);
        expect(error.statusCode).to.equal(StatusCodes.NOT_FOUND);
        expect(error.message).to.equal('User not found');
      }
    });
  });

  describe('deactivateUser', () => {
    it('should deactivate user successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        email: 'test@example.com',
        isActive: false
      };

      sinon.stub(User, 'findByIdAndUpdate').resolves(mockUser);

      const result = await UserService.deactivateUser('507f1f77bcf86cd799439011');

      expect(result.isActive).to.be.false;
      expect(User.findByIdAndUpdate.calledOnce).to.be.true;
    });

    it('should throw APIError when deactivating non-existent user', async () => {
      sinon.stub(User, 'findByIdAndUpdate').resolves(null);

      try {
        await UserService.deactivateUser('nonexistentid');
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(APIError);
        expect(error.statusCode).to.equal(StatusCodes.NOT_FOUND);
        expect(error.message).to.equal('User not found');
      }
    });
  });

  describe('searchUsers', () => {
    it('should search users with query', async () => {
      const mockUsers = [
        { _id: '1', email: 'john@example.com', name: { first: 'John', last: 'Doe' } },
        { _id: '2', email: 'jane@example.com', name: { first: 'Jane', last: 'Smith' } }
      ];

      const mockCount = 2;

      sinon.stub(User, 'find').returns({
        select: sinon.stub().returnsThis(),
        skip: sinon.stub().returnsThis(),
        limit: sinon.stub().returnsThis(),
        sort: sinon.stub().resolves(mockUsers)
      });

      sinon.stub(User, 'countDocuments').resolves(mockCount);

      const result = await UserService.searchUsers('john', 1, 10);

      expect(result.users).to.deep.equal(mockUsers);
      expect(result.total).to.equal(mockCount);
      expect(result.pages).to.equal(1);
      expect(result.currentPage).to.equal(1);
    });

    it('should return empty result when no users found', async () => {
      sinon.stub(User, 'find').returns({
        select: sinon.stub().returnsThis(),
        skip: sinon.stub().returnsThis(),
        limit: sinon.stub().returnsThis(),
        sort: sinon.stub().resolves([])
      });

      sinon.stub(User, 'countDocuments').resolves(0);

      const result = await UserService.searchUsers('nonexistent', 1, 10);

      expect(result.users).to.deep.equal([]);
      expect(result.total).to.equal(0);
      expect(result.pages).to.equal(0);
    });
  });
});

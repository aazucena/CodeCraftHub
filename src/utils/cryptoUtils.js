/**
 * cryptoUtils.js
 *
 * Utility functions for cryptographic operations such as password hashing and verification.
 * This module uses bcryptjs for hashing passwords securely.
 */

const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

/**
 * Hash a plain text password.
 *
 * @param {string} plainPassword - The plain text password to hash.
 * @returns {Promise<string>} - The hashed password.
 * @throws {Error} - Throws error if hashing fails.
 */
async function hashPassword(plainPassword) {
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);
    return hashedPassword;
  } catch (error) {
    throw new Error('Failed to hash password');
  }
}

/**
 * Compare a plain text password with a hashed password.
 *
 * @param {string} plainPassword - The plain text password.
 * @param {string} hashedPassword - The hashed password to compare against.
 * @returns {Promise<boolean>} - True if passwords match, false otherwise.
 * @throws {Error} - Throws error if comparison fails.
 */
async function comparePasswords(plainPassword, hashedPassword) {
  try {
    return await bcrypt.compare(plainPassword, hashedPassword);
  } catch (error) {
    throw new Error('Failed to compare passwords');
  }
}

module.exports = {
  hashPassword,
  comparePasswords,
};
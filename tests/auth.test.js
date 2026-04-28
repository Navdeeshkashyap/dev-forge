const { generateToken, verifyToken } = require('../utils/generateToken');

// Mock jsonwebtoken's sign/verify so tests don't need process.env.JWT_SECRET set
jest.mock('jsonwebtoken', () => ({
  sign:   jest.fn(() => 'mock.jwt.token'),
  verify: jest.fn(() => ({ id: 'user123', role: 'student' })),
}));

describe('generateToken utilities', () => {
  const mockUser = { _id: 'user123', role: 'student' };

  test('generateToken returns a string', () => {
    const token = generateToken(mockUser);
    expect(typeof token).toBe('string');
  });

  test('verifyToken returns the decoded payload', () => {
    const decoded = verifyToken('mock.jwt.token');
    expect(decoded).toHaveProperty('id');
    expect(decoded).toHaveProperty('role');
  });

  test('verifyToken payload contains correct id and role', () => {
    const decoded = verifyToken('mock.jwt.token');
    expect(decoded.id).toBe('user123');
    expect(decoded.role).toBe('student');
  });
});

const jwt = require('jsonwebtoken');

// Signs a short-lived JWT carrying the user's id and role.
const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// Attaches the token as an httpOnly cookie so browser JS cannot read it.
const sendTokenCookie = (res, user) => {
  const token = generateToken(user);
  res.cookie('token', token, {
    httpOnly: true,
    maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: 'lax',
  });
  return token;
};

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

module.exports = { generateToken, sendTokenCookie, verifyToken };

const isValidEmail    = (email)    => /^\S+@\S+\.\S+$/.test(email);
const isStrongPassword = (password) => password && password.length >= 8;
const isValidCollegeId = (id)      => id && id.trim().length >= 4;

module.exports = { isValidEmail, isStrongPassword, isValidCollegeId };

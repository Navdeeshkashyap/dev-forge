const User = require('../models/User');

// Returns the authority user assigned to a given category.
// Returns null if no authority is configured for that category.
const getAuthorityForCategory = async (category) => {
  return User.findOne({
    role:               'authority',
    assignedCategories: category,
    isActive:           true,
  });
};

module.exports = { getAuthorityForCategory };

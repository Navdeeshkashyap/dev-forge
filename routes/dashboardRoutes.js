const express = require('express');
const router  = express.Router();
const { transparency } = require('../controllers/dashboardController');

router.get('/', transparency);

module.exports = router;

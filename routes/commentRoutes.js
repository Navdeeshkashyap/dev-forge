const express = require('express');
const router  = express.Router();
const authJwt = require('../middleware/authJwt');
const { addComment } = require('../controllers/commentController');

router.post('/:ticketId', authJwt, addComment);

module.exports = router;

const express = require('express');
const router  = express.Router();
const authJwt = require('../middleware/authJwt');
const { toggleVote } = require('../controllers/voteController');

router.post('/:ticketId', authJwt, toggleVote);

module.exports = router;

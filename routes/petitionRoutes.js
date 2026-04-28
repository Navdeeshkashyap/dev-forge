const express = require('express');
const router  = express.Router();
const authJwt = require('../middleware/authJwt');
const { index, detail, showCreate, create, sign } = require('../controllers/petitionController');

router.get('/',          index);
router.get('/create',    authJwt, showCreate);
router.post('/',         authJwt, create);
router.get('/:id',       detail);
router.post('/:id/sign', authJwt, sign);

module.exports = router;

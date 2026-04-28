const express = require('express');
const router  = express.Router();
const authJwt = require('../middleware/authJwt');
const { createUploadMiddleware }  = require('../middleware/upload');
const { index, create, detail } = require('../controllers/incidentController');

router.get('/',    authJwt, index);
router.post('/',   authJwt, createUploadMiddleware('attachments', 5), create);
router.get('/:id', authJwt, detail);

module.exports = router;

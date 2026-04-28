const express = require('express');
const router  = express.Router();
const authJwt = require('../middleware/authJwt');
const { createUploadMiddleware } = require('../middleware/upload');
const { index, showCreate, create, detail, myActivity, addInternalNote, deleteTicket } = require('../controllers/ticketController');

router.get('/',            index);
router.get('/create',      authJwt, showCreate);
router.post('/',           authJwt, createUploadMiddleware('attachments', 3), create);
router.get('/my',          authJwt, myActivity);
router.post('/:id/note',   authJwt, addInternalNote);
router.get('/:id',         detail);
router.delete('/:id',      authJwt, deleteTicket);

module.exports = router;

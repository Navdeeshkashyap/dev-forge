const express = require('express');
const router  = express.Router();
const authJwt = require('../middleware/authJwt');
const { getNotifications, markRead, markAllRead } = require('../controllers/notificationController');

router.use(authJwt);
router.get('/',              getNotifications);
router.post('/mark-all-read', markAllRead);
router.post('/:id/read',     markRead);

module.exports = router;

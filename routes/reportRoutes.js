const express     = require('express');
const router      = express.Router();
const authSession = require('../middleware/authSession');
const roleGuard   = require('../middleware/roleGuard');
const { index, exportCsv } = require('../controllers/reportController');

router.use(authSession, roleGuard('admin', 'authority', 'moderator'));
router.get('/',        index);
router.get('/export',  exportCsv);

module.exports = router;

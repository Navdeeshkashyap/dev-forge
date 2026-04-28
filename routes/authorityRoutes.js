const express     = require('express');
const router      = express.Router();
const authSession = require('../middleware/authSession');
const roleGuard   = require('../middleware/roleGuard');
const { upload }  = require('../middleware/upload');
const { dashboard, resolveTicket, markInProgress } = require('../controllers/authorityController');

router.use(authSession, roleGuard('authority', 'admin'));

router.get('/dashboard',              dashboard);
router.post('/tickets/:id/resolve',   upload.single('resolutionProof'), resolveTicket);
router.post('/tickets/:id/progress',  markInProgress);

module.exports = router;

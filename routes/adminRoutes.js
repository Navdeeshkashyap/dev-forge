const express     = require('express');
const router      = express.Router();
const authSession = require('../middleware/authSession');
const roleGuard   = require('../middleware/roleGuard');
const { dashboard, toggleUser, closeTicket, deleteTicket, deletePetition, deleteIncident } = require('../controllers/adminController');

router.use(authSession, roleGuard('admin', 'moderator'));

router.get('/dashboard',              dashboard);
router.post('/users/:id/toggle',      toggleUser);
router.post('/tickets/:id/close',     closeTicket);
router.post('/tickets/:id/delete',    deleteTicket);
router.post('/petitions/:id/delete',  deletePetition);
router.post('/incidents/:id/delete',  deleteIncident);

module.exports = router;

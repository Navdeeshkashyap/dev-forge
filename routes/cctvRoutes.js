const express     = require('express');
const router      = express.Router();
const authJwt     = require('../middleware/authJwt');
const authSession = require('../middleware/authSession');
const roleGuard   = require('../middleware/roleGuard');
const { map, createZone, addBlindSpot, saveZonePosition } = require('../controllers/cctvController');

router.get('/map',                      map);
router.post('/zones',                   authSession, roleGuard('admin'), createZone);
router.post('/zones/:id/blindspot',     authJwt, addBlindSpot);
// Admin clicks on the map to set a zone's position (percentage x/y)
router.post('/zones/:id/position',      authSession, roleGuard('admin'), saveZonePosition);

module.exports = router;

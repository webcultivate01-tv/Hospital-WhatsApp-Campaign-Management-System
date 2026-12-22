// URLs for Hospital Management (mounted at /api/hospitals in server.js).
// Viewers can read; admins can add/edit; only super_admin can assign admins or delete.
const router = require('express').Router();
const c = require('../controllers/hospitalController');
const requireAdmin = require('../middleware/auth');
const { requireRole, blockViewerWrites } = require('../middleware/roles');

router.use(requireAdmin, blockViewerWrites);

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', c.create);
router.put('/:id', c.update);
router.patch('/:id/status', c.setStatus);
router.put('/:id/admins', requireRole('super_admin'), c.setAdmins);
router.delete('/:id', requireRole('super_admin'), c.remove);

module.exports = router;

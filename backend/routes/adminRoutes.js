// URLs for Admin Management (mounted at /api/admins in server.js). Super Admin only.
const router = require('express').Router();
const c = require('../controllers/adminController');
const requireAdmin = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

router.use(requireAdmin, requireRole('super_admin'));

router.get('/', c.list);
router.post('/', c.create);
router.put('/:id', c.update);
router.patch('/:id/status', c.setStatus);
router.put('/:id/password', c.resetPassword);
router.delete('/:id', c.remove);

module.exports = router;

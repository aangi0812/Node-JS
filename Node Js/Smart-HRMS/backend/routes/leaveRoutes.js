const express = require('express');
const router = express.Router();
const { applyLeave, getLeaves, updateLeaveStatus, getAllLeaves } = require('../controllers/leaveController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.post('/', requireRole('employee'), applyLeave);
router.get('/', getLeaves);
router.get('/all', getAllLeaves);
router.patch('/:id/status', requireRole('admin', 'manager'), updateLeaveStatus);

module.exports = router;

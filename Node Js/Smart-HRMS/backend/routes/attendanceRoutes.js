const express = require('express');
const router = express.Router();
const { checkIn, checkOut, getAttendance, getAllAttendance } = require('../controllers/attendanceController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken);
router.post('/check-in', requireRole('employee', 'manager', 'admin'), checkIn);
router.post('/check-out', requireRole('employee', 'manager', 'admin'), checkOut);
router.get('/', getAttendance);
router.get('/all', requireRole('admin'), getAllAttendance);
// router.get('/employee/:id', requireRole('admin'), getEmployeeAttendance);

module.exports = router;

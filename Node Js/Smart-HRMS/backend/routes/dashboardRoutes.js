const express = require('express');
const router = express.Router();
const { getDashboard, getAttendanceGraph, getAttendanceDetails } = require('../controllers/dashboardController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, getDashboard);
router.get('/get_result_attendance_graph', verifyToken, requireRole('admin'), getAttendanceGraph);
router.post('/get_result_attendance_graph', verifyToken, requireRole('admin'), getAttendanceGraph);
router.post('/get_result_attendance_details', verifyToken, requireRole('admin'), getAttendanceDetails);

module.exports = router;

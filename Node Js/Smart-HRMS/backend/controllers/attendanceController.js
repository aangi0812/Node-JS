const Attendance = require('../models/Attendance');

const getLastAttendanceLog = async (employeeId) => {
  return Attendance.findOne({ employee: employeeId }).sort({ time: -1 });
};

exports.checkIn = async (req, res) => {
  const now = new Date();
  const dateOnly = new Date(now.toDateString());

  try {
    const lastLog = await getLastAttendanceLog(req.user._id);
    if (lastLog?.logType === 'check-in') {
      return res.status(400).json({ message: 'You are already checked in. Please check out before checking in again.' });
    }

    const attendance = await Attendance.create({
      employee: req.user._id,
      date: dateOnly,
      time: now,
      logType: 'check-in',
    });
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Check-in failed', error: error.message });
  }
};

exports.checkOut = async (req, res) => {
  const now = new Date();
  const dateOnly = new Date(now.toDateString());

  try {
    const lastLog = await getLastAttendanceLog(req.user._id);
    if (!lastLog || lastLog.logType !== 'check-in') {
      return res.status(400).json({ message: 'No active check-in found. Please check in first.' });
    }

    const attendance = await Attendance.create({
      employee: req.user._id,
      date: dateOnly,
      time: now,
      logType: 'check-out',
    });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Check-out failed', error: error.message });
  }
};

const isSameDay = (a, b) => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

const msToHHMM = (ms) => {
  if (!Number.isFinite(ms) || ms <= 0) return '00:00';
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const buildAttendanceSummary = (attendanceRecords) => {
  const today = new Date(new Date().toDateString());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const sortedRecords = [...attendanceRecords].sort((a, b) => a.time.getTime() - b.time.getTime());
  let workMs = 0;
  let breakMs = 0;
  let lastIn = null;
  let lastOut = null;
  let currentStatus = 'OUT';

  const overlapWithToday = (start, end) => {
    const from = start > today ? start : today;
    const to = end < tomorrow ? end : tomorrow;
    return to > from ? to.getTime() - from.getTime() : 0;
  };

  for (const record of sortedRecords) {
    if (record.logType === 'check-in') {
      if (lastOut) {
        breakMs += overlapWithToday(lastOut, record.time);
      }
      lastIn = record.time;
      currentStatus = 'IN';
    }

    if (record.logType === 'check-out') {
      if (lastIn) {
        workMs += overlapWithToday(lastIn, record.time);
        lastIn = null;
      }
      lastOut = record.time;
      currentStatus = 'OUT';
    }
  }

  if (currentStatus === 'IN' && lastIn) {
    workMs += overlapWithToday(lastIn, new Date());
  }

  return {
    work: msToHHMM(workMs),
    breaks: msToHHMM(breakMs),
    status: currentStatus,
  };
};

exports.getAttendance = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      query.employee = req.user._id;
    }
    const attendanceRecords = await Attendance.find(query)
      .populate('employee', 'name email')
      .sort({ date: -1, time: -1 });

    const summary = buildAttendanceSummary(attendanceRecords);
    res.json({ logs: attendanceRecords, summary });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load attendance records', error: error.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const attendanceRecords = await Attendance.find({})
      .populate('employee', 'name email')
      .sort({ date: -1, time: -1 });

    const summary = buildAttendanceSummary(attendanceRecords);
    res.json({ logs: attendanceRecords, summary });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load all attendance records', error: error.message });
  }
};

const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
  try {
    const totalEmployees = await User.countDocuments({ role: 'employee' });
    const pendingLeave = await Leave.countDocuments({ status: 'pending' });
    const approvedLeave = await Leave.countDocuments({ status: 'approved' });
    const rejectedLeave = await Leave.countDocuments({ status: 'rejected' });
    const today = new Date(new Date().toDateString());
    const attendanceToday = await Attendance.distinct('employee', { date: today }).then((list) => list.length);

    const roleSummary = {
      totalEmployees,
      pendingLeave,
      approvedLeave,
      rejectedLeave,
      attendanceToday,
    };

    if (req.user.role === 'employee') {
      const employeeLeaves = await Leave.find({ employee: req.user._id });
      const employeeAttendance = await Attendance.find({ employee: req.user._id }).sort({ date: -1, time: -1 });
      return res.json({ summary: roleSummary, employeeLeaves, employeeAttendance });
    }

    res.json({ summary: roleSummary });
  } catch (error) {
    res.status(500).json({ message: 'Unable to build dashboard', error: error.message });
  }
};
exports.getAttendanceGraph = async (req, res) => {
  try {
    const { start_date_time, end_date_time, time_zone } = Object.keys(req.body || {}).length ? req.body : req.query;
    let start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    let end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    if (start_date_time) {
      start = new Date(start_date_time);
    }
    if (end_date_time) {
      end = new Date(end_date_time);
    }

    // Note: time_zone is received but not used in current implementation
    // MongoDB dates are stored in UTC, so timezone conversion would need additional logic

    const attendanceData = await Attendance.aggregate([
      {
        $match: {
          time: { $gte: start, $lte: end },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'employee',
          foreignField: '_id',
          as: 'employeeInfo',
        },
      },
      {
        $unwind: '$employeeInfo',
      },
      {
        $group: {
          _id: '$employee',
          name: { $first: '$employeeInfo.name' },
          totalCheckIns: { $sum: { $cond: [{ $eq: ['$logType', 'check-in'] }, 1, 0] } },
        },
      },
      {
        $project: {
          x: '$name',
          id: '$_id',
          y: '$totalCheckIns',
        },
      },
      {
        $sort: { y: -1 },
      },
    ]);

    res.json(attendanceData);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load attendance graph data', error: error.message });
  }
};

const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
};

const localDateKey = (date, timeZone = 'UTC') => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
};

const localDateTimeString = (date, timeZone = 'UTC') => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const values = {};
  parts.forEach((part) => {
    if (part.type !== 'literal') {
      values[part.type] = part.value;
    }
  });
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}:${values.second}`;
};

exports.getAttendanceDetails = async (req, res) => {
  try {
    const { start_date_time, end_date_time, empolyee_id, employee_id, time_zone } = req.body || {};
    const timeZone = time_zone || 'UTC';

    let start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    let end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    end.setHours(23, 59, 59, 999);

    if (start_date_time) {
      start = new Date(start_date_time);
    }
    if (end_date_time) {
      end = new Date(end_date_time);
    }

    const employeeFilter = empolyee_id || employee_id;
    const match = {
      time: { $gte: start, $lte: end },
    };
    if (employeeFilter) {
      match.employee = employeeFilter;
    }

    const attendanceRecords = await Attendance.find(match)
      .populate('employee', 'name email')
      .sort({ time: 1 });

    const grouped = {};
    const makeKey = (date) => date.toISOString().slice(0, 10);

    attendanceRecords.forEach((record) => {
      const dateKey = makeKey(new Date(record.time));
      if (!grouped[dateKey]) {
        grouped[dateKey] = { pairs: [], first_in: null, last_out: null };
      }
      const day = grouped[dateKey];
      day.pairs.push(record);
    });

    const result = {};

    Object.entries(grouped).forEach(([date, data]) => {
      const sorted = data.pairs.sort((a, b) => new Date(a.time) - new Date(b.time));
      const pairs = [];
      let currentPair = { in: null, out: null };

      sorted.forEach((record) => {
        const entry = {
          camera_name: record.cameraName || null,
          created_date: record.time.toISOString().slice(0, 19),
        };

        if (record.logType === 'check-in') {
          if (currentPair.in && !currentPair.out) {
            pairs.push(currentPair);
            currentPair = { in: entry, out: null };
          } else {
            currentPair = { in: entry, out: null };
          }
        } else {
          if (currentPair.in && !currentPair.out) {
            currentPair.out = entry;
            pairs.push(currentPair);
            currentPair = { in: null, out: null };
          } else {
            pairs.push({ in: null, out: entry });
          }
        }
      });

      if (currentPair.in || currentPair.out) {
        pairs.push(currentPair);
      }

      const firstInRecord = sorted.find((item) => item.logType === 'check-in');
      const lastOutRecord = [...sorted].reverse().find((item) => item.logType === 'check-out');
      const firstIn = firstInRecord ? new Date(firstInRecord.time) : null;
      const lastOut = lastOutRecord ? new Date(lastOutRecord.time) : null;

      let totalBreakMs = 0;
      let breakCount = 0;

      for (let i = 0; i < pairs.length - 1; i += 1) {
        const current = pairs[i];
        const next = pairs[i + 1];
        if (current.out && next.in) {
          const gap = new Date(next.in.created_date) - new Date(current.out.created_date);
          if (gap > 0) {
            totalBreakMs += gap;
            breakCount += 1;
          }
        }
      }

      let totalAvailableMs = 0;
      if (firstIn && lastOut) {
        totalAvailableMs = lastOut.getTime() - firstIn.getTime();
      }

      result[date] = {
        pairs,
        first_in: firstIn ? firstIn.toISOString().slice(0, 19) : null,
        last_out: lastOut ? lastOut.toISOString().slice(0, 19) : null,
        number_of_breaks: breakCount,
        total_break_time: formatDuration(totalBreakMs),
        total_available_time: formatDuration(totalAvailableMs),
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load attendance details', error: error.message });
  }
};

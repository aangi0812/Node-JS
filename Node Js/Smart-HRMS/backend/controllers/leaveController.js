const Leave = require('../models/Leave');
const User = require('../models/User');

exports.applyLeave = async (req, res) => {
  let payload = req.body;
  
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch (parseError) {
      return res.status(400).json({ message: 'Invalid JSON payload' });
    }
  }

  const { startDate, endDate, reason } = payload || {};

  if (!startDate || !endDate || !reason) {
    return res.status(400).json({ message: 'startDate, endDate and reason are required' });
  }

  const parsedStartDate = new Date(startDate);
  const parsedEndDate = new Date(endDate);

  if (Number.isNaN(parsedStartDate.getTime()) || Number.isNaN(parsedEndDate.getTime())) {
    return res.status(400).json({ message: 'Invalid date format for startDate or endDate' });
  }

  if (parsedEndDate < parsedStartDate) {
    return res.status(400).json({ message: 'endDate cannot be before startDate' });
  }

  try {
    const leave = await Leave.create({
      employee: req.user._id,
      startDate: parsedStartDate,
      endDate: parsedEndDate,
      reason: reason.trim(),
    });
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit leave request', error: error.message });
  }
};

exports.getLeaves = async (req, res) => {
  try {
    let leaves;
    if (req.user.role === 'employee') {
      leaves = await Leave.find({ employee: req.user._id }).populate('employee', 'name email');
    } else {
      leaves = await Leave.find().populate('employee', 'name email');
    }
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load leave requests', error: error.message });
  }
};

exports.getAllLeaves = async (req, res) => {
  try {
    let leaves;
    // if (req.user.role === 'employee') {
    //   leaves = await Leave.find({ employee: req.user._id }).populate('employee', 'name email');
    // } else {
      leaves = await Leave.find().populate('employee', 'name email');
    // }
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load leave requests', error: error.message });
  }
};

exports.updateLeaveStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const leave = await Leave.findById(id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    leave.status = status;
    leave.approvedBy = req.user._id;
    await leave.save();

    const employee = await User.findById(leave.employee);
    employee.notifications.push({
      message: `Your leave request from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} was ${status}.`,
    });
    await employee.save();

    res.json({ message: `Leave ${status}`, leave });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update leave status', error: error.message });
  }
};

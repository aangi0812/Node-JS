const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  time: { type: Date, required: true },
  logType: {
    type: String,
    enum: ['check-in', 'check-out'],
    required: true,
  },
  cameraName: { type: String, trim: true },
  notes: { type: String, trim: true },
});

attendanceSchema.index({ employee: 1, date: 1, time: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);

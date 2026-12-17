const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [160, 'Title must be 160 characters or fewer'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [5, 'Description must be at least 5 characters'],
    maxlength: [5000, 'Description must be 5000 characters or fewer'],
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium',
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved'],
    default: 'Open',
  },
  assignedTo: {
    type: String,
    trim: true,
    maxlength: [100, 'Assignee name must be 100 characters or fewer'],
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('Issue', issueSchema);

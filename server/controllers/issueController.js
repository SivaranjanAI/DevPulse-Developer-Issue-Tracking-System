const mongoose = require('mongoose');
const Issue = require('../models/Issue');

const priorities = ['Low', 'Medium', 'High', 'Critical'];
const statuses = ['Open', 'In Progress', 'Resolved'];
const editableFields = ['title', 'description', 'priority', 'status', 'assignedTo'];

function assertIssueInput(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('Request body must be a JSON object');
    error.statusCode = 400;
    throw error;
  }

  if (!partial && (!body.title || !body.description)) {
    const error = new Error('Title and description are required');
    error.statusCode = 400;
    throw error;
  }

  for (const field of editableFields) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== 'string') {
      const error = new Error(`${field} must be a string`);
      error.statusCode = 400;
      throw error;
    }
    if ((field === 'title' || field === 'description') && !body[field].trim()) {
      const error = new Error(`${field === 'title' ? 'Title' : 'Description'} cannot be empty`);
      error.statusCode = 400;
      throw error;
    }
  }

  if (body.priority !== undefined && !priorities.includes(body.priority)) {
    const error = new Error(`Priority must be one of: ${priorities.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
  if (body.status !== undefined && !statuses.includes(body.status)) {
    const error = new Error(`Status must be one of: ${statuses.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  return Object.fromEntries(editableFields
    .filter((field) => body[field] !== undefined)
    .map((field) => [field, typeof body[field] === 'string' ? body[field].trim() : body[field]]));
}

exports.getIssues = async (req, res) => {
  const { q, status, priority } = req.query;
  const filter = {};

  if (status) {
    if (!statuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${statuses.join(', ')}` });
    }
    filter.status = status;
  }
  if (priority) {
    if (!priorities.includes(priority)) {
      return res.status(400).json({ success: false, message: `Priority must be one of: ${priorities.join(', ')}` });
    }
    filter.priority = priority;
  }
  if (typeof q === 'string' && q.trim()) {
    filter.title = { $regex: q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }

  const issues = await Issue.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: issues });
};

exports.getIssueById = async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });
  res.json({ success: true, data: issue });
};

exports.createIssue = async (req, res) => {
  const input = assertIssueInput(req.body);
  const issue = await Issue.create(input);
  res.status(201).json({ success: true, data: issue });
};

exports.updateIssue = async (req, res) => {
  const input = assertIssueInput(req.body, true);
  if (!Object.keys(input).length) {
    return res.status(400).json({ success: false, message: 'Provide at least one issue field to update' });
  }
  const issue = await Issue.findByIdAndUpdate(req.params.id, input, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });
  res.json({ success: true, data: issue });
};

exports.deleteIssue = async (req, res) => {
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) return res.status(404).json({ success: false, message: 'Issue not found' });
  res.json({ success: true, message: 'Issue deleted successfully' });
};

exports.getStats = async (req, res) => {
  const [result] = await Issue.aggregate([
    {
      $facet: {
        totals: [{ $count: 'total' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        recentIssues: [{ $sort: { createdAt: -1 } }, { $limit: 5 }],
      },
    },
  ]);
  const countFor = (items, name) => items.find((item) => item._id === name)?.count || 0;
  const total = result.totals[0]?.total || 0;
  const statusDistribution = statuses.map((name) => ({ _id: name, count: countFor(result.byStatus, name) }));
  const priorityDistribution = priorities.map((name) => ({ _id: name, count: countFor(result.byPriority, name) }));

  res.json({
    success: true,
    data: {
      total,
      open: countFor(result.byStatus, 'Open'),
      inProgress: countFor(result.byStatus, 'In Progress'),
      resolved: countFor(result.byStatus, 'Resolved'),
      statusDistribution,
      priorityDistribution,
      recentIssues: result.recentIssues,
    },
  });
};

exports.healthCheck = (req, res) => {
  res.json({
    success: true,
    message: 'DevPulse API is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
};

exports.assertIssueInput = assertIssueInput;

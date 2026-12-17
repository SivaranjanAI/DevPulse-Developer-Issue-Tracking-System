const express = require('express');
const issueController = require('../controllers/issueController');
const asyncHandler = require('../middleware/asyncHandler');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();

router.get('/health', asyncHandler(issueController.healthCheck));
router.get('/issues/stats', asyncHandler(issueController.getStats));
router.get('/issues', asyncHandler(issueController.getIssues));
router.get('/issues/:id', validateObjectId, asyncHandler(issueController.getIssueById));
router.post('/issues', asyncHandler(issueController.createIssue));
router.put('/issues/:id', validateObjectId, asyncHandler(issueController.updateIssue));
router.delete('/issues/:id', validateObjectId, asyncHandler(issueController.deleteIssue));

module.exports = router;

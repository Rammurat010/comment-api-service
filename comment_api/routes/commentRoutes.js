const express = require("express");
const CommentController = require("./../controllers/commentController");
const { commentValidation, validate } = require("./../middleware/validation");

const router = express.Router();

// POST /api/comments - Create a new comment
router.post(
  "/",
  validate(commentValidation.createComment),
  CommentController.createComment
);

// GET /api/tasks/:taskId/comments - Get all comments for a task
router.get(
  "/tasks/:taskId/comments",
  validate(commentValidation.taskId, "params"),
  CommentController.getCommentsByTask
);

// GET /api/comments/:id - Get comment by ID
router.get(
  "/:id",
  validate(commentValidation.commentId, "params"),
  CommentController.getCommentById
);

// PUT /api/comments/:id - Update a comment
router.put(
  "/:id",
  validate(commentValidation.commentId, "params"),
  validate(commentValidation.updateComment),
  CommentController.updateComment
);

// DELETE /api/comments/:id - Delete a comment
router.delete(
  "/:id",
  validate(commentValidation.commentId, "params"),
  CommentController.deleteComment
);

module.exports = router;

const CommentModel = require("../models/commentModel");

class CommentController {
  // POST /api/comments - Create a new comment
  static async createComment(req, res) {
    try {
      const { task_id, content, author } = req.body;

      // Check if task exists
      const taskExists = await CommentModel.taskExists(task_id);
      if (!taskExists) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      const comment = await CommentModel.create({ task_id, content, author });

      res.status(201).json({
        success: true,
        message: "Comment created successfully",
        data: comment,
      });
    } catch (error) {
      console.error("Create comment error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // GET /api/tasks/:taskId/comments - Get all comments for a task
  static async getCommentsByTask(req, res) {
    try {
      const { taskId } = req.params;

      // Check if task exists
      const taskExists = await CommentModel.taskExists(taskId);
      if (!taskExists) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      const comments = await CommentModel.getByTaskId(taskId);

      res.status(200).json({
        success: true,
        data: comments,
      });
    } catch (error) {
      console.error("Get comments error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // GET /api/comments/:id - Get comment by ID
  static async getCommentById(req, res) {
    try {
      const { id } = req.params;
      const comment = await CommentModel.getById(id);

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      res.status(200).json({
        success: true,
        data: comment,
      });
    } catch (error) {
      console.error("Get comment error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // PUT /api/comments/:id - Update a comment
  static async updateComment(req, res) {
    try {
      const { id } = req.params;
      const { content, author } = req.body;

      // Check if comment exists
      const existingComment = await CommentModel.getById(id);
      if (!existingComment) {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      const updatedComment = await CommentModel.update(id, { content, author });

      res.status(200).json({
        success: true,
        message: "Comment updated successfully",
        data: updatedComment,
      });
    } catch (error) {
      console.error("Update comment error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // DELETE /api/comments/:id - Delete a comment
  static async deleteComment(req, res) {
    try {
      const { id } = req.params;

      // Check if comment exists
      const existingComment = await CommentModel.getById(id);
      if (!existingComment) {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      const deleted = await CommentModel.delete(id);

      if (deleted) {
        res.status(200).json({
          success: true,
          message: "Comment deleted successfully",
        });
      } else {
        res.status(500).json({
          success: false,
          message: "Failed to delete comment",
        });
      }
    } catch (error) {
      console.error("Delete comment error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
}

module.exports = CommentController;

const { pool } = require("../config/database");

class CommentModel {
  // Create a new comment
  static async create(commentData) {
    const { task_id, content, author } = commentData;
    const query = `
      INSERT INTO comments (task_id, content, author) 
      VALUES (?, ?, ?)
    `;
    const [result] = await pool.execute(query, [task_id, content, author]);
    return this.getById(result.insertId);
  }

  // Get all comments for a task
  static async getByTaskId(taskId) {
    const query = `
      SELECT * FROM comments 
      WHERE task_id = ? 
      ORDER BY created_at DESC
    `;
    const [rows] = await pool.execute(query, [taskId]);
    return rows;
  }

  // Get comment by ID
  static async getById(commentId) {
    const query = "SELECT * FROM comments WHERE id = ?";
    const [rows] = await pool.execute(query, [commentId]);
    return rows[0] || null;
  }

  // Update comment
  static async update(commentId, updateData) {
    const { content, author } = updateData;
    const query = `
      UPDATE comments 
      SET content = ?, author = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `;
    const [result] = await pool.execute(query, [content, author, commentId]);

    if (result.affectedRows === 0) {
      return null;
    }
    return this.getById(commentId);
  }

  // Delete comment
  static async delete(commentId) {
    const query = "DELETE FROM comments WHERE id = ?";
    const [result] = await pool.execute(query, [commentId]);
    return result.affectedRows > 0;
  }

  // Check if task exists
  static async taskExists(taskId) {
    const query = "SELECT id FROM tasks WHERE id = ?";
    const [rows] = await pool.execute(query, [taskId]);
    return rows.length > 0;
  }
}

module.exports = CommentModel;

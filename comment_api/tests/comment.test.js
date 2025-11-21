const request = require("supertest");
const app = require("../server");
const { pool } = require("../config/database");
const { setupTestDatabase, cleanupTestDatabase } = require("../test-setup");

describe("Comment API Tests", () => {
  let testTaskId;
  let testCommentId;

  beforeAll(async () => {
    await setupTestDatabase();

    // Create a test task
    const [result] = await pool.execute(
      "INSERT INTO tasks (title, description) VALUES (?, ?)",
      ["Test Task", "Test Description"]
    );
    testTaskId = result.insertId;
  });

  afterAll(async () => {
    await cleanupTestDatabase();
    await pool.end();
  });

  beforeEach(async () => {
    await cleanupTestDatabase();

    // Recreate test task
    const [result] = await pool.execute(
      "INSERT INTO tasks (title, description) VALUES (?, ?)",
      ["Test Task", "Test Description"]
    );
    testTaskId = result.insertId;
  });

  describe("POST /api/comments", () => {
    it("should create a new comment successfully", async () => {
      const commentData = {
        task_id: testTaskId,
        content: "This is a test comment",
        author: "Test User",
      };

      const response = await request(app)
        .post("/api/comments")
        .send(commentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data.content).toBe(commentData.content);
      expect(response.body.data.author).toBe(commentData.author);
      expect(response.body.data.task_id).toBe(testTaskId);

      testCommentId = response.body.data.id;
    });

    it("should return 400 for invalid comment data", async () => {
      const invalidData = {
        task_id: testTaskId,
        // Missing content and author
      };

      const response = await request(app)
        .post("/api/comments")
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it("should return 404 for non-existent task", async () => {
      const commentData = {
        task_id: 9999, // Non-existent task ID
        content: "This is a test comment",
        author: "Test User",
      };

      const response = await request(app)
        .post("/api/comments")
        .send(commentData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Task not found");
    });
  });

  describe("GET /api/tasks/:taskId/comments", () => {
    it("should get all comments for a task", async () => {
      // First, create a comment
      const commentData = {
        task_id: testTaskId,
        content: "Test comment for retrieval",
        author: "Test User",
      };

      await request(app).post("/api/comments").send(commentData);

      const response = await request(app)
        .get(`/api/tasks/${testTaskId}/comments`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].content).toBe(commentData.content);
    });

    it("should return empty array for task with no comments", async () => {
      const response = await request(app)
        .get(`/api/tasks/${testTaskId}/comments`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });

    it("should return 404 for non-existent task", async () => {
      const response = await request(app)
        .get("/api/tasks/9999/comments")
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/comments/:id", () => {
    it("should get a comment by ID", async () => {
      // First, create a comment
      const commentData = {
        task_id: testTaskId,
        content: "Test comment for single retrieval",
        author: "Test User",
      };

      const createResponse = await request(app)
        .post("/api/comments")
        .send(commentData);

      const commentId = createResponse.body.data.id;

      const response = await request(app)
        .get(`/api/comments/${commentId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(commentId);
      expect(response.body.data.content).toBe(commentData.content);
    });

    it("should return 404 for non-existent comment", async () => {
      const response = await request(app).get("/api/comments/9999").expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Comment not found");
    });
  });

  describe("PUT /api/comments/:id", () => {
    it("should update a comment successfully", async () => {
      // First, create a comment
      const commentData = {
        task_id: testTaskId,
        content: "Original comment content",
        author: "Original Author",
      };

      const createResponse = await request(app)
        .post("/api/comments")
        .send(commentData);

      const commentId = createResponse.body.data.id;

      const updateData = {
        content: "Updated comment content",
        author: "Updated Author",
      };

      const response = await request(app)
        .put(`/api/comments/${commentId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.content).toBe(updateData.content);
      expect(response.body.data.author).toBe(updateData.author);
    });

    it("should return 404 for non-existent comment", async () => {
      const updateData = {
        content: "Updated content",
        author: "Updated Author",
      };

      const response = await request(app)
        .put("/api/comments/9999")
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    it("should return 400 for invalid update data", async () => {
      const response = await request(app)
        .put("/api/comments/1")
        .send({}) // Empty data
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe("DELETE /api/comments/:id", () => {
    it("should delete a comment successfully", async () => {
      // First, create a comment
      const commentData = {
        task_id: testTaskId,
        content: "Comment to be deleted",
        author: "Test User",
      };

      const createResponse = await request(app)
        .post("/api/comments")
        .send(commentData);

      const commentId = createResponse.body.data.id;

      const response = await request(app)
        .delete(`/api/comments/${commentId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Comment deleted successfully");

      // Verify comment is actually deleted
      const verifyResponse = await request(app)
        .get(`/api/comments/${commentId}`)
        .expect(404);
    });

    it("should return 404 for non-existent comment", async () => {
      const response = await request(app)
        .delete("/api/comments/9999")
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});

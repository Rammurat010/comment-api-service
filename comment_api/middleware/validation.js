const Joi = require("joi");

const commentValidation = {
  // Validation for creating a comment
  createComment: Joi.object({
    task_id: Joi.number().integer().positive().required(),
    content: Joi.string().min(1).max(1000).required(),
    author: Joi.string().min(1).max(255).required(),
  }),

  // Validation for updating a comment
  updateComment: Joi.object({
    content: Joi.string().min(1).max(1000).required(),
    author: Joi.string().min(1).max(255).required(),
  }),

  // Validation for comment ID
  commentId: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),

  // Validation for task ID
  taskId: Joi.object({
    taskId: Joi.number().integer().positive().required(),
  }),
};

const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property]);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }
    next();
  };
};

module.exports = { commentValidation, validate };

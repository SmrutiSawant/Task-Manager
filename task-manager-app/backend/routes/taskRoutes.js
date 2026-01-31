const express = require('express');
const { body, param, query } = require('express-validator');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authMiddleware } = require('../middleware/auth');
const handleValidationErrors = require('../middleware/validator');


const auth = require('../middleware/auth');

router.use(auth); // protect all task routes

// Apply auth middleware to all task routes (makes it optional)
router.use(authMiddleware);

/**
 * GET /api/tasks/stats
 * Get task statistics
 */
router.get(
  '/stats',
  taskController.getTaskStats
);

/**
 * GET /api/tasks
 * Get all tasks with optional status filter
 */
router.get(
  '/',
  [
    query('status')
      .optional()
      .isIn(['pending', 'in-progress', 'completed'])
      .withMessage('Status must be pending, in-progress, or completed'),
    handleValidationErrors
  ],
  taskController.getAllTasks
);

/**
 * GET /api/tasks/:id
 * Get a single task by ID
 */
router.get(
  '/:id',
  [
    param('id').isInt().withMessage('Task ID must be an integer'),
    handleValidationErrors
  ],
  taskController.getTaskById
);

/**
 * POST /api/tasks
 * Create a new task
 */
router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 255 })
      .withMessage('Title must not exceed 255 characters'),
    body('description')
      .optional()
      .trim(),
    body('status')
      .optional()
      .isIn(['pending', 'in-progress', 'completed'])
      .withMessage('Status must be pending, in-progress, or completed'),
    handleValidationErrors
  ],
  taskController.createTask
);

/**
 * PUT /api/tasks/:id
 * Update an existing task
 */
router.put(
  '/:id',
  [
    param('id').isInt().withMessage('Task ID must be an integer'),
    body('title')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Title cannot be empty')
      .isLength({ max: 255 })
      .withMessage('Title must not exceed 255 characters'),
    body('description')
      .optional()
      .trim(),
    body('status')
      .optional()
      .isIn(['pending', 'in-progress', 'completed'])
      .withMessage('Status must be pending, in-progress, or completed'),
    handleValidationErrors
  ],
  taskController.updateTask
);

/**
 * DELETE /api/tasks/:id
 * Delete a task
 */
router.delete(
  '/:id',
  [
    param('id').isInt().withMessage('Task ID must be an integer'),
    handleValidationErrors
  ],
  taskController.deleteTask
);

module.exports = router;

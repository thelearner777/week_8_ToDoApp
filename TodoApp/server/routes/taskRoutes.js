
const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
router.use(protect);

const {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require('../controllers/taskController');

// POST /api/tasks - Create a task
router.post('/', createTask);

// GET /api/tasks - Get all tasks
router.get('/', getAllTasks);

// GET /api/tasks/:id - Get one task
router.get('/:id', getTaskById);

// PATCH /api/tasks/:id - Update a task
router.patch('/:id', updateTask);

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', deleteTask);

module.exports = router;

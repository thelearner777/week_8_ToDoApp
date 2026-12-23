
const mongoose = require('mongoose');
const Task = require('../models/Task');

// Allowed fields for task operations
const allowedFields = ['title', 'description', 'isCompleted', 'dueDate'];

// Validate request body fields
const validateTaskData = (data, isUpdate = false) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Request body must be a valid JSON object';
    }

    const fields = Object.keys(data);

    if (fields.length === 0) {
        return 'Request body cannot be empty';
    }

    const invalidFields = fields.filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return `Invalid field(s): ${invalidFields.join(', ')}`;
    }

    if (!isUpdate && !data.dueDate) return 'Task due date is required';

    if (!isUpdate && !data.title) {
        return 'Task title is required';
    }

    if (Object.prototype.hasOwnProperty.call(data, 'title')) {
        if (typeof data.title !== 'string' || !data.title.trim()) {
            return 'Task title must be a non-empty string';
        }

        if (data.title.trim().length > 100) {
            return 'Task title cannot exceed 100 characters';
        }
    }

    if (Object.prototype.hasOwnProperty.call(data, 'description')) {
        if (typeof data.description !== 'string' || data.description.length > 1000) {
            return 'Description must be a string of at most 1000 characters';
        }
    }

    if (Object.prototype.hasOwnProperty.call(data, 'isCompleted')) {
        if (typeof data.isCompleted !== 'boolean') {
            return 'isCompleted must be true or false';
        }
    }

    if (Object.prototype.hasOwnProperty.call(data, 'dueDate')) {
        if (typeof data.dueDate !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) ||
            Number.isNaN(Date.parse(data.dueDate)) ||
            new Date(data.dueDate).toISOString().slice(0, 10) !== data.dueDate) {
            return 'Please provide a valid due date in YYYY-MM-DD format';
        }
    }

    return null;
};

// CREATE TASK
const createTask = async (req, res, next) => {
    try {
        const validationError = validateTaskData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const task = await Task.create({ ...req.body, owner: req.userId });

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// READ ALL TASKS
const getAllTasks = async (req, res, next) => {
    try {
        const filter = { owner: req.userId };

        if (req.query.completed !== undefined) {
            if (!['true', 'false'].includes(req.query.completed)) {
                return res.status(400).json({
                    success: false,
                    message: 'completed must be true or false'
                });
            }

            filter.isCompleted = req.query.completed === 'true';
        }

        const tasks = await Task.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};

// READ ONE TASK
const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const task = await Task.findOne({ _id: id, owner: req.userId });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// UPDATE TASK
const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const validationError = validateTaskData(req.body, true);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const task = await Task.findOneAndUpdate(
            { _id: id, owner: req.userId },
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: task
        });

    } catch (error) {
        next(error);
    }
};

// DELETE TASK
const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid task ID'
            });
        }

        const task = await Task.findOneAndDelete({ _id: id, owner: req.userId });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
            data: task
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};

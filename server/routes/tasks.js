const express = require('express');
const { z } = require('zod');
const { getTasks, getTask, createTask, updateTask, deleteTask, reorderTasks } = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const router = express.Router();

const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().max(5000).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['backlog', 'todo', 'in-progress', 'done', 'archive']).optional(),
  category_ids: z.array(z.number().int().positive()).optional(),
  due_date: z.string().datetime().optional().nullable(),
  position: z.number().int().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(5000).optional().nullable(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['backlog', 'todo', 'in-progress', 'done', 'archive']).optional(),
  category_ids: z.array(z.number().int().positive()).optional(),
  due_date: z.string().datetime().optional().nullable(),
  position: z.number().int().optional(),
});

const reorderSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.number().int().positive(),
      position: z.number().int(),
    })
  ),
});

router.use(authMiddleware);

router.get('/', getTasks);
router.post('/', validate(createTaskSchema), createTask);
router.get('/:id', getTask);
router.put('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);
router.patch('/reorder', validate(reorderSchema), reorderTasks);

module.exports = router;

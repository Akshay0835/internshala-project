const express = require('express');
const router = express.Router();
const taskController = require('../../controllers/taskController');
const { authenticateToken } = require('../../middleware/auth');

// All task routes require authentication
router.use(authenticateToken);

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;

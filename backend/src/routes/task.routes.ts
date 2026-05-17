import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema,
} from '../validators/task.validator';

const router = Router();

router.use(authenticate);

router.get('/', validate(taskQuerySchema), taskController.getTasks);
router.get('/:id', validate(taskIdSchema), taskController.getTask);
router.post('/', validate(createTaskSchema), taskController.createTask);
router.put('/:id', validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', validate(taskIdSchema), taskController.deleteTask);

export default router;

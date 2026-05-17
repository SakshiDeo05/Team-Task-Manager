import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  createProjectSchema,
  updateProjectSchema,
  projectIdSchema,
  addMemberSchema,
  removeMemberSchema,
} from '../validators/project.validator';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

router.get('/', projectController.getProjects);
router.get('/:id', validate(projectIdSchema), projectController.getProject);
router.post(
  '/',
  authorize(Role.ADMIN),
  validate(createProjectSchema),
  projectController.createProject
);
router.put(
  '/:id',
  validate(updateProjectSchema),
  projectController.updateProject
);
router.delete(
  '/:id',
  validate(projectIdSchema),
  projectController.deleteProject
);
router.post(
  '/:id/members',
  validate(addMemberSchema),
  projectController.addMember
);
router.delete(
  '/:id/members/:userId',
  validate(removeMemberSchema),
  projectController.removeMember
);

export default router;

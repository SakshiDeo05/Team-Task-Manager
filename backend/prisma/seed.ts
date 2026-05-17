import { PrismaClient, Role, TaskStatus, TaskPriority, ProjectMemberRole } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  console.log('Seeding database...');

  const password = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@teamtask.com' },
    update: {},
    create: {
      email: 'admin@teamtask.com',
      password,
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });

  const member1 = await prisma.user.upsert({
    where: { email: 'alice@teamtask.com' },
    update: {},
    create: {
      email: 'alice@teamtask.com',
      password: await bcrypt.hash('Member@123', 12),
      name: 'Alice Johnson',
      role: Role.MEMBER,
    },
  });

  const member2 = await prisma.user.upsert({
    where: { email: 'bob@teamtask.com' },
    update: {},
    create: {
      email: 'bob@teamtask.com',
      password: await bcrypt.hash('Member@123', 12),
      name: 'Bob Smith',
      role: Role.MEMBER,
    },
  });

  const project1 = await prisma.project.upsert({
    where: { id: 'seed-project-1' },
    update: {},
    create: {
      id: 'seed-project-1',
      name: 'Website Redesign',
      description: 'Complete overhaul of the company website with modern UI/UX',
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: ProjectMemberRole.ADMIN },
          { userId: member1.id, role: ProjectMemberRole.MEMBER },
          { userId: member2.id, role: ProjectMemberRole.MEMBER },
        ],
      },
    },
  });

  const project2 = await prisma.project.upsert({
    where: { id: 'seed-project-2' },
    update: {},
    create: {
      id: 'seed-project-2',
      name: 'Mobile App Launch',
      description: 'Launch the new mobile application on iOS and Android',
      ownerId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: ProjectMemberRole.ADMIN },
          { userId: member1.id, role: ProjectMemberRole.MEMBER },
        ],
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Design homepage mockup',
        description: 'Create Figma designs for the new homepage',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.HIGH,
        dueDate: new Date('2025-06-01'),
        projectId: project1.id,
        assigneeId: member1.id,
        creatorId: admin.id,
      },
      {
        title: 'Implement responsive navigation',
        description: 'Build mobile-first navigation component',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: new Date('2025-06-15'),
        projectId: project1.id,
        assigneeId: member2.id,
        creatorId: admin.id,
      },
      {
        title: 'Write API documentation',
        description: 'Document all REST endpoints',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date('2025-05-10'),
        projectId: project1.id,
        assigneeId: member1.id,
        creatorId: admin.id,
      },
      {
        title: 'Setup CI/CD pipeline',
        description: 'Configure GitHub Actions for automated deployments',
        status: TaskStatus.TODO,
        priority: TaskPriority.URGENT,
        dueDate: new Date('2025-06-20'),
        projectId: project2.id,
        assigneeId: member1.id,
        creatorId: admin.id,
      },
      {
        title: 'Beta testing round 1',
        description: 'Conduct internal beta testing with team',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        dueDate: new Date('2025-07-01'),
        projectId: project2.id,
        assigneeId: member2.id,
        creatorId: admin.id,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.activityLog.createMany({
    data: [
      { userId: admin.id, action: 'PROJECT_CREATED', details: 'Created Website Redesign', projectId: project1.id },
      { userId: admin.id, action: 'PROJECT_CREATED', details: 'Created Mobile App Launch', projectId: project2.id },
      { userId: admin.id, action: 'TASK_CREATED', details: 'Created seed tasks', projectId: project1.id },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed!');
  console.log('Demo accounts:');
  console.log('  Admin:  admin@teamtask.com / Admin@123');
  console.log('  Member: alice@teamtask.com / Member@123');
  console.log('  Member: bob@teamtask.com / Member@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

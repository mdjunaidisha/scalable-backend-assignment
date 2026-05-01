const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const userPassword = await bcrypt.hash('User@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'Regular User',
      password: userPassword,
      role: 'USER',
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Set up project structure',
        description: 'Initialize the backend and frontend projects',
        status: 'COMPLETED',
        priority: 'HIGH',
        userId: user.id,
      },
      {
        title: 'Implement authentication',
        description: 'Add JWT-based auth with registration and login',
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        userId: user.id,
      },
      {
        title: 'Write API documentation',
        description: 'Document all endpoints using Swagger',
        status: 'PENDING',
        priority: 'MEDIUM',
        userId: user.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed:', { admin: admin.email, user: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/database.js';

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('✓ PostgreSQL connected via Prisma');

    app.listen(env.port, () => {
      console.log(`✓ Server running on http://localhost:${env.port}`);
      console.log(`✓ API base: http://localhost:${env.port}/api/v1`);
      console.log(`✓ Environment: ${env.nodeEnv}`);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

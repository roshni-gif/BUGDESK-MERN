import 'dotenv/config';
import { createApp } from './app.js';
import { memoryRepository, mongoRepository } from './repository.js';

const demo = process.env.DEMO_MODE === '1';
const port = Number(process.env.PORT || 5000);
try {
  if (!demo && !process.env.MONGODB_URI) throw new Error('Create .env from .env.example and set MONGODB_URI, or use npm run demo.');
  const repository = demo ? memoryRepository() : await mongoRepository(process.env.MONGODB_URI);
  const server = createApp(repository, demo ? 'memory' : 'mongodb').listen(port, 'localhost', () => {
    console.log(`API: http://localhost:${port} | ${demo ? 'Temporary demo (data resets)' : 'MongoDB connected'}`);
  });
  server.on('error', async (error) => {
    console.error(error.message);
    await repository.close();
    process.exitCode = 1;
  });
  const shutdown = () => server.close(async () => { await repository.close(); });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  // Do not print credentials or the connection string.
  console.error(demo || !process.env.MONGODB_URI ? error.message : 'MongoDB connection failed. Check your URI, credentials, and Atlas IP access list.');
  process.exitCode = 1;
}

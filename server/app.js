import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateBug, validId } from './validation.js';

export function createApp(repository, mode = 'mongo') {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true, storage: mode }));
  app.get('/api/bugs', async (req, res) => res.json(await repository.list()));

  app.post('/api/bugs', async (req, res) => {
    const { data, errors } = validateBug(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Invalid bug details.', errors });
    res.status(201).json(await repository.create(data));
  });

  app.put('/api/bugs/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID.' });
    const { data, errors } = validateBug(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Invalid bug details.', errors });
    const bug = await repository.update(req.params.id, data);
    if (!bug) return res.status(404).json({ message: 'Bug not found.' });
    res.json(bug);
  });

  app.delete('/api/bugs/:id', async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid bug ID.' });
    if (!(await repository.remove(req.params.id))) return res.status(404).json({ message: 'Bug not found.' });
    res.status(204).end();
  });

  app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  if (existsSync(dist)) app.use(express.static(dist));
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
    console.error(err.message);
    res.status(500).json({ message: 'Server error. Please try again.' });
  });
  return app;
}

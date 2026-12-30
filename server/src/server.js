import 'dotenv/config';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { applicationSchema } from './validation.js';
import { encryptApplication } from './encryption.js';
import { Submission } from './submission.js';

const app = express();
const port = Number(process.env.PORT ?? 5000);
const host = process.env.HOST ?? '127.0.0.1';
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientBuildDirectory = path.resolve(currentDirectory, '../../client/dist');

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: clientOrigin, methods: ['GET', 'POST'] }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.post(
  '/api/submissions',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false }),
  async (request, response, next) => {
    if (mongoose.connection.readyState !== 1) {
      return response.status(503).json({ error: 'Submissions are temporarily unavailable because the database is disconnected.' });
    }

    const result = applicationSchema.safeParse(request.body);
    if (!result.success) {
      return response.status(400).json({ error: 'Please review the required fields and try again.' });
    }

    try {
      const encrypted = encryptApplication(result.data);
      await Submission.create(encrypted);
      return response.status(201).json({ message: 'Your application has been submitted successfully.' });
    } catch (error) {
      return next(error);
    }
  },
);

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API endpoint not found.' });
});

app.use(express.static(clientBuildDirectory));
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) {
    return next();
  }
  return response.sendFile(path.join(clientBuildDirectory, 'index.html'));
});

app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.too.large') {
    return response.status(413).json({ error: 'The submitted form is too large.' });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'The submitted form could not be read.' });
  }
  console.error('Request failed:', error?.code ?? 'UNEXPECTED_ERROR');
  return response.status(500).json({ error: 'We could not submit your application. Please try again later.' });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required.');
  }
  if (!/^[\da-f]{64}$/i.test(process.env.ENCRYPTION_KEY ?? '')) {
    throw new Error('ENCRYPTION_KEY must be a 64-character hexadecimal string.');
  }

  const server = createServer(app);
  server.listen(port, host, () => {
    console.log(`Medical insurance enrollment server listening on port ${port}.`);
  });

  mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'medical_insurance_2027',
    serverSelectionTimeoutMS: 10000,
  }).catch(() => {
    console.error('MongoDB connection failed. Check Atlas network access and connection settings.');
  });
}

start().catch((error) => {
  console.error('Server startup failed. Check configuration and MongoDB connectivity.');
  process.exitCode = 1;
});

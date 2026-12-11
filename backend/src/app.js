import cookieParser from 'cookie-parser';
import express from 'express';
import { createAuthRouter, requireAuth } from './auth.js';
import { createApplicationsRouter } from './applications.js';
import { createStagesRouter } from './stages.js';
import { createAiRouter } from './ai.js';

export function createApp({ pool, jwtSecret, cookieSecure = false, staticDir, extractSkills, generateInterviewQuestions }) {
  const app = express();

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', createAuthRouter({ pool, jwtSecret, cookieSecure }));

  app.use('/api/applications', requireAuth(jwtSecret), createApplicationsRouter({ pool }));
  app.use('/api/stages', requireAuth(jwtSecret), createStagesRouter({ pool }));
  app.use('/api/ai', requireAuth(jwtSecret), createAiRouter({ extractSkills, generateInterviewQuestions }));

  if (staticDir) {
    app.use(express.static(staticDir));
    app.get('*', (req, res, next) => {
      if (req.path === '/api' || req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile('index.html', { root: staticDir }, (error) => {
        if (error) next(error);
      });
    });
  }

  app.use((error, _req, res, _next) => {
    console.error('Request failed:', error);
    return res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  return app;
}

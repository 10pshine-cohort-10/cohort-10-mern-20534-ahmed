import express from 'express';

import { routes } from './routes';

export const app = express();

app.use(express.json({ limit: '1mb' }));

app.use('/api/v1', routes);

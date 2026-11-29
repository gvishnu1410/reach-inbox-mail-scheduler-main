import express from 'express';
import scheduleRoutes from './routes/schedule.routes.js';
import cors from 'cors';

export const createApp = () => {
    const app = express();
    app.use(cors({
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    }));
    app.use(express.json());
    app.use('/api', scheduleRoutes);
    return app;
};

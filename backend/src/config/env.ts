import dotenv from 'dotenv';
import { z } from 'zod';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.join(__dirname, '../../.env'),
    override: true
});

const envSchema = z.object({
    PORT: z.string().default('5000'),
    DATABASE_URL: z.string(),
    REDIS_URL: z.string().default('redis://localhost:6379'),
    SMTP_HOST: z.string().default('smtp.ethereal.email'),
    SMTP_PORT: z.string().default('587'),
    SMTP_USERS: z.string().optional(),
    SMTP_PASSES: z.string().optional(),
    WORKER_CONCURRENCY: z.string().default('1').transform(Number),
    MIN_DELAY_BETWEEN_EMAILS: z.string().default('1000').transform(Number),
    MAX_EMAILS_PER_HOUR: z.string().default('100').transform(Number),
    MAX_EMAILS_PER_HOUR_PER_SENDER: z.string().default('100').transform(Number),
});

export const env = envSchema.parse(process.env);

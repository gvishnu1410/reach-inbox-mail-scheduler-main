import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis.js';

export const emailQueue = new Queue('email-queue', {
    connection: redisConnection as any,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000,
        },
        removeOnComplete: false,
    },
});

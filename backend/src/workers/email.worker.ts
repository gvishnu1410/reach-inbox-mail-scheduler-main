import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import prisma from '../config/db.js';
import { sendMail, getNextSender } from '../services/mail.service.js';
import { RateLimitService } from '../services/rate-limit.service.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const emailWorker = new Worker(
    'email-queue',
    async (job: Job) => {
        const { emailId } = job.data;

        const email = await prisma.email.findUnique({
            where: { id: emailId },
            include: { batch: true },
        });

        if (!email || email.status === 'sent') {
            logger.info(`Email ${emailId} already sent or doesn't exist. Skipping.`);
            return;
        }

        const globalCount = await RateLimitService.getHourlyCount('global', 'system');
        if (globalCount >= env.MAX_EMAILS_PER_HOUR) {
            const retryDelay = RateLimitService.getDelayUntilNextHour();
            logger.warn(`Global rate limit reached. Rescheduling in ${retryDelay}ms`);
            await job.moveToDelayed(Date.now() + retryDelay, job.token);
            throw new Error('Global rate limit reached');
        }

        const batchLimit = email.batch.hourlyLimit;
        const batchCount = await RateLimitService.getHourlyCount('batch', email.batchId);
        if (batchCount >= batchLimit) {
            const retryDelay = RateLimitService.getDelayUntilNextHour();
            logger.warn(`Batch rate limit reached for ${email.batchId}. Rescheduling in ${retryDelay}ms`);
            await job.moveToDelayed(Date.now() + retryDelay, job.token);
            throw new Error('Batch rate limit reached');
        }

        const senderInfo = await getNextSender();
        if (!senderInfo) {
            throw new Error('No sender accounts available');
        }

        const senderCount = await RateLimitService.getHourlyCount('sender', senderInfo.user);
        if (senderCount >= env.MAX_EMAILS_PER_HOUR_PER_SENDER) {
            const retryDelay = RateLimitService.getDelayUntilNextHour();
            logger.warn(`Sender rate limit reached for ${senderInfo.user}. Rescheduling in ${retryDelay}ms`);
            await job.moveToDelayed(Date.now() + retryDelay, job.token);
            throw new Error('Sender rate limit reached');
        }

        await RateLimitService.incrementAndGet('global', 'system');
        await RateLimitService.incrementAndGet('batch', email.batchId);
        await RateLimitService.incrementAndGet('sender', senderInfo.user);

        try {
            await delay(email.batch.delayBetweenEmails);

            await sendMail(email.toEmail, email.subject, email.body, senderInfo);

            await prisma.email.update({
                where: { id: emailId },
                data: {
                    status: 'sent',
                    sentAt: new Date(),
                },
            });

            logger.info(`Email ${emailId} sent successfully via ${senderInfo.user}`);
        } catch (error) {
            await RateLimitService.decrement('global', 'system');
            await RateLimitService.decrement('batch', email.batchId);
            await RateLimitService.decrement('sender', senderInfo.user);
            throw error;
        }
    },
    {
        connection: redisConnection as any,
        concurrency: env.WORKER_CONCURRENCY,
    }
);

emailWorker.on('failed', (job, err) => {
    logger.error(`Job ${job?.id} failed: ${err.message}`);
});

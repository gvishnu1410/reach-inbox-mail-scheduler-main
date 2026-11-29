import { Router } from 'express';
import prisma from '../config/db.js';
import { emailQueue } from '../queues/email.queue.js';
import { z } from 'zod';

const router = Router();

const scheduleSchema = z.object({
    userEmail: z.string().email(),
    startTime: z.string().transform((val) => new Date(val)),
    delayBetweenEmails: z.number().min(0).default(2000),
    hourlyLimit: z.number().min(1).default(50),
    emails: z.array(z.object({
        to: z.string().email(),
        subject: z.string(),
        body: z.string(),
    })),
});

router.post('/schedule', async (req, res) => {
    try {
        const { userEmail, startTime, delayBetweenEmails, hourlyLimit, emails } = scheduleSchema.parse(req.body);

        const batch = await prisma.emailBatch.create({
            data: {
                userEmail,
                startTime,
                delayBetweenEmails,
                hourlyLimit,
                status: 'scheduled'
            },
        });

        const emailRecords = await Promise.all(
            emails.map((email) =>
                prisma.email.create({
                    data: {
                        userEmail,
                        batchId: batch.id,
                        toEmail: email.to,
                        subject: email.subject,
                        body: email.body,
                        scheduledAt: startTime,
                        idempotencyKey: `${batch.id}_${email.to}`,
                    },
                })
            )
        );

        const now = Date.now();
        await Promise.all(
            emailRecords.map((email) =>
                emailQueue.add(
                    'send-email',
                    { emailId: email.id },
                    {
                        jobId: email.id,
                        delay: Math.max(0, email.scheduledAt.getTime() - now)
                    }
                )
            )
        );

        res.status(201).json({ batchId: batch.id });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

router.get('/emails', async (req, res) => {
    try {
        const { status, userEmail } = req.query;

        if (!userEmail) {
            return res.status(400).json({ error: 'userEmail is required' });
        }

        const emails = await prisma.email.findMany({
            where: {
                userEmail: userEmail as string,
                ...(status ? { status: status as any } : {})
            },
            orderBy: { scheduledAt: 'desc' },
        });
        res.json(emails);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;

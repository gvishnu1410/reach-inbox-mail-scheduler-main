import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { redisConnection } from '../config/redis.js';

const usersString = env.SMTP_USERS || "";
const passesString = env.SMTP_PASSES || "";

const users = usersString.split(',').filter(u => u.length > 0);
const passes = passesString.split(',').filter(p => p.length > 0);

const transporters = users.map((user: string, i: number) => {
    return nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT),
        secure: false,
        auth: {
            user: user.trim(),
            pass: passes[i]?.trim() || passes[0]?.trim() || "",
        },
    });
});

export const getNextSender = async () => {
    if (users.length === 0) return null;

    const key = 'email-scheduler:sender-index';
    const nextIndex = await redisConnection.incr(key);
    const index = (nextIndex - 1) % users.length;

    return {
        user: users[index]?.trim() || "",
        transporter: transporters[index]
    };
};

export const sendMail = async (to: string, subject: string, body: string, senderOverride?: { user: string, transporter: any }) => {
    if (transporters.length === 0) {
        throw new Error('No SMTP transporters configured. Please set SMTP_USERS and SMTP_PASSES.');
    }

    const { user, transporter } = senderOverride || await getNextSender() || { user: users[0], transporter: transporters[0] };

    if (!transporter || !user) {
        throw new Error(`SMTP transporter is undefined`);
    }

    logger.info(`Using sender: ${user} for email to ${to}`);

    const info = await transporter.sendMail({
        from: `"ReachInbox Support" <${user}>`,
        to,
        subject,
        html: body,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
        logger.info(`📧 Ethereal Preview URL: ${previewUrl}`);
    }

    return info;
};

import { emailQueue } from './src/queues/email.queue.js';
import prisma from './src/config/db.js';

async function reset() {
    try {
        console.log('Draining queue...');
        await emailQueue.drain(true);
        console.log('Queue drained.');

        await prisma.email.updateMany({
            where: { status: 'pending' },
            data: { status: 'failed' }
        });
        console.log('Database pending emails marked as failed.');

    } catch (error) {
        console.error('Reset failed:', error);
    } finally {
        await prisma.$disconnect();
        process.exit(0);
    }
}

reset();

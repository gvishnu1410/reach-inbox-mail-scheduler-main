import prisma from './src/config/db.js';
import { emailQueue } from './src/queues/email.queue.js';

async function verifyPersistence() {
    console.log('--- PERSISTENCE VERIFICATION ---');

    const pendingCount = await prisma.email.count({ where: { status: 'pending' } });
    console.log(`Pending emails in DB: ${pendingCount}`);

    const jobCount = await emailQueue.getJobCounts();
    console.log('BullMQ Job Counts:', JSON.stringify(jobCount, null, 2));

    if (pendingCount > 0 && (jobCount.delayed > 0 || jobCount.waiting > 0)) {
        console.log('✅ Persistence check passed: Jobs are present in Queue and DB.');
    } else {
        console.log('❌ Persistence check failed or no jobs scheduled.');
    }

    process.exit(0);
}

verifyPersistence().catch(console.error);

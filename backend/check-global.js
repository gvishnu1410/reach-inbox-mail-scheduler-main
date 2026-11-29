import prisma from './src/config/db.js';

async function check() {
    try {
        const emails = await prisma.email.findMany({
            where: { status: 'sent' },
            orderBy: { sentAt: 'desc' },
            take: 10
        });

        console.log(`RECENT_SENT_EMAILS:`);
        emails.forEach((e, i) => {
            console.log(`${i + 1}. To: ${e.toEmail} | Batch: ${e.batchId.substring(0, 8)} | SentAt: ${e.sentAt.toISOString()}`);
        });

        const pending = await prisma.email.findMany({
            where: { status: 'pending' },
            orderBy: { scheduledAt: 'asc' },
            take: 10
        });

        if (pending.length > 0) {
            console.log(`\nRECENT_PENDING_EMAILS:`);
            pending.forEach((e, i) => {
                console.log(`${i + 1}. To: ${e.toEmail} | Batch: ${e.batchId.substring(0, 8)} | Scheduled: ${e.scheduledAt.toISOString()}`);
            });
        }
    } catch (error) {
        console.error('Error checking emails:', error);
    } finally {
        await prisma.$disconnect();
        process.exit(0);
    }
}

check();

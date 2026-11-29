import prisma from './src/config/db.js';

async function check() {
    try {
        const emails = await prisma.email.findMany({
            where: { batchId: 'b27338f2-47cc-4c15-a0c0-6f3cf586ee48' },
            orderBy: { toEmail: 'asc' }
        });

        console.log(`TOTAL_EMAILS: ${emails.length}`);
        emails.forEach((e, i) => {
            console.log(`EMAIL_${i + 1}: ${e.toEmail} | STATUS: ${e.status} | SENT_AT: ${e.sentAt ? e.sentAt.toISOString() : 'PENDING'}`);
        });
    } catch (error) {
        console.error('Error checking batch:', error);
    } finally {
        await prisma.$disconnect();
        process.exit(0);
    }
}

check();

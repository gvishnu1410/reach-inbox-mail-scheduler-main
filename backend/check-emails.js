import prisma from './src/config/db.js';

async function check() {
    try {
        const allEmails = await prisma.email.findMany({
            orderBy: { scheduledAt: 'desc' }
        });

        console.log(`--- Total Emails in DB: ${allEmails.length} ---`);
        allEmails.forEach(e => {
            console.log(`[${e.status.toUpperCase()}] To: ${e.toEmail} | Subject: ${e.subject} | Scheduled: ${e.scheduledAt.toISOString()} | SentAt: ${e.sentAt ? e.sentAt.toISOString() : 'N/A'}`);
        });

    } catch (error) {
        console.error('Error checking emails:', error);
    } finally {
        await prisma.$disconnect();
    }
}

check();

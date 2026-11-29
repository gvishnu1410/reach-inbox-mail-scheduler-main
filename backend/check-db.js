import prisma from './src/config/db.js';

async function checkLatest() {
    const latest = await prisma.email.findMany({
        orderBy: { id: 'desc' },
        take: 10,
        include: { batch: true }
    });

    console.log('--- LATEST 10 EMAILS ---');
    latest.forEach(e => {
        console.log(`To: ${e.toEmail}`);
        console.log(`Status: ${e.status}`);
        console.log(`Sent At: ${e.sentAt}`);
        console.log(`Batch ID: ${e.batchId}`);
        console.log(`Batch StartTime: ${e.batch.startTime}`);
        console.log('------------------');
    });

    process.exit(0);
}


checkLatest();

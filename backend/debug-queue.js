import { Queue } from 'bullmq';
import { redisConnection } from './src/config/redis.js';
async function debug() {
    const queue = new Queue('email-queue', { connection: redisConnection });
    const [waiting, active, delayed, failed, completed] = await Promise.all([
        queue.getWaitingCount(),
        queue.getActiveCount(),
        queue.getDelayedCount(),
        queue.getFailedCount(),
        queue.getCompletedCount(),
    ]);
    console.log('--- Queue Status ---');
    console.log(`Waiting:   ${waiting}`);
    console.log(`Active:    ${active}`);
    console.log(`Delayed:   ${delayed}`);
    console.log(`Failed:    ${failed}`);
    console.log(`Completed: ${completed}`);
    if (waiting > 0) {
        const jobs = await queue.getWaiting(0, 5);
        console.log('\n--- Sample Waiting Jobs ---');
        jobs.forEach(j => console.log(`Job ${j.id}: ${JSON.stringify(j.data)}`));
    }
    if (failed > 0) {
        const jobs = await queue.getFailed(0, 5);
        console.log('\n--- Sample Failed Jobs ---');
        jobs.forEach(j => console.log(`Job ${j.id}: ${j.failedReason}`));
    }
    process.exit(0);
}
debug();
//# sourceMappingURL=debug-queue.js.map
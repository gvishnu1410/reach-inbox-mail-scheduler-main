import { redisConnection } from './src/config/redis.js';
async function clear() {
    const keys = await redisConnection.keys('rate:global:*');
    if (keys.length > 0) {
        console.log(`Clearing ${keys.length} rate limit keys...`);
        await redisConnection.del(...keys);
        console.log('✅ Rate limits cleared.');
    }
    else {
        console.log('No rate limit keys found.');
    }
    process.exit(0);
}
clear();
//# sourceMappingURL=clear-rate-limit.js.map
import { redisConnection } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export const RateLimitService = {
    getCurrentWindowKey(prefix: string, identifier: string): string {
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const hour = now.getUTCHours();
        return `rate:${prefix}:${identifier}:${date}-${hour}`;
    },

    async getHourlyCount(prefix: string, identifier: string): Promise<number> {
        const key = this.getCurrentWindowKey(prefix, identifier);
        const count = await redisConnection.get(key);
        return count ? parseInt(count, 10) : 0;
    },

    async incrementAndGet(prefix: string, identifier: string): Promise<number> {
        const key = this.getCurrentWindowKey(prefix, identifier);

        const [[err, count]] = await redisConnection.multi()
            .incr(key)
            .expire(key, 7200)
            .exec() as any;

        if (err) throw err;
        return parseInt(count, 10);
    },

    async decrement(prefix: string, identifier: string): Promise<void> {
        const key = this.getCurrentWindowKey(prefix, identifier);
        await redisConnection.decr(key);
    },

    getDelayUntilNextHour(): number {
        const now = new Date();
        const nextHour = new Date(now);
        nextHour.setUTCHours(now.getUTCHours() + 1, 0, 0, 0);
        return nextHour.getTime() - now.getTime();
    }
};

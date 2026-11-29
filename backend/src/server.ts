import { createApp } from './app.js';
import { env } from './config/env.js';
import { emailWorker } from './workers/email.worker.js';

const app = createApp();
console.log('Email Worker initialized:', emailWorker.name);

app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
});

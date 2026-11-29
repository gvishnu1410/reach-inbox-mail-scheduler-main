import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
    console.log('Testing SMTP with credentials from .env...');
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    try {
        const info = await transporter.sendMail({
            from: `"Test" <${process.env.SMTP_USER}>`,
            to: 'test@example.com',
            subject: 'SMTP Test',
            text: 'Hello from ReachInbox test script',
        });
        console.log('✅ SMTP Success! Message ID:', info.messageId);
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error('❌ SMTP Failed:', error.message);
        console.log('Generating temporary Ethereal account...');

        const testAccount = await nodemailer.createTestAccount();
        const testTransporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });

        try {
            const info = await testTransporter.sendMail({
                from: '"ReachInbox Test" <test@example.com>',
                to: 'test@example.com',
                subject: 'Ethereal Test',
                text: 'Hello from generated Ethereal account',
            });
            console.log('✅ Temporary SMTP Success! Message ID:', info.messageId);
            console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
            console.log('--- UPDATED CREDENTIALS ---');
            console.log(`SMTP_USER="${testAccount.user}"`);
            console.log(`SMTP_PASS="${testAccount.pass}"`);
        } catch (innerError) {
            console.error('❌ Even temporary SMTP failed:', innerError.message);
        }
    }
}

test();

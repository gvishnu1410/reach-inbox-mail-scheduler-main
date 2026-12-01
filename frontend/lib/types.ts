export type EmailStatus = 'pending' | 'scheduled' | 'sent' | 'failed';

export interface EmailRecord {
    id: string;
    toEmail: string;
    subject: string;
    body: string;
    status: EmailStatus;
    scheduledAt: string;
    sentAt?: string;
    createdAt: string;
}

export interface CSVEmail {
    to: string;
    subject: string;
    body: string;
}

export interface SchedulePayload {
    userEmail: string;
    startTime: string;
    delayBetweenEmails: number;
    hourlyLimit: number;
    emails: {
        to: string;
        subject: string;
        body: string;
    }[];
}

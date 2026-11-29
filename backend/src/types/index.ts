export type BatchStatus = 'scheduled' | 'completed';
export type EmailStatus = 'pending' | 'sent';

export interface EmailJobData {
    emailId: string;
}

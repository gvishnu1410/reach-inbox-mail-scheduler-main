import axios from 'axios';
import { SchedulePayload, EmailRecord } from './types';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

export const scheduleEmails = async (payload: SchedulePayload) => {
    const response = await api.post('/schedule', payload);
    return response.data;
};

export const getEmails = async (userEmail: string, status?: string): Promise<EmailRecord[]> => {
    const response = await api.get('/emails', { params: { userEmail, status } });
    return response.data;
};

export default api;

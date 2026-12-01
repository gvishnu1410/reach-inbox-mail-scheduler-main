"use client";

import React, { useState, useEffect } from 'react';
import { parseEmailsCSV } from '@/lib/csv';
import { CSVEmail } from '@/lib/types';
import { scheduleEmails } from '@/lib/api';
import Button from './Button';
import { X, Upload, Send, Calendar, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

import { useSession } from 'next-auth/react';

interface ComposeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ComposeModal({ isOpen, onClose, onSuccess }: ComposeModalProps) {
    const { data: session } = useSession();
    const [file, setFile] = useState<File | null>(null);
    const [emails, setEmails] = useState<CSVEmail[]>([]);
    const [startTime, setStartTime] = useState<string>('');
    const [subject, setSubject] = useState<string>('');
    const [body, setBody] = useState<string>('');
    const [delay, setDelay] = useState<number>(Number(process.env.NEXT_PUBLIC_DEFAULT_DELAY) || 2000);
    const [hourlyLimit, setHourlyLimit] = useState<number>(Number(process.env.NEXT_PUBLIC_DEFAULT_HOURLY_LIMIT) || 50);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);


    useEffect(() => {
        if (isOpen) {
            setFile(null);
            setEmails([]);
            setStartTime('');
            setSubject('');
            setBody('');
            setDelay(Number(process.env.NEXT_PUBLIC_DEFAULT_DELAY) || 2000);
            setHourlyLimit(Number(process.env.NEXT_PUBLIC_DEFAULT_HOURLY_LIMIT) || 50);
            setError(null);
        }
    }, [isOpen]);

    if (!isOpen) return null;


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            try {
                const parsedRows = await parseEmailsCSV(selectedFile);
                if (parsedRows.length === 0) {
                    setError("No valid email addresses found in the file.");
                } else {
                    setEmails(parsedRows);
                    setError(null);
                }
            } catch (err) {
                setError("Failed to parse file. Please check the format.");
            }
        }
    };

    const clearFile = () => {
        setFile(null);
        setEmails([]);
        setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!startTime || !subject || !body || emails.length === 0 || !session?.user?.email) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const finalEmails = emails.map(email => ({
                to: email.to,
                subject: subject || email.subject,
                body: body || email.body
            }));

            await scheduleEmails({
                userEmail: session.user.email,
                startTime: new Date(startTime).toISOString(),
                delayBetweenEmails: delay,
                hourlyLimit: hourlyLimit,
                emails: finalEmails,
            });
            onSuccess();
            onClose();
        } catch (err: any) {
            const rawError = err.response?.data?.error || err.message;

            try {
                const parsed = JSON.parse(rawError);
                if (Array.isArray(parsed) && parsed[0]?.message) {
                    const issue = parsed[0];
                    if (issue.path?.[0] === 'emails' && typeof issue.path?.[1] === 'number') {
                        const emailIdx = issue.path[1];
                        const emailAddress = emails[emailIdx]?.to || "Unknown";
                        setError(`Invalid email detected in list: "${emailAddress}". Please check your file.`);
                    } else {
                        setError(issue.message);
                    }
                } else {
                    setError(rawError);
                }
            } catch {
                setError(rawError || "Failed to schedule emails. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>

            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-gray-900">Compose Outreach</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Subject</label>
                            <input
                                type="text"
                                placeholder="Email subject..."
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                required
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Message Body</label>
                            <textarea
                                placeholder="Type your message here..."
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                required
                                rows={4}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm resize-none"
                            ></textarea>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Recipients (CSV or TXT)</label>
                        <div className={cn(
                            "border-2 border-dashed rounded-2xl p-5 transition-colors text-center relative",
                            file ? "border-blue-200 bg-blue-50" : "border-gray-200 hover:border-blue-400"
                        )}>
                            {!file ? (
                                <>
                                    <input
                                        type="file"
                                        accept=".csv,.txt"
                                        onChange={handleFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    <div className="flex flex-col items-center">
                                        <Upload className="mb-2 text-gray-400" size={24} />
                                        <p className="text-[10px] font-bold text-gray-600 leading-tight">
                                            Upload recipients list
                                        </p>
                                        <p className="text-[10px] text-gray-400 mt-1">Accepts CSV and TXT</p>
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Upload className="text-blue-600" size={16} />
                                        <span className="text-xs font-bold text-blue-700 truncate max-w-[200px]">{file.name}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={clearFile}
                                        className="text-[10px] text-red-500 font-bold hover:underline"
                                    >
                                        Remove file
                                    </button>
                                </div>
                            )}
                        </div>
                        {emails.length > 0 && (
                            <p className="text-[10px] text-green-600 font-black uppercase tracking-tighter bg-green-50 px-2 py-1 rounded-md inline-block">
                                ✓ {emails.length} leads detected successfully
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Start Time</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                <input
                                    type="datetime-local"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    required
                                    className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-bold"
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 text-[10px] rounded-xl border border-red-100 font-bold">
                            <AlertCircle size={12} />
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={onClose} className="flex-1 rounded-xl h-12 font-bold text-sm">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 gap-2 rounded-xl h-12 bg-[#2563eb] border-0 hover:bg-blue-700 font-bold text-sm text-white shadow-lg shadow-blue-200"
                            disabled={isSubmitting || !startTime || !subject || !body || emails.length === 0}
                        >
                            <Send size={16} />
                            {isSubmitting ? "Scheduling..." : "Schedule Campaign"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

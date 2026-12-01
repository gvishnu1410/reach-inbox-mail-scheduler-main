"use client";

import { CheckCircle2, Clock, Send, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmailRecord } from "@/lib/types";

interface EmailTableProps {
    emails: EmailRecord[];
    loading?: boolean;
    activeTab?: 'scheduled' | 'sent';
}

export default function EmailTable({ emails, loading, activeTab }: EmailTableProps) {
    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'sent':
                return { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', label: 'Sent' };
            case 'failed':
                return { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Failed' };
            case 'scheduled':
                return { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Queued' };
            default:
                return { icon: Clock, color: 'text-gray-400', bg: 'bg-gray-50', label: 'Pending' };
        }
    };

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 w-full bg-gray-100 animate-pulse rounded-2xl" />
                ))}
            </div>
        );
    }

    const isSentTab = emails.some(e => e.status === 'sent' || e.status === 'failed');

    if (emails.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-100 rounded-[32px] bg-slate-50/30">
                <Send className="text-blue-500/20 mb-4" size={64} strokeWidth={2} />
                <h3 className="text-xl font-bold text-[#0f172a] mb-2">
                    {activeTab === 'sent' ? "No sent emails yet" : "No scheduled campaigns"}
                </h3>
                <p className="text-[#64748b] text-sm font-medium max-w-[280px] mx-auto">
                    {activeTab === 'sent'
                        ? "Emails will appear here once they've been successfully delivered."
                        : "Click 'Compose New Email' to schedule your first campaign."}
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-slate-50">
                        <th className="text-left py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Recipient</th>
                        <th className="text-left py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Subject</th>
                        <th className="text-left py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                            {isSentTab ? "Sent At" : "Scheduled For"}
                        </th>
                        <th className="text-left py-4 px-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {emails.map((email) => {
                        const config = getStatusConfig(email.status);
                        const displayDate = isSentTab ? (email.sentAt || email.scheduledAt) : email.scheduledAt;

                        return (
                            <tr key={email.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="py-5 px-6">
                                    <div className="font-bold text-[#0f172a] text-sm">{email.toEmail}</div>
                                </td>
                                <td className="py-5 px-6">
                                    <div className="text-slate-600 font-medium text-sm truncate max-w-[300px]">{email.subject}</div>
                                </td>
                                <td className="py-5 px-6">
                                    <div className="text-xs text-slate-400 font-bold">
                                        {new Date(displayDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                    </div>
                                </td>
                                <td className="py-5 px-6">
                                    <div className={cn(
                                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border",
                                        config.bg,
                                        config.color,
                                        config.color.replace('text-', 'border-').replace('-600', '-100')
                                    )}>
                                        <config.icon size={12} strokeWidth={2.5} />
                                        {config.label}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

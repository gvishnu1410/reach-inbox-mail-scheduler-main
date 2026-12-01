"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Button from "@/components/Button";
import ComposeModal from "@/components/ComposeModal";
import EmailTable from "@/components/EmailTable";
import { Plus, LayoutGrid, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { getEmails } from "@/lib/api";
import { EmailRecord } from "@/lib/types";

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'scheduled' | 'sent'>('scheduled');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [emails, setEmails] = useState<EmailRecord[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    const fetchEmails = async () => {
        if (!session?.user?.email) return;
        setLoading(true);
        try {
            const data = await getEmails(session.user.email, activeTab === 'sent' ? 'sent' : 'pending');
            setEmails(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (status === "authenticated") {
            fetchEmails();
        }
    }, [status, activeTab]);

    if (status === "loading") return null;

    return (
        <div className="min-h-screen bg-[#F8F9FA] text-[#000000] font-sans">
            <Header />

            <div className="h-28 w-full" />

            <main className="relative pb-20 px-6 max-w-7xl mx-auto flex flex-col gap-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-bold text-[#0f172a] tracking-tight">Your Campaigns</h1>
                        <p className="text-[#64748b] text-base font-medium">Monitor and manage your outreach efforts</p>
                    </div>

                    <Button onClick={() => setIsModalOpen(true)} className="gap-2 shadow-xl shadow-blue-200/40 px-8 h-12 w-fit bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl transition-all">
                        <Plus size={20} strokeWidth={2.5} />
                        <span className="font-semibold">Compose New Email</span>
                    </Button>
                </div>

                <div className="bg-[#ffffff] p-1.5 rounded-2xl border border-slate-200 flex flex-wrap gap-2 w-fit shadow-sm">
                    <button
                        onClick={() => setActiveTab('scheduled')}
                        className={cn(
                            "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
                            activeTab === 'scheduled'
                                ? "bg-[#2563eb] text-white shadow-md shadow-blue-400/20"
                                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                        )}
                    >
                        <LayoutGrid size={18} strokeWidth={2} />
                        Scheduled Emails
                    </button>
                    <button
                        onClick={() => setActiveTab('sent')}
                        className={cn(
                            "flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
                            activeTab === 'sent'
                                ? "bg-[#2563eb] text-white shadow-md shadow-blue-400/20"
                                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                        )}
                    >
                        <CheckCircle size={18} strokeWidth={2} />
                        Sent Emails
                    </button>
                </div>

                <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                    <EmailTable
                        emails={emails.filter(e => activeTab === 'sent' ? (e.status === 'sent' || e.status === 'failed') : (e.status === 'scheduled' || e.status === 'pending'))}
                        loading={loading}
                        activeTab={activeTab}
                    />
                </div>
            </main>

            <ComposeModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchEmails}
            />
        </div>
    );
}

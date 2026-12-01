"use client";

import { useSession, signOut } from "next-auth/react";
import Image from "next/image";
import Button from "./Button";
import { LogOut, Mail } from "lucide-react";

export default function Header() {
    const { data: session } = useSession();

    if (!session) return null;

    return (
        <header className="fixed top-0 left-0 right-0 h-20 bg-white border-b border-slate-100 z-[1000] px-6 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
                <span className="font-bold text-2xl tracking-tight text-[#0f172a]">ReachInbox</span>
            </div>

            <div className="flex items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-3 border-r border-slate-100 pr-4 sm:pr-6">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-slate-50 flex-shrink-0">
                        {session.user?.image ? (
                            <Image src={session.user.image} alt="User Avatar" width={40} height={40} className="object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#64748b] font-bold bg-slate-100">
                                {session.user?.name?.[0]}
                            </div>
                        )}
                    </div>
                    <div className="hidden md:flex flex-col">
                        <span className="font-bold text-[#0f172a] text-sm leading-none">{session.user?.name}</span>
                        <span className="text-[10px] font-medium text-[#64748b] mt-1 truncate max-w-[150px]">{session.user?.email}</span>
                    </div>
                </div>

                <Button variant="ghost" size="sm" onClick={() => signOut()} className="text-[#64748b] hover:text-red-600 hover:bg-red-50 rounded-xl transition-all h-10 px-4 group">
                    <LogOut size={18} className="mr-2" />
                    <span className="font-bold text-sm">Logout</span>
                </Button>
            </div>
        </header>
    );
}

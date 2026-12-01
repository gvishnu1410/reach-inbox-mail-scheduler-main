"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Button from "@/components/Button";
import { Mail, ShieldCheck } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "authenticated") {
            router.push("/dashboard");
        }
    }, [status, router]);

    if (status === "loading") {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            <div className="hidden lg:flex flex-col items-center justify-center bg-blue-600 text-white p-12 relative overflow-hidden">
                <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-50"></div>
                <div className="absolute bottom-[20%] left-[-10%] w-64 h-64 bg-blue-400 rounded-full blur-3xl opacity-50"></div>

                <div className="relative z-10 max-w-md text-center">
                    <h1 className="text-4xl font-extrabold mb-4 tracking-tight">The Future of Email Scheduling</h1>
                    <p className="text-blue-100 text-lg">
                        Reliable, persistent, and intelligent. Schedule your outreach with absolute confidence.
                    </p>
                </div>
            </div>

            <div className="flex flex-col items-center justify-center p-8 bg-white">
                <div className="w-full max-w-sm space-y-8">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                        <p className="text-gray-500">Sign in to manage your email outreach</p>
                    </div>

                    <div className="space-y-4">
                        <Button
                            onClick={() => signIn("google")}
                            variant="outline"
                            className="w-full py-6 flex items-center justify-center gap-3 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 shadow-sm"
                        >
                            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                            Sign in with Google
                        </Button>
                    </div>

                    <div className="pt-8 border-t border-gray-100 mt-12">
                        <div className="flex items-center gap-2 justify-center text-sm text-gray-400">
                            <ShieldCheck size={16} />
                            <span>Secure, encrypted OAuth authentication</span>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
}

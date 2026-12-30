"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Loader2, LockKeyhole } from "lucide-react";
import { loginAdmin, type LoginState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeAdminPath } from "@/lib/safe-redirect";

export default function LoginPage() {
    const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAdmin, null);
    const searchParams = useSearchParams();
    const next = safeAdminPath(searchParams.get("next")) ?? "/admin/dashboard";

    return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
            <div className="w-full max-w-sm">
                <div className="mb-6 flex flex-col items-center text-center">
                    <Image
                        src="/brand/logo-mawar-lengkap.png"
                        alt="HWest Florist"
                        width={860}
                        height={568}
                        priority
                        className="h-auto w-40 object-contain"
                    />
                    <h1 className="mt-3 text-2xl font-bold">Masuk admin</h1>
                </div>

                <form action={formAction} className="surface-card p-5 md:p-6">
                    <Label htmlFor="password">Password admin</Label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        autoFocus
                        aria-invalid={Boolean(state?.error)}
                        placeholder="Masukkan password"
                    />
                    {state?.error && (
                        <p role="alert" className="mt-3 rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                            {state.error}
                        </p>
                    )}
                    <input type="hidden" name="next" value={next} />
                    <Button type="submit" className="mt-4 w-full" size="lg" disabled={pending}>
                        {pending ? <Loader2 className="size-5 animate-spin" /> : <LockKeyhole className="size-5" />}
                        {pending ? "Memeriksa…" : "Masuk"}
                    </Button>
                    <p className="mt-4 text-center text-sm text-subtle">
                        Halaman ini khusus pengelola toko.
                    </p>
                </form>
            </div>
        </div>
    );
}
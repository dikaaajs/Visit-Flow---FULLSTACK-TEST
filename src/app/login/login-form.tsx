"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: String(formData.get("email")).trim().toLowerCase(),
      password: String(formData.get("password")),
      redirect: false,
    });
    setLoading(false);
    if (result?.error) {
      setError("Email atau password salah, atau akun sedang dinonaktifkan.");
      return;
    }
    window.location.assign("/dashboard");
  }

  return <main className="grid min-h-screen place-items-center px-5 py-12">
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
      <Link href="/" className="text-lg font-bold">visit<span className="text-blue-600">flow</span></Link>
      <p className="mt-8 text-sm font-semibold text-blue-600">WELCOME BACK</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Sign in to your account</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">Access is provided by your administrator. Public registration is disabled.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <label className="block text-sm font-medium text-slate-700">Email<Input name="email" type="email" autoComplete="email" placeholder="you@company.com" className="mt-2" required /></label>
        <label className="block text-sm font-medium text-slate-700">Password<Input name="password" type="password" autoComplete="current-password" placeholder="Enter your password" className="mt-2" required /></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <Button type="submit" disabled={loading} className="h-12 w-full">{loading ? "Signing in..." : "Sign in"}</Button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400"><Link href="/" className="hover:text-blue-600">Back to home</Link></p>
    </div>
  </main>;
}

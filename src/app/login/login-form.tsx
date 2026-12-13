"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    const formData = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        email: String(formData.get("email")).trim().toLowerCase(),
        password: String(formData.get("password")),
        redirect: false,
      });
      if (result?.error) {
        setError("Email atau password salah, atau akun sedang dinonaktifkan.");
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setError("Tidak dapat masuk saat ini. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-muted/30 px-5 py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link href="/" className="text-xl font-bold tracking-tight">visit<span className="text-primary">flow</span></Link>
        </div>
        <Card>
          <CardHeader className="space-y-2">
            <p className="text-sm font-medium text-primary">WELCOME BACK</p>
            <CardTitle className="text-2xl">Sign in to your account</CardTitle>
            <CardDescription>Access is provided by your administrator. Public registration is disabled.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2"><Label htmlFor="login-email">Email</Label><Input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required /></div>
              <div className="space-y-2"><Label htmlFor="login-password">Password</Label><Input id="login-password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required /></div>
              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full">{loading ? "Signing in..." : "Sign in"}</Button>
            </form>
          </CardContent>
        </Card>
        <div className="text-center"><Button asChild variant="link" size="sm"><Link href="/">Back to home</Link></Button></div>
      </div>
    </main>
  );
}

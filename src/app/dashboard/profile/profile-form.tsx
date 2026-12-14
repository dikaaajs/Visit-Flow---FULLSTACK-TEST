"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type Profile = { id: string; name: string; email: string; phone: string; image: string | null };

export function ProfileForm({ user }: { user: Profile }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [image, setImage] = useState(user.image);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, phone }) });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to update profile.");
        return;
      }
      toast.success("Profile details updated.");
      router.refresh();
    } catch {
      toast.error("Unable to update profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadAvatar(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      const response = await fetch(`/api/users/${user.id}/avatar`, { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to upload photo.");
        return;
      }
      setImage(result.data.image);
      toast.success("Profile photo updated.");
      router.refresh();
    } catch {
      toast.error("Unable to upload photo. Please try again.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function removeAvatar() {
    setBusy(true);
    try {
      const response = await fetch(`/api/users/${user.id}/avatar`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to remove photo.");
        return;
      }
      setImage(null);
      toast.success("Profile photo removed.");
      router.refresh();
    } catch {
      toast.error("Unable to remove photo. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(`/api/users/${user.id}/password`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password updated successfully.");
    } catch {
      toast.error("Unable to update password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-wrap items-center gap-5">
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-2xl font-semibold text-muted-foreground">
          {image ? <Image src={image} alt="Profile photo" width={80} height={80} unoptimized className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h2 className="font-semibold">Profile photo</h2>
          <p className="mt-1 text-sm text-muted-foreground">JPG, PNG, or WebP. Maximum 2 MB.</p>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event => void uploadAvatar(event.target.files?.[0])} />
          <div className="mt-3 flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>Upload photo</Button>
            {image && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void removeAvatar()}>Remove</Button>}
          </div>
        </div>
      </section>

      <Separator />
      <form onSubmit={saveProfile} className="space-y-4">
        <div><h2 className="font-semibold">Personal information</h2><p className="mt-1 text-sm text-muted-foreground">Manage the name, email, and contact number associated with your account.</p></div>
        <div className="space-y-2"><Label htmlFor="profile-name">Full name</Label><Input id="profile-name" value={name} onChange={e => setName(e.target.value)} minLength={2} maxLength={100} required /></div>
        <div className="space-y-2"><Label htmlFor="profile-email">Email address</Label><Input id="profile-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="profile-phone">Phone / WhatsApp</Label><Input id="profile-phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+62 812-3456-7890" /></div>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save profile"}</Button>
      </form>

      <Separator />
      <form onSubmit={changePassword} className="space-y-4">
        <div><h2 className="font-semibold">Change password</h2><p className="mt-1 text-sm text-muted-foreground">Use a strong password with at least 8 characters.</p></div>
        <div className="space-y-2"><Label htmlFor="current-password">Current password</Label><Input id="current-password" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required autoComplete="current-password" /></div>
        <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={8} maxLength={72} autoComplete="new-password" /></div>
        <Button type="submit" variant="outline" disabled={busy}>{busy ? "Updating..." : "Update password"}</Button>
      </form>
    </div>
  );
}

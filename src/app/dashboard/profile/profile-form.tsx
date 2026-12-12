"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type Profile = { id:string; name:string; email:string; image:string|null };

export function ProfileForm({ user }: { user:Profile }) {
  const router=useRouter();
  const fileRef=useRef<HTMLInputElement>(null);
  const [name,setName]=useState(user.name);
  const [email,setEmail]=useState(user.email);
  const [image,setImage]=useState(user.image);
  const [currentPassword,setCurrentPassword]=useState("");
  const [newPassword,setNewPassword]=useState("");
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);

  async function saveProfile(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setError("");setMessage("");
    const response=await fetch(`/api/users/${user.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email})});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to update profile.");return;}
    setMessage("Profile details updated.");router.refresh();
  }
  async function uploadAvatar(file?:File) {
    if(!file)return;setBusy(true);setError("");setMessage("");
    const form=new FormData();form.set("file",file);
    const response=await fetch(`/api/users/${user.id}/avatar`,{method:"POST",body:form});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to upload photo.");return;}
    setImage(result.data.image);setMessage("Profile photo updated.");router.refresh();
  }
  async function removeAvatar() {
    setBusy(true);setError("");setMessage("");
    const response=await fetch(`/api/users/${user.id}/avatar`,{method:"DELETE"});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to remove photo.");return;}
    setImage(null);setMessage("Profile photo removed.");router.refresh();
  }
  async function changePassword(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setError("");setMessage("");
    const response=await fetch(`/api/users/${user.id}/password`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({currentPassword,newPassword})});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to update password.");return;}
    setCurrentPassword("");setNewPassword("");setMessage("Password updated successfully.");
  }
  return <div className="space-y-8">
    <section className="flex flex-wrap items-center gap-5">
      <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-blue-50 text-2xl font-bold text-blue-700">
        {image?<Image src={image} alt="Profile photo" width={80} height={80} unoptimized className="h-full w-full object-cover"/>:name.slice(0,1).toUpperCase()}
      </div>
      <div><h2 className="font-semibold">Profile photo</h2><p className="mt-1 text-sm text-slate-500">JPG, PNG, or WebP. Maximum 2 MB.</p><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={event=>void uploadAvatar(event.target.files?.[0])}/><div className="mt-3 flex gap-2"><button type="button" disabled={busy} onClick={()=>fileRef.current?.click()} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50">Upload photo</button>{image&&<button type="button" disabled={busy} onClick={()=>void removeAvatar()} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Remove</button>}</div></div>
    </section>
    <form onSubmit={saveProfile} className="space-y-4 border-t border-slate-100 pt-7">
      <h2 className="font-semibold">Personal information</h2>
      <label className="block text-sm font-medium">Full name<input value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={100} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
      <label className="block text-sm font-medium">Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
      <button disabled={busy} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">Save profile</button>
    </form>
    <form onSubmit={changePassword} className="space-y-4 border-t border-slate-100 pt-7">
      <h2 className="font-semibold">Change password</h2>
      <label className="block text-sm font-medium">Current password<input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} required autoComplete="current-password" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
      <label className="block text-sm font-medium">New password<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required minLength={8} maxLength={72} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
      <button disabled={busy} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold disabled:opacity-60">Update password</button>
    </form>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
  </div>;
}

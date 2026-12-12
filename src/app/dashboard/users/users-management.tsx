"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type UserRow={id:string;name:string;email:string;role:"ADMIN"|"MANAGER"|"SALES";isActive:boolean;image:string|null};
export function UsersManagement({initialUsers}:{initialUsers:UserRow[]}) {
  const [users,setUsers]=useState(initialUsers);
  const [search,setSearch]=useState("");
  const [showCreate,setShowCreate]=useState(false);
  const [error,setError]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const visible=useMemo(()=>users.filter(user=>`${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())),[users,search]);

  async function createUser(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();const formElement=event.currentTarget;setBusy(true);setError("");setMessage("");
    const form=new FormData(formElement);
    const response=await fetch("/api/users",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:form.get("name"),email:form.get("email"),password:form.get("password"),role:form.get("role")})});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to create account.");return;}
    setUsers(current=>[result.data,...current]);setMessage("Account created.");setShowCreate(false);formElement.reset();
  }
  async function updateUser(user:UserRow,patch:Partial<Pick<UserRow,"role"|"isActive">>) {
    setBusy(true);setError("");setMessage("");
    const response=await fetch(`/api/users/${user.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(patch)});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to update account.");return;}
    setUsers(current=>current.map(item=>item.id===user.id?{...item,...result.data}:item));setMessage("Account updated.");
  }
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name or email..." className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"/><button onClick={()=>setShowCreate(value=>!value)} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">{showCreate?"Close form":"Add user"}</button></div>
    {showCreate&&<form onSubmit={createUser} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2"><label className="text-sm font-medium">Full name<input name="name" required minLength={2} maxLength={100} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"/></label><label className="text-sm font-medium">Email<input name="email" type="email" required className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"/></label><label className="text-sm font-medium">Temporary password<input name="password" type="password" minLength={8} maxLength={72} required className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"/></label><label className="text-sm font-medium">Role<select name="role" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="SALES">Sales</option><option value="MANAGER">Manager</option><option value="ADMIN">Admin</option></select></label><div className="md:col-span-2"><button disabled={busy} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy?"Saving...":"Create account"}</button></div></form>}
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Account status</th><th className="px-5 py-4">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map(user=><tr key={user.id}><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-blue-50 font-semibold text-blue-700">{user.image?<Image src={user.image} alt="" width={40} height={40} unoptimized className="h-full w-full object-cover"/>:user.name.slice(0,1).toUpperCase()}</div><div><p className="font-semibold">{user.name}</p><p className="mt-1 text-xs text-slate-500">{user.email}</p></div></div></td><td className="px-5 py-4"><select disabled={busy} value={user.role} onChange={e=>void updateUser(user,{role:e.target.value as UserRow["role"]})} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"><option value="ADMIN">Admin</option><option value="MANAGER">Manager</option><option value="SALES">Sales</option></select></td><td className="px-5 py-4"><span className={user.isActive?"rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700":"rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500"}>{user.isActive?"Active":"Inactive"}</span></td><td className="px-5 py-4"><button disabled={busy} onClick={()=>void updateUser(user,{isActive:!user.isActive})} className="text-xs font-semibold text-blue-700 hover:underline">{user.isActive?"Deactivate":"Activate"}</button></td></tr>)}</tbody></table></div>{visible.length===0&&<p className="p-10 text-center text-sm text-slate-500">No users match your search.</p>}</div>
  </div>;
}

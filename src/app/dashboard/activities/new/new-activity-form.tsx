"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type EntityOption = { id:string; name:string; segment:string; region:string };
type SalesOption = { id:string; name:string; email:string; image:string|null };

export function NewActivityForm({ entities, sales }: { entities:EntityOption[]; sales:SalesOption[] }) {
  const router=useRouter();
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    const form=new FormData(event.currentTarget);
    const response=await fetch("/api/activities",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entityId:form.get("entityId"),assignedToId:form.get("assignedToId"),visitDate:form.get("visitDate"),notes:form.get("notes")})});
    const result=await response.json();
    setLoading(false);
    if(!response.ok){setError(result.message??"Unable to create visit plan.");return;}
    router.push("/dashboard/activities");router.refresh();
  }
  return <form onSubmit={submit} className="space-y-5">
    <label className="block text-sm font-medium">Entity<select name="entityId" required defaultValue="" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3"><option value="" disabled>Select entity</option>{entities.map(entity=><option key={entity.id} value={entity.id}>{entity.name} · {entity.segment} · {entity.region}</option>)}</select></label>
    <label className="block text-sm font-medium">Assign to Sales<select name="assignedToId" required defaultValue="" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3"><option value="" disabled>Select registered Sales account</option>{sales.map(user=><option key={user.id} value={user.id}>{user.name} ({user.email})</option>)}</select></label>
    <label className="block text-sm font-medium">Visit date<input name="visitDate" type="date" required min={new Date().toISOString().slice(0,10)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
    <label className="block text-sm font-medium">Notes <span className="font-normal text-slate-400">(optional)</span><textarea name="notes" rows={3} maxLength={1000} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="Add visit context..."/></label>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="flex justify-end gap-3"><button type="button" onClick={()=>router.back()} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold">Cancel</button><button disabled={loading} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{loading?"Saving...":"Create visit plan"}</button></div>
  </form>;
}

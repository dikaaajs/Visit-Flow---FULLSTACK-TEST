"use client";

import { useState } from "react";

type EntityRow={id:string;name:string;type:"GOVERNMENT"|"COMPANY"|"EDUCATION"|"ORGANIZATION";segment:"B2G"|"B2B";region:string;address:string|null;isActive:boolean};
export function EntityManagement({initialEntities,isAdmin}:{initialEntities:EntityRow[];isAdmin:boolean}) {
  const [entities,setEntities]=useState(initialEntities);
  const [showForm,setShowForm]=useState(false);
  const [error,setError]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function create(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();const formElement=event.currentTarget;setBusy(true);setError("");setMessage("");
    const form=new FormData(formElement);
    const body={name:form.get("name"),type:form.get("type"),segment:form.get("segment"),region:form.get("region"),address:form.get("address")};
    const response=await fetch("/api/entities",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to create entity.");return;}
    setEntities(current=>[...current,result.data].sort((a,b)=>a.name.localeCompare(b.name)));setShowForm(false);setMessage("Entity created.");formElement.reset();
  }
  async function toggle(entity:EntityRow) {
    setBusy(true);setError("");setMessage("");
    const response=await fetch(`/api/entities/${entity.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({isActive:!entity.isActive})});
    const result=await response.json();setBusy(false);
    if(!response.ok){setError(result.message??"Unable to update entity.");return;}
    setEntities(current=>current.map(row=>row.id===entity.id?{...row,isActive:!row.isActive}:row));setMessage("Entity status updated.");
  }
  return <div className="space-y-5">
    {isAdmin&&<div className="flex justify-end"><button onClick={()=>setShowForm(value=>!value)} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">{showForm?"Close form":"Add entity"}</button></div>}
    {showForm&&isAdmin&&<form onSubmit={create} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2"><label className="text-sm font-medium">Entity name<input name="name" required minLength={2} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"/></label><label className="text-sm font-medium">Entity type<select name="type" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="GOVERNMENT">Government institution</option><option value="COMPANY">Company</option><option value="EDUCATION">Education institution</option><option value="ORGANIZATION">Organization</option></select></label><label className="text-sm font-medium">Segment<select name="segment" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="B2G">B2G</option><option value="B2B">B2B</option></select></label><label className="text-sm font-medium">Region<input name="region" required minLength={2} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"/></label><label className="text-sm font-medium md:col-span-2">Address (optional)<input name="address" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"/></label><div className="md:col-span-2"><button disabled={busy} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Save entity</button></div></form>}
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-4">Entity</th><th className="px-5 py-4">Type</th><th className="px-5 py-4">Segment</th><th className="px-5 py-4">Region</th>{isAdmin&&<th className="px-5 py-4">Status</th>}</tr></thead><tbody className="divide-y divide-slate-100">{entities.map(entity=><tr key={entity.id} className={!entity.isActive?"opacity-50":""}><td className="px-5 py-4 font-semibold">{entity.name}</td><td className="px-5 py-4">{entity.type.replaceAll("_"," ")}</td><td className="px-5 py-4">{entity.segment}</td><td className="px-5 py-4">{entity.region}</td>{isAdmin&&<td className="px-5 py-4"><button disabled={busy} onClick={()=>void toggle(entity)} className="text-xs font-semibold text-blue-700 hover:underline">{entity.isActive?"Deactivate":"Activate"}</button></td>}</tr>)}</tbody></table></div>{entities.length===0&&<p className="p-10 text-center text-sm text-slate-500">No entities available.</p>}</div>
  </div>;
}

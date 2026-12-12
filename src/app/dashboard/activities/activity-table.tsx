"use client";

import { useState } from "react";

type ActivityRow={id:string;entity:{id:string;name:string;segment:"B2G"|"B2B";region:string};assignedTo:{id:string;name:string;email:string;image:string|null};visitDate:string;status:"VISITED"|"NOT_VISITED";notes:string|null};
type SalesOption={id:string;name:string;email:string};
type Props={initialData:ActivityRow[];initialTotal:number;canManage:boolean;salesOptions:SalesOption[]};

export function ActivityTable({initialData,initialTotal,canManage,salesOptions}:Props) {
  const [data,setData]=useState(initialData);
  const [total,setTotal]=useState(initialTotal);
  const [search,setSearch]=useState("");
  const [segment,setSegment]=useState("");
  const [status,setStatus]=useState("");
  const [startDate,setStartDate]=useState("");
  const [endDate,setEndDate]=useState("");
  const [page,setPage]=useState(1);
  const [pages,setPages]=useState(Math.max(1,Math.ceil(initialTotal/10)));
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");

  async function load(nextPage=1) {
    setLoading(true);setError("");setNotice("");
    const params=new URLSearchParams({page:String(nextPage),pageSize:"10"});
    if(search.trim())params.set("search",search.trim());
    if(segment)params.set("segment",segment);
    if(status)params.set("status",status);
    if(startDate)params.set("startDate",startDate);
    if(endDate)params.set("endDate",endDate);
    const response=await fetch(`/api/activities?${params.toString()}`);
    const result=await response.json();setLoading(false);
    if(!response.ok){setError(result.message??"Unable to load activities.");return;}
    setData(result.data.map((item:ActivityRow)=>({...item,visitDate:item.visitDate})));
    setTotal(result.pagination.total);setPages(Math.max(1,result.pagination.totalPages));setPage(nextPage);
  }
  async function toggleStatus(item:ActivityRow) {
    setError("");setNotice("");
    const next=item.status==="VISITED"?"NOT_VISITED":"VISITED";
    const response=await fetch(`/api/activities/${item.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:next})});
    const result=await response.json();
    if(!response.ok){setError(result.message??"Unable to update visit status.");return;}
    setData(current=>current.map(row=>row.id===item.id?{...row,status:next}:row));setNotice("Visit status updated.");
  }
  async function reassign(item:ActivityRow, assignedToId:string) {
    setError("");setNotice("");
    const response=await fetch(`/api/activities/${item.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({assignedToId})});
    const result=await response.json();
    if(!response.ok){setError(result.message??"Unable to reassign visit.");return;}
    setData(current=>current.map(row=>row.id===item.id?{...row,assignedTo:result.data.assignedTo}:row));setNotice("Visit reassigned.");
  }
  function reset() {setSearch("");setSegment("");setStatus("");setStartDate("");setEndDate("");setPage(1);setLoading(true);setError("");setNotice("");fetch("/api/activities?page=1&pageSize=10").then(r=>r.json()).then(result=>{setData(result.data);setTotal(result.pagination.total);setPages(Math.max(1,result.pagination.totalPages));}).catch(()=>setError("Unable to load activities.")).finally(()=>setLoading(false));}

  return <div className="space-y-4">
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-5">
      <input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")void load(1)}} placeholder="Search entity name..." className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm md:col-span-2"/>
      <select value={segment} onChange={e=>setSegment(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">All segments</option><option value="B2G">B2G</option><option value="B2B">B2B</option></select>
      <select value={status} onChange={e=>setStatus(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="NOT_VISITED">Not visited</option><option value="VISITED">Visited</option></select>
      <button onClick={()=>void load(1)} disabled={loading} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{loading?"Loading...":"Apply filters"}</button>
      <label className="text-xs font-medium text-slate-500">From<input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"/></label>
      <label className="text-xs font-medium text-slate-500">To<input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800"/></label>
      <button onClick={reset} className="self-end rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 md:col-span-3">Clear filters</button>
    </div>
    {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><p className="text-sm font-semibold">Visit plans <span className="ml-1 font-normal text-slate-400">({total})</span></p><p className="text-xs text-slate-400">Page {page} of {pages}</p></div>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Entity</th><th className="px-5 py-4">Segment</th><th className="px-5 py-4">Assigned Sales</th><th className="px-5 py-4">Visit date</th><th className="px-5 py-4">Status</th>{!canManage&&<th className="px-5 py-4">Update</th>}{canManage&&<th className="px-5 py-4">Update</th>}</tr></thead><tbody className="divide-y divide-slate-100">{data.map(item=><tr key={item.id}><td className="px-5 py-4 font-semibold">{item.entity.name}<p className="mt-1 text-xs font-normal text-slate-500">{item.entity.region}</p></td><td className="px-5 py-4">{item.entity.segment}</td><td className="px-5 py-4">{canManage?<select value={item.assignedTo.id} onChange={e=>void reassign(item,e.target.value)} className="max-w-48 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs">{salesOptions.map(user=><option key={user.id} value={user.id}>{user.name}</option>)}</select>:item.assignedTo.name}</td><td className="px-5 py-4 whitespace-nowrap">{new Date(item.visitDate).toLocaleDateString("id-ID")}</td><td className="px-5 py-4"><span className={item.status==="VISITED"?"rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700":"rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700"}>{item.status==="VISITED"?"Visited":"Not visited"}</span></td><td className="px-5 py-4">{!canManage&&<button onClick={()=>void toggleStatus(item)} className="text-xs font-semibold text-blue-700 hover:underline">Mark as {item.status==="VISITED"?"not visited":"visited"}</button>}{canManage&&<button onClick={()=>void toggleStatus(item)} className="text-xs font-semibold text-blue-700 hover:underline">Change status</button>}</td></tr>)}</tbody></table></div>
      {data.length===0&&<p className="p-10 text-center text-sm text-slate-500">No activities match these filters.</p>}
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4"><p className="text-xs text-slate-500">Showing {data.length} of {total} activities</p><div className="flex gap-2"><button disabled={page<=1||loading} onClick={()=>void load(page-1)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40">Previous</button><button disabled={page>=pages||loading} onClick={()=>void load(page+1)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40">Next</button></div></div>
    </div>
  </div>;
}

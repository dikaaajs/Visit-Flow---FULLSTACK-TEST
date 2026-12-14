"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { FilterX, MessageCircle, Pencil, Phone, Search, Trash2 } from "lucide-react";

type ActivityRow = { id: string; entity: { id: string; name: string; segment: "B2G" | "B2B"; region: string }; assignedTo: { id: string; name: string; email: string; phone: string | null; image: string | null }; visitDate: string; status: "VISITED" | "NOT_VISITED"; notes: string | null };
type SalesOption = { id: string; name: string; email: string; phone: string | null; image: string | null };
type EntityOption = { id: string; name: string };
type Props = { initialData: ActivityRow[]; initialTotal: number; canManage: boolean; salesOptions: SalesOption[]; entityOptions: EntityOption[] };

function whatsappUrl(phone: string) {
  let number = phone.replace(/\D/g, "");
  if (number.startsWith("0")) number = `62${number.slice(1)}`;
  else if (number.startsWith("8")) number = `62${number}`;
  return `https://wa.me/${number}`;
}

export function ActivityTable({ initialData, initialTotal, canManage, salesOptions, entityOptions }: Props) {
  const [data, setData] = useState(initialData);
  const [total, setTotal] = useState(initialTotal);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("all");
  const [status, setStatus] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(Math.max(1, Math.ceil(initialTotal / 10)));
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<ActivityRow | null>(null);
  const [deleting, setDeleting] = useState<ActivityRow | null>(null);
  const [editForm, setEditForm] = useState({ entityId: "", assignedToId: "", visitDate: "", notes: "" });

  async function load(nextPage = 1, clear = false) {
    setLoading(true);
    const params = new URLSearchParams({ page: String(nextPage), pageSize: "10" });
    if (!clear && search.trim()) params.set("search", search.trim());
    if (!clear && segment !== "all") params.set("segment", segment);
    if (!clear && status !== "all") params.set("status", status);
    if (!clear && startDate) params.set("startDate", startDate);
    if (!clear && endDate) params.set("endDate", endDate);
    try {
      const response = await fetch(`/api/activities?${params.toString()}`);
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to load activities."); return; }
      setData(result.data); setTotal(result.pagination.total); setPages(Math.max(1, result.pagination.totalPages)); setPage(nextPage);
    } catch { toast.error("Unable to load activities. Please try again."); }
    finally { setLoading(false); }
  }

  async function toggleStatus(item: ActivityRow) {
    const next = item.status === "VISITED" ? "NOT_VISITED" : "VISITED";
    try {
      const response = await fetch(`/api/activities/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to update visit status."); return; }
      setData(current => current.map(row => row.id === item.id ? { ...row, status: next } : row));
      toast.success("Visit status updated", { description: item.entity.name });
    } catch { toast.error("Unable to update visit status. Please try again."); }
  }

  function openEdit(item: ActivityRow) {
    setEditing(item);
    setEditForm({ entityId: item.entity.id, assignedToId: item.assignedTo.id, visitDate: new Date(item.visitDate).toISOString().slice(0, 10), notes: item.notes ?? "" });
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/activities/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...editForm, visitDate: new Date(`${editForm.visitDate}T00:00:00`).toISOString() }) });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to update activity."); return; }
      setData(current => current.map(row => row.id === editing.id ? { ...row, entity: { id: result.data.entity.id, name: result.data.entity.name, segment: result.data.entity.segment, region: result.data.entity.region }, assignedTo: result.data.assignedTo, visitDate: result.data.visitDate, notes: result.data.notes } : row));
      toast.success("Activity updated", { description: result.data.entity.name });
      setEditing(null);
    } catch { toast.error("Unable to update activity. Please try again."); }
    finally { setLoading(false); }
  }

  async function removeActivity() {
    if (!deleting) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/activities/${deleting.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to delete activity."); return; }
      setData(current => current.filter(row => row.id !== deleting.id));
      setTotal(value => Math.max(0, value - 1));
      toast.success("Activity deleted", { description: deleting.entity.name });
      setDeleting(null);
    } catch { toast.error("Unable to delete activity. Please try again."); }
    finally { setLoading(false); }
  }

  function reset() {
    setSearch(""); setSegment("all"); setStatus("all"); setStartDate(""); setEndDate("");
    void load(1, true);
  }

  return (
    <div className="space-y-4">
      <Card><CardHeader className="pb-4"><CardTitle className="text-base">Filter visit plans</CardTitle></CardHeader><CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <div className="space-y-2 xl:col-span-2"><Label htmlFor="activity-search">Search entity</Label><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="activity-search" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter") void load(1); }} placeholder="Search entity name..." className="pl-9" /></div></div>
        <div className="space-y-2"><Label>Segment</Label><Select value={segment} onValueChange={setSegment}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All segments</SelectItem><SelectItem value="B2G">B2G</SelectItem><SelectItem value="B2B">B2B</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label>Status</Label><Select value={status} onValueChange={setStatus}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="NOT_VISITED">Not visited</SelectItem><SelectItem value="VISITED">Visited</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="start-date">From</Label><Input id="start-date" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="end-date">To</Label><Input id="end-date" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
        <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-6"><Button onClick={() => void load(1)} disabled={loading}><Search data-icon="inline-start" />{loading ? "Loading..." : "Apply filters"}</Button><Button onClick={reset} variant="outline" disabled={loading}><FilterX data-icon="inline-start" />Clear filters</Button></div>
      </CardContent></Card>

      <Card className="overflow-hidden"><CardHeader className="flex flex-row items-center justify-between space-y-0"><CardTitle className="text-base">Visit plans <span className="ml-1 font-normal text-muted-foreground">({total})</span></CardTitle><p className="text-sm text-muted-foreground">Page {page} of {pages}</p></CardHeader><CardContent className="p-0"><div className="overflow-x-auto"><Table>
        <TableHeader><TableRow><TableHead>Entity</TableHead><TableHead>Segment</TableHead><TableHead>Assigned sales</TableHead><TableHead>Visit date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>{data.map(item => <TableRow key={item.id}>
          <TableCell><p className="font-medium">{item.entity.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.entity.region}</p></TableCell>
          <TableCell><Badge variant="outline">{item.entity.segment}</Badge></TableCell>
          <TableCell><div className="flex min-w-44 items-center gap-2"><Avatar size="sm"><AvatarImage src={item.assignedTo.image ?? undefined} alt={item.assignedTo.name} /><AvatarFallback>{item.assignedTo.name.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar><div className="min-w-0"><p className="truncate text-sm">{item.assignedTo.name}</p><p className="truncate text-xs text-muted-foreground">{item.assignedTo.phone ?? item.assignedTo.email}</p></div></div></TableCell>
          <TableCell className="whitespace-nowrap">{new Date(item.visitDate).toLocaleDateString("id-ID")}</TableCell>
          <TableCell><Badge variant={item.status === "VISITED" ? "default" : "secondary"}>{item.status === "VISITED" ? "Visited" : "Not visited"}</Badge></TableCell>
          <TableCell><div className="flex flex-wrap justify-end gap-1">
            {item.assignedTo.phone && <><Button asChild size="icon-sm" variant="outline" title={`WhatsApp ${item.assignedTo.name}`}><a href={whatsappUrl(item.assignedTo.phone)} target="_blank" rel="noopener noreferrer" aria-label={`Contact ${item.assignedTo.name} via WhatsApp`}><MessageCircle className="size-4" /></a></Button><Button asChild size="icon-sm" variant="outline" title={`Call ${item.assignedTo.name}`}><a href={`tel:${item.assignedTo.phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${item.assignedTo.name}`}><Phone className="size-4" /></a></Button></>}
            <Button size="sm" variant="outline" onClick={() => void toggleStatus(item)}>{item.status === "VISITED" ? "Reopen" : "Mark visited"}</Button>
            {canManage && <><Button size="icon-sm" variant="outline" onClick={() => openEdit(item)} aria-label="Edit activity"><Pencil /></Button><Button size="icon-sm" variant="destructive" onClick={() => setDeleting(item)} aria-label="Delete activity"><Trash2 /></Button></>}
          </div></TableCell>
        </TableRow>)}
        {data.length === 0 && <TableRow><TableCell colSpan={6} className="h-28 text-center text-muted-foreground">No activities match these filters.</TableCell></TableRow>}</TableBody>
      </Table></div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4"><p className="text-sm text-muted-foreground">Showing {data.length} of {total} activities</p><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1 || loading} onClick={() => void load(page - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={page >= pages || loading} onClick={() => void load(page + 1)}>Next</Button></div></div></CardContent></Card>

      <Dialog open={!!editing} onOpenChange={open => { if (!open) setEditing(null); }}><DialogContent className="max-w-xl"><DialogHeader><DialogTitle>Edit visit activity</DialogTitle><DialogDescription>Update the entity, assignee, schedule, or visit notes.</DialogDescription></DialogHeader><form onSubmit={saveEdit} className="space-y-4">
        <div className="space-y-2"><Label>Entity</Label><Select value={editForm.entityId} onValueChange={value => setEditForm(v => ({ ...v, entityId: value }))}><SelectTrigger><SelectValue placeholder="Select entity" /></SelectTrigger><SelectContent>{entityOptions.map(entity => <SelectItem key={entity.id} value={entity.id}>{entity.name}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label>Assigned sales</Label><Select value={editForm.assignedToId} onValueChange={value => setEditForm(v => ({ ...v, assignedToId: value }))}><SelectTrigger><SelectValue placeholder="Select Sales" /></SelectTrigger><SelectContent>{salesOptions.map(user => <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="edit-visit-date">Visit date</Label><Input id="edit-visit-date" type="date" value={editForm.visitDate} onChange={e => setEditForm(v => ({ ...v, visitDate: e.target.value }))} required /></div>
        <div className="space-y-2"><Label htmlFor="edit-visit-notes">Notes</Label><Input id="edit-visit-notes" value={editForm.notes} onChange={e => setEditForm(v => ({ ...v, notes: e.target.value }))} maxLength={1000} /></div>
        <DialogFooter><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save changes"}</Button></DialogFooter>
      </form></DialogContent></Dialog>

      <AlertDialog open={!!deleting} onOpenChange={open => { if (!open) setDeleting(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete visit activity?</AlertDialogTitle><AlertDialogDescription>This permanently removes the visit record for {deleting?.entity.name}. This action cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel><AlertDialogAction disabled={loading} variant="destructive" onClick={event => { event.preventDefault(); void removeActivity(); }}>Delete activity</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}

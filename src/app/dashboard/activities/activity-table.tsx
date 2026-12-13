"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FilterX, Search } from "lucide-react";

type ActivityRow = { id: string; entity: { id: string; name: string; segment: "B2G" | "B2B"; region: string }; assignedTo: { id: string; name: string; email: string; image: string | null }; visitDate: string; status: "VISITED" | "NOT_VISITED"; notes: string | null };
type SalesOption = { id: string; name: string; email: string };
type Props = { initialData: ActivityRow[]; initialTotal: number; canManage: boolean; salesOptions: SalesOption[] };

export function ActivityTable({ initialData, initialTotal, canManage, salesOptions }: Props) {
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
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load(nextPage = 1, clear = false) {
    setLoading(true); setError(""); setNotice("");
    const params = new URLSearchParams({ page: String(nextPage), pageSize: "10" });
    if (!clear && search.trim()) params.set("search", search.trim());
    if (!clear && segment !== "all") params.set("segment", segment);
    if (!clear && status !== "all") params.set("status", status);
    if (!clear && startDate) params.set("startDate", startDate);
    if (!clear && endDate) params.set("endDate", endDate);
    try {
      const response = await fetch(`/api/activities?${params.toString()}`);
      const result = await response.json();
      if (!response.ok) { setError(result.message ?? "Unable to load activities."); return; }
      setData(result.data);
      setTotal(result.pagination.total);
      setPages(Math.max(1, result.pagination.totalPages));
      setPage(nextPage);
    } catch {
      setError("Unable to load activities. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleStatus(item: ActivityRow) {
    setError(""); setNotice("");
    const next = item.status === "VISITED" ? "NOT_VISITED" : "VISITED";
    try {
      const response = await fetch(`/api/activities/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
      const result = await response.json();
      if (!response.ok) { setError(result.message ?? "Unable to update visit status."); return; }
      setData(current => current.map(row => row.id === item.id ? { ...row, status: next } : row));
      setNotice("Visit status updated.");
    } catch { setError("Unable to update visit status. Please try again."); }
  }

  async function reassign(item: ActivityRow, assignedToId: string) {
    setError(""); setNotice("");
    try {
      const response = await fetch(`/api/activities/${item.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assignedToId }) });
      const result = await response.json();
      if (!response.ok) { setError(result.message ?? "Unable to reassign visit."); return; }
      setData(current => current.map(row => row.id === item.id ? { ...row, assignedTo: result.data.assignedTo } : row));
      setNotice("Visit reassigned.");
    } catch { setError("Unable to reassign visit. Please try again."); }
  }

  function reset() {
    setSearch(""); setSegment("all"); setStatus("all"); setStartDate(""); setEndDate("");
    void load(1, true);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-4"><CardTitle className="text-base">Filter visit plans</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <div className="space-y-2 xl:col-span-2">
            <Label htmlFor="activity-search">Search entity</Label>
            <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="activity-search" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter") void load(1); }} placeholder="Search entity name..." className="pl-9" /></div>
          </div>
          <div className="space-y-2">
            <Label>Segment</Label>
            <Select value={segment} onValueChange={setSegment}><SelectTrigger><SelectValue placeholder="All segments" /></SelectTrigger><SelectContent><SelectItem value="all">All segments</SelectItem><SelectItem value="B2G">B2G</SelectItem><SelectItem value="B2B">B2B</SelectItem></SelectContent></Select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}><SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="NOT_VISITED">Not visited</SelectItem><SelectItem value="VISITED">Visited</SelectItem></SelectContent></Select>
          </div>
          <div className="space-y-2"><Label htmlFor="start-date">From</Label><Input id="start-date" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="end-date">To</Label><Input id="end-date" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
          <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-6">
            <Button onClick={() => void load(1)} disabled={loading}><Search className="mr-2 h-4 w-4" />{loading ? "Loading..." : "Apply filters"}</Button>
            <Button onClick={reset} variant="outline" disabled={loading}><FilterX className="mr-2 h-4 w-4" />Clear filters</Button>
          </div>
        </CardContent>
      </Card>

      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-700">{notice}</p>}

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Visit plans <span className="ml-1 font-normal text-muted-foreground">({total})</span></CardTitle>
          <p className="text-sm text-muted-foreground">Page {page} of {pages}</p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Entity</TableHead><TableHead>Segment</TableHead><TableHead>Assigned sales</TableHead><TableHead>Visit date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.map(item => (
                  <TableRow key={item.id}>
                    <TableCell><p className="font-medium">{item.entity.name}</p><p className="mt-1 text-xs text-muted-foreground">{item.entity.region}</p></TableCell>
                    <TableCell><Badge variant="outline">{item.entity.segment}</Badge></TableCell>
                    <TableCell>{canManage ? <Select value={item.assignedTo.id} onValueChange={value => void reassign(item, value)}><SelectTrigger className="h-9 min-w-40"><SelectValue /></SelectTrigger><SelectContent>{salesOptions.map(user => <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>)}</SelectContent></Select> : item.assignedTo.name}</TableCell>
                    <TableCell className="whitespace-nowrap">{new Date(item.visitDate).toLocaleDateString("id-ID")}</TableCell>
                    <TableCell><Badge variant={item.status === "VISITED" ? "default" : "secondary"}>{item.status === "VISITED" ? "Visited" : "Not visited"}</Badge></TableCell>
                    <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => void toggleStatus(item)}>{item.status === "VISITED" ? "Reopen" : "Mark visited"}</Button></TableCell>
                  </TableRow>
                ))}
                {data.length === 0 && <TableRow><TableCell colSpan={6} className="h-28 text-center text-muted-foreground">No activities match these filters.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
            <p className="text-sm text-muted-foreground">Showing {data.length} of {total} activities</p>
            <div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1 || loading} onClick={() => void load(page - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={page >= pages || loading} onClick={() => void load(page + 1)}>Next</Button></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

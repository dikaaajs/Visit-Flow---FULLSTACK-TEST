"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Building2, Pencil, Plus, Trash2, X } from "lucide-react";

type EntityRow = { id: string; name: string; type: "GOVERNMENT" | "COMPANY" | "EDUCATION" | "ORGANIZATION"; segment: "B2G" | "B2B"; region: string; address: string | null; contactPhone: string | null; isActive: boolean };
type EntityForm = Pick<EntityRow, "name" | "type" | "segment" | "region" | "address" | "contactPhone">;

const emptyForm: EntityForm = { name: "", type: "GOVERNMENT", segment: "B2G", region: "", address: "", contactPhone: "" };

export function EntityManagement({ initialEntities, isAdmin }: { initialEntities: EntityRow[]; isAdmin: boolean }) {
  const [entities, setEntities] = useState(initialEntities);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EntityRow | null>(null);
  const [deleting, setDeleting] = useState<EntityRow | null>(null);
  const [form, setForm] = useState<EntityForm>(emptyForm);
  const [busy, setBusy] = useState(false);

  function openEdit(entity: EntityRow) {
    setEditing(entity);
    setForm({ name: entity.name, type: entity.type, segment: entity.segment, region: entity.region, address: entity.address ?? "", contactPhone: entity.contactPhone ?? "" });
  }

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/entities", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to create entity."); return; }
      setEntities(current => [...current, result.data].sort((a, b) => a.name.localeCompare(b.name)));
      setForm(emptyForm); setShowForm(false);
      toast.success("Entity created", { description: result.data.name });
    } catch { toast.error("Unable to create entity. Please try again."); }
    finally { setBusy(false); }
  }

  async function update(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/entities/${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to update entity."); return; }
      setEntities(current => current.map(row => row.id === editing.id ? result.data : row).sort((a, b) => a.name.localeCompare(b.name)));
      setEditing(null);
      toast.success("Entity updated", { description: result.data.name });
    } catch { toast.error("Unable to update entity. Please try again."); }
    finally { setBusy(false); }
  }

  async function toggle(entity: EntityRow) {
    setBusy(true);
    try {
      const response = await fetch(`/api/entities/${entity.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !entity.isActive }) });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to update entity."); return; }
      setEntities(current => current.map(row => row.id === entity.id ? result.data : row));
      toast.success("Entity status updated", { description: entity.name });
    } catch { toast.error("Unable to update entity. Please try again."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/entities/${deleting.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) { toast.error(result.message ?? "Unable to delete entity."); return; }
      setEntities(current => current.filter(row => row.id !== deleting.id));
      toast.success("Entity deleted", { description: deleting.name });
      setDeleting(null);
    } catch { toast.error("Unable to delete entity. Please try again."); }
    finally { setBusy(false); }
  }

  function FormFields() {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="entity-name">Entity name</Label><Input id="entity-name" value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} required minLength={2} placeholder="Organization name" /></div>
        <div className="space-y-2"><Label>Entity type</Label><Select value={form.type} onValueChange={value => setForm(v => ({ ...v, type: value as EntityForm["type"] }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="GOVERNMENT">Government institution</SelectItem><SelectItem value="COMPANY">Company</SelectItem><SelectItem value="EDUCATION">Education institution</SelectItem><SelectItem value="ORGANIZATION">Organization</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label>Segment</Label><Select value={form.segment} onValueChange={value => setForm(v => ({ ...v, segment: value as EntityForm["segment"] }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="B2G">B2G</SelectItem><SelectItem value="B2B">B2B</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="entity-region">Region</Label><Input id="entity-region" value={form.region} onChange={e => setForm(v => ({ ...v, region: e.target.value }))} required minLength={2} placeholder="City or region" /></div>
        <div className="space-y-2"><Label htmlFor="entity-phone">Contact phone / WhatsApp</Label><Input id="entity-phone" type="tel" value={form.contactPhone ?? ""} onChange={e => setForm(v => ({ ...v, contactPhone: e.target.value }))} placeholder="+62 812-3456-7890" /></div>
        <div className="space-y-2"><Label htmlFor="entity-address">Address</Label><Input id="entity-address" value={form.address ?? ""} onChange={e => setForm(v => ({ ...v, address: e.target.value }))} placeholder="Full address (optional)" /></div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isAdmin && <div className="flex justify-end"><Button onClick={() => { setForm(emptyForm); setShowForm(value => !value); }} variant={showForm ? "outline" : "default"}>{showForm ? <X data-icon="inline-start" /> : <Plus data-icon="inline-start" />}{showForm ? "Close form" : "Add entity"}</Button></div>}
      {showForm && isAdmin && <Card><CardContent className="pt-6"><form onSubmit={create} className="space-y-5">{FormFields()}<div className="flex justify-end"><Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save entity"}</Button></div></form></CardContent></Card>}
      <Card><CardContent className="p-0"><Table>
        <TableHeader><TableRow><TableHead>Entity</TableHead><TableHead>Type</TableHead><TableHead>Segment</TableHead><TableHead>Region</TableHead>{isAdmin && <TableHead className="text-right">Actions</TableHead>}</TableRow></TableHeader>
        <TableBody>
          {entities.map(entity => <TableRow key={entity.id} className={!entity.isActive ? "opacity-60" : ""}>
            <TableCell><div className="flex items-center gap-2"><Building2 className="size-4 text-muted-foreground" /><div><p className="font-medium">{entity.name}</p>{entity.address && <p className="mt-1 max-w-sm truncate text-xs text-muted-foreground">{entity.address}</p>}{entity.contactPhone && <p className="mt-1 text-xs text-muted-foreground">{entity.contactPhone}</p>}</div></div></TableCell>
            <TableCell className="text-muted-foreground">{entity.type.replaceAll("_", " ")}</TableCell><TableCell><Badge variant="outline">{entity.segment}</Badge></TableCell><TableCell>{entity.region}</TableCell>
            {isAdmin && <TableCell><div className="flex flex-wrap items-center justify-end gap-2"><Badge variant={entity.isActive ? "default" : "secondary"}>{entity.isActive ? "Active" : "Inactive"}</Badge><Button size="icon-sm" variant="outline" disabled={busy} onClick={() => openEdit(entity)} aria-label={`Edit ${entity.name}`}><Pencil /></Button><Button size="icon-sm" variant="outline" disabled={busy} onClick={() => void toggle(entity)} aria-label={entity.isActive ? "Deactivate entity" : "Activate entity"}>{entity.isActive ? "Off" : "On"}</Button><Button size="icon-sm" variant="destructive" disabled={busy} onClick={() => setDeleting(entity)} aria-label={`Delete ${entity.name}`}><Trash2 /></Button></div></TableCell>}
          </TableRow>)}
          {entities.length === 0 && <TableRow><TableCell colSpan={isAdmin ? 5 : 4} className="h-28 text-center text-muted-foreground">No entities available.</TableCell></TableRow>}
        </TableBody>
      </Table></CardContent></Card>

      <Dialog open={!!editing} onOpenChange={open => { if (!open) setEditing(null); }}>
        <DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>Edit entity</DialogTitle><DialogDescription>Update organization details and its WhatsApp contact number.</DialogDescription></DialogHeader><form onSubmit={update} className="space-y-5">{FormFields()}<DialogFooter><Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save changes"}</Button></DialogFooter></form></DialogContent>
      </Dialog>
      <AlertDialog open={!!deleting} onOpenChange={open => { if (!open) setDeleting(null); }}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete entity?</AlertDialogTitle><AlertDialogDescription>This permanently deletes {deleting?.name}. Entities with visit history cannot be deleted; deactivate them instead.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel><AlertDialogAction disabled={busy} variant="destructive" onClick={event => { event.preventDefault(); void remove(); }}>Delete entity</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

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
import { Plus, X } from "lucide-react";

type EntityRow = { id: string; name: string; type: "GOVERNMENT" | "COMPANY" | "EDUCATION" | "ORGANIZATION"; segment: "B2G" | "B2B"; region: string; address: string | null; isActive: boolean };

export function EntityManagement({ initialEntities, isAdmin }: { initialEntities: EntityRow[]; isAdmin: boolean }) {
  const [entities, setEntities] = useState(initialEntities);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    const form = new FormData(formElement);
    const body = { name: form.get("name"), type: form.get("type"), segment: form.get("segment"), region: form.get("region"), address: form.get("address") };
    try {
      const response = await fetch("/api/entities", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to create entity.");
        return;
      }
      setEntities(current => [...current, result.data].sort((a, b) => a.name.localeCompare(b.name)));
      setShowForm(false);
      toast.success("Entity created", { description: result.data.name });
      formElement.reset();
    } catch {
      toast.error("Unable to create entity. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(entity: EntityRow) {
    setBusy(true);
    try {
      const response = await fetch(`/api/entities/${entity.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !entity.isActive }) });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to update entity.");
        return;
      }
      setEntities(current => current.map(row => row.id === entity.id ? { ...row, isActive: !entity.isActive } : row));
      toast.success("Entity status updated", { description: entity.name });
    } catch {
      toast.error("Unable to update entity. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {isAdmin && <div className="flex justify-end"><Button onClick={() => setShowForm(value => !value)} variant={showForm ? "outline" : "default"}>{showForm ? <X data-icon="inline-start" /> : <Plus data-icon="inline-start" />}{showForm ? "Close form" : "Add entity"}</Button></div>}
      {showForm && isAdmin && (
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="entity-name">Entity name</Label><Input id="entity-name" name="name" required minLength={2} placeholder="Organization name" /></div>
              <div className="space-y-2"><Label>Entity type</Label><Select name="type" defaultValue="GOVERNMENT"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="GOVERNMENT">Government institution</SelectItem><SelectItem value="COMPANY">Company</SelectItem><SelectItem value="EDUCATION">Education institution</SelectItem><SelectItem value="ORGANIZATION">Organization</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label>Segment</Label><Select name="segment" defaultValue="B2G"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="B2G">B2G</SelectItem><SelectItem value="B2B">B2B</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label htmlFor="entity-region">Region</Label><Input id="entity-region" name="region" required minLength={2} placeholder="City or region" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="entity-address">Address <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="entity-address" name="address" placeholder="Full address" /></div>
              <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save entity"}</Button></div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Entity</TableHead><TableHead>Type</TableHead><TableHead>Segment</TableHead><TableHead>Region</TableHead>{isAdmin && <TableHead className="text-right">Status</TableHead>}</TableRow></TableHeader>
            <TableBody>
              {entities.map(entity => <TableRow key={entity.id} className={!entity.isActive ? "opacity-60" : ""}>
                <TableCell><p className="font-medium">{entity.name}</p>{entity.address && <p className="mt-1 max-w-sm truncate text-xs text-muted-foreground">{entity.address}</p>}</TableCell>
                <TableCell className="text-muted-foreground">{entity.type.replaceAll("_", " ")}</TableCell>
                <TableCell><Badge variant="outline">{entity.segment}</Badge></TableCell>
                <TableCell>{entity.region}</TableCell>
                {isAdmin && <TableCell className="text-right"><div className="flex items-center justify-end gap-2"><Badge variant={entity.isActive ? "default" : "secondary"}>{entity.isActive ? "Active" : "Inactive"}</Badge><Button size="sm" variant="outline" disabled={busy} onClick={() => void toggle(entity)}>{entity.isActive ? "Deactivate" : "Activate"}</Button></div></TableCell>}
              </TableRow>)}
              {entities.length === 0 && <TableRow><TableCell colSpan={isAdmin ? 5 : 4} className="h-28 text-center text-muted-foreground">No entities available.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

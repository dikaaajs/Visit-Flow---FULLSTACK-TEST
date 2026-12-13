"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type EntityOption = { id: string; name: string; segment: string; region: string };
type SalesOption = { id: string; name: string; email: string; image: string | null };

export function NewActivityForm({ entities, sales }: { entities: EntityOption[]; sales: SalesOption[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/activities", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entityId: form.get("entityId"), assignedToId: form.get("assignedToId"), visitDate: form.get("visitDate"), notes: form.get("notes") }) });
      const result = await response.json();
      if (!response.ok) { setError(result.message ?? "Unable to create visit plan."); return; }
      router.push("/dashboard/activities"); router.refresh();
    } catch {
      setError("Unable to create visit plan. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="space-y-2">
        <Label>Entity</Label>
        <Select name="entityId" required>
          <SelectTrigger><SelectValue placeholder="Select an entity" /></SelectTrigger>
          <SelectContent>{entities.map(entity => <SelectItem key={entity.id} value={entity.id}>{entity.name} · {entity.segment} · {entity.region}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Assign to Sales</Label>
        <Select name="assignedToId" required>
          <SelectTrigger><SelectValue placeholder="Select a Sales account" /></SelectTrigger>
          <SelectContent>{sales.map(user => <SelectItem key={user.id} value={user.id}>{user.name} ({user.email})</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="visit-date">Visit date</Label>
        <Input id="visit-date" name="visitDate" type="date" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="visit-notes">Notes <span className="font-normal text-muted-foreground">(optional)</span></Label>
        <Textarea id="visit-notes" name="notes" rows={4} maxLength={1000} placeholder="Add visit context..." />
      </div>
      {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      <div className="flex justify-end gap-2 border-t pt-5">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Create visit plan"}</Button>
      </div>
    </form>
  );
}

"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, X } from "lucide-react";

type UserRow = { id: string; name: string; email: string; phone: string | null; role: "ADMIN" | "MANAGER" | "SALES"; isActive: boolean; image: string | null };

export function UsersManagement({ initialUsers }: { initialUsers: UserRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [busy, setBusy] = useState(false);
  const visible = useMemo(() => users.filter(user => `${user.name} ${user.email} ${user.phone ?? ""}`.toLowerCase().includes(search.toLowerCase())), [users, search]);

  async function createUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email"), phone: form.get("phone"), password: form.get("password"), role: form.get("role") }) });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to create account.");
        return;
      }
      setUsers(current => [result.data, ...current]);
      setShowCreate(false);
      formElement.reset();
      toast.success("Account created", { description: result.data.name });
    } catch {
      toast.error("Unable to create account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function updateUser(user: UserRow, patch: Partial<Pick<UserRow, "role" | "isActive">>) {
    setBusy(true);
    try {
      const response = await fetch(`/api/users/${user.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message ?? "Unable to update account.");
        return;
      }
      setUsers(current => current.map(item => item.id === user.id ? { ...item, ...result.data } : item));
      toast.success("Account updated", { description: user.name });
    } catch {
      toast.error("Unable to update account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or email..." className="pl-9" /></div>
        <Button onClick={() => setShowCreate(value => !value)} variant={showCreate ? "outline" : "default"}>{showCreate ? <X data-icon="inline-start" /> : <Plus data-icon="inline-start" />}{showCreate ? "Close form" : "Add user"}</Button>
      </div>

      {showCreate && <Card><CardContent className="pt-6">
        <form onSubmit={createUser} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="new-user-name">Full name</Label><Input id="new-user-name" name="name" required minLength={2} maxLength={100} placeholder="Full name" /></div>
          <div className="space-y-2"><Label htmlFor="new-user-email">Email</Label><Input id="new-user-email" name="email" type="email" required placeholder="name@company.com" /></div>
          <div className="space-y-2"><Label htmlFor="new-user-phone">Phone / WhatsApp</Label><Input id="new-user-phone" name="phone" type="tel" placeholder="+62 812-3456-7890" /></div>
          <div className="space-y-2"><Label htmlFor="new-user-password">Temporary password</Label><Input id="new-user-password" name="password" type="password" minLength={8} maxLength={72} required /></div>
          <div className="space-y-2"><Label>Role</Label><Select name="role" defaultValue="SALES"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="SALES">Sales</SelectItem><SelectItem value="MANAGER">Manager</SelectItem><SelectItem value="ADMIN">Admin</SelectItem></SelectContent></Select></div>
          <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Saving..." : "Create account"}</Button></div>
        </form>
      </CardContent></Card>}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Account status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {visible.map(user => <TableRow key={user.id}>
                <TableCell><div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground">{user.image ? <Image src={user.image} alt="" width={40} height={40} unoptimized className="h-full w-full object-cover" /> : user.name.slice(0, 1).toUpperCase()}</div>
                  <div className="min-w-0"><p className="font-medium">{user.name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{user.email}</p>{user.phone && <p className="mt-1 text-xs text-muted-foreground">{user.phone}</p>}</div>
                </div></TableCell>
                <TableCell><Select disabled={busy} value={user.role} onValueChange={value => void updateUser(user, { role: value as UserRow["role"] })}><SelectTrigger className="h-9 w-32"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ADMIN">Admin</SelectItem><SelectItem value="MANAGER">Manager</SelectItem><SelectItem value="SALES">Sales</SelectItem></SelectContent></Select></TableCell>
                <TableCell><Badge variant={user.isActive ? "default" : "secondary"}>{user.isActive ? "Active" : "Inactive"}</Badge></TableCell>
                <TableCell className="text-right"><Button size="sm" variant="outline" disabled={busy} onClick={() => void updateUser(user, { isActive: !user.isActive })}>{user.isActive ? "Deactivate" : "Activate"}</Button></TableCell>
              </TableRow>)}
              {visible.length === 0 && <TableRow><TableCell colSpan={4} className="h-28 text-center text-muted-foreground">No users match your search.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

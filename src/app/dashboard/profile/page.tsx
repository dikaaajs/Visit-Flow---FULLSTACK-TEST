import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-medium text-primary">ACCOUNT SETTINGS</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">My profile</h1>
        <p className="mt-2 text-muted-foreground">Update your personal information, profile photo, and password.</p>
      </header>
      <Card>
        <CardHeader><CardTitle>Account details</CardTitle><CardDescription>These details are used across your Visit Flow workspace.</CardDescription></CardHeader>
        <CardContent><ProfileForm user={{ id: session.user.id, name: session.user.name ?? "", email: session.user.email ?? "", phone: session.user.phone ?? "", image: session.user.image ?? null }} /></CardContent>
      </Card>
    </div>
  );
}

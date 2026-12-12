import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user || !session.user.id) redirect("/login");
  return <div className="mx-auto max-w-3xl">
    <p className="text-sm font-medium text-blue-600">ACCOUNT SETTINGS</p>
    <h1 className="mt-2 text-3xl font-bold tracking-tight">My profile</h1>
    <p className="mt-2 text-slate-500">Update your personal information, profile photo, and password.</p>
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <ProfileForm user={{ id: session.user.id, name: session.user.name ?? "", email: session.user.email ?? "", image: session.user.image ?? null }} />
    </div>
  </div>;
}

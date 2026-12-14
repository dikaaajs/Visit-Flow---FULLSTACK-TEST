import Link from "next/link";
import { ArrowRight, CalendarCheck2, ChartNoAxesCombined, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  { number: "01", title: "Plan visits", description: "Organize entity visits, dates, and assigned sales representatives.", icon: CalendarCheck2 },
  { number: "02", title: "Track progress", description: "Keep visit status and activity history consistent.", icon: ChartNoAxesCombined },
  { number: "03", title: "Role-based access", description: "Give Admin, Manager, and Sales the right level of access.", icon: ShieldCheck },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
        <Link href="/" className="text-xl font-bold tracking-tight">visit<span className="text-primary">flow</span></Link>
        <Button asChild variant="outline"><Link href="/login">Sign in</Link></Button>
      </nav>

      <section className="mx-auto grid max-w-7xl gap-14 px-6 py-16 md:grid-cols-[1.05fr_.95fr] md:items-center md:px-10 md:py-24">
        <div>
          <Badge variant="secondary" className="mb-6 rounded-full px-3 py-1">Visit management workspace</Badge>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight md:text-7xl">Every visit, <span className="text-primary">in good flow.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Plan customer visits, assign the right people, and follow progress from one clear workspace.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/login">Open workspace <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            <Button asChild size="lg" variant="outline"><a href="#features">Explore features</a></Button>
          </div>
        </div>

        <Card className="relative overflow-hidden shadow-xl shadow-primary/5">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-3">
              <div><CardTitle className="text-base">Visit overview</CardTitle><p className="mt-1 text-sm text-muted-foreground">A quick look at your workspace</p></div>
              <Badge variant="secondary">Preview</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">
            <div className="grid grid-cols-3 gap-3">
              {[["Planned", "24"], ["Visited", "16"], ["Pending", "8"]].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-muted/70 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>
              ))}
            </div>
            <div className="space-y-3">
              {[["Dinas Pendidikan Kota Bandung", "B2G", "Visited"], ["PT Nusantara Digital", "B2B", "Planned"], ["Universitas Mandiri", "B2B", "Planned"]].map(([name, segment, status]) => (
                <div key={name} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{name}</p><p className="mt-1 text-xs text-muted-foreground">{segment} · Visit plan</p></div>
                  <Badge variant={status === "Visited" ? "default" : "secondary"}>{status}</Badge>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-muted-foreground">Illustrative preview · Demo values only</p>
          </CardContent>
        </Card>
      </section>

      <section id="features" className="mx-auto max-w-7xl border-t px-6 py-16 md:px-10">
        <div className="mb-8 max-w-xl"><p className="text-sm font-medium text-primary">BUILT FOR YOUR TEAM</p><h2 className="mt-2 text-3xl font-semibold tracking-tight">A clearer way to manage field visits.</h2></div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map(({ number, title, description, icon: Icon }) => (
            <Card key={number}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between"><span className="text-sm font-semibold text-primary">{number}</span><Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" /></div>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}

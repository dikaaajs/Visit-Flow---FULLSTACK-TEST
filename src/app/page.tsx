import Link from "next/link";

const features = [
  ["01", "Plan visits", "Organize entity visits, dates, and assigned sales representatives."],
  ["02", "Track progress", "Keep visit status and activity history consistent."],
  ["03", "Role-based access", "Give Admin, Manager, and Sales the right level of access."],
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-10 md:px-12">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight">visit<span className="text-blue-600">flow</span></Link>
        <Link href="/login" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Sign in</Link>
      </nav>
      <section className="mx-auto grid max-w-7xl gap-12 py-24 md:grid-cols-[1.1fr_.9fr] md:items-center">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">Visit management workspace</p>
          <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-slate-950 md:text-7xl">Every visit, <span className="text-blue-600">in good flow.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">Plan customer visits, assign the right people, and follow progress from one clear workspace.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">Open workspace <span aria-hidden>→</span></Link>
            <a href="#features" className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">Explore features</a>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-200/70">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-sm font-semibold text-slate-900">Visit overview</p><p className="text-xs text-slate-500">A quick look at your workspace</p></div><span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Live workspace</span></div>
          <div className="grid grid-cols-3 gap-3 py-5">{[["Planned","24"],["Visited","16"],["Pending","8"]].map(([label,value])=><div key={label} className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>)}</div>
          <div className="space-y-3">{[["Dinas Pendidikan Kota Bandung","B2G","Visited"],["PT Nusantara Digital","B2B","Planned"],["Universitas Mandiri","B2B","Planned"]].map(([name,segment,status])=><div key={name} className="flex items-center justify-between rounded-xl border border-slate-100 p-3"><div><p className="text-sm font-semibold">{name}</p><p className="mt-1 text-xs text-slate-500">{segment} · Visit plan</p></div><span className={status==="Visited"?"rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700":"rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700"}>{status}</span></div>)}</div>
          <p className="mt-4 text-center text-[11px] text-slate-400">Illustrative preview · Demo values only</p>
        </div>
      </section>
      <section id="features" className="mx-auto max-w-7xl border-t border-slate-200 py-14"><div className="grid gap-8 md:grid-cols-3">{features.map(([number,title,description])=><article key={number}><p className="text-sm font-bold text-blue-600">{number}</p><h2 className="mt-3 text-lg font-bold">{title}</h2><p className="mt-2 leading-7 text-slate-600">{description}</p></article>)}</div></section>
    </main>
  );
}

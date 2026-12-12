import Link from "next/link";

export default function LoginPage() {
  return <main className="grid min-h-screen place-items-center px-5 py-12">
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
      <Link href="/" className="text-lg font-bold">visit<span className="text-blue-600">flow</span></Link>
      <p className="mt-8 text-sm font-semibold text-blue-600">WELCOME BACK</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Sign in to your account</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">Access is provided by your administrator. Public registration is disabled.</p>
      <form className="mt-8 space-y-5">
        <label className="block text-sm font-medium text-slate-700">Email<input type="email" autoComplete="email" placeholder="you@company.com" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" required /></label>
        <label className="block text-sm font-medium text-slate-700">Password<input type="password" autoComplete="current-password" placeholder="Enter your password" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" required /></label>
        <button type="button" disabled className="w-full cursor-not-allowed rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white opacity-60">Authentication setup in progress</button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400"><Link href="/" className="hover:text-blue-600">Back to home</Link></p>
    </div>
  </main>;
}

import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 py-20 px-6">
      <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Employee Management System</p>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900">Admin panel for employees, roles, departments, and salary management.</h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600">Built with Next.js, TypeScript, Tailwind CSS, and MongoDB. Use the admin login to access dashboard metrics, employee CRUD, department management, and salary history.</p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row">
            <Link href="/login" className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
              Admin login
            </Link>
            <Link href="/dashboard" className="inline-flex items-center justify-center rounded-full border border-slate-900 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
              View dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

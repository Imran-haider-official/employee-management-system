'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, Briefcase, Layers, DollarSign, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

interface Stats {
  totalEmployees: number;
  totalDepartments: number;
  totalSalaryRecords: number;
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({ totalEmployees: 0, totalDepartments: 0, totalSalaryRecords: 0 });

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) fetchStats();
  }, [user, isLoading, router]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/stats', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setStats(await res.json());
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="h-8 w-8 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  const statsCards = [
    { label: 'Total Employees', value: stats.totalEmployees, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Departments', value: stats.totalDepartments, icon: Layers, color: 'bg-violet-50 text-violet-600' },
    { label: 'Open Roles', value: 0, icon: Briefcase, color: 'bg-amber-50 text-amber-600' },
    { label: 'Salary Records', value: stats.totalSalaryRecords, icon: DollarSign, color: 'bg-emerald-50 text-emerald-600' },
  ];

  const quickLinks = [
    { href: '/employees', title: 'Employee Management', desc: 'Add, update, and delete employees. Manage departments, positions, and salary info.', color: 'border-blue-100 hover:border-blue-300' },
    { href: '/departments', title: 'Department Management', desc: 'Create and manage departments. Assign employees for better organization.', color: 'border-violet-100 hover:border-violet-300' },
    { href: '/salaries', title: 'Salary Records', desc: 'Track employee salaries, bonuses, and raises. Maintain complete payment history.', color: 'border-emerald-100 hover:border-emerald-300' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* Header */}
          <div>
            <p className="text-sm font-medium text-slate-500">Welcome back, {user.name ?? user.email}</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          </div>

          {/* Stats */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statsCards.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{label}</p>
                    <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick links */}
          <div>
            <h2 className="text-base font-semibold text-slate-900 mb-4">Quick Access</h2>
            <div className="grid gap-5 lg:grid-cols-3">
              {quickLinks.map(({ href, title, desc, color }) => (
                <Link
                  key={href}
                  href={href}
                  className={`group rounded-2xl border-2 bg-white p-6 shadow-sm transition-all ${color}`}
                >
                  <h3 className="font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">{desc}</p>
                  <div className="mt-4 flex items-center gap-1 text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                    Go to {title.split(' ')[0]} <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

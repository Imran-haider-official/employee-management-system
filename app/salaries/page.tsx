'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

interface SalaryRecord {
  _id: string;
  employee: { _id: string; name: string };
  amount: number;
  date: string;
  type: string;
}

interface Employee {
  _id: string;
  name: string;
}

const typeStyles: Record<string, string> = {
  monthly: 'bg-slate-100 text-slate-700',
  bonus: 'bg-emerald-100 text-emerald-700',
  raise: 'bg-blue-100 text-blue-700',
};

export default function SalariesPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    employee: '', amount: '', date: new Date().toISOString().split('T')[0], type: 'monthly',
  });

  useEffect(() => {
    if (!isLoading && !user) { router.push('/login'); return; }
    if (user) { fetchSalaries(); fetchEmployees(); }
  }, [user, isLoading, router]);

  const fetchSalaries = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/salaries', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setSalaries(await res.json());
    } catch (error) {
      console.error('Error fetching salaries:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/employees?limit=1000', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setEmployees(data.employees); }
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/salaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchSalaries();
        setShowModal(false);
        setFormData({ employee: '', amount: '', date: new Date().toISOString().split('T')[0], type: 'monthly' });
      }
    } catch (error) {
      console.error('Error saving salary:', error);
    }
  };

  if (isLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="h-8 w-8 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin" />
    </div>
  );
  if (!user) return null;

  const total = salaries.reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl mx-auto space-y-6">

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Salary Records</h1>
              <p className="mt-1 text-sm text-slate-500">Track employee salary payments and bonuses.</p>
            </div>
            {user.role === 'admin' && (
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                <Plus className="h-4 w-4" />
                Add Record
              </button>
            )}
          </div>

          {/* Summary card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Paid Out</p>
              <p className="text-2xl font-bold text-slate-900">${total.toLocaleString()}</p>
            </div>
            <div className="ml-8">
              <p className="text-sm text-slate-500">Total Records</p>
              <p className="text-2xl font-bold text-slate-900">{salaries.length}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left py-3 px-4 font-medium text-slate-500">Employee</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-500">Amount</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-500">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {salaries.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400">No salary records found.</td>
                    </tr>
                  ) : salaries.map((salary) => (
                    <tr key={salary._id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900">{salary.employee?.name ?? '—'}</td>
                      <td className="py-3 px-4 text-slate-700 font-semibold">${salary.amount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${typeStyles[salary.type] ?? typeStyles.monthly}`}>
                          {salary.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{new Date(salary.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900">Add Salary Record</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Employee</label>
                <select
                  value={formData.employee}
                  onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
                  required
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                >
                  <option value="">Select employee</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount ($)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="5000"
                  required
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                >
                  <option value="monthly">Monthly</option>
                  <option value="bonus">Bonus</option>
                  <option value="raise">Raise</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 transition"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition">
                  Add Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

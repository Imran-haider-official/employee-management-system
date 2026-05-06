import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SalaryRecord from '@/models/SalaryRecord';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await dbConnect();

  const { id } = await params;
  const salaries = await SalaryRecord.find({ employee: id }).sort({ date: -1 });

  return NextResponse.json(salaries);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  const { amount, date, type } = await request.json();

  const salary = new SalaryRecord({ employee: id, amount, date, type });
  await salary.save();

  return NextResponse.json(salary, { status: 201 });
}
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Department from '@/models/Department';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = verifyToken(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await dbConnect();

  const departments = await Department.find();

  return NextResponse.json(departments);
}

export async function POST(request: NextRequest) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { name, description } = await request.json();

  const department = new Department({ name, description });
  await department.save();

  return NextResponse.json(department, { status: 201 });
}
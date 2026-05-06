import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Department from '@/models/Department';
import { verifyToken } from '@/lib/auth';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  const { name, description } = await request.json();

  const department = await Department.findByIdAndUpdate(id, { name, description }, { new: true });
  if (!department) return NextResponse.json({ error: 'Department not found' }, { status: 404 });

  return NextResponse.json(department);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  const department = await Department.findByIdAndDelete(id);
  if (!department) return NextResponse.json({ error: 'Department not found' }, { status: 404 });

  return NextResponse.json({ message: 'Department deleted' });
}
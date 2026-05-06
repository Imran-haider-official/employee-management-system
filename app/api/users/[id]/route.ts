import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  const { email, name, role } = await request.json();

  const updatedUser = await User.findByIdAndUpdate(id, { email, name, role }, { new: true }).select('-password');
  if (!updatedUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json(updatedUser);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({ message: 'User deleted' });
}
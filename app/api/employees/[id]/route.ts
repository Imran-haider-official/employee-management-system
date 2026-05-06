import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Employee from '@/models/Employee';
import Department from '@/models/Department';
import { verifyToken } from '@/lib/auth';
import mongoose from 'mongoose';

async function resolveDepartment(department: string | undefined) {
  if (!department) return undefined;
  if (mongoose.Types.ObjectId.isValid(department)) return department;
  const dept = await Department.findOneAndUpdate(
    { name: { $regex: new RegExp(`^${department}$`, 'i') } },
    { $setOnInsert: { name: department } },
    { upsert: true, new: true }
  );
  return dept._id;
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  try {
    const { name, email, phone, department, salary, position } = await request.json();
    const deptId = await resolveDepartment(department);
    const employee = await Employee.findByIdAndUpdate(
      id,
      { name, email, phone, department: deptId, salary: salary ? Number(salary) : undefined, position },
      { new: true }
    );
    if (!employee) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    return NextResponse.json(employee);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  const { id } = await params;
  const employee = await Employee.findByIdAndDelete(id);
  if (!employee) return NextResponse.json({ error: 'Employee not found' }, { status: 404 });

  return NextResponse.json({ message: 'Employee deleted' });
}
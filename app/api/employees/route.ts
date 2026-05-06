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

export async function GET(request: NextRequest) {
  const user = verifyToken(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await dbConnect();

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const department = searchParams.get('department');
  const search = searchParams.get('search');

  const query: any = {};
  if (department) query.department = department;
  if (search) query.name = { $regex: search, $options: 'i' };

  const employees = await Employee.find(query)
    .populate('department')
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Employee.countDocuments(query);

  return NextResponse.json({ employees, total, page, limit });
}

export async function POST(request: NextRequest) {
  const user = verifyToken(request);
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await dbConnect();

  try {
    const { name, email, phone, department, salary, position } = await request.json();
    const deptId = await resolveDepartment(department);
    const employee = new Employee({ name, email, phone, department: deptId, salary: salary ? Number(salary) : undefined, position });
    await employee.save();
    return NextResponse.json(employee, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
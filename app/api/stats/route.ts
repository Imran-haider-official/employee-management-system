import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Employee from '@/models/Employee';
import Department from '@/models/Department';
import SalaryRecord from '@/models/SalaryRecord';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const user = verifyToken(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await dbConnect();

  const [totalEmployees, totalDepartments, totalSalaryRecords] = await Promise.all([
    Employee.countDocuments(),
    Department.countDocuments(),
    SalaryRecord.countDocuments(),
  ]);

  return NextResponse.json({
    totalEmployees,
    totalDepartments,
    totalSalaryRecords,
  });
}
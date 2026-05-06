import mongoose from 'mongoose';

const SalaryRecordSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ['monthly', 'bonus', 'raise'], default: 'monthly' },
}, { timestamps: true });

export default mongoose.models.SalaryRecord || mongoose.model('SalaryRecord', SalaryRecordSchema);
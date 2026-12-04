import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, trim: true, required: true, maxlength: 120 },
  status: { type: String, enum: ['todo', 'done'], default: 'todo' },
  dueDate: { type: Date, default: null },
}, { timestamps: true });

taskSchema.index({ owner: 1, createdAt: -1 });
export default mongoose.model('Task', taskSchema);

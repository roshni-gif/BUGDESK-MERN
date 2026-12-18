import mongoose from 'mongoose';
import { PRIORITIES, STATUSES } from './validation.js';

const bugSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: STATUSES, default: 'Open' }
}, { timestamps: true, versionKey: false });

const Bug = mongoose.model('Bug', bugSchema);

export async function mongoRepository(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return {
    list: () => Bug.find().sort({ createdAt: -1, _id: -1 }).lean(),
    create: async (data) => (await Bug.create(data)).toObject(),
    update: (id, data) => Bug.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean(),
    remove: (id) => Bug.findByIdAndDelete(id).lean(),
    close: () => mongoose.disconnect()
  };
}

// Demo mode is for quick practice only. Data disappears when the server restarts.
export function memoryRepository() {
  const bugs = new Map();
  return {
    async list() { return [...bugs.values()].reverse(); },
    async create(data) {
      const _id = new mongoose.Types.ObjectId().toString();
      const now = new Date().toISOString();
      const bug = { _id, ...data, createdAt: now, updatedAt: now };
      bugs.set(_id, bug);
      return bug;
    },
    async update(id, data) {
      if (!bugs.has(id)) return null;
      const bug = { ...bugs.get(id), ...data, updatedAt: new Date().toISOString() };
      bugs.set(id, bug);
      return bug;
    },
    async remove(id) {
      const bug = bugs.get(id);
      bugs.delete(id);
      return bug ?? null;
    },
    async close() {}
  };
}

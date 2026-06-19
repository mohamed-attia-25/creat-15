import { Schema, model, models } from 'mongoose';

const NoteSchema = new Schema(
  {
    title: { type: String, default: 'Untitled note' },
    content: { type: String, default: '' },
    sketch: { type: String, default: '' },
    tags: { type: [String], default: [] },
    notebook: { type: String, default: 'Personal' },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const NoteModel = models.Note || model('Note', NoteSchema);

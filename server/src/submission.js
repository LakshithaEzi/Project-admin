import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    ciphertext: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export const Submission = mongoose.model('Submission', submissionSchema);

import mongoose from "mongoose";

const SubmissionSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    country: String,
    age: String,
    gender: String,
    fan: String,
    duration: String,
    reason: String,
  },
  { timestamps: true }
);

export default mongoose.models.Submission ||
  mongoose.model("Submission", SubmissionSchema);
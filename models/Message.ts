import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
  userId: String,
  email: String,
  sender: String, // "user" | "admin"
  message: String,
}, { timestamps: true });

export default mongoose.models.Message ||
  mongoose.model("Message", MessageSchema);
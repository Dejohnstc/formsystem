import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    await connectDB();

    const messages = await Message.find({ userId }).sort({ createdAt: 1 });

    return Response.json(messages);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
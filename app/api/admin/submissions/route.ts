import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";

export async function GET() {
  try {
    await connectDB();

    const submissions = await Submission.find().sort({ createdAt: -1 });

    return Response.json(submissions);
  } catch (error) {
    return Response.json(
      { error: "Failed to fetch" },
      { status: 500 }
    );
  }
}
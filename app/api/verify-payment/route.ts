import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";

export async function POST(req: Request) {
  try {
    const { reference, form } = await req.json();

    // 🔐 verify with Paystack
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const data = await res.json();

    if (data?.data?.status === "success") {
      await connectDB();

      await Submission.create({
        ...form,
        paymentStatus: "paid",
        reference,
      });

      return Response.json({ success: true });
    }

    return Response.json({ success: false });
  } catch (error) {
    console.error(error);
    return Response.json({ success: false }, { status: 500 });
  }
}
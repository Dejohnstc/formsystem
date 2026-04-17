import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const from = body.from;
    const to = body.to;
    const text = body.text || "No message";

    // 🔥 Extract userId from email (reply+id@domain.com)
    const userId = to.match(/\+(.*?)@/)?.[1];

    await connectDB();

    // 💾 Save message
    await Message.create({
      userId,
      email: from,
      sender: "user",
      message: text,
    });

    // 🔔 Notify admin via Gmail
    await resend.emails.send({
      from: "Notifier <noreply@obiresoffice.com>",
      to: "obiresoffice@gmail.com",
      subject: "📩 New Reply Received",
      html: `
        <h3>New reply from ${from}</h3>
        <p>${text}</p>
      `,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Inbound failed" }, { status: 500 });
  }
}
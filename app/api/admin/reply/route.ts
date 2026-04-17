import { Resend } from "resend";
import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";

const resend = new Resend(process.env.RESEND_API_KEY);

type ReplyRequest = {
  email: string;
  message: string;
  userId: string;
};

export async function POST(req: Request) {
  try {
    const { email, message, userId }: ReplyRequest = await req.json();

    // ✅ connect DB
    await connectDB();

    // 💾 SAVE ADMIN MESSAGE
    await Message.create({
      userId,
      email,
      sender: "admin",
      message,
    });

    // 📩 SEND EMAIL
    await resend.emails.send({
      from: "Obires Office <noreply@obiresoffice.com>",
      to: email,
      subject: "Reply from Support",
      replyTo: "obiresoffice@gmail.com", // for now

      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>You've got a reply 🎉</h2>
          <p>${message}</p>

          <hr style="margin:20px 0;" />

          <p style="font-size: 12px; color: #666;">
            You can reply directly to this email to continue the conversation.
          </p>
        </div>
      `,
    });

    return Response.json({ success: true });

  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to send reply" },
      { status: 500 }
    );
  }
}
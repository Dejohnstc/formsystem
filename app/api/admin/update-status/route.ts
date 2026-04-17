import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { id, status } = await req.json();

    await connectDB();

    const user = await Submission.findByIdAndUpdate(
      id,
      { paymentStatus: status },
      { new: true }
    );

    if (!user) {
      return Response.json({ success: false }, { status: 404 });
    }

    // 📧 SEND EMAIL BASED ON STATUS
    if (status === "approved") {
      await resend.emails.send({
        from: "Fan Membership <noreply@obiresoffice.com>",
        to: user.email,
        subject: "Payment Approved 🎉",
        html: `
          <div style="font-family: Arial; padding:20px;">
            <h2>Congratulations 🎉</h2>
            <p>Your membership payment has been <b>approved</b>.</p>
            <p>You now have full access to exclusive features.</p>

            <a href="https://yourwebsite.com/dashboard"
              style="display:inline-block;margin-top:15px;padding:10px 20px;background:#16a34a;color:white;text-decoration:none;border-radius:5px;">
              Go to Dashboard
            </a>

            <p style="margin-top:20px;font-size:12px;color:#777;">
              Thank you for joining us 💚
            </p>
          </div>
        `,
      });
    }

    if (status === "rejected") {
      await resend.emails.send({
        from: "Fan Membership <noreply@obiresoffice.com>",
        to: user.email,
        subject: "Payment Issue ⚠️",
        html: `
          <div style="font-family: Arial; padding:20px;">
            <h2>Payment Not Verified ❌</h2>
            <p>We couldn't verify your payment.</p>
            <p>Please try again or contact support.</p>

            <a href="https://yourwebsite.com/payment"
              style="display:inline-block;margin-top:15px;padding:10px 20px;background:#dc2626;color:white;text-decoration:none;border-radius:5px;">
              Retry Payment
            </a>

            <p style="margin-top:20px;font-size:12px;color:#777;">
              If you believe this is an error, reply to this email.
            </p>
          </div>
        `,
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ success: false }, { status: 500 });
  }
}
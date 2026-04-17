import { Resend } from "resend";
import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";

const resend = new Resend(process.env.RESEND_API_KEY);

type SubmissionData = {
  name: string;
  email: string;
  dob?: string;
  gender?: string;
  age?: string;
  country?: string;
  state?: string;
  address?: string;
  phone?: string;
  marital?: string;
  occupation?: string;
  duration?: string;
  membership?: string;
  payment?: string;
  rating?: string;
  paymentStatus?: "pending" | "approved" | "rejected";
  proof?: string;
};

export async function POST(req: Request) {
  try {
    const data: SubmissionData = await req.json();

    // ✅ DB
    await connectDB();
    await Submission.create(data);

    const isCrypto = data.paymentStatus === "pending";

    // ===============================
    // 📧 ADMIN EMAIL
    // ===============================
    await resend.emails.send({
      from: "Fan System <noreply@obiresoffice.com>",
      to: "obiresoffice@gmail.com",
      subject: `🚀 New Submission (${data.payment || "N/A"})`,
      replyTo: data.email,
      html: `
        <div style="font-family: Arial; background:#f4f4f4; padding:20px;">
          <div style="max-width:600px;margin:auto;background:white;border-radius:10px;overflow:hidden;">
            
            <div style="background:#16a34a;color:white;padding:20px;text-align:center;">
              <h2>New Fan Registration</h2>
            </div>

            <div style="padding:20px;color:#333;">

              <h3>👤 User</h3>
              <p><b>Name:</b> ${data.name}</p>
              <p><b>Email:</b> ${data.email}</p>
              <p><b>Phone:</b> ${data.phone}</p>

              <hr/>

              <h3>🌍 Location</h3>
              <p>${data.country}, ${data.state}</p>
              <p>${data.address}</p>

              <hr/>

              <h3>💳 Payment</h3>
              <p><b>Method:</b> ${data.payment}</p>
              <p><b>Status:</b> ${data.paymentStatus || "pending"}</p>

              ${
                data.proof
                  ? `
                  <p><b>Proof:</b></p>
                  <img src="https://obiresoffice.com${data.proof}" width="200"/>
                `
                  : ""
              }

              <hr/>

              <h3>⭐ Extra</h3>
              <p><b>Membership:</b> ${data.membership}</p>
              <p><b>Rating:</b> ${data.rating}</p>

              <a href="https://obiresoffice.com/admin/dashboard"
                style="display:inline-block;margin-top:20px;padding:10px 20px;background:#16a34a;color:white;text-decoration:none;border-radius:5px;">
                Open Dashboard
              </a>

            </div>

          </div>
        </div>
      `,
    });

    // ===============================
    // 📧 USER EMAIL
    // ===============================
    await resend.emails.send({
      from: "Fan Club <noreply@obiresoffice.com>",
      to: data.email,
      subject: "✅ Registration Received",
      html: `
        <div style="font-family: Arial; background:#f4f4f4; padding:20px;">
          
          <div style="max-width:600px;margin:auto;background:white;border-radius:10px;overflow:hidden;">
            
            <div style="background:#16a34a;color:white;padding:20px;text-align:center;">
              <h2>🎉 Welcome ${data.name}</h2>
            </div>

            <div style="padding:20px;color:#333;">
              
              <p>We’ve received your registration.</p>

              ${
                isCrypto
                  ? `
                  <p style="color:#f59e0b;">
                    ⏳ Your crypto payment is under review.
                  </p>
                  `
                  : `
                  <p style="color:#16a34a;">
                    💳 Your payment is being processed.
                  </p>
                  `
              }

              <hr/>

              <h3>Your Info</h3>
              <p><b>Email:</b> ${data.email}</p>
              <p><b>Country:</b> ${data.country}</p>
              <p><b>Membership:</b> ${data.membership}</p>

              <hr/>

              <p>
                We’ll notify you once your access is approved.
              </p>

            </div>

            <div style="background:#f9fafb;padding:15px;text-align:center;font-size:12px;color:#888;">
              © ObiresOffice
            </div>

          </div>

        </div>
      `,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
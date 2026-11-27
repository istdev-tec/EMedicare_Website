import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendOTP(email, otp, purpose = "verification") {
  const isReset = purpose === "reset";

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,

    subject: isReset
      ? "Healthcare System - Password Reset"
      : "Healthcare System - Email Verification",

    text: `
Healthcare Management System

Your ${isReset ? "password reset" : "email verification"} code is: ${otp}

This code will expire in 10 minutes.

If you did not request this code, please ignore this email.
    `,
  });
}

export async function sendAppointmentEmail(email) {
  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,

    subject: "Healthcare Management System - Appointment Update",

    text: `
Healthcare Management System

You have a new appointment-related notification.

Please log in to your account and visit the Notifications
section to view the latest information.

This is an automated notification.
Please do not reply to this email.
    `,
  });
}

// confirmation after the appointment is confirmed.
export async function sendAppointmentConfirmationEmail(email, fullName) {
  await transporter.sendMail({
    from: { name: "EMedicare", address: process.env.SMTP_USER },
    to: email,
    subject: "Appointment Confirmed - EMedicare",
    text: `Dear ${fullName || "Patient"},

Your appointment has been successfully confirmed.

Please log in to your EMedicare account and visit My Appointments to view your appointment details, including the date, time, doctor and clinic.

Thank you for choosing EMedicare.

Best regards,
EMedicare Team

This is an automated email. Please do not reply.`,
  });
}

import { Resend } from 'resend';

const RESEND_API_KEY = process.env.RESEND_API_KEY;

let resend: Resend | null = null;
if (RESEND_API_KEY && RESEND_API_KEY !== 're_yourresendkey') {
  resend = new Resend(RESEND_API_KEY);
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (resend) {
    try {
      const data = await resend.emails.send({
        from: 'MediConnect AI <onboarding@resend.dev>', // Resend sandbox testing sender
        to,
        subject,
        html,
      });
      console.log('Resend email sent successfully:', data);
      return { success: true, data };
    } catch (error) {
      console.error('Error sending email via Resend:', error);
    }
  }

  // Fallback Mock log
  console.log(`
==================================================
[MOCK EMAIL SENT]
To: ${to}
Subject: ${subject}
==================================================
${html.replace(/<[^>]*>/g, '\n')}
==================================================
  `);
  return { success: true, mock: true };
}

export async function sendAppointmentReminder(email: string, details: {
  doctorName: string;
  hospitalName: string;
  date: string;
  slot: string;
}) {
  return sendEmail({
    to: email,
    subject: `Appointment Reminder: Dr. ${details.doctorName}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2>MediConnect AI - Visit Reminder</h2>
        <p>This is a reminder for your upcoming health consultation:</p>
        <ul>
          <li><strong>Doctor:</strong> Dr. ${details.doctorName}</li>
          <li><strong>Clinic:</strong> ${details.hospitalName}</li>
          <li><strong>Date:</strong> ${details.date}</li>
          <li><strong>Time Slot:</strong> ${details.slot}</li>
        </ul>
        <p>If you need to reschedule or cancel, please log in to your patient dashboard.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;" />
        <small style="color: #888;">This is an automated notification from MediConnect AI.</small>
      </div>
    `,
  });
}

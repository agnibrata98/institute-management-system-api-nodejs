import { transporter } from "../config/emailConfig";
import nodemailer from "nodemailer";

interface Attachment {
  filename: string;
  path?: string;
  cid?: string;
}


/**
 * Send an email with optional attachments
 * @param to - Recipient email
 * @param subject - Email subject
 * @param htmlContent - HTML content
 * @param attachments - Optional array of attachments
 */
export const sendStudentReportMail = async (
  to: string,
  subject: string,
  htmlContent: string,
  attachments: Attachment[] = []
): Promise<void> => {
  try {
    const mailOptions: nodemailer.SendMailOptions = {
      from: `"Admin Team" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: htmlContent,
      attachments,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Mail sent successfully to ${to}`);
  } catch (error) {
    console.error("❌ Error sending email:", error);
    throw new Error("Failed to send email");
  }
};
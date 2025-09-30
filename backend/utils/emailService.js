import nodemailer from "nodemailer";
import { registrationEmailTemplate } from "./emailTemplates.js";
import { loginNotificationEmailTemplate } from "./emailTemplates.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendRegistrationEmail = async (toEmail, userName) => {
  const mailOptions = {
    from: `"MyApp Team" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Welcome to MyApp 🎉",
    html: registrationEmailTemplate(userName),
  };

  return transporter.sendMail(mailOptions);
};

// emailService.js

export const sendLoginEmail = async (toEmail, userName) => {
  const loginTime = new Date().toLocaleString(); // you can format as needed

  const mailOptions = {
    from: `"MyApp Team" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Login Alert - MyApp",
    html: loginNotificationEmailTemplate(userName, loginTime),
  };

  return transporter.sendMail(mailOptions);
};


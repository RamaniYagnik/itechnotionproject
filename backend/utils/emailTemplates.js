// emailTemplates.js
export const registrationEmailTemplate = (userName) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
    
    <!-- Header -->
    <div style="background: linear-gradient(90deg, #6a5af9, #8f71f8); color: #fff; padding: 30px; text-align: center;">
      <h1 style="margin: 0; font-size: 28px;">Welcome to MyApp!</h1>
    </div>
    
    <!-- Body -->
    <div style="background: #f9f9f9; padding: 30px;">
      <p style="font-size: 16px; margin: 0 0 15px;">Hello <strong>${userName}</strong>,</p>
      <p style="font-size: 14px; color: #555; line-height: 1.6;">
        Thank you for registering with <strong>MyApp</strong>. We are excited to have you on board and look forward to providing you with the best experience possible.
      </p>
      <p style="font-size: 12px; color: #999; margin-top: 20px;">If you did not register for MyApp, please ignore this email.</p>
    </div>
    
    <!-- Footer -->
    <div style="background: #f1f1f1; padding: 20px; text-align: center; font-size: 12px; color: #777;">
      <p>Need help? Contact our support team at <a href="mailto:support@myapp.com" style="color: #6a5af9; text-decoration: none;">support@myapp.com</a></p>
      <p>© ${new Date().getFullYear()} MyApp. All rights reserved.</p>
    </div>
    
  </div>
`;

// emailTemplates.js
export const loginNotificationEmailTemplate = (userName, loginTime) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
    
    <!-- Header -->
    <div style="background: linear-gradient(90deg, #6a5af9, #8f71f8); color: #fff; padding: 30px; text-align: center;">
      <h1 style="margin: 0; font-size: 28px;">Login Notification</h1>
    </div>
    
    <!-- Body -->
    <div style="background: #f9f9f9; padding: 30px;">
      <p style="font-size: 16px; margin: 0 0 15px;">Hello <strong>${userName}</strong>,</p>
      <p style="font-size: 14px; color: #555; line-height: 1.6;">
        You have successfully logged in to <strong>MyApp</strong> on <strong>${loginTime}</strong>.
      </p>
      <p style="font-size: 14px; color: #555; line-height: 1.6;">
        If this wasn’t you, please secure your account immediately by changing your password or contacting our support team.
      </p>
    </div>
    
    <!-- Footer -->
    <div style="background: #f1f1f1; padding: 20px; text-align: center; font-size: 12px; color: #777;">
      <p>Need help? Contact our support team at <a href="mailto:support@myapp.com" style="color: #6a5af9; text-decoration: none;">support@myapp.com</a></p>
      <p>© ${new Date().getFullYear()} MyApp. All rights reserved.</p>
    </div>
    
  </div>
`;

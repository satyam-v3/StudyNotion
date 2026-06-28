export const otpTemplate = (otp) => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
            <h2 style="color: #1e293b; text-align: center;">StudyNotion Verification</h2>
            <p style="color: #475569; font-size: 16px;">Hello,</p>
            <p style="color: #475569; font-size: 16px;">Thank you for registering with StudyNotion. To complete your registration, please use the following One-Time Password (OTP):</p>
            <div style="background-color: #f8fafc; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
                <span style="font-size: 24px; font-weight: bold; color: #0f172a; letter-spacing: 4px;">${otp}</span>
            </div>
            <p style="color: #475569; font-size: 14px;">This OTP is valid for 5 minutes. If you did not request this verification, please ignore this email.</p>
            <br />
            <p style="color: #475569; font-size: 16px;">Happy Learning,<br/>The StudyNotion Team</p>
        </div>
  `;
};
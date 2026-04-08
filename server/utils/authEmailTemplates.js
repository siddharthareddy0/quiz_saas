export function verificationEmailHtml({ name, verifyUrl }) {
  const safeName = name || 'there';
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>Email verification</h2>
      <p>Hi ${safeName},</p>
      <p>Please verify your email by clicking the link below:</p>
      <p><a href="${verifyUrl}">Verify email</a></p>
      <p>If you didn't create this account, you can ignore this email.</p>
    </div>
  `;
}

export function resetPasswordEmailHtml({ name, resetUrl }) {
  const safeName = name || 'there';
  return `
    <div style="font-family: Arial, sans-serif; line-height: 1.5;">
      <h2>Reset your password</h2>
      <p>Hi ${safeName},</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetUrl}">Reset password</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
    </div>
  `;
}

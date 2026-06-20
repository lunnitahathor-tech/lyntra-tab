import nodemailer from 'nodemailer';

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.acumbamail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 25);
const SMTP_USER = process.env.SMTP_USER || 'soporte@eivor.es';
const SMTP_PASSWORD = process.env.SMTP_AUTH_TOKEN || process.env.SMTP_PASSWORD;
const SMTP_FROM = process.env.SMTP_FROM || process.env.SMTP_USER || 'eth@eivor.es';
const SMTP_SECURE = process.env.SMTP_SECURE === 'true';

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASSWORD,
    },
});

export const emailService = {
    async sendPasswordResetEmail(to: string, resetLink: string, language: 'es' | 'en' = 'es') {
        const subject = language === 'es'
            ? 'Restablecer contraseña - Eivor Treasury'
            : 'Reset Password - Eivor Treasury';

        const html = language === 'es'
            ? `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h2>Restablecer Contraseña</h2>
                    <p>Has solicitado restablecer tu contraseña en Eivor Treasury.</p>
                    <p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
                    <p>
                        <a href="${resetLink}" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                            Restablecer Contraseña
                        </a>
                    </p>
                    <p>O copia y pega este enlace en tu navegador:</p>
                    <p>${resetLink}</p>
                    <p>Este enlace expirará en 1 hora.</p>
                    <p>Si no solicitaste esto, puedes ignorar este correo.</p>
                    <hr>
                    <p style="font-size: 12px; color: #666;">Eivor Treasury Hub</p>
                </div>
            `
            : `
                <div style="font-family: Arial, sans-serif; color: #333;">
                    <h2>Reset Password</h2>
                    <p>You have requested to reset your password at Eivor Treasury.</p>
                    <p>Click the link below to create a new password:</p>
                    <p>
                        <a href="${resetLink}" style="background-color: #0070f3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                            Reset Password
                        </a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <p>${resetLink}</p>
                    <p>This link will expire in 1 hour.</p>
                    <p>If you did not request this, you can ignore this email.</p>
                    <hr>
                    <p style="font-size: 12px; color: #666;">Eivor Treasury Hub</p>
                </div>
            `;

        try {
            const info = await transporter.sendMail({
                from: `"Eivor Treasury Hub" <${SMTP_FROM}>`,
                to,
                subject,
                html,
            });
            console.log('Message sent: %s', info.messageId);
            return { success: true };
        } catch (error) {
            console.error('Error sending email:', error);
            return { success: false, error };
        }
    }
};

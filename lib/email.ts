import { Resend } from 'resend';

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
        console.error('RESEND_API_KEY not configured. Password reset URL:', resetUrl);
        return { success: false, error: 'Email service not configured' };
    }

    const resend = new Resend(apiKey);

    try {
        const { data, error } = await resend.emails.send({
            from: 'Nitro Repacks <onboarding@resend.dev>',
            to: email,
            subject: 'Redefinir sua senha - Nitro Repacks',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                </head>
                <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #0a0a0a; margin: 0; padding: 40px 20px;">
                    <div style="max-width: 480px; margin: 0 auto; background-color: #18181b; border-radius: 8px; overflow: hidden; border: 1px solid #27272a;">
                        <div style="padding: 32px; text-align: center; border-bottom: 1px solid #27272a;">
                            <h1 style="color: #ffffff; font-size: 24px; font-weight: 800; font-style: italic; letter-spacing: -0.05em; margin: 0;">NITRO REPACKS</h1>
                        </div>
                        <div style="padding: 32px;">
                            <h2 style="color: #ffffff; font-size: 18px; font-weight: 600; margin: 0 0 16px 0;">Redefinir sua senha</h2>
                            <p style="color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 24px 0;">
                                Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha.
                            </p>
                            <a href="${resetUrl}" style="display: inline-block; background-color: #6d28d9; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 4px; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em;">
                                Redefinir Senha
                            </a>
                            <p style="color: #71717a; font-size: 12px; line-height: 1.6; margin: 24px 0 0 0;">
                                Se você não solicitou a redefinição de senha, ignore este email. O link expira em 1 hora.
                            </p>
                        </div>
                        <div style="padding: 24px 32px; background-color: #0f0f10; border-top: 1px solid #27272a;">
                            <p style="color: #52525b; font-size: 11px; text-align: center; margin: 0;">
                                © ${new Date().getFullYear()} Nitro Repacks. Todos os direitos reservados.
                            </p>
                        </div>
                    </div>
                </body>
                </html>
            `
        });

        if (error) {
            console.error('Resend error:', error);
            return { success: false, error: error.message };
        }

        console.log('Email sent successfully:', data);
        return { success: true, data };
    } catch (error) {
        console.error('Failed to send email:', error);
        return { success: false, error: 'Failed to send email' };
    }
}

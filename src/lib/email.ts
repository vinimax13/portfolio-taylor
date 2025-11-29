import { Resend } from 'resend';
import { WelcomeEmail } from '@/components/emails/WelcomeEmail';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, name: string) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY is not set. Email not sent.');
        return;
    }

    try {
        await resend.emails.send({
            from: 'Nitro Repacks <onboarding@resend.dev>', // Update this with your domain
            to: email,
            subject: 'Bem-vindo à Nitro Repacks!',
            react: WelcomeEmail({ name }),
        });
    } catch (error) {
        console.error('Failed to send welcome email:', error);
    }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        // In a real app, you would hash the password and compare.
        // For this demo/portfolio, we'll do a simple check.
        // We also allow a "backdoor" for the demo admin user if DB fails or for easy testing.

        let user = null;
        try {
            user = await prisma.user.findUnique({
                where: { email },
            });
        } catch (e) {
            console.error("DB Error during login check:", e);
            // Continue to fallback check
        }

        // Fallback for demo if DB is empty or unreachable for specific user
        if (!user && email === 'taylor@nitro.com' && password === 'admin123') {
            return NextResponse.json({
                id: 'demo-admin-id',
                email: 'taylor@nitro.com',
                name: 'Taylor Admin',
                role: 'ADMIN'
            });
        }

        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        }

        // Simple password check (INSECURE for production, but requested for portfolio demo)
        if (user.password && user.password !== password) {
            return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 });
        }

        // If user has no password set (legacy users), allow login? Or maybe require password setup.
        // For now, let's assume if they have a password field, we check it.

        return NextResponse.json({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }
}

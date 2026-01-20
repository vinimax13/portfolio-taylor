import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super-secret-refresh-key';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        let user = null;
        try {
            user = await prisma.user.findUnique({
                where: { email },
            });
        } catch (e) {
            console.error("DB Error during login check:", e);
        }

        // Fallback for demo if DB is empty or unreachable for specific user
        if (!user && email === 'taylor@nitro.com' && password === 'admin123') {
            // For demo user, create a proper session with refresh token
            const accessToken = jwt.sign(
                { userId: 'demo-admin-id', email: 'taylor@nitro.com', name: 'Taylor Admin', role: 'ADMIN' },
                JWT_SECRET,
                { expiresIn: '15m' }
            );

            const refreshToken = jwt.sign(
                { userId: 'demo-admin-id', isDemo: true },
                REFRESH_SECRET,
                { expiresIn: '30d' }
            );

            // Set HttpOnly Cookie for demo user too
            const cookieStore = await cookies();
            cookieStore.set('refresh_token', refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                path: '/',
                maxAge: 30 * 24 * 60 * 60 // 30 days
            });

            // Store a flag in cookie to identify demo user on refresh
            cookieStore.set('demo_user', 'true', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                path: '/',
                maxAge: 30 * 24 * 60 * 60
            });

            return NextResponse.json({
                accessToken,
                user: {
                    id: 'demo-admin-id',
                    email: 'taylor@nitro.com',
                    name: 'Taylor Admin',
                    role: 'ADMIN'
                }
            });
        }

        if (!user) {
            return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
        }

        // Compare password using bcrypt
        const isPasswordValid = user.password
            ? await bcrypt.compare(password, user.password)
            : false;

        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 });
        }

        // Generate Tokens
        const accessToken = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '15m' }
        );

        const refreshToken = jwt.sign(
            { userId: user.id },
            REFRESH_SECRET,
            { expiresIn: '30d' }
        );

        // Save Refresh Token to DB
        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
            }
        });

        // Set HttpOnly Cookie
        const cookieStore = await cookies();
        cookieStore.set('refresh_token', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/',
            maxAge: 30 * 24 * 60 * 60 // 30 days in seconds
        });

        return NextResponse.json({
            accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super-secret-refresh-key';

export async function POST() {
    try {
        const cookieStore = await cookies();
        const refreshToken = cookieStore.get('refresh_token')?.value;
        const isDemoUser = cookieStore.get('demo_user')?.value === 'true';

        if (!refreshToken) {
            return NextResponse.json({ error: 'No refresh token provided' }, { status: 401 });
        }

        // Verify token signature
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, REFRESH_SECRET) as { userId: string; isDemo?: boolean };
        } catch (e) {
            return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
        }

        // Handle demo user refresh
        if (decoded.isDemo || isDemoUser) {
            const newAccessToken = jwt.sign(
                { userId: 'demo-admin-id', email: 'taylor@nitro.com', name: 'Taylor Admin', role: 'ADMIN' },
                JWT_SECRET,
                { expiresIn: '15m' }
            );

            const newRefreshToken = jwt.sign(
                { userId: 'demo-admin-id', isDemo: true },
                REFRESH_SECRET,
                { expiresIn: '30d' }
            );

            cookieStore.set('refresh_token', newRefreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                path: '/',
                maxAge: 30 * 24 * 60 * 60
            });

            return NextResponse.json({
                accessToken: newAccessToken
            });
        }

        // Check DB for token (regular users)
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: refreshToken },
            include: { user: true }
        });

        if (!storedToken || storedToken.revoked) {
            // Token reuse detected! Potential theft.
            // In a real app, you might want to revoke ALL tokens for this user here.
            return NextResponse.json({ error: 'Invalid or revoked token' }, { status: 401 });
        }

        // Revoke current token (Rotation)
        await prisma.refreshToken.update({
            where: { id: storedToken.id },
            data: { revoked: true }
        });

        // Generate New Tokens
        const newAccessToken = jwt.sign(
            { userId: storedToken.user.id, email: storedToken.user.email, name: storedToken.user.name, role: storedToken.user.role },
            JWT_SECRET,
            { expiresIn: '15m' }
        );

        const newRefreshToken = jwt.sign(
            { userId: storedToken.user.id },
            REFRESH_SECRET,
            { expiresIn: '30d' }
        );

        // Save New Refresh Token
        await prisma.refreshToken.create({
            data: {
                token: newRefreshToken,
                userId: storedToken.user.id,
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            }
        });

        // Set New Cookie
        cookieStore.set('refresh_token', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/',
            maxAge: 30 * 24 * 60 * 60
        });

        return NextResponse.json({
            accessToken: newAccessToken
        });

    } catch (error) {
        console.error('Refresh error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

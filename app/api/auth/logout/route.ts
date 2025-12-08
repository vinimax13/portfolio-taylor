import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';

export async function POST() {
    try {
        const cookieStore = await cookies();
        const refreshToken = cookieStore.get('refresh_token')?.value;

        if (refreshToken) {
            // Revoke token in DB
            try {
                // Find first to avoid error if not found (though updateMany works too)
                // Using updateMany to handle potential duplicates or just to be safe if it doesn't exist
                await prisma.refreshToken.updateMany({
                    where: { token: refreshToken },
                    data: { revoked: true }
                });
            } catch (e) {
                console.error("Error revoking token:", e);
            }
        }

        // Clear Cookie
        cookieStore.delete('refresh_token');

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Logout error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

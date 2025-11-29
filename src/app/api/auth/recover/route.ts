import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email } = body;

        if (!email) {
            return NextResponse.json(
                { error: "Email é obrigatório" },
                { status: 400 }
            );
        }

        // Simulate delay
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Mock email sending
        console.log(`[Mock Email] Password recovery email sent to: ${email}`);

        return NextResponse.json({
            ok: true,
            message: "Se o email existir em nossa base, você receberá as instruções.",
        });
    } catch (error) {
        return NextResponse.json(
            { error: "Erro ao processar solicitação" },
            { status: 500 }
        );
    }
}

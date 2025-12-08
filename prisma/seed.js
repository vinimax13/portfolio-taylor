const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    const email = 'taylor@nitro.com';
    const password = 'admin123';
    const name = 'Taylor Admin';

    console.log(`Start seeding user: ${email}...`);

    try {
        const user = await prisma.user.upsert({
            where: { email },
            update: {
                role: 'ADMIN',
                password: password
            },
            create: {
                email,
                name,
                password,
                role: 'ADMIN',
            },
        });
        console.log('User created/updated:', user);
    } catch (error) {
        console.error('Error seeding user:', error);
        throw error;
    }
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });

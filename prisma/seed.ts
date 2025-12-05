const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    const email = 'taylor@nitro.com';
    const password = 'admin123'; // In a real app, hash this!
    const name = 'Taylor Admin';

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

    console.log({ user });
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

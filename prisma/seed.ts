import { PrismaClient, Role } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const passwordHash = await hash('Ts@240500', 10)

    const admin = await prisma.customer.upsert({
        where: { email: 'taylor@example.com' },
        update: {
            role: Role.ADMIN,
            passwordHash,
        },
        create: {
            email: 'taylor@example.com',
            name: 'Taylor Admin',
            passwordHash,
            role: Role.ADMIN,
            emailVerified: true,
        },
    })

    console.log({ admin })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })

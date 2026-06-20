
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const name = "Elizabeth Quintana";
    const user = await prisma.eth_users.findFirst({
        where: {
            OR: [
                { full_name: { contains: name, mode: 'insensitive' } },
                { name: { contains: name, mode: 'insensitive' } },
                { email: { contains: 'lunnitahathor@gmail.com', mode: 'insensitive' } }
            ]
        }
    });

    if (user) {
        console.log("User found:", user);
        const updated = await prisma.eth_users.update({
            where: { id: user.id },
            data: { 
                role: 'SuperAdmin',
                security_level: 9
            }
        });
        console.log("User updated to SuperAdmin:", updated);
    } else {
        console.log("User not found.");
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());

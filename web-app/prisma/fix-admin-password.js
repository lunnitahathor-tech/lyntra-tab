const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DIRECT_URL,
        },
    },
});

async function main() {
    const email = "admin@treasuryos.local";
    const plainPassword = "Admin123!";

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    console.log(`Updating user ${email}...`);

    const user = await prisma.user.update({
        where: { email },
        data: { password: hashedPassword },
    });

    console.log("✅ Password hashed correctly in the database.");
    console.log("Login:", email);
    console.log("Password:", plainPassword);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

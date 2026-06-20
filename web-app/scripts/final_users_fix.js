const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const users = await prisma.user.findMany();
    
    // Find any user that could be Elizabeth
    const superAdmin = users.find(u => u.name && u.name.toLowerCase().includes("elizabeth")) 
                      || users.find(u => u.email && u.email.toLowerCase().includes("admin"));
    
    if (!superAdmin) {
        console.log("Creating Elizabeth Quintana as the only user...");
        await prisma.user.create({
            data: {
                name: "Elizabeth Quintana",
                email: "elizabeth@lyntra.os",
                password: "password123", // placeholder, she should reset it
            }
        });
    } else {
        console.log(`Updating user ${superAdmin.id} to Elizabeth Quintana...`);
        await prisma.user.update({
            where: { id: superAdmin.id },
            data: {
                name: "Elizabeth Quintana",
                email: "elizabeth@lyntra.os"
            }
        });
        
        // Delete all others
        const toDelete = users.filter(u => u.id !== superAdmin.id);
        for (const u of toDelete) {
            await prisma.user.delete({ where: { id: u.id } });
            console.log(`Deleted: ${u.name || u.email}`);
        }
    }
    
    console.log("System sanitized. Only Elizabeth Quintana remains.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

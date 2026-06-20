const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("Fetching all users...");
    const users = await prisma.user.findMany();
    
    // Find Elizabeth Quintana
    const superAdmin = users.find(u => u.name && u.name.toLowerCase().includes("elizabeth"));
    
    if (!superAdmin) {
        console.log("Could not find user 'Elizabeth Quintana'.");
        console.log("All users in DB:");
        users.forEach(u => console.log(u.name, u.email, u.id));
        return;
    }
    
    console.log(`Found Super Admin: ${superAdmin.name} (${superAdmin.id})`);
    
    const usersToDelete = users.filter(u => u.id !== superAdmin.id);
    console.log(`Deleting ${usersToDelete.length} other users...`);
    
    for (const u of usersToDelete) {
        await prisma.user.delete({ where: { id: u.id } }).catch(e => console.error("Failed to delete", u.name, e.message));
        console.log(`Deleted: ${u.name}`);
    }
    
    console.log("All done.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

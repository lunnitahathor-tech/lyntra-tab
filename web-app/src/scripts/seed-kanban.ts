import { PrismaClient } from "@prisma/client";

// Use DIRECT_URL to bypass RLS for administrative seeding
const prisma = new PrismaClient({
    datasourceUrl: process.env.DIRECT_URL
});

async function main() {
    console.log("Starting Kanban seeding...");

    // Get all companies
    const companies = await (prisma as any).eth_companies.findMany({
        select: { id: true, code: true, name: true }
    });

    console.log(`Found ${companies.length} companies.`);

    for (const co of companies) {
        try {
            // Try to find existing board or create new one
            let board = await (prisma as any).eth_kanban_boards.findFirst({
                where: { company_id: co.id }
            });

            if (!board) {
                console.log(`Creating board for ${co.code || co.name}...`);
                board = await (prisma as any).eth_kanban_boards.create({
                    data: {
                        company_id: co.id,
                        name: `Kanban - ${co.code || co.name}`,
                        is_active: true
                    }
                });
            } else {
                console.log(`Board exists for ${co.code || co.name}`);
            }

            // Ensure default columns exist
            const existing = await (prisma as any).eth_kanban_columns.findMany({
                where: { board_id: board.id }
            });

            if (existing.length === 0) {
                console.log(`Creating columns for board ${board.id}...`);
                await (prisma as any).eth_kanban_columns.createMany({
                    data: [
                        { board_id: board.id, name: "Por hacer", position: 1 },
                        { board_id: board.id, name: "En curso", position: 2 },
                        { board_id: board.id, name: "Hecho", position: 3 },
                    ],
                });
            }
        } catch (e) {
            console.error(`Error processing company ${co.code || co.name}:`, e);
        }
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => await prisma.$disconnect());

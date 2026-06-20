const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DIRECT_URL,
        },
    },
});

async function main() {
    const companyId = "GRUPO"; // Standard group ID from previous seeds

    const board = await prisma.kanbanBoard.findFirst({
        where: { name: "Gestión de Tesorería" },
        include: { columns: true }
    });

    if (!board) {
        console.log("Board not found. Run the page once to auto-create it.");
        return;
    }

    const colIniciadas = board.columns.find(c => c.name === "Iniciadas");
    const colProceso = board.columns.find(c => c.name === "En Proceso");
    const colPendiente = board.columns.find(c => c.name === "Pendiente de Aprobación");

    const now = new Date();

    const demoCards = [
        {
            title: "Auditoría de Cuentas Q1",
            description: "Revisión exhaustiva de todos los movimientos bancarios del primer trimestre.",
            priority: "HIGH",
            start_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2),
            due_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5),
            column_id: colProceso?.id,
            position: 0
        },
        {
            title: "Conciliación Santander",
            description: "Sincronización manual de extractos pendientes del mes pasado.",
            priority: "MEDIUM",
            start_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
            due_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3),
            column_id: colIniciadas?.id,
            position: 0
        },
        {
            title: "Aprobación de Transferencia Nóminas",
            description: "Pago mensual de salarios. Requiere validación de Elizabeth.",
            priority: "URGENT",
            start_date: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            due_date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
            column_id: colPendiente?.id,
            position: 0
        }
    ];

    console.log("Creating demo cards...");
    for (const card of demoCards) {
        if (card.column_id) {
            await prisma.kanbanCard.create({ data: card });
        }
    }

    console.log("✅ Demo cards created successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

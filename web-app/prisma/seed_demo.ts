import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log('--- Iniciando Seed Demo ---');

    // 1. Obtener el primer usuario o crear uno por defecto para asignarle las tareas
    let user = await prisma.user.findFirst();
    if (!user) {
         user = await prisma.user.create({
             data: {
                 email: 'demo@lyntra.com',
                 name: 'Demo User',
             }
         });
    }

    // 2. Crear 3 Empresas Demo
    const demoCompanies = [
        { name: 'Empresa Demo Alpha S.L.', tax_id: 'B11111111', company_code: 'demo-alpha' },
        { name: 'Empresa Demo Beta S.A.', tax_id: 'A22222222', company_code: 'demo-beta' },
        { name: 'Startup Demo Gamma', tax_id: 'B33333333', company_code: 'demo-gamma' }
    ];

    const createdCompanies = [];
    for (const cData of demoCompanies) {
        let company = await prisma.company.findFirst({ where: { company_code: cData.company_code } });
        if (!company) {
            company = await prisma.company.create({
                data: {
                    name: cData.name,
                    tax_id: cData.tax_id,
                    company_code: cData.company_code,
                    address: 'Calle Falsa 123, Madrid'
                }
            });
        }
        createdCompanies.push(company);

        const existingMembership = await prisma.membership.findFirst({
            where: { user_id: user.id, company_id: company.id }
        });
        if (!existingMembership) {
            await prisma.membership.create({
                data: { user_id: user.id, company_id: company.id, role: 'admin' }
            });
        }
    }

    const mainCompany = createdCompanies[0];

    // 3. Crear 2 Entidades Bancarias Demo
    const demoBanks = ['Santander', 'BBVA'];
    for (const bank of demoBanks) {
        let bankEntity = await prisma.bankEntity.findFirst({
            where: { company_id: mainCompany.id, bank_name: bank }
        });

        if (!bankEntity) {
            bankEntity = await prisma.bankEntity.create({
                data: {
                    company_id: mainCompany.id,
                    bank_name: bank,
                    credit_limit: bank === 'Santander' ? 50000 : null
                }
            });
        }

        const iban = bank === 'Santander' ? 'ES11 0049 1111 2222 3333 4444' : 'ES22 0182 5555 6666 7777 8888';
        const existingAccount = await prisma.bankAccount.findFirst({ where: { iban } });
        
        if (!existingAccount) {
            await prisma.bankAccount.create({
                data: {
                    company_id: mainCompany.id,
                    bank_entity_id: bankEntity.id,
                    name: `Cuenta ${bank}`,
                    bank_name: bank,
                    iban: iban,
                    type: 'checking',
                    currency: 'EUR'
                }
            });
        }
    }

    // 4. Crear Kanban Demo (Tablero, Columnas y Tareas)
    let board = await prisma.kanbanBoard.findFirst({
        where: { company_id: mainCompany.id, name: 'Tablero Principal Demo' }
    });

    if (!board) {
        board = await prisma.kanbanBoard.create({
            data: {
                company_id: mainCompany.id,
                name: 'Tablero Principal Demo'
            }
        });
    }

    const columnsData = [
        { name: 'To Do', position: 1 },
        { name: 'In Progress', position: 2 },
        { name: 'Done', position: 3 }
    ];

    const createdColumns = [];
    for (const col of columnsData) {
        let column = await prisma.kanbanColumn.findUnique({
            where: { board_id_position: { board_id: board.id, position: col.position } }
        });
        if (!column) {
            column = await prisma.kanbanColumn.create({
                data: { board_id: board.id, name: col.name, position: col.position }
            });
        }
        createdColumns.push(column);
    }

    const todoColumn = createdColumns[0];
    const inProgressColumn = createdColumns[1];

    const tasks = [
        { title: 'Revisar conciliación bancaria', col: todoColumn.id, pos: 1 },
        { title: 'Aprobar pagos a proveedores', col: todoColumn.id, pos: 2 },
        { title: 'Preparar informe de flujo de caja', col: inProgressColumn.id, pos: 1 }
    ];

    for (const t of tasks) {
        const existingTask = await prisma.kanbanCard.findFirst({
            where: { board_id: board.id, title: t.title }
        });
        if (!existingTask) {
            await prisma.kanbanCard.create({
                data: {
                    company_id: mainCompany.id,
                    board_id: board.id,
                    column_id: t.col,
                    title: t.title,
                    description: 'Tarea generada automáticamente de demostración.',
                    position: t.pos,
                    priority: 'MEDIUM',
                    creator_id: user.id,
                    assignee_id: user.id
                }
            });
        }
    }

    console.log('--- Seed Demo completado con exito ---');
}

main().catch(console.error).finally(() => prisma.$disconnect());

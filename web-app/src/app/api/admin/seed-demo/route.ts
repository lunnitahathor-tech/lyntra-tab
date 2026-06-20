import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        console.log('--- Iniciando Seed Demo V2 ---');

        // 1. Obtener el primer usuario o crear uno por defecto
        let user = await prismaAdmin.user.findFirst();
        if (!user) {
             user = await prismaAdmin.user.create({
                 data: { email: 'demo@lyntra.com', name: 'Demo User' }
             });
        }

        // 2. Crear 3 Empresas Demo sin tocar lo existente
        const demoCompanies = [
            { name: 'Empresa Demo Alpha S.L.', tax_id: 'B11111111', company_code: 'demo-alpha' },
            { name: 'Empresa Demo Beta S.A.', tax_id: 'A22222222', company_code: 'demo-beta' },
            { name: 'Startup Demo Gamma', tax_id: 'B33333333', company_code: 'demo-gamma' }
        ];

        const createdCompanies = [];
        for (const cData of demoCompanies) {
            let company = await prismaAdmin.company.findUnique({
                where: { company_code: cData.company_code }
            });
            if (!company) {
                // Upsert was causing issues or unique constraint bugs for them? We just use create safely
                company = await prismaAdmin.company.create({
                    data: {
                        name: cData.name,
                        tax_id: cData.tax_id,
                        company_code: cData.company_code,
                        address: 'Calle Falsa 123, Madrid'
                    }
                });
            }
            createdCompanies.push(company);

            // Membership safe wrap
            const existingMembership = await prismaAdmin.membership.findFirst({
                where: { user_id: user.id, company_id: company.id }
            });
            if (!existingMembership) {
                await prismaAdmin.membership.create({
                    data: { user_id: user.id, company_id: company.id, role: 'admin' }
                });
            }
        }

        const mainCompany = createdCompanies[0];

        // 3. Crear 2 Entidades Bancarias y Cuentas SEGURO (Sin schemas alterados)
        const demoBanks = ['Santander', 'BBVA'];
        for (const bank of demoBanks) {
            let bankEntity = await prismaAdmin.bankEntity.findFirst({
                where: { company_id: mainCompany.id, bank_name: bank }
            });

            if (!bankEntity) {
                bankEntity = await prismaAdmin.bankEntity.create({
                    data: {
                        company_id: mainCompany.id,
                        bank_name: bank,
                        credit_limit: bank === 'Santander' ? 50000 : null
                        // Eliminado el bank_logo_url por seguridad de esquema
                    }
                });
            }

            const iban = bank === 'Santander' ? 'ES11 0049 1111 2222 3333 4444' : 'ES22 0182 5555 6666 7777 8888';
            const existingAccount = await prismaAdmin.bankAccount.findFirst({ where: { iban } });
            
            if (!existingAccount) {
                await prismaAdmin.bankAccount.create({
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

        // 4. Crear Kanban Demo SIN TOCAR LOS NOMBRES DEL TABLERO
        // Solo buscamos un tablero existente. Si no hay ninguno, lo creamos con un nombre por defecto pero SIN renombrar nunca.
        let board = await prismaAdmin.kanbanBoard.findFirst({
            where: { company_id: mainCompany.id }
        });

        if (!board) {
            board = await prismaAdmin.kanbanBoard.create({
                data: {
                    company_id: mainCompany.id,
                    name: 'Tablero Principal'
                }
            });
        }

        // Obtener columnas existentes en ese tablero
        let columns = await prismaAdmin.kanbanColumn.findMany({
            where: { board_id: board.id },
            orderBy: { position: 'asc' }
        });

        // Si el tablero no tenía ninguna columna, creamos unas genéricas, respetando si ya existían
        if (columns.length === 0) {
            const genericColumns = [
                { name: 'Por hacer', position: 1 },
                { name: 'En curso', position: 2 },
                { name: 'Hecho', position: 3 }
            ];
            for (const c of genericColumns) {
                const newCol = await prismaAdmin.kanbanColumn.create({
                    data: { board_id: board!.id, name: c.name, position: c.position }
                });
                columns.push(newCol);
            }
            // re-fetch to ensure order
            columns = await prismaAdmin.kanbanColumn.findMany({
                where: { board_id: board.id },
                orderBy: { position: 'asc' }
            });
        }

        // Insertar tareas en la primera columna disponible para no tocar su lógica interna
        if (columns.length > 0) {
            const firstCol = columns[0];
            const tasks = [
                { title: 'Revisar conciliación bancaria', col: firstCol.id, pos: 1 },
                { title: 'Aprobar pagos a proveedores', col: firstCol.id, pos: 2 },
                { title: 'Preparar informe de flujo de caja', col: firstCol.id, pos: 3 }
            ];

            for (const t of tasks) {
                const existingTask = await prismaAdmin.kanbanCard.findFirst({
                    where: { board_id: board.id, title: t.title }
                });
                if (!existingTask) {
                    await prismaAdmin.kanbanCard.create({
                        data: {
                            company_id: mainCompany.id,
                            board_id: board.id,
                            column_id: t.col,
                            title: t.title,
                            description: 'Tarea demo inyectada asegurando no alterar nombres de tableros.',
                            position: t.pos,
                            priority: 'MEDIUM',
                            creator_id: user.id
                        }
                    });
                }
            }
        }

        return NextResponse.json({ 
            success: true, 
            message: "Demo generada en entorno seguro. Schema restaurado.",
            companies: createdCompanies.map(c => c.name)
        });
    } catch (error: any) {
        console.error("Seed error v2:", error);
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

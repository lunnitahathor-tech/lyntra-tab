
import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/db";

export async function GET(req: NextRequest) {
    try {
        console.log('--- Database Cleanup & Real Company Setup via API ---');

        // 1. Fetch all existing users to preserve access
        const users = await prismaAdmin.user.findMany();
        console.log(`Found ${users.length} users.`);

        // 2. Delete all existing data to start fresh (as requested)
        // Order of deletion matters to avoid FK issues
        await prismaAdmin.bankMovement.deleteMany({});
        await prismaAdmin.bankAccount.deleteMany({});
        await prismaAdmin.bankEntity.deleteMany({});
        await prismaAdmin.membership.deleteMany({});
        await prismaAdmin.company.deleteMany({});
        console.log('All legacy data deleted.');

        const address = 'Calle Antonio María Manrique, 6 - Loc 1 C, Edificio (Las Palmas de Gran Canaria), 35011, Las Palmas.';

        const companiesData = [
            {
                name: 'SERVIDIS INICIATIVA SOCIAL S.L.',
                tax_id: 'B76362383',
                company_code: 'servidis-iniciativa',
                address,
                accounts: []
            },
            {
                name: 'CENTRO ESPECIAL DE EMPLEO SERVIDIS',
                tax_id: 'B35838085',
                company_code: 'servidis-cee',
                address,
                accounts: [
                    { bank: 'Cajamar', type: 'Póliza', iban: 'ES17 3058 6120 3010 2100 2180' },
                    { bank: 'Cajamar', type: 'C/C', iban: 'ES09 3058 6120 3827 2000 9991' },
                    { bank: 'Cajasiete', type: 'Póliza', iban: 'ES06 3076 0810 1221 9208 7423' },
                    { bank: 'Santander', type: 'C/C', iban: 'ES60 0049 2081 7321 1402 3161' },
                    { bank: 'Santander', type: 'Póliza', iban: 'ES30 0049 2081 7926 1402 3196' },
                    { bank: 'Caixabank', type: 'C/C', iban: 'ES58 2100 4531 8213 0054 0614' }
                ]
            },
            {
                name: 'SERVIDIS FACILITY SERVICES',
                tax_id: 'B35953231',
                company_code: 'servidis-facility',
                address,
                accounts: [
                    { bank: 'Santander', type: 'C/C', iban: 'ES21 0049 2081 7422 1406 5972' },
                    { bank: 'Sabadell', type: 'C/C', iban: 'ES03 0081 5005 5200 0147 6876' },
                    { bank: 'Cajamar', type: 'Póliza', iban: 'ES46 3058 6120 3110 2100 2365' },
                    { bank: 'Sabadell', type: 'Póliza', iban: 'ES04 0081 5005 5700 0153 7325' }
                ]
            },
            {
                name: 'EIVOR SYSTEMS, SOCIEDAD LIMITADA',
                tax_id: 'B76281666',
                company_code: 'eivor-systems',
                address,
                accounts: []
            }
        ];

        const created = [];
        for (const compInfo of companiesData) {
            const { accounts, ...compData } = compInfo;
            const company = await prismaAdmin.company.create({
                data: compData
            });
            console.log(`Created company: ${company.name}`);

            // Link all users as admin
            for (const user of users) {
                await prismaAdmin.membership.create({
                    data: {
                        user_id: user.id,
                        company_id: company.id,
                        role: 'admin'
                    }
                });
            }

            // Create bank accounts
            for (const acc of accounts) {
                await prismaAdmin.bankAccount.create({
                    data: {
                        company_id: company.id,
                        name: `${acc.bank} ${acc.type}`,
                        bank_name: acc.bank,
                        iban: acc.iban,
                        type: acc.type === 'Póliza' ? 'CREDIT' : 'ACCOUNT',
                        currency: 'EUR',
                        is_active: true
                    }
                });
            }
            
            created.push({ name: company.name, accounts: accounts.length });
        }

        return NextResponse.json({ 
            success: true, 
            message: "Real companies and accounts setup complete",
            users_linked: users.length,
            created
        });
    } catch (error: any) {
        console.error("Setup error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

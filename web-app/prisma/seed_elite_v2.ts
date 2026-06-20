
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('🚀 Iniciando Seed TREASURY-ELITE-V2 — Master Update Corrected...');

    // 1. Crear/Actualizar OWNER
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    const owner = await prisma.user.upsert({
        where: { email: 'aelizabethquintana@gmail.com' },
        update: {
            password: hashedPassword,
            security_level: 9,
        },
        create: {
            email: 'aelizabethquintana@gmail.com',
            name: 'Elizabeth Quintana',
            password: hashedPassword,
            security_level: 9,
        },
    });
    console.log('✅ Owner configurado:', owner.email);

    // 2. User Preferences
    await prisma.userPreferences.upsert({
        where: { user_id: owner.id },
        update: {},
        create: {
            user_id: owner.id,
            theme: 'dark',
            language: 'es',
            density: 'comfortable',
            settings_view_mode: 'cards'
        }
    });

    // 3. User Power
    await prisma.userPower.upsert({
        where: { user_id: owner.id },
        update: {},
        create: {
            user_id: owner.id,
            can_manage_users: true,
            can_manage_master_tables: true,
            can_export_data: true,
            can_override_locks: true
        }
    });

    // 4. Permissions
    const resources = [
        'dashboard', 'banks', 'cash-flow', 'ocr', 'kanban', 'projects',
        'calendario', 'chat', 'clients', 'suppliers', 'companies',
        'expenses', 'ia', 'masters', 'presupuestos', 'reports',
        'requests', 'tools', 'settings'
    ];

    for (const res of resources) {
        await prisma.permission.upsert({
            where: { user_id_resource_key: { user_id: owner.id, resource_key: res } },
            update: { enabled: true, can_view: true, can_create: true, can_edit: true, can_delete: true },
            create: {
                user_id: owner.id,
                resource_key: res,
                can_view: true,
                can_create: true,
                can_edit: true,
                can_delete: true,
                enabled: true
            }
        });

        // Audit Settings
        await prisma.auditSetting.upsert({
            where: { resource_key: res },
            update: { enabled: true },
            create: {
                resource_key: res,
                enabled: true
            }
        });
    }

    // 5. Master Tables
    const masterBanks = [
        { name: 'CaixaBank', bic: 'CAIXESBB', swift: 'CAIXESBB' },
        { name: 'Santander', bic: 'BSCHESMM', swift: 'BSCHESMM' },
    ];

    for (const mb of masterBanks) {
        await prisma.masterBank.create({
            data: { name: mb.name, bic: mb.bic, swift: mb.swift, country: 'ES' }
        });
    }

    const masterDepts = ['Finanzas', 'Tesorería', 'Operaciones'];
    for (const dept of masterDepts) {
        await prisma.masterDepartment.create({
            data: { name: dept }
        });
    }

    // 6. System Settings (Only if none exists)
    const existingSettings = await prisma.systemSetting.findFirst();
    if (!existingSettings) {
        await prisma.systemSetting.create({
            data: {
                mfa_required: true,
                session_timeout_mins: 60,
                max_failed_attempts: 5,
                lockout_minutes: 15
            }
        });
    }

    console.log('🌱 Seed Elite V2 Corrected finalizado con éxito');
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

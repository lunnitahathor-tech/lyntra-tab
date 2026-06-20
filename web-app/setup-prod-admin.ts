/**
 * CONFIGURACIÓN MAESTRA DE TESORERÍA OS
 * Script: setup-prod-admin.ts
 * 
 * Requerimientos de la Norma Maestra:
 * 1. Limpieza total de usuarios anteriores.
 * 2. Creación del usuario elizabethquintana@gmail.com.
 * 3. Hashing unificado mediante bcryptjs.
 * 4. Empresa: 'GRUPO TREASURY' con rol 'PROPIETARIO'.
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
    log: ["info", "warn", "error"],
});

async function main() {
    console.log("🚀 INICIANDO CONFIGURACIÓN PROFESIONAL DE TREASURY OS...\n");

    const email = "aelizabethquintana@gmail.com";
    const plainPassword = "Admin123!"; // Password solicitada previamente o por defecto segura

    try {
        // 1. Limpieza total de rastros anteriores para este email o admin previo
        console.log("🧹 Realizando limpieza total de usuarios...");

        // Lista de usuarios a limpiar para evitar conflictos
        const emailsToCleanup = [email, "admin@treasuryos.local"];

        for (const targetEmail of emailsToCleanup) {
            const user = await prisma.user.findUnique({
                where: { email: targetEmail },
                include: { memberships: true }
            });

            if (user) {
                console.log(`   Eliminando rastro de: ${targetEmail} (ID: ${user.id})`);

                // El esquema tiene relaciones, borramos memberships primero si es necesario
                // Aunque delete cascade debería manejarlo si está configurado
                await prisma.membership.deleteMany({ where: { user_id: user.id } });
                await prisma.auditLog.deleteMany({ where: { user_id: user.id } });
                await prisma.kanbanComment.deleteMany({ where: { user_id: user.id } });

                // Reasignar tareas antes de borrar
                await prisma.kanbanCard.updateMany({
                    where: { assignee_id: user.id },
                    data: { assignee_id: null }
                });

                // Tareas creadas se borran
                await prisma.kanbanCard.deleteMany({
                    where: { creator_id: user.id }
                });

                await prisma.user.delete({ where: { id: user.id } });
                console.log(`   ✅ Limpieza completada para ${targetEmail}`);
            }
        }

        // 2. Crear o Actualizar Empresa Maestra
        console.log("\n🏢 Configurando Empresa Maestra: 'GRUPO TREASURY'...");
        const company = await prisma.company.upsert({
            where: { company_code: "GTREASURY" }, // Código único para la empresa maestra
            update: { name: "GRUPO TREASURY" },
            create: {
                company_code: "GTREASURY",
                name: "GRUPO TREASURY",
            },
        });
        console.log(`   ✅ Empresa: ${company.name} (Code: ${company.company_code})\n`);

        // 3. Hashing Unificado
        console.log("🔐 Generando Hash Unificado (bcryptjs)...");
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPassword, salt);
        console.log("   ✅ Hash generado correctamente.\n");

        // 4. Crear Usuario Maestro
        console.log(`👤 Creando Usuario Maestro: ${email}...`);
        const newUser = await prisma.user.create({
            data: {
                email,
                name: "Elizabeth Quintana",
                password: hashedPassword,
            },
        });
        console.log(`   ✅ Usuario creado (ID: ${newUser.id})\n`);

        // 5. Vincular con Rol PROPIETARIO
        console.log("👑 Asignando Rol: 'PROPIETARIO'...");
        const membership = await prisma.membership.create({
            data: {
                user_id: newUser.id,
                company_id: company.id,
                role: "propietario", // Rol solicitado profesional
            },
        });
        console.log(`   ✅ Vínculo creado correctamente.\n`);

        // 6. Verificación Final de Hash
        console.log("🧪 Verificación de autenticidad...");
        const match = await bcrypt.compare(plainPassword, hashedPassword);
        if (!match) throw new Error("CRITICAL_ERROR: Hashing comparison failed!");
        console.log("   ✅ Verificación de password exitosa.");

        console.log("\n" + "═".repeat(50));
        console.log("✨ CONFIGURACIÓN MAESTRA COMPLETADA ✨");
        console.log("═".repeat(50));
        console.log(`Email:    ${email}`);
        console.log(`Password: ${plainPassword}`);
        console.log(`Empresa:  ${company.name}`);
        console.log(`Rol:      ${membership.role}`);
        console.log("═".repeat(50));
        console.log("\nYa puedes iniciar sesión en http://localhost:3000/login");

    } catch (error) {
        console.error("\n❌ ERROR EN SETUP MAESTRO:");
        console.error(error);
        process.exit(1);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

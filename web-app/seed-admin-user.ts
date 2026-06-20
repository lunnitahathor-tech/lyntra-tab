/**
 * Script para crear el usuario administrador con contraseña hasheada
 * Ejecutar con: npx tsx seed-admin-user.ts
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
    log: ["query", "info", "warn", "error"],
});

async function main() {
    console.log("🚀 Iniciando seed del usuario administrador...\n");

    const email = "admin@treasuryos.local";
    const plainPassword = "admin123";

    try {
        // 1. Crear o actualizar la empresa
        console.log("📦 Creando/actualizando empresa GRUPO...");
        const company = await prisma.company.upsert({
            where: { company_code: "GRUPO" },
            update: {},
            create: {
                company_code: "GRUPO",
                name: "Grupo (Demo)",
            },
        });
        console.log(`✅ Empresa creada/actualizada: ${company.name} (${company.id})\n`);

        // 2. Hashear la contraseña con bcrypt
        console.log("🔐 Hasheando contraseña con bcrypt...");
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(plainPassword, salt);
        console.log(`✅ Contraseña hasheada correctamente\n`);

        // 3. Crear o actualizar el usuario
        console.log(`👤 Creando/actualizando usuario: ${email}...`);
        const user = await prisma.user.upsert({
            where: { email },
            update: {
                password: hashedPassword,
                name: "Superadmin",
            },
            create: {
                email,
                name: "Superadmin",
                password: hashedPassword,
            },
        });
        console.log(`✅ Usuario creado/actualizado: ${user.name} (${user.id})\n`);

        // 4. Crear o actualizar la membresía con rol ADMIN
        console.log("🔑 Asignando permisos de ADMIN...");
        const membership = await prisma.membership.upsert({
            where: {
                user_id_company_id: {
                    user_id: user.id,
                    company_id: company.id,
                },
            },
            update: {
                role: "admin",
            },
            create: {
                user_id: user.id,
                company_id: company.id,
                role: "admin",
            },
        });
        console.log(`✅ Membresía creada/actualizada con rol: ${membership.role}\n`);

        // 5. Verificar que la contraseña funciona
        console.log("🧪 Verificando que la contraseña funciona...");
        const passwordWorks = await bcrypt.compare(plainPassword, hashedPassword);
        if (passwordWorks) {
            console.log("✅ Verificación exitosa: la contraseña se puede validar correctamente\n");
        } else {
            console.error("❌ ERROR: La contraseña no se puede validar!");
            process.exit(1);
        }

        // 6. Resumen final
        console.log("═".repeat(60));
        console.log("✅ SEED COMPLETADO EXITOSAMENTE");
        console.log("═".repeat(60));
        console.log("\n📧 Credenciales de acceso:");
        console.log(`   Email:    ${email}`);
        console.log(`   Password: ${plainPassword}`);
        console.log("\n🔐 La contraseña ha sido encriptada con bcrypt (salt rounds: 10)");
        console.log("🏢 Empresa:  GRUPO");
        console.log("👑 Rol:      admin");
        console.log("\n🌐 Puedes iniciar sesión en: http://localhost:3000/login");
        console.log("═".repeat(60));
    } catch (error) {
        console.error("\n❌ ERROR al ejecutar el seed:");
        console.error(error);
        process.exit(1);
    }
}

main()
    .catch((e) => {
        console.error("❌ Error fatal:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

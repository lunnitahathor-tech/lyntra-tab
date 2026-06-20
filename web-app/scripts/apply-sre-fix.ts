
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DIRECT_URL,
        },
    },
});

async function run() {
    const sqlPath = path.join(process.cwd(), "sql", "07_sre_identity_repair.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    console.log("Using DIRECT_URL:", process.env.DIRECT_URL?.replace(/:[^@]+@/, ":****@"));
    console.log("Applying SRE Repair SQL...");
    try {
        await prisma.$executeRawUnsafe(sql);
        console.log("✅ SRE Repair applied successfully.");
    } catch (e: any) {
        console.error("❌ SRE Repair failed:", e.message);
    } finally {
        await prisma.$disconnect();
    }
}

run();

import { prismaAdmin } from "./src/lib/db";

async function main() {
    const models = Object.keys(prismaAdmin).filter(k => !k.startsWith('_') && typeof (prismaAdmin as any)[k] === 'object');
    console.log("Found models:", models.join(", "));
}

main();

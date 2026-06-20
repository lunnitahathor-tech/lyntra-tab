const fs = require('fs');
const path = require('path');

const directories = [
    path.join(__dirname, '../src/app'),
    path.join(__dirname, '../src/components'),
    path.join(__dirname, '../src/shared'),
    path.join(__dirname, '../src/views')
];

const patterns = [
    { regex: /(?<!dark:)bg-\[#0A0A0B\]\/60/g, replacement: "bg-white dark:bg-[#0A0A0B]/60" },
    { regex: /(?<!dark:)bg-\[#0A0A0B\]\/40/g, replacement: "bg-slate-50 dark:bg-[#0A0A0B]/40" },
    { regex: /(?<!dark:)border-white\/5/g, replacement: "border-slate-200 dark:border-white/5" },
    { regex: /(?<!dark:)border-white\/10/g, replacement: "border-slate-300 dark:border-white/10" },
    { regex: /(?<!dark:)bg-white\/\[0\.02\]/g, replacement: "bg-slate-50 dark:bg-white/[0.02]" },
    { regex: /(?<!dark:)hover:bg-white\/5/g, replacement: "hover:bg-slate-100 dark:hover:bg-white/5" },
    { regex: /(?<!dark:)bg-white\/5/g, replacement: "bg-slate-100 dark:bg-white/5" },
    { regex: /(?<!dark:)bg-white\/10/g, replacement: "bg-slate-200 dark:bg-white/10" },
    // Only safe text-white replacements (not inside buttons/badges)
    // We'll skip raw text-white globally to avoid breaking Primary buttons
];

function processDirectory(dir) {
    if (!fs.existsSync(dir)) return;
    
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            for (const { regex, replacement } of patterns) {
                if (regex.test(content)) {
                    content = content.replace(regex, replacement);
                    modified = true;
                }
            }

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    });
}

directories.forEach(processDirectory);
console.log("Light Mode global fix complete.");

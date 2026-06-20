const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '../src');

const darkColorsToPrefix = [
    'bg-black', 'bg-zinc-900', 'bg-zinc-950', 'bg-neutral-900', 'bg-neutral-950',
    'bg-slate-900', 'bg-slate-950', 'bg-gray-900', 'bg-gray-950', 'bg-zinc-800', 'bg-slate-800',
    'bg-\\[#0[0-9A-Fa-f]{5}\\]', // Matches any near black like #0A0A0A, #000000, #0D0D17, #0F0F13, #0C0C0D
    'bg-\\[#1[0-9A-Fa-f]{5}\\]'  // Matches very dark grays like #13131A, #1A1A1A
];

function processDirectory(dir) {
    if (!fs.existsSync(dir)) return;
    
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.match(/\.(tsx|ts|jsx|js)$/)) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // 1. Force dark mode only on hardcoded dark backgrounds
            darkColorsToPrefix.forEach(c => {
                const regex = new RegExp(`([^a-zA-Z0-9:-])(${c}(?:\\/[0-9]+)?)`, 'g');
                content = content.replace(regex, (match, prefix, classStr) => {
                    if (match.includes('dark:')) return match; 
                    modified = true;
                    // Provide a white default and push the dark class to dark:
                    return `${prefix}bg-white dark:${classStr}`;
                });
            });

            // 2. Eradicate heavy arbitrary shadows in light mode
            // Any shadow-[...rgba(0,0,0,>0.4)...] ruins light mode
            const shadowRegex = /([^a-zA-Z0-9:-])(shadow-\[[^\]]+\])/g;
            content = content.replace(shadowRegex, (match, prefix, classStr) => {
                if (match.includes('dark:')) return match;
                // If it's a very light shadow, it might be okay, but let's just make them all dark-only for safety
                // and give light mode a clean shadow-sm relative to Enterprise design
                modified = true;
                return `${prefix}shadow-sm dark:${classStr}`;
            });

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    });
}

processDirectory(srcDir);
console.log("Ultimate Light Mode fix applied.");

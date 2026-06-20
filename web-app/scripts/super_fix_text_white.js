const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '../src');

function processDirectory(dir) {
    if (!fs.existsSync(dir)) return;
    
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.match(/\.(tsx|ts|jsx|js)$/)) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            // Find all className="..." or className={cn(...)}
            // We'll replace text-white with text-slate-900 dark:text-white IF the string doesn't contain bright background colors
            const classRegex = /(?:className=|className\s*:\s*)(["']|`)(.*?)\1|className=\{cn\(([\s\S]*?)\)\}/g;
            
            // Text to replace:
            const textRegex = /(?<!dark:)text-white/g;
            const textMutedRegex = /(?<!dark:)text-slate-300|(?<!dark:)text-slate-400|(?<!dark:)text-gray-300|(?<!dark:)text-gray-400/g;

            content = content.replace(classRegex, (match) => {
                // If it's a button, label, badge, progress bar with primary colors, skip text-white replacement
                if (match.match(/bg-(primary|violet|purple|indigo|blue|emerald|green|rose|red|amber|orange|yellow|fuchsia|pink|\[#)/) || 
                    match.includes('text-white/')) {
                    return match;
                }

                let newMatch = match;
                if (textRegex.test(newMatch)) {
                    newMatch = newMatch.replace(textRegex, 'text-slate-800 dark:text-white');
                    modified = true;
                }
                if (textMutedRegex.test(newMatch)) {
                    newMatch = newMatch.replace(/(?<!dark:)text-slate-[34]00/g, 'text-slate-500 dark:text-white/70');
                    newMatch = newMatch.replace(/(?<!dark:)text-gray-[34]00/g, 'text-gray-500 dark:text-white/70');
                    modified = true;
                }
                
                return newMatch;
            });

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated text-white bounds: ${fullPath}`);
            }
        }
    });
}

processDirectory(srcDir);
console.log("Ultimate Text visibility fix applied.");

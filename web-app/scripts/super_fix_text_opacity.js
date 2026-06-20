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

            const classRegex = /(?:className=|className\s*:\s*)(["']|`)(.*?)\1|className=\{cn\(([\s\S]*?)\)\}/g;
            
            content = content.replace(classRegex, (match) => {
                // If it's a button, label, badge, progress bar with primary colors, skip text-white replacement
                if (match.match(/bg-(primary|violet|purple|indigo|blue|emerald|green|rose|red|amber|orange|yellow|fuchsia|pink|\[#)/)) {
                    return match;
                }

                let newMatch = match;
                
                // Opacities >= 50
                if (/(?<!dark:)text-white\/[5-9]0/.test(newMatch)) {
                    newMatch = newMatch.replace(/(?<!dark:)text-white\/([5-9]0)/g, 'text-slate-700 dark:text-white/$1');
                    modified = true;
                }
                // Opacities < 50
                if (/(?<!dark:)text-white\/[1-4]0/.test(newMatch)) {
                    newMatch = newMatch.replace(/(?<!dark:)text-white\/([1-4]0)/g, 'text-slate-500 dark:text-white/$1');
                    modified = true;
                }
                // Placeholders
                if (/(?<!dark:)placeholder:text-white\/\d+/.test(newMatch)) {
                    newMatch = newMatch.replace(/(?<!dark:)placeholder:text-white\/(\d+)/g, 'placeholder:text-slate-400 dark:placeholder:text-white/$1');
                    modified = true;
                }
                
                return newMatch;
            });

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated opacities in: ${fullPath}`);
            }
        }
    });
}

processDirectory(srcDir);
console.log("Ultimate Text Opacity fix applied.");

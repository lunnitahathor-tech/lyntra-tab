const fs = require('fs');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function (file) {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.ts') || file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('./src/app/api').concat(walk('./src/lib'));

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // Use regex to replace back IF it is not an arrow function argument
    // e.g. `(id: any)` -> `(id)` if NOT followed by `=>` or `: `

    const badReplacements = ['id', 'm', 'tx', 'p', 'sum', 'max'];

    badReplacements.forEach(param => {
        // Find (param: any) that is NOT part of `(param: any) =>` or `function(param: any)`
        // Actually, just replace all of them except those followed by ` =>`
        const regex = new RegExp(`\\(${param}: any\\)(?!\\s*=>)(?!\\s*\\:)`, 'g');
        if (content.match(regex)) {
            content = content.replace(regex, `(${param})`);
            changed = true;
        }
    });

    if (changed) {
        fs.writeFileSync(file, content);
        console.log('Undid', file);
    }
});

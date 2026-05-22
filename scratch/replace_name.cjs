const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const replaced = content
        .replace(/Classroom AI/gi, 'EDUDOTE')
        .replace(/Classroom Management System/gi, 'EDUDOTE');
    if (content !== replaced) {
        fs.writeFileSync(filePath, replaced, 'utf8');
        console.log(`Updated ${filePath}`);
    }
}

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (file === 'node_modules' || file === '.git' || file === 'dist') continue;
        if (fs.statSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.html') || file.endsWith('.md') || file.endsWith('.sql')) {
            replaceInFile(fullPath);
        }
    }
}

walk(process.cwd());

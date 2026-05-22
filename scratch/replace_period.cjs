const fs = require('fs');
const path = require('path');

const replacements = [
    [/Free Period/g, 'Free Class'],
    [/Periods per Day/g, 'Classes per Day'],
    [/Period Duration/g, 'Class Duration'],
    [/Period \& Time/g, 'Class & Time'],
    [/Period \{/g, 'Class {'],
    [/Select Period/g, 'Select Class'],
    [/First Period Rule/g, 'First Class Rule'],
    [/Lunch Break After Period/g, 'Lunch Break After Class'],
    [/After 3rd Period/g, 'After 3rd Class'],
    [/After 4th Period/g, 'After 4th Class'],
    [/After 5th Period/g, 'After 5th Class'],
    [/\>Period\</g, '>Class<'],
    [/\bPeriod \b/g, 'Class '],
    [/\bperiod \b/g, 'class ']
];

function replaceInFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    let replaced = content;
    
    for (const [pattern, replacement] of replacements) {
        replaced = replaced.replace(pattern, replacement);
    }
    
    if (content !== replaced) {
        fs.writeFileSync(filePath, replaced, 'utf8');
        console.log(`Updated ${filePath}`);
    }
}

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (file === 'node_modules' || file === '.git' || file === 'dist' || file === 'scratch') continue;
        if (fs.statSync(fullPath).isDirectory()) {
            walk(fullPath);
        } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.html')) {
            replaceInFile(fullPath);
        }
    }
}

walk(process.cwd());

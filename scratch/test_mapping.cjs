const { readdirSync, statSync } = require('fs');
const { join, relative } = require('path');

const API_DIR = '/home/rajaneeshr/Projects/Classroom_Management_System/api';
const routes = new Map();

function loadRoutes(dir) {
  const files = readdirSync(dir);
  for (const file of files) {
    const fullPath = join(dir, file);
    if (statSync(fullPath).isDirectory()) {
      loadRoutes(fullPath);
    } else if (file.endsWith(".ts")) {
      const routePath = "/api/" + relative(API_DIR, fullPath).replace(/\.ts$/, "").replace(/\\/g, "/");
      routes.set(routePath, fullPath);
      console.log(`Mapped: ${routePath} -> ${fullPath}`);
    }
  }
}

loadRoutes(API_DIR);
console.log('Total routes:', routes.size);
if (routes.has('/api/courses')) console.log('MATCH FOUND for /api/courses');
else console.log('NO MATCH for /api/courses');

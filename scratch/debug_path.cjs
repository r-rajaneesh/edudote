const { relative, join } = require('path');
const API_DIR = '/home/rajaneeshr/Projects/Classroom_Management_System/api';
const fullPath = '/home/rajaneeshr/Projects/Classroom_Management_System/api/courses.ts';
console.log('Relative:', relative(API_DIR, fullPath));
console.log('Route:', "/api/" + relative(API_DIR, fullPath).replace(/\.ts$/, "").replace(/\\/g, "/"));

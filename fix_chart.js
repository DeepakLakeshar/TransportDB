const fs = require('fs');
let html = fs.readFileSync('public/index.html', 'utf8');

// Replace the incorrect tag opening
html = html.replace('<script src="https://cdn.jsdelivr.net/npm/chart.js">', '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>\n<script>');

fs.writeFileSync('public/index.html', html, 'utf8');
console.log('Fixed chart tag');

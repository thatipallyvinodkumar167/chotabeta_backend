const fs = require('fs');
const path = require('path');

const urls = new Set();
const sellerDir = 'c:/Users/goexp/OneDrive/Documents/chota_beta_final (2)/chota_beta_final/chota_beta_final/Frontend_seller';

function walk(dir) {
  fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      if (f !== 'node_modules' && f !== '.git' && f !== 'dist' && f !== 'build') {
        walk(p);
      }
    } else {
      if (p.endsWith('.js') || p.endsWith('.ts') || p.endsWith('.tsx') || p.endsWith('.jsx')) {
        const content = fs.readFileSync(p, 'utf8');
        // Match things like axios.get('/dashboard/stats') or api.get('/products')
        const regex = /(?:axios|api|http|fetch)\.(?:get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/g;
        let match;
        while ((match = regex.exec(content)) !== null) {
          urls.add(match[1]);
        }
        // Also match simple fetch('/...') calls
        const fetchRegex = /fetch\s*\(\s*['"`]([^'"`]+)['"`]/g;
        while ((match = fetchRegex.exec(content)) !== null) {
          urls.add(match[1]);
        }
      }
    }
  });
}

walk(sellerDir);
console.log("=== Extracted Seller Subpaths ===");
console.log(JSON.stringify(Array.from(urls).sort(), null, 2));

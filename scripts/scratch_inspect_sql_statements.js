const fs = require('fs');
const path = require('path');

const files = [
  'chota_beta_export.sql',
  'chotabetasuresh_shanaya (1).sql',
  'chotabetasuresh_shanaya (2) (1).sql'
];

async function run() {
  for (const file of files) {
    const filePath = path.join('d:\\Office\\chota_beta_final', file);
    if (!fs.existsSync(filePath)) continue;
    
    console.log(`\nSearching in ${file}...`);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Find all insert lines
    const lines = content.split('\n');
    let found = 0;
    lines.forEach((line, index) => {
      if (line.includes('INSERT INTO `seller_statements`')) {
        found++;
        console.log(`Line ${index + 1}: ${line.substring(0, 150)}...`);
      }
    });
    console.log(`Total found: ${found}`);
  }
}

run();

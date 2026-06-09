const fs = require('fs');
const path = require('path');

const files = [
  'd:\\chota_beta (1).sql',
  'd:\\chota_beta (2).sql',
  'd:\\chota_beta.sql'
];

async function run() {
  for (const filePath of files) {
    if (!fs.existsSync(filePath)) {
      console.log(`${filePath} does not exist.`);
      continue;
    }
    const stat = fs.statSync(filePath);
    console.log(`\nAnalyzing ${filePath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)...`);
    
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Count tuples in seller_statements inserts
    const lines = content.split('\n');
    let totalRows = 0;
    lines.forEach(line => {
      if (line.includes('INSERT INTO `seller_statements`')) {
        const valuesIndex = line.indexOf('VALUES');
        if (valuesIndex !== -1) {
          const valuesPart = line.substring(valuesIndex);
          const matches = valuesPart.match(/\(/g);
          if (matches) {
            totalRows += matches.length;
          }
        }
      }
    });
    console.log(`-> seller_statements rows: ${totalRows}`);
  }
}

run();

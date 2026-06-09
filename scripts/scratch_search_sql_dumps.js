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
    if (!fs.existsSync(filePath)) {
      console.log(`${file} does not exist.`);
      continue;
    }
    
    console.log(`\nAnalyzing ${file}...`);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Count occurrences of INSERT INTO `seller_statements`
    let count = 0;
    let index = 0;
    while ((index = content.indexOf('INSERT INTO `seller_statements`', index)) !== -1) {
      count++;
      index += 'INSERT INTO `seller_statements`'.length;
    }
    console.log(`Found ${count} INSERT statements for seller_statements.`);
    
    // Find all insert lines and extract values count
    const lines = content.split('\n');
    let totalRows = 0;
    lines.forEach(line => {
      if (line.includes('INSERT INTO `seller_statements`')) {
        // Values are in format VALUES (1, ...), (2, ...)
        const valuesIndex = line.indexOf('VALUES');
        if (valuesIndex !== -1) {
          const valuesPart = line.substring(valuesIndex);
          // Count commas outside parenthesis or count '('
          const matches = valuesPart.match(/\(/g);
          if (matches) {
            totalRows += matches.length;
          }
        }
      }
    });
    console.log(`Total rows inserted into seller_statements in this file: ${totalRows}`);
  }
}

run();

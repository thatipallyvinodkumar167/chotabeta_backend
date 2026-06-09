const fs = require('fs');
const path = require('path');

const files = [
  'chotabetasuresh_shanaya (1).sql',
  'chotabetasuresh_shanaya (2) (1).sql'
];

async function run() {
  for (const file of files) {
    const filePath = path.join('d:\\Office\\chota_beta_final', file);
    if (!fs.existsSync(filePath)) continue;
    
    console.log(`\nAnalyzing ${file}...`);
    const content = fs.readFileSync(filePath, 'utf8');
    
    const lines = content.split('\n');
    lines.forEach((line, index) => {
      if (line.includes('INSERT INTO `seller_statements`')) {
        console.log(`Line ${index + 1} length: ${line.length}`);
        
        // Count tuples
        const valuesIndex = line.indexOf('VALUES');
        if (valuesIndex !== -1) {
          const valuesPart = line.substring(valuesIndex);
          // Split by '),(' or count '('
          const matches = valuesPart.match(/\(/g);
          console.log(`- Number of tuples (rows) in this insert: ${matches ? matches.length : 0}`);
        }
      }
    });
  }
}

run();

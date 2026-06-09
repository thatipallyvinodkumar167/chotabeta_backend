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
    
    console.log(`\nAnalyzing ${file}...`);
    const content = fs.readFileSync(filePath, 'utf8');
    
    const tablesToCheck = ['order_items', 'seller_statements', 'orders', 'users', 'stores'];
    for (const table of tablesToCheck) {
      let count = 0;
      let index = 0;
      const searchStr = `INSERT INTO \`${table}\``;
      while ((index = content.indexOf(searchStr, index)) !== -1) {
        count++;
        index += searchStr.length;
      }
      
      let totalRows = 0;
      if (count > 0) {
        const lines = content.split('\n');
        lines.forEach(line => {
          if (line.includes(searchStr)) {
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
      }
      console.log(`- ${table}: ${totalRows} rows`);
    }
  }
}

run();

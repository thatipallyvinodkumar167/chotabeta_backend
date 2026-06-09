const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log("ENV FILE CONTENT (Filtered):");
  envContent.split('\n').forEach(line => {
    if (line.includes('DB_') || line.includes('DATABASE_') || line.includes('MYSQL') || line.includes('PORT')) {
      console.log(line.trim());
    }
  });
} else {
  console.log(".env file does not exist at " + envPath);
}

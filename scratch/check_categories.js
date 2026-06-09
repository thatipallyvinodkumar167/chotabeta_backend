const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    const columns = await query('SHOW COLUMNS FROM categories');
    console.log('Columns:');
    console.log(columns.map(c => c.Field));

    const rows = await query('SELECT id, title FROM categories LIMIT 10');
    console.log('Sample Categories:');
    console.log(rows);
  } catch (err) {
    console.error(err);
  }
}

run();

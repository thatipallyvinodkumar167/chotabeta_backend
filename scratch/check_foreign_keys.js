const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    const rows = await query(`
      SELECT 
        CONSTRAINT_NAME, 
        TABLE_NAME, 
        COLUMN_NAME, 
        REFERENCED_TABLE_NAME, 
        REFERENCED_COLUMN_NAME 
      FROM information_schema.KEY_COLUMN_USAGE 
      WHERE TABLE_NAME = 'delivery_boy_assignments' 
        AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    console.log(rows);
  } catch (err) {
    console.error(err);
  }
}

run();

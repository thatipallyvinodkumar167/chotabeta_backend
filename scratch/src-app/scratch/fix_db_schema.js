const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    console.log('Dropping foreign key constraint...');
    try {
      await query('ALTER TABLE delivery_boy_assignments DROP FOREIGN KEY delivery_boy_assignments_transaction_id_foreign');
      console.log('Successfully dropped foreign key delivery_boy_assignments_transaction_id_foreign.');
    } catch (e) {
      console.log('Note (might already be dropped):', e.message);
    }

    console.log('Modifying transaction_id column to VARCHAR(100)...');
    await query('ALTER TABLE delivery_boy_assignments MODIFY transaction_id VARCHAR(100) DEFAULT NULL');
    console.log('Successfully modified transaction_id column.');

    console.log('Schema fixed successfully!');
  } catch (err) {
    console.error('Error fixing schema:', err);
  }
}

run();

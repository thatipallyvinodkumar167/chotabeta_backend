const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    await query(`
      UPDATE delivery_boy_assignments 
      SET payment_status = 'pending', 
          paid_at = NULL, 
          transaction_id = NULL 
      WHERE id = 51
    `);
    console.log('Successfully reset assignment 51 to pending!');
  } catch (err) {
    console.error(err);
  }
}

run();

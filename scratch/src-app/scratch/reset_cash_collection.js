const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    // Delete any cash transaction records for assignment 51
    await query('DELETE FROM delivery_boy_cash_transactions WHERE delivery_boy_assignment_id = 51');
    console.log('Deleted cash transaction records for assignment 51.');

    // Reset the assignment cash values
    await query(`
      UPDATE delivery_boy_assignments 
      SET cod_cash_collected = 1000.00, 
          cod_cash_submitted = 0.00, 
          cod_submission_status = 'pending' 
      WHERE id = 51
    `);
    console.log('Reset assignment 51 cash collection to 1000.00 collected, 0.00 submitted.');
  } catch (err) {
    console.error(err);
  }
}

run();

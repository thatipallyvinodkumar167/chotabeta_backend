const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    // Reset assignment 51 to have collected cash = 1000.00 and submitted = 0.00
    await query(`
      UPDATE delivery_boy_assignments 
      SET cod_cash_collected = 1000.00, 
          cod_cash_submitted = 0.00, 
          cod_submission_status = 'pending' 
      WHERE id = 51
    `);
    console.log('Successfully seeded assignment 51 with 1000.00 collected cash!');
  } catch (err) {
    console.error(err);
  }
}

run();

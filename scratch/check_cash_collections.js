const { query } = require('../src/config/Admin/database');

async function run() {
  try {
    const rows = await query(`
      SELECT id, order_id, delivery_boy_id, cod_cash_collected, cod_cash_submitted, cod_submission_status 
      FROM delivery_boy_assignments 
      WHERE cod_cash_collected > cod_cash_submitted
    `);
    console.log('Pending cash collections in DB:');
    console.log(rows);
  } catch (err) {
    console.error(err);
  }
}

run();

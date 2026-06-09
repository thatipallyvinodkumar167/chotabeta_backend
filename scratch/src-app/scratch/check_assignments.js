const { query } = require('../src/config/Admin/database');

async function check() {
  try {
    const rows = await query(`
      SELECT id, order_id, delivery_boy_id, total_earnings, payment_status 
      FROM delivery_boy_assignments 
      WHERE payment_status = 'pending' 
      LIMIT 10
    `);
    console.log('Pending Assignments:');
    console.log(rows);
  } catch (error) {
    console.error(error);
  }
}

check();

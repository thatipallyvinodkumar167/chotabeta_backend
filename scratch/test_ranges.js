const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

async function run() {
  const pool = mysql.createPool({
    host: process.env.LOCAL_DB_HOST || '127.0.0.1',
    port: Number(process.env.LOCAL_DB_PORT || 3306),
    user: process.env.LOCAL_DB_USER || 'root',
    password: process.env.LOCAL_DB_PASSWORD || '',
    database: process.env.LOCAL_DB_NAME || 'chotabetasuresh_shanaya',
  });
  
  const query = async (sql) => {
    const [rows] = await pool.execute(sql);
    return rows;
  };

  const ranges = ['7 DAY', '30 DAY', '90 DAY'];
  for (const interval of ranges) {
    console.log(`\n--- Range: ${interval} ---`);
    const salesResult = await query(
      `SELECT COALESCE(SUM(total_price), 0) AS total_sales, COUNT(*) AS total_orders 
       FROM seller_orders 
       WHERE seller_id = 4 AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`
    );
    console.log('Sales & Orders:', salesResult[0]);
    
    const deliveredResult = await query(
      `SELECT COUNT(*) AS count 
       FROM seller_orders so
       JOIN orders o ON so.order_id = o.id
       WHERE so.seller_id = 4 AND o.status = 'delivered' AND so.created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`
    );
    console.log('Delivered orders:', deliveredResult[0].count);
  }
  await pool.end();
}
run();

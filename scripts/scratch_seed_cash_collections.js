const mysql = require("mysql2/promise");

async function run() {
  try {
    const connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: "",
      database: "chotabetasuresh_shanaya"
    });
    
    console.log("Connected to local database chotabetasuresh_shanaya on port 3307.");

    // 1. Get valid delivery boy IDs
    const [boys] = await connection.query("SELECT id, full_name FROM delivery_boys");
    if (boys.length === 0) {
      console.log("No delivery boys found in database. Cannot seed cash collections.");
      await connection.end();
      return;
    }
    console.log("Delivery Boys found in DB:", boys);

    // 2. Get valid order IDs
    const [orders] = await connection.query("SELECT id FROM orders LIMIT 10");
    if (orders.length === 0) {
      console.log("No orders found in database. Cannot seed cash collections.");
      await connection.end();
      return;
    }
    const orderIds = orders.map(o => o.id);

    // 3. Clear existing assignments and transactions for a clean state
    console.log("Clearing delivery_boy_cash_transactions...");
    await connection.query("DELETE FROM delivery_boy_cash_transactions");
    console.log("Clearing existing mock assignments cod values...");
    await connection.query("UPDATE delivery_boy_assignments SET cod_cash_collected = 0, cod_cash_submitted = 0, cod_submission_status = 'pending'");

    // 4. Seed 20 pending cash collections (some pending, some partially_submitted)
    console.log("Seeding 20 pending cash collections...");
    
    const collectionsToSeed = [];
    for (let i = 0; i < 20; i++) {
      collectionsToSeed.push({
        boyIdx: i % boys.length,
        orderIdx: i % orderIds.length,
        collected: parseFloat((1000 + i * 150).toFixed(2)),
        submitted: parseFloat((i % 2 === 0 ? 0 : 200 + i * 10).toFixed(2)),
        status: i % 2 === 0 ? 'pending' : 'partially_submitted'
      });
    }

    // Check if we have enough assignments or if we need to insert them
    const [assignmentsCount] = await connection.query("SELECT COUNT(*) AS count FROM delivery_boy_assignments");
    let currentAssignments = assignmentsCount[0].count;
    
    // Find max assignment ID
    const [maxAssignmentIdRow] = await connection.query("SELECT MAX(id) AS max_id FROM delivery_boy_assignments");
    let nextAssignmentId = (maxAssignmentIdRow[0].max_id || 0) + 1;

    for (let i = 0; i < collectionsToSeed.length; i++) {
      const item = collectionsToSeed[i];
      const boyId = boys[item.boyIdx].id;
      const orderId = orderIds[item.orderIdx];
      
      // If we don't have enough rows in DB, insert a new assignment
      if (i >= currentAssignments) {
        const id = nextAssignmentId + (i - currentAssignments);
        await connection.query(`
          INSERT INTO delivery_boy_assignments (id, order_id, delivery_boy_id, status, cod_cash_collected, cod_cash_submitted, cod_submission_status, created_at, updated_at)
          VALUES (?, ?, ?, 'completed', ?, ?, ?, NOW(), NOW())
        `, [id, orderId, boyId, item.collected, item.submitted, item.status]);
        console.log(`- Created assignment #${id} for boy #${boyId}, order #${orderId}`);
      } else {
        // Update existing assignment
        const [existing] = await connection.query("SELECT id FROM delivery_boy_assignments ORDER BY id ASC LIMIT ?, 1", [i]);
        const id = existing[0].id;
        await connection.query(`
          UPDATE delivery_boy_assignments 
          SET order_id = ?, delivery_boy_id = ?, cod_cash_collected = ?, cod_cash_submitted = ?, cod_submission_status = ?, status = 'completed'
          WHERE id = ?
        `, [orderId, boyId, item.collected, item.submitted, item.status, id]);
        console.log(`- Updated assignment #${id} for boy #${boyId}, order #${orderId}`);
      }
    }

    // 5. Seed 20 cash submission transactions for History page
    console.log("Seeding 20 cash submission transactions (history)...");
    
    // Get all assignments we just updated/created
    const [updatedAssignments] = await connection.query("SELECT id, order_id, delivery_boy_id FROM delivery_boy_assignments WHERE cod_cash_collected > 0 LIMIT 20");

    const historyToSeed = [];
    for (let i = 0; i < 20; i++) {
      const assignment = updatedAssignments[i % updatedAssignments.length];
      const day = (1 + (i % 28)).toString().padStart(2, '0');
      historyToSeed.push({
        assignmentIdx: i % updatedAssignments.length,
        amount: parseFloat((100 + i * 25).toFixed(2)),
        date: `2026-05-${day} 12:00:00`
      });
    }

    for (let i = 0; i < historyToSeed.length; i++) {
      const item = historyToSeed[i];
      const assignment = updatedAssignments[item.assignmentIdx];
      const id = i + 1;

      await connection.query(`
        INSERT INTO delivery_boy_cash_transactions 
          (id, delivery_boy_assignment_id, order_id, delivery_boy_id, amount, transaction_type, transaction_date, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'submitted', ?, NOW(), NOW())
      `, [id, assignment.id, assignment.order_id, assignment.delivery_boy_id, item.amount, item.date]);
    }

    console.log("Successfully seeded cash collections and history!");
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

run();

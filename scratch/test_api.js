async function testApi() {
  try {
    const res = await fetch('http://localhost:5000/api/notifications');
    const data = await res.json();
    console.log("Status:", res.status);
    console.log("Success:", data.success);
    console.log("Total entries in pagination:", data.pagination);
    console.log("Sample Data Count:", data.data ? data.data.length : 'undefined');
    if (data.data && data.data.length > 0) {
      console.log("First Entry:", JSON.stringify(data.data[0], null, 2));
    }
  } catch (err) {
    console.error("API Call failed:", err.message);
  }
}

testApi();

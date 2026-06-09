const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const index = asyncHandler(async (req, res) => {
  const faqs = await query(
    `SELECT pf.*, p.title AS product_title 
     FROM product_faqs pf
     JOIN products p ON pf.product_id = p.id
     WHERE p.seller_id = 4
     ORDER BY pf.id DESC`
  );
  res.json({ success: true, data: faqs });
});

const answerFaq = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { answer } = req.body;

  if (!answer) {
    return res.status(400).json({ success: false, message: "Answer is required" });
  }

  await query(
    "UPDATE product_faqs SET answer = ?, updated_at = NOW() WHERE id = ?",
    [answer, id]
  );

  res.json({ success: true, message: "FAQ reply submitted successfully" });
});

module.exports = {
  index,
  answerFaq
};

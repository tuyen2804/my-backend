const Debt = require("../models/debt.model");
const { sendNotification } = require("../utils/fcm");
const Account = require("../models/account.model");

const createDebt = async (req, res) => {
  try {
    const { lender_id, borrower_id, amount, due_date } = req.body;

    const [result] = await Debt.create({ lender_id, borrower_id, amount, due_date });

    // Lấy device token của người nhận thông báo
    const targetUserId = lender_id; // Nếu bạn tạo là "tôi đi vay" thì lender cần thông báo
    const userRows = await Account.getById(targetUserId);
    console.log("Device token từ DB:", userRows);
    if (userRows.length && userRows[0].device_token) {
      const token = userRows[0].device_token;
      console.log("Device token từ DB:", token);
      const title = "Bạn có khoản vay mới cần xác nhận";
      const body = `Số tiền: ${amount} VNĐ`;
      await sendNotification(token, title, body, { debtId: result.insertId.toString() });
    }
      const token = userRows[0].device_token;
      console.log("Device token từ DB:", token);
      const title = "Bạn có khoản vay mới cần xác nhận";
      const body = `Số tiền: ${amount} VNĐ`;
      await sendNotification(token, title, body, { debtId: result.insertId.toString() });
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getDebts = async (req, res) => {
  try {
    const userId = req.params.userId;
    const [rows] = await Debt.getByUser(userId);
    res.json({ success: true, debts: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// borrower báo đã trả
const reportPayment = async (req, res) => {
  try {
    const id = req.params.id;
    const proofImage = req.file ? req.file.filename : null;

    if (!proofImage)
      return res.status(400).json({ success: false, message: "Missing proof image" });

    await Debt.reportPayment(id, proofImage);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// lender xác nhận
const confirmDebt = async (req, res) => {
  try {
    const id = req.params.id;
    await Debt.confirmPayment(id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const deleteDebt = async (req, res) => {
  try {
    const id = req.params.id;
    await Debt.delete(id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
const updateDebt = async (req, res) => {
  try {
    const id = req.params.id;
    const { amount, due_date } = req.body;
    const userId = req.user.id; // Từ JWT token (verifyToken middleware)

    // Validate input
    if (!amount || !due_date) {
      return res.status(400).json({ 
        success: false, 
        message: "amount and due_date are required" 
      });
    }

    // Kiểm tra số tiền hợp lệ
    if (isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: "amount must be a positive number" 
      });
    }

    // Kiểm tra ngày hợp lệ
    const dueDate = new Date(due_date);
    if (isNaN(dueDate.getTime())) {
      return res.status(400).json({ 
        success: false, 
        message: "due_date must be a valid date" 
      });
    }

    // Kiểm tra debt tồn tại và user có quyền update
    const [debtRows] = await Debt.getById(id);
    if (!debtRows || debtRows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "Debt not found" 
      });
    }

    const debt = debtRows[0];
    
    // Chỉ lender hoặc borrower mới được update
    if (userId && debt.lender_id !== userId && debt.borrower_id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: "You don't have permission to update this debt" 
      });
    }

    // Không cho phép update nếu đã được xác nhận thanh toán
    if (debt.status === 'PAID') {
      return res.status(400).json({ 
        success: false, 
        message: "Cannot update a debt that has been paid" 
      });
    }

    // Update debt
    await Debt.update(id, { amount: parseFloat(amount), due_date });

    res.json({ success: true, message: "Debt updated successfully" });
  } catch (err) {
    console.error("Error updating debt:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  createDebt,
  getDebts,
  reportPayment,
  confirmDebt,
  deleteDebt,
  updateDebt
};

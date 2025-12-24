const express = require("express");
const router = express.Router();
const debtController = require("../controllers/debt.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

// Tạo khoản vay / đi vay
router.post("/", verifyToken, debtController.createDebt);

// Lấy danh sách khoản vay hoặc khoản nợ theo user
router.get("/:userId", verifyToken, debtController.getDebts);

// Xác nhận đã trả
router.patch("/confirm/:id", verifyToken, debtController.confirmDebt);

// Cập nhật khoản nợ
router.put("/:id", verifyToken, debtController.updateDebt);

// Xóa khoản nợ
router.delete("/:id", debtController.deleteDebt);

module.exports = router;

const db = require("../config/db");

const Account = {
  async getById(userId) {
    const [rows] = await db.query(
      "SELECT id, email, device_token FROM account WHERE id = ?",  // chú ý: account (không có s)
      [userId]
    );
    return rows; // trả về mảng [row1, row2...]
  },

  // Bonus: hàm cập nhật token khi login (rất hay dùng)
  async updateDeviceToken(userId, token) {
    await db.query(
      "UPDATE account SET device_token = ? WHERE id = ?",
      [token, userId]
    );
  }
};

module.exports = Account;
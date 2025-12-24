const db = require("../config/db");

const Debt = {
  create: ({ lender_id, borrower_id, amount, due_date }) => {
    return db.execute(
      "INSERT INTO loan_transaction (lender_id, borrower_id, amount, due_date, status) VALUES (?, ?, ?, ?, 'PENDING')",
      [lender_id, borrower_id, amount, due_date]
    );
  },

  getByUser: (userId) => {
    return db.execute(
      `SELECT lt.*, 
        l.email AS lenderEmail, 
        b.email AS borrowerEmail
      FROM loan_transaction lt
      JOIN account l ON lt.lender_id = l.id
      JOIN account b ON lt.borrower_id = b.id
      WHERE lt.lender_id = ? OR lt.borrower_id = ?`,
      [userId, userId]
    );
  },

  getById: (id) => {
    return db.execute(
      `SELECT lt.*, 
        l.email AS lenderEmail, 
        b.email AS borrowerEmail
      FROM loan_transaction lt
      JOIN account l ON lt.lender_id = l.id
      JOIN account b ON lt.borrower_id = b.id
      WHERE lt.id = ?`,
      [id]
    );
  },

  reportPayment: (id, proofImage) => {
  return db.execute(
    `UPDATE loan_transaction 
     SET status = 'PENDING', 
         proof_image = ?, 
         paid_request_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [proofImage, id]
  );
},

  confirmPayment: (id) => {
  return db.execute(
    `UPDATE loan_transaction 
     SET status = 'PAID', 
         confirmed_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [id]
  );
},

  delete: (id) => {
    return db.execute("DELETE FROM loan_transaction WHERE id = ?", [id]);
  },
  update: (id, { amount, due_date }) => {
  return db.execute(
    `UPDATE loan_transaction 
     SET amount = ?, due_date = ?
     WHERE id = ?`,
    [amount, due_date, id]
  );
},
};

module.exports = Debt;

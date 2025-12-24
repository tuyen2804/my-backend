const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const dotenv = require("dotenv");
dotenv.config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Login Google, tạo JWT riêng
exports.googleLogin = async (req, res) => {
    try {
        const { tokenId } = req.body;
        const ticket = await client.verifyIdToken({
            idToken: tokenId,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const { sub: uid, email, name: username } = ticket.getPayload();

        // Kiểm tra user đã tồn tại chưa
        const [rows] = await db.query("SELECT * FROM account WHERE uid=? OR email=?", [uid, email]);
        let user;

        if(rows.length === 0){
            // Tạo user mới
            const [result] = await db.query(
                "INSERT INTO account (uid, email, username) VALUES (?, ?, ?)",
                [uid, email, username]
            );
            user = { id: result.insertId, uid, email, username, role: 'user' };
        } else {
            user = rows[0];
        }

        // Tạo JWT app
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({ user, token });

    } catch (err) {
        console.error(err);
        res.status(400).json({ message: "Google login failed" });
    }
};
exports.updateDeviceToken = async (req, res) => {
    try {
        const userId = req.user.id; // từ JWT middleware
        const { device_token } = req.body;

        if (!device_token) {
            return res.status(400).json({ success: false, message: "Missing device token" });
        }

        await db.query("UPDATE account SET device_token=? WHERE id=?", [device_token, userId]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

// Route test protected
exports.protectedRoute = (req, res) => {
    res.json({ message: `Hello ${req.user.email}, bạn đã vào route bảo vệ!` });
};

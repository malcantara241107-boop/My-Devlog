// backend/controllers/authController.js
const authService = require('../services/authService');

class AuthController {
    async register(req, res) {
        try {
            const result = await authService.register(req.body);
            return res.status(201).json(result);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async login(req, res) {
        try {
            const result = await authService.login(req.body);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(401).json({ error: error.message });
        }
    }
}

module.exports = new AuthController();
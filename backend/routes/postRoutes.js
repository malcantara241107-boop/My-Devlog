const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.get('/posts', postController.getPosts);
router.get('/posts/:id', postController.getPostById);
router.post('/posts/:id/view', postController.incrementViews);

// Protegidas: solo usuario autenticado con rol "administrador"
router.post('/posts', verifyToken, requireAdmin, postController.createPost);
router.delete('/posts/:id', verifyToken, requireAdmin, postController.deletePost);

module.exports = router;
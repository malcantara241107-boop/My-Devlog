const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');

// Definimos las rutas asociadas a los posts (siguiendo los contratos de API)
router.get('/posts', postController.getPosts);         // Obtener todos los posts (con paginación)
router.get('/posts/:id', postController.getPostById);   // Obtener un post por ID
router.post('/posts', postController.createPost);       // Crear un nuevo post
router.delete('/posts/:id', postController.deletePost); // Eliminar un post por ID

module.exports = router;
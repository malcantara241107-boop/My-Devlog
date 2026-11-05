const postService = require('../services/postService');

class PostController {
    // 1. Controlador para listar posts (con soporte para paginación)
    async getPosts(req, res) {
        try {
            const { page = 1, limit = 5 } = req.query;
            const result = await postService.getAllPosts(page, limit);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    // 2. Controlador para obtener un post específico por su ID
    async getPostById(req, res) {
        try {
            const { id } = req.params;
            const post = await postService.getPostById(id);
            return res.status(200).json(post);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }

    // 3. Controlador para crear un nuevo post
    async createPost(req, res) {
        try {
            const newPost = await postService.createPost(req.body);
            return res.status(201).json(newPost);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    // 4. Controlador para eliminar un post
    async deletePost(req, res) {
        try {
            const { id } = req.params;
            const result = await postService.deletePost(id);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }
}

module.exports = new PostController();
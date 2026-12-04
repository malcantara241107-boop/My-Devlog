const postService = require('../services/postService');

class PostController {
    async getPosts(req, res) {
        try {
            const { page = 1, limit = 5, sort = 'recent', tag = '', title = '' } = req.query;
            const result = await postService.getAllPosts({ page, limit, sort, tag, title });
            return res.status(200).json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getPostById(req, res) {
        try {
            const { id } = req.params;
            const post = await postService.getPostById(id);
            return res.status(200).json(post);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }

    async createPost(req, res) {
        try {
            const newPost = await postService.createPost(req.body);
            return res.status(201).json(newPost);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async incrementViews(req, res) {
        try {
            const { id } = req.params;
            const updated = await postService.incrementViews(id);
            return res.status(200).json(updated);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }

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
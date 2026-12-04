const postRepository = require('../repositories/postRepository');

class PostService {
    async getAllPosts({ page = 1, limit = 5, sort = 'recent', tag = '', title = '' }) {
        const parsedPage = Math.max(1, parseInt(page) || 1);
        const parsedLimit = Math.max(1, parseInt(limit) || 5);
        const offset = (parsedPage - 1) * parsedLimit;
        const normalizedSort = sort === 'oldest' ? 'oldest' : 'recent';

        const { rows, total } = await postRepository.findAll({
            limit: parsedLimit,
            offset,
            sort: normalizedSort,
            tag,
            title
        });

        const totalPages = Math.max(1, Math.ceil(total / parsedLimit));

        return {
            page: parsedPage,
            limit: parsedLimit,
            total_posts: total,
            total_pages: totalPages,
            posts: rows
        };
    }

    async getPostById(id) {
        const post = await postRepository.findById(id);
        if (!post) {
            throw new Error(`La publicación con ID ${id} no fue encontrada.`);
        }
        return post;
    }

    async createPost(postData) {
        const { title, description, content, tags = [] } = postData;

        if (!title || !description || !content) {
            throw new Error('El título, la descripción y el contenido son obligatorios.');
        }

        const insertId = await postRepository.create({ title, description, content, tags });

        return {
            id: insertId,
            title,
            description,
            content,
            tags,
            views: 0,
            message: 'Publicación creada exitosamente'
        };
    }

    async incrementViews(id) {
        const updated = await postRepository.incrementViews(id);
        if (!updated) {
            throw new Error(`La publicación con ID ${id} no fue encontrada.`);
        }
        return updated;
    }

    async deletePost(id) {
        const affectedRows = await postRepository.delete(id);
        if (affectedRows === 0) {
            throw new Error(`No se pudo eliminar: La publicación con ID ${id} no existe.`);
        }
        return { message: 'Publicación eliminada correctamente' };
    }
}

module.exports = new PostService();
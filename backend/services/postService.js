const postRepository = require('../repositories/postRepository');

class PostService {
    // 1. Lógica para listar posts con paginación
    async getAllPosts(page = 1, limit = 5) {
        // Calculamos el OFFSET para la paginación SQL
        const parsedPage = parseInt(page);
        const parsedLimit = parseInt(limit);
        const offset = (parsedPage - 1) * parsedLimit;

        const posts = await postRepository.findAll(parsedLimit, offset);
        
        return {
            page: parsedPage,
            limit: parsedLimit,
            posts: posts
        };
    }

    // 2. Lógica para obtener un post individual por su ID
    async getPostById(id) {
        const post = await postRepository.findById(id);
        
        if (!post) {
            throw new Error(`La publicación con ID ${id} no fue encontrada.`);
        }
        
        return post;
    }

    // 3. Lógica para crear un post con sus respectivas validaciones
    async createPost(postData) {
        const { title, description, content } = postData;

        // Validación de negocio: campos obligatorios
        if (!title || !description || !content) {
            throw new Error('El título, la descripción y el contenido son obligatorios.');
        }

        // Llamamos al repositorio para que ejecute el INSERT en MySQL
        const insertId = await postRepository.create({ title, description, content });
        
        return {
            id: insertId,
            title,
            description,
            content,
            message: 'Publicación creada exitosamente'
        };
    }

    // 4. Lógica para eliminar un post
    async deletePost(id) {
        const affectedRows = await postRepository.delete(id);
        
        if (affectedRows === 0) {
            throw new Error(`No se pudo eliminar: La publicación con ID ${id} no existe.`);
        }
        
        return { message: 'Publicación eliminada correctamente' };
    }
}

module.exports = new PostService();
// Definimos la URL base de tu backend en Node.js
const API_BASE_URL = 'http://localhost:3000/api/v1';

const DevlogAPI = {
    /**
     * Formatea una versión tipo "1.0.0" a "1.0" si el último dígito es 0.
     */
    formatearVersion(versionStr) {
        if (!versionStr) return "1.0";
        const partes = versionStr.split('.');
        
        // Si tiene 3 partes y la última es "0" (ej: "1.0.0"), omitimos el último dígito
        if (partes.length === 3 && partes[2] === '0') {
            return `${partes[0]}.${partes[1]}`;
        }
        return versionStr;
    },

    /**
     * Obtiene la versión actual desde el backend
     */
    async obtenerVersionApp() {
        try {
            const response = await fetch(`${API_BASE_URL}/version`);
            if (!response.ok) return "1.0";
            const data = await response.json();
            return this.formatearVersion(data.version);
        } catch (error) {
            console.error("No se pudo obtener la versión:", error);
            return "N/A"; // Valor por defecto si falla
        }
    },

    /**
     * GET /api/v1/posts?page=X&limit=Y
     * Obtiene el listado de posts paginado
     */
    async getPosts(page = 1, limit = 5) {
        try {
            const response = await fetch(`${API_BASE_URL}/posts?page=${page}&limit=${limit}`);
            if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error("Error al obtener publicaciones:", error);
            return null;
        }
    },

    /**
     * GET /api/v1/posts/:id
     * Obtiene el detalle de un post específico
     */
    async getPostById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/posts/${id}`);
            if (!response.ok) throw new Error(`Post no encontrado (${response.status})`);
            return await response.json();
        } catch (error) {
            console.error(`Error al obtener el post #${id}:`, error);
            return null;
        }
    },

    /**
     * POST /api/v1/posts
     * Crea un nuevo post
     */
    async createPost(postData) {
        try {
            const response = await fetch(`${API_BASE_URL}/posts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(postData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Error al guardar el post');
            return data;
        } catch (error) {
            console.error("Error al publicar post:", error);
            throw error;
        }
    },

    /**
     * DELETE /api/v1/posts/:id
     * Elimina un post por ID
     */
    async deletePost(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
                method: 'DELETE'
            });
            if (response.status === 204 || response.ok) return true;
            throw new Error(`No se pudo eliminar el post #${id}`);
        } catch (error) {
            console.error(`Error al eliminar post #${id}:`, error);
            return false;
        }
    }
};
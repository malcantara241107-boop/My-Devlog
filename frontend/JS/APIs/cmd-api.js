const API_BASE_URL = 'http://localhost:3000/api/v1';

const DevlogAPI = {
    formatearVersion(versionStr) {
        if (!versionStr) return "1.0";
        const partes = String(versionStr).split('.');
        if (partes.length === 3 && partes[2] === '0') {
            return `${partes[0]}.${partes[1]}`;
        }
        return versionStr;
    },

    async obtenerVersionApp() {
        try {
            const response = await fetch(`${API_BASE_URL}/version`);
            if (!response.ok) return "1.0";
            const data = await response.json();
            return this.formatearVersion(data.version);
        } catch (error) {
            console.error("No se pudo obtener la versión:", error);
            return "N/A";
        }
    },

    saveSession(authData) {
        if (authData?.token) localStorage.setItem('devlog_token', authData.token);
        if (authData?.user) localStorage.setItem('devlog_user', JSON.stringify(authData.user));
    },

    clearSession() {
        localStorage.removeItem('devlog_token');
        localStorage.removeItem('devlog_user');
    },

    getToken() {
        return localStorage.getItem('devlog_token');
    },

    getUser() {
        try {
            return JSON.parse(localStorage.getItem('devlog_user') || 'null');
        } catch {
            return null;
        }
    },

    isAdmin() {
        const user = this.getUser();
        return Boolean(user && user.role === 'administrador' && this.getToken());
    },

    async register({ email, username, password, confirmPassword }) {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, username, password, confirmPassword })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al registrar cuenta.');
        return data;
    },

    async login({ email, password }) {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Error al iniciar sesión.');
        this.saveSession(data);
        return data;
    },

    async getPosts(page = 1, limit = 5, sort = 'recent', tag = '', title = '') {
        try {
            const params = new URLSearchParams({
                page: String(page),
                limit: String(limit),
                sort,
                tag: tag || '',
                title: title || ''
            });
            const response = await fetch(`${API_BASE_URL}/posts?${params.toString()}`);
            if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error("Error al obtener publicaciones:", error);
            return null;
        }
    },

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

    async incrementPostView(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/posts/${id}/view`, {
                method: 'POST'
            });
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error(`Error al sumar vista al post #${id}:`, error);
            return null;
        }
    },

    async createPost(postData) {
        const token = this.getToken();
        const response = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            body: JSON.stringify(postData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || data.message || 'Error al guardar el post');
        return data;
    },

    async deletePost(id) {
        const token = this.getToken();
        const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
            method: 'DELETE',
            headers: {
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            }
        });
        if (response.status === 204 || response.ok) return true;
        return false;
    }
};
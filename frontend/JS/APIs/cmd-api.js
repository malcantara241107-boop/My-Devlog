const API_ORIGIN = 'http://localhost:3000';
const API_BASE_URL = `${API_ORIGIN}/api/v1`;

const DevlogAPI = {
    formatearVersion(versionStr) {
        if (!versionStr) return "1.0";
        const partes = String(versionStr).split('.');
        if (partes.length === 3 && partes[2] === '0') {
            return `${partes[0]}.${partes[1]}`;
        }
        return versionStr;
    },

    resolveAssetUrl(assetPath) {
        if (!assetPath) return '';
        const clean = String(assetPath).trim();
        if (/^(https?:\/\/|mailto:|data:)/i.test(clean)) return clean;
        if (clean.startsWith('/uploads/') || clean.startsWith('uploads/')) {
            return `${API_ORIGIN}/${clean.replace(/^\/+/, '')}`;
        }
        return clean;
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

    async _request(endpoint, { method = 'GET', body = null, isFormData = false } = {}) {
        const token = this.getToken();
        const headers = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        if (body && !isFormData) {
            headers['Content-Type'] = 'application/json';
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method,
            headers,
            body: body ? (isFormData ? body : JSON.stringify(body)) : undefined
        });

        const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || data.message || `Error HTTP ${response.status}`);
        }
        return data;
    },

    async register({ email, username, password, confirmPassword }) {
        return this._request('/auth/register', {
            method: 'POST',
            body: { email, username, password, confirmPassword }
        });
    },

    async login({ email, password }) {
        const data = await this._request('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        this.saveSession(data);
        return data;
    },

    // --- BLOG POSTS ---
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
        return this._request('/posts', {
            method: 'POST',
            body: postData
        });
    },

    async deletePost(id) {
        try {
            await this._request(`/posts/${id}`, { method: 'DELETE' });
            return true;
        } catch {
            return false;
        }
    },

    // --- LANDING PAGE CMS ---
    async getLandingData() {
        return this._request('/landing');
    },

    async updateProfile(formData) {
        return this._request('/landing/profile', {
            method: 'PUT',
            body: formData,
            isFormData: true
        });
    },

    async updateSectionDescription(sectionKey, descripcion) {
        return this._request(`/landing/sections/${encodeURIComponent(sectionKey)}`, {
            method: 'PUT',
            body: { descripcion }
        });
    },

    async createTechnology(formData) {
        return this._request('/landing/technologies', {
            method: 'POST',
            body: formData,
            isFormData: true
        });
    },

    async updateTechnology(id, formData) {
        return this._request(`/landing/technologies/${id}`, {
            method: 'PUT',
            body: formData,
            isFormData: true
        });
    },

    async deleteTechnology(id) {
        return this._request(`/landing/technologies/${id}`, {
            method: 'DELETE'
        });
    },

    async createProject(formData) {
        return this._request('/landing/projects', {
            method: 'POST',
            body: formData,
            isFormData: true
        });
    },

    async updateProject(id, formData) {
        return this._request(`/landing/projects/${id}`, {
            method: 'PUT',
            body: formData,
            isFormData: true
        });
    },

    async deleteProject(id) {
        return this._request(`/landing/projects/${id}`, {
            method: 'DELETE'
        });
    },

    async createCertificate(formData) {
        return this._request('/landing/certificates', {
            method: 'POST',
            body: formData,
            isFormData: true
        });
    },

    async updateCertificate(id, formData) {
        return this._request(`/landing/certificates/${id}`, {
            method: 'PUT',
            body: formData,
            isFormData: true
        });
    },

    async deleteCertificate(id) {
        return this._request(`/landing/certificates/${id}`, {
            method: 'DELETE'
        });
    },

    async createContact(formData) {
        return this._request('/landing/contacts', {
            method: 'POST',
            body: formData,
            isFormData: true
        });
    },

    async updateContact(id, formData) {
        return this._request(`/landing/contacts/${id}`, {
            method: 'PUT',
            body: formData,
            isFormData: true
        });
    },

    async deleteContact(id) {
        return this._request(`/landing/contacts/${id}`, {
            method: 'DELETE'
        });
    }
};

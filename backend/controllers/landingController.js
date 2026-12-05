const landingService = require('../services/landingService');

class LandingController {
    async getAll(req, res) {
        try {
            const data = await landingService.getAllLandingData();
            return res.status(200).json(data);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getProfile(req, res) {
        try {
            const profile = await landingService.getProfile();
            return res.status(200).json(profile);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async updateProfile(req, res) {
        try {
            const updated = await landingService.updateProfile(req.body, req.file);
            return res.status(200).json(updated);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async updateSection(req, res) {
        try {
            const { key } = req.params;
            const updated = await landingService.updateSectionDescription(key, req.body?.descripcion);
            return res.status(200).json(updated);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async getTechnologies(req, res) {
        try {
            const items = await landingService.getTechnologies();
            return res.status(200).json(items);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async createTechnology(req, res) {
        try {
            const created = await landingService.createTechnology(req.body, req.file);
            return res.status(201).json(created);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async updateTechnology(req, res) {
        try {
            const updated = await landingService.updateTechnology(req.params.id, req.body, req.file);
            return res.status(200).json(updated);
        } catch (error) {
            const status = error.message.includes('no encontrada') ? 404 : 400;
            return res.status(status).json({ error: error.message });
        }
    }

    async deleteTechnology(req, res) {
        try {
            const result = await landingService.deleteTechnology(req.params.id);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }

    async getProjects(req, res) {
        try {
            const items = await landingService.getProjects();
            return res.status(200).json(items);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async createProject(req, res) {
        try {
            const created = await landingService.createProject(req.body, req.file);
            return res.status(201).json(created);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async updateProject(req, res) {
        try {
            const updated = await landingService.updateProject(req.params.id, req.body, req.file);
            return res.status(200).json(updated);
        } catch (error) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            return res.status(status).json({ error: error.message });
        }
    }

    async deleteProject(req, res) {
        try {
            const result = await landingService.deleteProject(req.params.id);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }

    async getCertificates(req, res) {
        try {
            const items = await landingService.getCertificates();
            return res.status(200).json(items);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async createCertificate(req, res) {
        try {
            const created = await landingService.createCertificate(req.body, req.files);
            return res.status(201).json(created);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async updateCertificate(req, res) {
        try {
            const updated = await landingService.updateCertificate(req.params.id, req.body, req.files);
            return res.status(200).json(updated);
        } catch (error) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            return res.status(status).json({ error: error.message });
        }
    }

    async deleteCertificate(req, res) {
        try {
            const result = await landingService.deleteCertificate(req.params.id);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }

    async getContacts(req, res) {
        try {
            const items = await landingService.getContacts();
            return res.status(200).json(items);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async createContact(req, res) {
        try {
            const created = await landingService.createContact(req.body, req.file);
            return res.status(201).json(created);
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    async updateContact(req, res) {
        try {
            const updated = await landingService.updateContact(req.params.id, req.body, req.file);
            return res.status(200).json(updated);
        } catch (error) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            return res.status(status).json({ error: error.message });
        }
    }

    async deleteContact(req, res) {
        try {
            const result = await landingService.deleteContact(req.params.id);
            return res.status(200).json(result);
        } catch (error) {
            return res.status(404).json({ error: error.message });
        }
    }
}

module.exports = new LandingController();

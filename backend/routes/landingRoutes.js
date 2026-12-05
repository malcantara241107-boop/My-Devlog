const express = require('express');
const router = express.Router();
const landingController = require('../controllers/landingController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const {
    uploadProfileImage,
    uploadImage,
    uploadCertificateFiles
} = require('../middleware/uploadMiddleware');

// Lectura pública (solo lectura para visitantes y usuarios sin sesión)
router.get('/landing', landingController.getAll);
router.get('/landing/profile', landingController.getProfile);
router.get('/landing/technologies', landingController.getTechnologies);
router.get('/landing/projects', landingController.getProjects);
router.get('/landing/certificates', landingController.getCertificates);
router.get('/landing/contacts', landingController.getContacts);

// Escritura protegida: solo rol "administrador" (403 Forbidden para visitante)
router.put('/landing/profile', verifyToken, requireAdmin, uploadProfileImage, landingController.updateProfile);
router.put('/landing/sections/:key', verifyToken, requireAdmin, landingController.updateSection);

router.post('/landing/technologies', verifyToken, requireAdmin, uploadImage, landingController.createTechnology);
router.put('/landing/technologies/:id', verifyToken, requireAdmin, uploadImage, landingController.updateTechnology);
router.delete('/landing/technologies/:id', verifyToken, requireAdmin, landingController.deleteTechnology);

router.post('/landing/projects', verifyToken, requireAdmin, uploadImage, landingController.createProject);
router.put('/landing/projects/:id', verifyToken, requireAdmin, uploadImage, landingController.updateProject);
router.delete('/landing/projects/:id', verifyToken, requireAdmin, landingController.deleteProject);

router.post('/landing/certificates', verifyToken, requireAdmin, uploadCertificateFiles, landingController.createCertificate);
router.put('/landing/certificates/:id', verifyToken, requireAdmin, uploadCertificateFiles, landingController.updateCertificate);
router.delete('/landing/certificates/:id', verifyToken, requireAdmin, landingController.deleteCertificate);

router.post('/landing/contacts', verifyToken, requireAdmin, uploadImage, landingController.createContact);
router.put('/landing/contacts/:id', verifyToken, requireAdmin, uploadImage, landingController.updateContact);
router.delete('/landing/contacts/:id', verifyToken, requireAdmin, landingController.deleteContact);

module.exports = router;

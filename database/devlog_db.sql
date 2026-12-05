-- SQL VERSION: 0.4
-- ============================================================================
-- DEVLOG CMS - Esquema de Base de Datos MySQL (Blog + Landing Page)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS devlog_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE devlog_db;

-- ----------------------------------------------------------------------------
-- 1. USUARIOS Y AUTENTICACIÓN
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(48) NOT NULL UNIQUE,
    username VARCHAR(32) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('visitante', 'administrador') NOT NULL DEFAULT 'visitante',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------------------
-- 2. BLOG (POSTS Y TAGS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(64) NOT NULL,
    description VARCHAR(256) NOT NULL,
    content TEXT NOT NULL,
    views INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(16) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS post_tags (
    post_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (post_id, tag_id),
    CONSTRAINT fk_post_tags_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    CONSTRAINT fk_post_tags_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 3. LANDING PAGE: INTRODUCCIÓN / PERFIL (Registro único)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS landing_profile (
    id INT PRIMARY KEY DEFAULT 1,
    nombre VARCHAR(32) NOT NULL,
    titulo VARCHAR(48) NOT NULL,
    descripcion VARCHAR(256) NOT NULL,
    fecha_actualizacion DATE NOT NULL,
    imagen_perfil VARCHAR(255) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 4. LANDING PAGE: DESCRIPCIONES INTRODUCTORIAS DE SECCIÓN
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS landing_sections (
    section_key VARCHAR(32) PRIMARY KEY,
    descripcion VARCHAR(256) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 5. LANDING PAGE: TECNOLOGÍAS Y HABILIDADES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS technologies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(16) NOT NULL,
    descripcion VARCHAR(32) NOT NULL,
    progreso INT NOT NULL DEFAULT 0,
    imagen VARCHAR(255) NOT NULL,
    CONSTRAINT chk_tech_progreso CHECK (progreso >= 0 AND progreso <= 100)
);

-- ----------------------------------------------------------------------------
-- 6. LANDING PAGE: PROYECTOS DESTACADOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_aplicacion VARCHAR(32) NOT NULL,
    fecha_lanzamiento DATE NOT NULL,
    nombre VARCHAR(48) NOT NULL,
    descripcion VARCHAR(128) NOT NULL,
    tipo_proyecto VARCHAR(32) NOT NULL,
    link_repositorio VARCHAR(128) NOT NULL,
    imagen VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS project_tags (
    project_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (project_id, tag_id),
    CONSTRAINT fk_project_tags_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_project_tags_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 7. LANDING PAGE: CERTIFICADOS Y LOGROS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha_obtencion DATE NOT NULL,
    nombre VARCHAR(64) NOT NULL,
    descripcion VARCHAR(256) NOT NULL,
    imagen VARCHAR(255) NOT NULL,
    documento_pdf VARCHAR(255) NOT NULL
);

-- ----------------------------------------------------------------------------
-- 8. LANDING PAGE: FOOTER DE CONTACTO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(32) NOT NULL,
    link VARCHAR(256) NOT NULL,
    imagen VARCHAR(255) NOT NULL
);

-- ============================================================================
-- DATOS SEMILLA INICIALES (Compatibles con el contenido actual de la Landing)
-- ============================================================================

INSERT INTO landing_profile (id, nombre, titulo, descripcion, fecha_actualizacion, imagen_perfil)
VALUES (
    1,
    'Emiliano Maza Alcantara',
    'Desarollador (en progreso) de Software',
    'Soy estudiante de Ingeniería en TICs en la Universidad Politécnica de Chiapas. Me apasiona el desarrollo de software, especializándome en HTML, CSS, JavaScript, Kotlin y Java para crear soluciones con impacto positivo.',
    '2026-10-06',
    'Media/Img/imgs/img.pfp.jpeg'
)
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO landing_sections (section_key, descripcion) VALUES
    ('technologies', 'Herramientas que utilizo para diseñar, desarrollar y llevar ideas a la práctica.'),
    ('projects', 'Una selección de proyectos personales y académicos en los que he convertido conceptos en soluciones.'),
    ('certificates', 'Insignias y constancias que respaldan el aprendizaje. Selecciona una tarjeta para ver su evidencia.')
ON DUPLICATE KEY UPDATE section_key = section_key;

INSERT INTO technologies (id, nombre, descripcion, progreso, imagen) VALUES
    (1, 'HTML 5', 'Estructura web semántica', 80, 'Media/Img/icons/icon.html.png'),
    (2, 'CSS3', 'Diseño adaptable y animación', 80, 'Media/Img/icons/icon.css.png'),
    (3, 'JAVA SCRIPT', 'Interactividad en la web', 40, 'Media/Img/icons/icon.javascript.png'),
    (4, 'KOTLIN', 'Desarrollo de aplicaciones', 10, 'Media/Img/icons/icon.kotlin.png'),
    (5, 'JAVA', 'Programación orientada a objetos', 30, 'Media/Img/icons/icon.java.png'),
    (6, 'GITHUB', 'Control de versiones', 50, 'Media/Img/icons/icon.github.png'),
    (7, 'SQL', 'Consultas y bases de datos', 60, 'Media/Img/icons/icon.sql.png')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO projects (id, tipo_aplicacion, fecha_lanzamiento, nombre, descripcion, tipo_proyecto, link_repositorio, imagen) VALUES
    (1, 'APLICACION ANDROID', '2026-10-01', 'ProgressBar', 'Aplicación móvil para crear y personalizar barras de progreso con ajustes configurables y validación de límites.', 'PROYECTO ACADÉMICO', 'https://github.com/malcantara241107-boop/ProgressBarCompose', 'Media/Img/imgs/img.progress-bar.png'),
    (2, 'PAGINA WEB', '2026-07-01', 'CritLight', 'Sitio web de Feedback Artístico para publicar dibujos y recibir retroalimentación entre artistas.', 'PROYECTO ACADÉMICO', 'https://github.com/EduEmilianoMA/CritLight', 'Media/Img/imgs/img.critlight.png'),
    (3, 'PROYECTO WEB', '2026-04-01', 'Distributioner', 'Aplicación web interactiva con Streamlit para análisis estadístico de datos potenciado por Inteligencia Artificial.', 'PROYECTO ACADÉMICO', 'https://github.com/EduEmilianoMA/Distributioner', 'Media/Img/imgs/img.distributioner.png')
ON DUPLICATE KEY UPDATE id = id;

INSERT IGNORE INTO tags (name) VALUES
    ('kotlin'), ('jetpack compose'), ('android studio'),
    ('html5'), ('css'), ('javascript'), ('javalin8'), ('sql'),
    ('python'), ('streamlit'), ('pandas');

INSERT IGNORE INTO project_tags (project_id, tag_id)
SELECT 1, id FROM tags WHERE name IN ('kotlin', 'jetpack compose', 'android studio');

INSERT IGNORE INTO project_tags (project_id, tag_id)
SELECT 2, id FROM tags WHERE name IN ('html5', 'css', 'javascript', 'javalin8', 'sql');

INSERT IGNORE INTO project_tags (project_id, tag_id)
SELECT 3, id FROM tags WHERE name IN ('python', 'streamlit', 'pandas');

INSERT INTO certificates (id, fecha_obtencion, nombre, descripcion, imagen, documento_pdf) VALUES
    (1, '2025-11-23', 'Cloud Foundations', 'Earners of this badge have taken the AWS Academy Cloud Foundations course.', 'Media/Docs/CloudFoundations.png', 'Media/Docs/CloudFoundations.pdf'),
    (2, '2025-10-26', 'Cisco Networking Basics', 'Cisco verifies the earner of this badge successfully completed the Networking Basics course and practiced building home wireless networks with Packet Tracer.', 'Media/Docs/NetworkingBasics.png', 'Media/Docs/NetworkingBasics.pdf'),
    (3, '2026-02-16', 'Operating Systems Basics', 'Cisco verifies the earner successfully completed Operating Systems Basics, covering OS characteristics, basic security, and mobile network configuration.', 'Media/Docs/OperatingSystemsBasics.png', 'Media/Docs/OperatingSystemsBasics.pdf'),
    (4, '2026-03-22', 'Operating Systems Support', 'Cisco verifies the earner completed Operating Systems Support, demonstrating troubleshooting across Windows, macOS, and mobile operating systems.', 'Media/Docs/OperatingSystemsSupport.png', 'Media/Docs/OperatingSystemsSupport.pdf')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO contacts (id, nombre, link, imagen) VALUES
    (1, 'GitHub', 'https://github.com/EduEmilianoMA', 'Media/Img/icons/icon.github.png'),
    (2, 'Gmail', 'mailto:malcantara.241107@gmail.com', 'Media/Img/icons/icon.gmail-pixel.png')
ON DUPLICATE KEY UPDATE id = id;

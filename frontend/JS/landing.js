/* ==========================================================================
   DEVLOG — LANDING PAGE DINÁMICA & CMS ADMIN (landing.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    let landingState = {
        profile: null,
        sections: {},
        technologies: [],
        projects: [],
        certificates: [],
        contacts: []
    };

    // --- Elementos del Header / Sesión ---
    const navLogin = document.getElementById("nav-login");
    const navSignin = document.getElementById("nav-signin");
    const navUserBadge = document.getElementById("nav-user-badge");
    const btnLogout = document.getElementById("btn-logout");

    // --- Modal de Certificado (PDF / Imagen) ---
    const certModal = document.getElementById("certificate-modal");
    const certPdfFrame = document.getElementById("certificate-pdf-frame");
    const certPdfLink = document.getElementById("certificate-pdf-link");
    const certProofImg = document.getElementById("certificate-proof");
    const closeCertButtons = document.querySelectorAll("[data-close-modal]");

    // --- Modal de Administración ---
    const adminModal = document.getElementById("admin-modal");
    const adminModalTitle = document.getElementById("admin-modal-title");
    const adminForm = document.getElementById("admin-form");
    const adminFormFields = document.getElementById("admin-form-fields");
    const adminFormError = document.getElementById("admin-form-error");
    const closeAdminButtons = document.querySelectorAll("[data-close-admin-modal]");

    let activeSubmitHandler = null;

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function isValidDdMmYyyy(value) {
        const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value || "").trim());
        if (!match) return false;
        const d = parseInt(match[1], 10);
        const m = parseInt(match[2], 10);
        const y = parseInt(match[3], 10);
        const date = new Date(y, m - 1, d);
        return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
    }

    // ------------------------------------------------------------------------
    // SESIÓN COMPARTIDA (Landing + Blog)
    // ------------------------------------------------------------------------
    function updateSessionUI() {
        const user = DevlogAPI.getUser();
        const isLoggedIn = Boolean(user && DevlogAPI.getToken());

        if (navLogin) navLogin.style.display = isLoggedIn ? "none" : "inline";
        if (navSignin) navSignin.style.display = isLoggedIn ? "none" : "inline";

        if (navUserBadge) {
            if (isLoggedIn) {
                navUserBadge.textContent = `${user.username} (${user.role})`;
                navUserBadge.style.display = "inline-block";
            } else {
                navUserBadge.style.display = "none";
            }
        }

        if (btnLogout) {
            btnLogout.style.display = isLoggedIn ? "inline-flex" : "none";
            btnLogout.onclick = () => {
                DevlogAPI.clearSession();
                window.location.reload();
            };
        }
    }

    // ------------------------------------------------------------------------
    // MODAL DE CERTIFICADOS (PDF)
    // ------------------------------------------------------------------------
    function openCertificateModal(pdfOrImagePath, title = "EVIDENCIA DEL CERTIFICADO") {
        const resolved = DevlogAPI.resolveAssetUrl(pdfOrImagePath);
        if (!resolved) return;

        const modalTitleEl = document.getElementById("modal-title");
        if (modalTitleEl) modalTitleEl.textContent = title;

        if (certPdfLink) {
            certPdfLink.href = resolved;
        }

        const isPdf = /\.pdf(\?.*)?$/i.test(resolved);
        if (isPdf) {
            certProofImg.style.display = "none";
            certProofImg.src = "";
            certPdfFrame.style.display = "block";
            certPdfFrame.src = resolved;
        } else {
            certPdfFrame.style.display = "none";
            certPdfFrame.src = "";
            certProofImg.style.display = "block";
            certProofImg.src = resolved;
        }

        certModal.classList.add("is-open");
        certModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeCertificateModal() {
        certModal.classList.remove("is-open");
        certModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        certProofImg.src = "";
        certPdfFrame.src = "";
    }

    closeCertButtons.forEach((btn) => btn.addEventListener("click", closeCertificateModal));

    // ------------------------------------------------------------------------
    // MODAL DE ADMINISTRACIÓN (Solo Administrador)
    // ------------------------------------------------------------------------
    function openAdminModal(title, fieldsHtml, onSubmit) {
        if (!DevlogAPI.isAdmin()) return;
        adminModalTitle.textContent = title;
        adminFormFields.innerHTML = fieldsHtml;
        adminFormError.textContent = "";
        activeSubmitHandler = onSubmit;

        adminModal.classList.add("is-open");
        adminModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeAdminModal() {
        adminModal.classList.remove("is-open");
        adminModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        adminFormFields.innerHTML = "";
        adminFormError.textContent = "";
        activeSubmitHandler = null;
    }

    closeAdminButtons.forEach((btn) => btn.addEventListener("click", closeAdminModal));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            if (certModal.classList.contains("is-open")) closeCertificateModal();
            if (adminModal.classList.contains("is-open")) closeAdminModal();
        }
    });

    adminForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!activeSubmitHandler || !DevlogAPI.isAdmin()) return;
        adminFormError.textContent = "";
        try {
            await activeSubmitHandler();
            closeAdminModal();
            await loadAndRenderLanding();
        } catch (err) {
            adminFormError.textContent = err.message || "Ocurrió un error al guardar.";
        }
    });

    // ------------------------------------------------------------------------
    // RENDERIZADO DE SECCIONES
    // ------------------------------------------------------------------------
    function renderProfile() {
        const p = landingState.profile;
        const isAdmin = DevlogAPI.isAdmin();

        document.getElementById("profile-name").textContent = p?.nombre || "Sin nombre";
        document.getElementById("profile-title").textContent = p?.titulo || "";
        document.getElementById("profile-description").textContent = p?.descripcion || "";
        document.getElementById("profile-date").textContent = p?.fecha_actualizacion
            ? `- Escrito el ${p.fecha_actualizacion}`
            : "";

        const imgEl = document.getElementById("profile-image");
        if (imgEl && p?.imagen_perfil) {
            imgEl.src = DevlogAPI.resolveAssetUrl(p.imagen_perfil);
        }

        const actionsEl = document.getElementById("admin-profile-actions");
        actionsEl.innerHTML = "";
        if (isAdmin) {
            const btnEdit = document.createElement("button");
            btnEdit.type = "button";
            btnEdit.className = "btn-clear btn-admin-sm";
            btnEdit.textContent = "Editar Perfil";
            btnEdit.addEventListener("click", openProfileModal);
            actionsEl.appendChild(btnEdit);
        }
    }

    function renderSectionHeaderActions(containerId, sectionKey, maxLen, addLabel, onAdd) {
        const container = document.getElementById(containerId);
        container.innerHTML = "";
        if (!DevlogAPI.isAdmin()) return;

        const btnEditDesc = document.createElement("button");
        btnEditDesc.type = "button";
        btnEditDesc.className = "btn-clear btn-admin-sm";
        btnEditDesc.textContent = "Editar descripción";
        btnEditDesc.addEventListener("click", () => openSectionDescModal(sectionKey, maxLen));
        container.appendChild(btnEditDesc);

        if (onAdd) {
            const btnAdd = document.createElement("button");
            btnAdd.type = "button";
            btnAdd.className = "btn-clear btn-admin-sm";
            btnAdd.textContent = addLabel;
            btnAdd.addEventListener("click", onAdd);
            container.appendChild(btnAdd);
        }
    }

    function renderTechnologies() {
        const descEl = document.getElementById("section-desc-technologies");
        descEl.textContent = landingState.sections?.technologies || "";

        renderSectionHeaderActions(
            "admin-tech-actions",
            "technologies",
            128,
            "+ Agregar Tecnología",
            () => openTechModal(null)
        );

        const grid = document.getElementById("technology-grid");
        grid.innerHTML = "";
        const isAdmin = DevlogAPI.isAdmin();

        landingState.technologies.forEach((tech) => {
            const card = document.createElement("article");
            card.className = "technology-card";
            card.style.setProperty("--level", `${tech.progreso}%`);

            card.innerHTML = `
                <div class="profile-frame">
                    <img class="frame-image" src="Media/Img/icons/icon.frame-pixel.png" alt="" aria-hidden="true">
                    <img class="profile-image" src="${escapeHtml(DevlogAPI.resolveAssetUrl(tech.imagen))}" alt="${escapeHtml(tech.nombre)}">
                </div>
                <h3>${escapeHtml(tech.nombre)}</h3>
                <p>${escapeHtml(tech.descripcion)}</p>
                <div class="level-bar" aria-label="Nivel ${tech.progreso}%">
                    <span></span>
                </div>
            `;

            if (isAdmin) {
                const bar = createAdminCardBar(
                    () => openTechModal(tech),
                    async () => {
                        if (!confirm(`¿Eliminar tecnología "${tech.nombre}"?`)) return;
                        await DevlogAPI.deleteTechnology(tech.id);
                        await loadAndRenderLanding();
                    }
                );
                card.appendChild(bar);
            }

            grid.appendChild(card);
        });
    }

    function renderProjects() {
        const descEl = document.getElementById("section-desc-projects");
        descEl.textContent = landingState.sections?.projects || "";

        renderSectionHeaderActions(
            "admin-project-actions",
            "projects",
            256,
            "+ Agregar Proyecto",
            () => openProjectModal(null)
        );

        const grid = document.getElementById("projects-grid");
        grid.innerHTML = "";
        const isAdmin = DevlogAPI.isAdmin();

        landingState.projects.forEach((proj) => {
            const card = document.createElement("article");
            card.className = "project-card";

            const tagsHtml = (proj.tags || [])
                .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
                .join("");

            card.innerHTML = `
                <div class="project-image">
                    <img src="${escapeHtml(DevlogAPI.resolveAssetUrl(proj.imagen))}" alt="Vista previa de ${escapeHtml(proj.nombre)}">
                </div>
                <div class="project-body">
                    <div class="project-meta">
                        <span>${escapeHtml(proj.tipo_aplicacion)}</span>
                        <time>${escapeHtml(proj.fecha_lanzamiento)}</time>
                    </div>
                    <h3>${escapeHtml(proj.nombre)}</h3>
                    <p>${escapeHtml(proj.descripcion)}</p>
                    <div class="tag-list">${tagsHtml}</div>
                    <div class="project-footer">
                        <span>${escapeHtml(proj.tipo_proyecto)}</span>
                        <a href="${escapeHtml(proj.link_repositorio)}" target="_blank" rel="noopener noreferrer" class="project-link">Ver Proyecto →</a>
                    </div>
                </div>
            `;

            if (isAdmin) {
                const body = card.querySelector(".project-body");
                body.appendChild(
                    createAdminCardBar(
                        () => openProjectModal(proj),
                        async () => {
                            if (!confirm(`¿Eliminar proyecto "${proj.nombre}"?`)) return;
                            await DevlogAPI.deleteProject(proj.id);
                            await loadAndRenderLanding();
                        }
                    )
                );
            }

            grid.appendChild(card);
        });
    }

    function renderCertificates() {
        const descEl = document.getElementById("section-desc-certificates");
        descEl.textContent = landingState.sections?.certificates || "";

        renderSectionHeaderActions(
            "admin-cert-actions",
            "certificates",
            256,
            "+ Agregar Certificado",
            () => openCertificateModalForm(null)
        );

        const grid = document.getElementById("certificates-grid");
        grid.innerHTML = "";
        const isAdmin = DevlogAPI.isAdmin();

        landingState.certificates.forEach((cert) => {
            const wrapper = document.createElement("div");
            wrapper.className = "certificate-item-wrapper";

            const btnCard = document.createElement("button");
            btnCard.type = "button";
            btnCard.className = "certificate-card";
            btnCard.setAttribute("aria-label", `Ver PDF de ${cert.nombre}`);
            btnCard.innerHTML = `
                <div class="certificate-image">
                    <img src="${escapeHtml(DevlogAPI.resolveAssetUrl(cert.imagen))}" alt="Insignia de ${escapeHtml(cert.nombre)}">
                </div>
                <div class="certificate-body">
                    <span class="certificate-date">${escapeHtml(cert.fecha_obtencion)}</span>
                    <h3>${escapeHtml(cert.nombre)}</h3>
                    <p>${escapeHtml(cert.descripcion)}</p>
                </div>
            `;

            btnCard.addEventListener("click", () => {
                openCertificateModal(cert.documento_pdf || cert.imagen, cert.nombre);
            });

            wrapper.appendChild(btnCard);

            if (isAdmin) {
                wrapper.appendChild(
                    createAdminCardBar(
                        () => openCertificateModalForm(cert),
                        async () => {
                            if (!confirm(`¿Eliminar certificado "${cert.nombre}"?`)) return;
                            await DevlogAPI.deleteCertificate(cert.id);
                            await loadAndRenderLanding();
                        }
                    )
                );
            }

            grid.appendChild(wrapper);
        });
    }

    function renderContacts() {
        const actionsEl = document.getElementById("admin-contact-actions");
        actionsEl.innerHTML = "";
        const isAdmin = DevlogAPI.isAdmin();

        if (isAdmin) {
            const btnAdd = document.createElement("button");
            btnAdd.type = "button";
            btnAdd.className = "btn-clear btn-admin-sm";
            btnAdd.textContent = "+ Agregar Contacto";
            btnAdd.addEventListener("click", () => openContactModal(null));
            actionsEl.appendChild(btnAdd);
        }

        const grid = document.getElementById("contacts-grid");
        grid.innerHTML = "";

        landingState.contacts.forEach((contact) => {
            const card = document.createElement("div");
            card.className = "contact-card";

            card.innerHTML = `
                <a href="${escapeHtml(contact.link)}" target="_blank" rel="noopener noreferrer" class="contact-card-link">
                    <img src="${escapeHtml(DevlogAPI.resolveAssetUrl(contact.imagen))}" alt="${escapeHtml(contact.nombre)}">
                    <span>${escapeHtml(contact.nombre)}</span>
                </a>
            `;

            if (isAdmin) {
                const bar = createAdminCardBar(
                    () => openContactModal(contact),
                    async () => {
                        if (!confirm(`¿Eliminar contacto "${contact.nombre}"?`)) return;
                        await DevlogAPI.deleteContact(contact.id);
                        await loadAndRenderLanding();
                    }
                );
                bar.style.marginTop = "0";
                bar.style.width = "auto";
                card.appendChild(bar);
            }

            grid.appendChild(card);
        });
    }

    function createAdminCardBar(onEdit, onDelete) {
        const bar = document.createElement("div");
        bar.className = "card-admin-bar";

        const btnEdit = document.createElement("button");
        btnEdit.type = "button";
        btnEdit.className = "btn-clear btn-admin-sm";
        btnEdit.textContent = "Editar";
        btnEdit.addEventListener("click", (e) => {
            e.stopPropagation();
            onEdit();
        });

        const btnDelete = document.createElement("button");
        btnDelete.type = "button";
        btnDelete.className = "btn-red btn-admin-sm";
        btnDelete.textContent = "Eliminar";
        btnDelete.addEventListener("click", (e) => {
            e.stopPropagation();
            onDelete().catch((err) => alert(err.message));
        });

        bar.appendChild(btnEdit);
        bar.appendChild(btnDelete);
        return bar;
    }

    // ------------------------------------------------------------------------
    // FORMULARIOS MODALES DE ADMINISTRACIÓN
    // ------------------------------------------------------------------------
    function openProfileModal() {
        const p = landingState.profile || {};
        openAdminModal(
            "EDITAR PERFIL",
            `
            <div class="admin-field">
                <label for="f-nombre">Nombre (máx. 32)</label>
                <input id="f-nombre" class="admin-input" type="text" maxlength="32" required value="${escapeHtml(p.nombre || '')}">
            </div>
            <div class="admin-field">
                <label for="f-titulo">Título (máx. 48)</label>
                <input id="f-titulo" class="admin-input" type="text" maxlength="48" required value="${escapeHtml(p.titulo || '')}">
            </div>
            <div class="admin-field">
                <label for="f-desc">Descripción (máx. 256)</label>
                <textarea id="f-desc" class="admin-textarea" maxlength="256" required>${escapeHtml(p.descripcion || '')}</textarea>
                <span class="admin-help">Si cambias la descripción, la fecha se actualizará automáticamente a hoy.</span>
            </div>
            <div class="admin-field">
                <label for="f-img">Imagen de perfil (png, webp, jpg, jpeg)</label>
                <input id="f-img" class="admin-input" type="file" accept=".png,.webp,.jpg,.jpeg">
            </div>
            `,
            async () => {
                const nombre = document.getElementById("f-nombre").value.trim();
                const titulo = document.getElementById("f-titulo").value.trim();
                const descripcion = document.getElementById("f-desc").value.trim();
                const file = document.getElementById("f-img").files[0];

                if (!nombre || !titulo || !descripcion) {
                    throw new Error("Nombre, título y descripción son obligatorios.");
                }

                const fd = new FormData();
                fd.append("nombre", nombre);
                fd.append("titulo", titulo);
                fd.append("descripcion", descripcion);
                if (file) fd.append("imagen_perfil", file);

                await DevlogAPI.updateProfile(fd);
            }
        );
    }

    function openSectionDescModal(sectionKey, maxLen) {
        const current = landingState.sections?.[sectionKey] || "";
        openAdminModal(
            "EDITAR DESCRIPCIÓN DE SECCIÓN",
            `
            <div class="admin-field">
                <label for="f-sec-desc">Descripción introductoria (máx. ${maxLen})</label>
                <textarea id="f-sec-desc" class="admin-textarea" maxlength="${maxLen}" required>${escapeHtml(current)}</textarea>
            </div>
            `,
            async () => {
                const desc = document.getElementById("f-sec-desc").value.trim();
                if (!desc) throw new Error("La descripción es obligatoria.");
                await DevlogAPI.updateSectionDescription(sectionKey, desc);
            }
        );
    }

    function openTechModal(tech) {
        const isEdit = Boolean(tech);
        openAdminModal(
            isEdit ? "EDITAR TECNOLOGÍA" : "AGREGAR TECNOLOGÍA",
            `
            <div class="admin-field">
                <label for="f-tech-nombre">Nombre (máx. 16)</label>
                <input id="f-tech-nombre" class="admin-input" type="text" maxlength="16" required value="${escapeHtml(tech?.nombre || '')}">
            </div>
            <div class="admin-field">
                <label for="f-tech-desc">Descripción (máx. 32)</label>
                <input id="f-tech-desc" class="admin-input" type="text" maxlength="32" required value="${escapeHtml(tech?.descripcion || '')}">
            </div>
            <div class="admin-field">
                <label for="f-tech-prog">Progreso (0 a 100)</label>
                <input id="f-tech-prog" class="admin-input" type="number" min="0" max="100" required value="${tech?.progreso ?? 50}">
            </div>
            <div class="admin-field">
                <label for="f-tech-img">Imagen ${isEdit ? '(opcional para conservar actual)' : '(obligatoria)'}</label>
                <input id="f-tech-img" class="admin-input" type="file" accept=".png,.webp,.jpg,.jpeg" ${isEdit ? '' : 'required'}>
            </div>
            `,
            async () => {
                const nombre = document.getElementById("f-tech-nombre").value.trim();
                const descripcion = document.getElementById("f-tech-desc").value.trim();
                const progreso = Number(document.getElementById("f-tech-prog").value);
                const file = document.getElementById("f-tech-img").files[0];

                if (!nombre || !descripcion) throw new Error("Nombre y descripción son obligatorios.");
                if (!Number.isInteger(progreso) || progreso < 0 || progreso > 100) {
                    throw new Error("El progreso debe ser un entero entre 0 y 100.");
                }
                if (!isEdit && !file) throw new Error("Selecciona una imagen.");

                const fd = new FormData();
                fd.append("nombre", nombre);
                fd.append("descripcion", descripcion);
                fd.append("progreso", String(progreso));
                if (file) fd.append("imagen", file);

                if (isEdit) {
                    await DevlogAPI.updateTechnology(tech.id, fd);
                } else {
                    await DevlogAPI.createTechnology(fd);
                }
            }
        );
    }

    function openProjectModal(proj) {
        const isEdit = Boolean(proj);
        const modalTags = [...(proj?.tags || [])];

        openAdminModal(
            isEdit ? "EDITAR PROYECTO" : "AGREGAR PROYECTO",
            `
            <div class="admin-field">
                <label for="f-proj-tipo-app">Tipo de aplicación (máx. 32)</label>
                <input id="f-proj-tipo-app" class="admin-input" type="text" maxlength="32" required value="${escapeHtml(proj?.tipo_aplicacion || '')}">
            </div>
            <div class="admin-field">
                <label for="f-proj-fecha">Fecha de lanzamiento (dd/mm/aaaa)</label>
                <input id="f-proj-fecha" class="admin-input" type="text" maxlength="10" placeholder="dd/mm/aaaa" required value="${escapeHtml(proj?.fecha_lanzamiento || '')}">
            </div>
            <div class="admin-field">
                <label for="f-proj-nombre">Nombre (máx. 48)</label>
                <input id="f-proj-nombre" class="admin-input" type="text" maxlength="48" required value="${escapeHtml(proj?.nombre || '')}">
            </div>
            <div class="admin-field">
                <label for="f-proj-desc">Descripción (máx. 128)</label>
                <textarea id="f-proj-desc" class="admin-textarea" maxlength="128" required>${escapeHtml(proj?.descripcion || '')}</textarea>
            </div>
            <div class="admin-field">
                <label for="f-proj-tag-input">Tags (máx. 5 tags, 16 caracteres c/u)</label>
                <div class="admin-tag-row">
                    <input id="f-proj-tag-input" class="admin-input" type="text" maxlength="16" placeholder="Ej: kotlin">
                    <button type="button" id="f-proj-tag-add" class="admin-tag-add-btn">+</button>
                </div>
                <div id="f-proj-tags-box" class="admin-tags-box"></div>
            </div>
            <div class="admin-field">
                <label for="f-proj-tipo">Tipo de proyecto (máx. 32)</label>
                <input id="f-proj-tipo" class="admin-input" type="text" maxlength="32" required value="${escapeHtml(proj?.tipo_proyecto || '')}">
            </div>
            <div class="admin-field">
                <label for="f-proj-link">Link repositorio (máx. 128)</label>
                <input id="f-proj-link" class="admin-input" type="url" maxlength="128" required value="${escapeHtml(proj?.link_repositorio || '')}">
            </div>
            <div class="admin-field">
                <label for="f-proj-img">Imagen ${isEdit ? '(opcional para conservar actual)' : '(obligatoria)'}</label>
                <input id="f-proj-img" class="admin-input" type="file" accept=".png,.webp,.jpg,.jpeg" ${isEdit ? '' : 'required'}>
            </div>
            `,
            async () => {
                const tipo_aplicacion = document.getElementById("f-proj-tipo-app").value.trim();
                const fecha_lanzamiento = document.getElementById("f-proj-fecha").value.trim();
                const nombre = document.getElementById("f-proj-nombre").value.trim();
                const descripcion = document.getElementById("f-proj-desc").value.trim();
                const tipo_proyecto = document.getElementById("f-proj-tipo").value.trim();
                const link_repositorio = document.getElementById("f-proj-link").value.trim();
                const file = document.getElementById("f-proj-img").files[0];

                if (!tipo_aplicacion || !fecha_lanzamiento || !nombre || !descripcion || !tipo_proyecto || !link_repositorio) {
                    throw new Error("Todos los campos de texto son obligatorios.");
                }
                if (!isValidDdMmYyyy(fecha_lanzamiento)) {
                    throw new Error("La fecha de lanzamiento debe tener el formato válido dd/mm/aaaa.");
                }
                if (!isEdit && !file) throw new Error("Selecciona una imagen para el proyecto.");

                const fd = new FormData();
                fd.append("tipo_aplicacion", tipo_aplicacion);
                fd.append("fecha_lanzamiento", fecha_lanzamiento);
                fd.append("nombre", nombre);
                fd.append("descripcion", descripcion);
                fd.append("tipo_proyecto", tipo_proyecto);
                fd.append("link_repositorio", link_repositorio);
                fd.append("tags", JSON.stringify(modalTags));
                if (file) fd.append("imagen", file);

                if (isEdit) {
                    await DevlogAPI.updateProject(proj.id, fd);
                } else {
                    await DevlogAPI.createProject(fd);
                }
            }
        );

        const tagInput = document.getElementById("f-proj-tag-input");
        const tagAddBtn = document.getElementById("f-proj-tag-add");
        const tagsBox = document.getElementById("f-proj-tags-box");

        function renderModalTags() {
            tagsBox.innerHTML = "";
            modalTags.forEach((tag, idx) => {
                const chip = document.createElement("span");
                chip.className = "admin-tag-chip";
                chip.innerHTML = `<span>${escapeHtml(tag)}</span><button type="button" aria-label="Quitar">&times;</button>`;
                chip.querySelector("button").addEventListener("click", () => {
                    modalTags.splice(idx, 1);
                    renderModalTags();
                });
                tagsBox.appendChild(chip);
            });
        }

        tagAddBtn.addEventListener("click", () => {
            adminFormError.textContent = "";
            const val = tagInput.value.trim().toLowerCase();
            if (!val) return;
            if (val.length > 16) {
                adminFormError.textContent = "Cada tag puede tener máximo 16 caracteres.";
                return;
            }
            if (modalTags.length >= 5) {
                adminFormError.textContent = "Se permite un máximo de 5 tags por proyecto.";
                return;
            }
            if (modalTags.includes(val)) {
                adminFormError.textContent = "Ese tag ya fue agregado.";
                return;
            }
            modalTags.push(val);
            tagInput.value = "";
            renderModalTags();
        });

        renderModalTags();
    }

    function openCertificateModalForm(cert) {
        const isEdit = Boolean(cert);
        openAdminModal(
            isEdit ? "EDITAR CERTIFICADO" : "AGREGAR CERTIFICADO",
            `
            <div class="admin-field">
                <label for="f-cert-fecha">Fecha de obtención (dd/mm/aaaa)</label>
                <input id="f-cert-fecha" class="admin-input" type="text" maxlength="10" placeholder="dd/mm/aaaa" required value="${escapeHtml(cert?.fecha_obtencion || '')}">
            </div>
            <div class="admin-field">
                <label for="f-cert-nombre">Nombre (máx. 64)</label>
                <input id="f-cert-nombre" class="admin-input" type="text" maxlength="64" required value="${escapeHtml(cert?.nombre || '')}">
            </div>
            <div class="admin-field">
                <label for="f-cert-desc">Descripción (máx. 256)</label>
                <textarea id="f-cert-desc" class="admin-textarea" maxlength="256" required>${escapeHtml(cert?.descripcion || '')}</textarea>
            </div>
            <div class="admin-field">
                <label for="f-cert-img">Imagen miniatura ${isEdit ? '(opcional para conservar actual)' : '(obligatoria)'}</label>
                <input id="f-cert-img" class="admin-input" type="file" accept=".png,.webp,.jpg,.jpeg" ${isEdit ? '' : 'required'}>
            </div>
            <div class="admin-field">
                <label for="f-cert-pdf">Documento PDF (.pdf) ${isEdit ? '(opcional para conservar actual)' : '(obligatorio)'}</label>
                <input id="f-cert-pdf" class="admin-input" type="file" accept=".pdf" ${isEdit ? '' : 'required'}>
            </div>
            `,
            async () => {
                const fecha_obtencion = document.getElementById("f-cert-fecha").value.trim();
                const nombre = document.getElementById("f-cert-nombre").value.trim();
                const descripcion = document.getElementById("f-cert-desc").value.trim();
                const imgFile = document.getElementById("f-cert-img").files[0];
                const pdfFile = document.getElementById("f-cert-pdf").files[0];

                if (!fecha_obtencion || !nombre || !descripcion) {
                    throw new Error("Fecha, nombre y descripción son obligatorios.");
                }
                if (!isValidDdMmYyyy(fecha_obtencion)) {
                    throw new Error("La fecha de obtención debe tener el formato válido dd/mm/aaaa.");
                }
                if (!isEdit && (!imgFile || !pdfFile)) {
                    throw new Error("La imagen miniatura y el documento PDF son obligatorios.");
                }

                const fd = new FormData();
                fd.append("fecha_obtencion", fecha_obtencion);
                fd.append("nombre", nombre);
                fd.append("descripcion", descripcion);
                if (imgFile) fd.append("imagen", imgFile);
                if (pdfFile) fd.append("documento_pdf", pdfFile);

                if (isEdit) {
                    await DevlogAPI.updateCertificate(cert.id, fd);
                } else {
                    await DevlogAPI.createCertificate(fd);
                }
            }
        );
    }

    function openContactModal(contact) {
        const isEdit = Boolean(contact);
        openAdminModal(
            isEdit ? "EDITAR CONTACTO" : "AGREGAR CONTACTO",
            `
            <div class="admin-field">
                <label for="f-contact-nombre">Nombre (máx. 32)</label>
                <input id="f-contact-nombre" class="admin-input" type="text" maxlength="32" required value="${escapeHtml(contact?.nombre || '')}">
            </div>
            <div class="admin-field">
                <label for="f-contact-link">Link / URL (máx. 256)</label>
                <input id="f-contact-link" class="admin-input" type="text" maxlength="256" required value="${escapeHtml(contact?.link || '')}">
            </div>
            <div class="admin-field">
                <label for="f-contact-img">Ícono / Imagen ${isEdit ? '(opcional para conservar actual)' : '(obligatoria)'}</label>
                <input id="f-contact-img" class="admin-input" type="file" accept=".png,.webp,.jpg,.jpeg" ${isEdit ? '' : 'required'}>
            </div>
            `,
            async () => {
                const nombre = document.getElementById("f-contact-nombre").value.trim();
                const link = document.getElementById("f-contact-link").value.trim();
                const file = document.getElementById("f-contact-img").files[0];

                if (!nombre || !link) throw new Error("Nombre y link son obligatorios.");
                if (!isEdit && !file) throw new Error("Selecciona una imagen para el contacto.");

                const fd = new FormData();
                fd.append("nombre", nombre);
                fd.append("link", link);
                if (file) fd.append("imagen", file);

                if (isEdit) {
                    await DevlogAPI.updateContact(contact.id, fd);
                } else {
                    await DevlogAPI.createContact(fd);
                }
            }
        );
    }

    // ------------------------------------------------------------------------
    // CARGA INICIAL
    // ------------------------------------------------------------------------
    async function loadAndRenderLanding() {
        try {
            const data = await DevlogAPI.getLandingData();
            landingState = {
                profile: data.profile || null,
                sections: data.sections || {},
                technologies: data.technologies || [],
                projects: data.projects || [],
                certificates: data.certificates || [],
                contacts: data.contacts || []
            };
        } catch (err) {
            console.error("Error cargando datos de la landing:", err);
        }

        renderProfile();
        renderTechnologies();
        renderProjects();
        renderCertificates();
        renderContacts();
    }

    updateSessionUI();
    loadAndRenderLanding();
});

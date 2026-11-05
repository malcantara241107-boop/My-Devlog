let currentTags = [];

const titleInput = document.getElementById("post-title");
const descInput = document.getElementById("post-description");
const contentInput = document.getElementById("post-content");
const tagInput = document.getElementById("tag-input");
const btnAddTag = document.getElementById("btn-add-tag");
const tagsContainer = document.getElementById("tags-list-container");
const btnPublicar = document.getElementById("btn-publicar");
const errorMessage = document.getElementById("error-message");

// Agregar un tag
btnAddTag.addEventListener("click", () => {
    const tagValue = tagInput.value.trim();
    showError("");

    if (!tagValue) return;

    if (currentTags.length >= 5) {
        showError("Error: Se permite un máximo de 5 tags por post.");
        return;
    }

    if (currentTags.includes(tagValue)) {
        showError("Error: El tag ya ha sido agregado.");
        return;
    }

    currentTags.push(tagValue);
    tagInput.value = "";
    renderTags();
});

// Renderizar la lista de tags añadidos
function renderTags() {
    tagsContainer.innerHTML = "";
    currentTags.forEach((tag, index) => {
        const tagEl = document.createElement("div");
        tagEl.className = "tag-item";
        tagEl.innerHTML = `
            <span>${tag}</span>
            <button class="btn-remove-tag" data-index="${index}">&times;</button>
        `;
        tagsContainer.appendChild(tagEl);
    });

    // Eventos para eliminar tags
    document.querySelectorAll(".btn-remove-tag").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            currentTags.splice(idx, 1);
            showError("");
            renderTags();
        });
    });
}

// Botón Publicar y Validaciones
btnPublicar.addEventListener("click", () => {
    showError("");

    const title = titleInput.value.trim();
    const description = descInput.value.trim();
    const content = contentInput.value.trim();

    // Validaciones
    if (!title) {
        showError("Error: El título es obligatorio.");
        return;
    }
    if (title.length > 64) {
        showError("Error: El título supera el límite de 64 caracteres.");
        return;
    }

    if (!description) {
        showError("Error: La descripción es obligatoria.");
        return;
    }
    if (description.length > 128) {
        showError("Error: La descripción supera el límite de 128 caracteres.");
        return;
    }

    if (currentTags.length > 5) {
        showError("Error: No puedes publicar con más de 5 tags.");
        return;
    }

    if (!content) {
        showError("Error: El contenido del post no puede estar vacío.");
        return;
    }

    // Formatear la fecha actual (DD/MM/YYYY)
    const today = new Date();
    const dateStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

    // Obtener los posts guardados actualmente
    const storedPosts = JSON.parse(localStorage.getItem("devlog_posts") || "[]");
    
    // Asignar ID incremental basado en el ID más alto existente
    const newId = storedPosts.length > 0 ? Math.max(...storedPosts.map(p => p.id)) + 1 : 1;

    const newPost = {
        id: newId,
        title: title,
        date: dateStr,
        tags: [...currentTags],
        description: description,
        content: content
    };

    // Guardar nuevo post en localStorage
    storedPosts.push(newPost);
    localStorage.setItem("devlog_posts", JSON.stringify(storedPosts));

    // Limpiar borrador local
    clearForm();

    // Redireccionar a la lista de posts
    window.location.href = "posts.html";
});

function showError(msg) {
    errorMessage.textContent = msg;
}

function clearForm() {
    titleInput.value = "";
    descInput.value = "";
    contentInput.value = "";
    tagInput.value = "";
    currentTags = [];
    renderTags();
}
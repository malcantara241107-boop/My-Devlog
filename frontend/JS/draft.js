// draft.js (Versión conectada al Backend de Node.js / MySQL mediante cmd-api.js)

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
    const tagValue = tagInput.value.trim().toLowerCase();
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

// Renderizar la lista de tags añadidos visualmente
function renderTags() {
    tagsContainer.innerHTML = "";
    currentTags.forEach((tag, index) => {
        const tagEl = document.createElement("div");
        tagEl.className = "tag-item";
        tagEl.innerHTML = `
            <span>${tag}</span>
            <button type="button" class="btn-remove-tag" data-index="${index}">&times;</button>
        `;
        tagsContainer.appendChild(tagEl);
    });

    // Eventos para eliminar tags de la lista local
    document.querySelectorAll(".btn-remove-tag").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(e.target.getAttribute("data-index"));
            currentTags.splice(idx, 1);
            showError("");
            renderTags();
        });
    });
}

// Botón Publicar y Validaciones enviando al Backend
btnPublicar.addEventListener("click", async () => {
    showError("");

    const title = titleInput.value.trim();
    const description = descInput.value.trim();
    const content = contentInput.value.trim();

    // Validaciones locales (coinciden con tus reglas de negocio)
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

    // Estructura que espera el Backend (según tus contratos de API)
    const postData = {
        title: title,
        description: description,
        content: content,
        tags: [...currentTags] // El backend y la base de datos lo procesarán e insertarán
    };

    try {
        // Deshabilitar botón temporalmente para evitar doble envío
        btnPublicar.disabled = true;
        btnPublicar.textContent = "Publicando...";

        const resultado = await DevlogAPI.createPost(postData);

        if (resultado) {
            // Limpiar formulario y redirigir al feed de posts
            clearForm();
            window.location.href = "posts.html";
        }
    } catch (error) {
        showError("Error al conectar con el servidor: " + error.message);
        btnPublicar.disabled = false;
        btnPublicar.textContent = "Publicar";
    }
});

function showError(msg) {
    if (errorMessage) {
        errorMessage.textContent = msg;
    }
}

function clearForm() {
    titleInput.value = "";
    descInput.value = "";
    contentInput.value = "";
    tagInput.value = "";
    currentTags = [];
    renderTags();
}
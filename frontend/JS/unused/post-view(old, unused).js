// Obtener el ID del post desde los parámetros de la URL (ej: post-view.html?id=3)
const urlParams = new URLSearchParams(window.location.search);
const postId = parseInt(urlParams.get("id"));

// Elementos del DOM
const dateEl = document.getElementById("view-date");
const titleEl = document.getElementById("view-title");
const descEl = document.getElementById("view-description");
const tagsEl = document.getElementById("view-tags");
const bodyEl = document.getElementById("view-body");

const btnOpenDelete = document.getElementById("btn-open-delete");
const deleteModal = document.getElementById("delete-modal");
const modalClose = document.getElementById("modal-close");
const modalNo = document.getElementById("modal-no");
const modalYes = document.getElementById("modal-yes");

let currentPost = null;

// Cargar información del post al iniciar la vista
// Dentro de DOMContentLoaded, cuando se encuentra el post:
document.addEventListener("DOMContentLoaded", () => {
    const storedPosts = JSON.parse(localStorage.getItem("devlog_posts") || "[]");
    currentPost = storedPosts.find(p => p.id === postId);

    if (!currentPost) {
        titleEl.textContent = "POST NO ENCONTRADO";
        dateEl.textContent = "";
        descEl.textContent = "El post que intentas buscar no existe o fue eliminado.";
        btnOpenDelete.style.display = "none";
        return;
    }

    // Rellenar datos en la interfaz
    dateEl.textContent = currentPost.date; // <-- Se asigna la fecha aquí
    titleEl.textContent = currentPost.title;
    descEl.textContent = currentPost.description;
    bodyEl.textContent = currentPost.content;

    // Renderizar tags
    tagsEl.innerHTML = "";
    if (currentPost.tags && currentPost.tags.length > 0) {
        currentPost.tags.forEach(tag => {
            const tagSpan = document.createElement("span");
            tagSpan.className = "tag";
            tagSpan.textContent = tag;
            tagsEl.appendChild(tagSpan);
        });
    }
});

// Lógica del Modal de Eliminación
btnOpenDelete.addEventListener("click", () => {
    deleteModal.classList.add("active");
});

function closeModal() {
    deleteModal.classList.remove("active");
}

modalClose.addEventListener("click", closeModal);
modalNo.addEventListener("click", closeModal);

// Cerrar modal haciendo clic fuera de la caja
deleteModal.addEventListener("click", (e) => {
    if (e.target === deleteModal) {
        closeModal();
    }
});

// Confirmar borrado permanente
modalYes.addEventListener("click", () => {
    if (!currentPost) return;

    let storedPosts = JSON.parse(localStorage.getItem("devlog_posts") || "[]");
    
    // Filtrar el arreglo excluyendo el post actual
    storedPosts = storedPosts.filter(p => p.id !== currentPost.id);

    // Guardar cambios en localStorage
    localStorage.setItem("devlog_posts", JSON.stringify(storedPosts));

    // Redirigir a la lista de posts principal
    window.location.href = "posts.html";
});
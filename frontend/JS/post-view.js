// post-view.js (Versión conectada al Backend de Node.js / MySQL mediante cmd-api.js)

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

// Cargar información del post al iniciar la vista desde la base de datos
document.addEventListener("DOMContentLoaded", async () => {
    if (!postId || isNaN(postId)) {
        mostrarPostNoEncontrado();
        return;
    }

    // Llamada a la API del backend para obtener el detalle por ID
    const postData = await DevlogAPI.getPostById(postId);

    if (!postData) {
        mostrarPostNoEncontrado();
        return;
    }

    currentPost = postData;

    // Rellenar datos en la interfaz
    dateEl.textContent = currentPost.date;
    titleEl.textContent = currentPost.title;
    descEl.textContent = currentPost.description;
    bodyEl.textContent = currentPost.content;

    // Renderizar tags (Manejo seguro si vienen como array o string separado por comas)
    tagsEl.innerHTML = "";
    const tagsArray = Array.isArray(currentPost.tags) 
        ? currentPost.tags 
        : (currentPost.tags ? currentPost.tags.split(',') : []);

    if (tagsArray.length > 0) {
        tagsArray.forEach(tag => {
            const tagSpan = document.createElement("span");
            tagSpan.className = "tag";
            tagSpan.textContent = tag.trim();
            tagsEl.appendChild(tagSpan);
        });
    }
});

function mostrarPostNoEncontrado() {
    titleEl.textContent = "POST NO ENCONTRADO";
    dateEl.textContent = "";
    descEl.textContent = "El post que intentas buscar no existe o fue eliminado.";
    if (bodyEl) bodyEl.textContent = "";
    if (btnOpenDelete) btnOpenDelete.style.display = "none";
}

// Lógica del Modal de Eliminación
if (btnOpenDelete) {
    btnOpenDelete.addEventListener("click", () => {
        deleteModal.classList.add("active");
    });
}

function closeModal() {
    if (deleteModal) {
        deleteModal.classList.remove("active");
    }
}

if (modalClose) modalClose.addEventListener("click", closeModal);
if (modalNo) modalNo.addEventListener("click", closeModal);

// Cerrar modal haciendo clic fuera de la caja
if (deleteModal) {
    deleteModal.addEventListener("click", (e) => {
        if (e.target === deleteModal) {
            closeModal();
        }
    });
}

// Confirmar borrado permanente enviando la petición DELETE al Backend
if (modalYes) {
    modalYes.addEventListener("click", async () => {
        if (!currentPost) return;

        try {
            modalYes.disabled = true;
            modalYes.textContent = "BORRANDO...";

            const eliminado = await DevlogAPI.deletePost(currentPost.id);

            if (eliminado) {
                // Redirigir a la lista de posts principal tras el éxito
                window.location.href = "posts.html";
            } else {
                alert("No se pudo eliminar el post del servidor.");
                modalYes.disabled = false;
                modalYes.textContent = "SI";
                closeModal();
            }
        } catch (error) {
            console.error("Error al eliminar:", error);
            alert("Ocurrió un error al intentar eliminar el post.");
            modalYes.disabled = false;
            modalYes.textContent = "SI";
            closeModal();
        }
    });
}
// post-view.js (Versión conectada al Backend de Node.js / MySQL mediante cmd-api.js)

const urlParams = new URLSearchParams(window.location.search);
const postId = parseInt(urlParams.get("id"));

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

function actualizarPermisosVista() {
    if (btnOpenDelete) {
        btnOpenDelete.style.display = DevlogAPI.isAdmin() ? "inline-flex" : "none";
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    actualizarPermisosVista();

    if (!postId || isNaN(postId)) {
        mostrarPostNoEncontrado();
        return;
    }

    const postData = await DevlogAPI.getPostById(postId);

    if (!postData) {
        mostrarPostNoEncontrado();
        return;
    }

    currentPost = postData;

    const viewsCount = currentPost.views ?? 0;
    dateEl.textContent = `${currentPost.date} • ${viewsCount} vistas`;
    titleEl.textContent = currentPost.title;
    descEl.textContent = currentPost.description;
    bodyEl.textContent = currentPost.content;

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

if (btnOpenDelete) {
    btnOpenDelete.addEventListener("click", () => {
        if (!DevlogAPI.isAdmin()) return;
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

if (deleteModal) {
    deleteModal.addEventListener("click", (e) => {
        if (e.target === deleteModal) {
            closeModal();
        }
    });
}

if (modalYes) {
    modalYes.addEventListener("click", async () => {
        if (!currentPost || !DevlogAPI.isAdmin()) return;

        try {
            modalYes.disabled = true;
            modalYes.textContent = "BORRANDO...";

            const eliminado = await DevlogAPI.deletePost(currentPost.id);

            if (eliminado) {
                window.location.href = "posts.html";
            } else {
                alert("No se pudo eliminar el post del servidor (verifica tu sesión de administrador).");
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
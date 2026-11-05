// posts.js (Versión conectada al Backend de Node.js / MySQL)

let currentPage = 1;
const postsContainer = document.getElementById("posts-list");
const paginationContainer = document.getElementById("pagination");

/**
 * Función principal para cargar y renderizar los posts desde el Backend
 */
async function cargarYRenderizarPosts(page = 1) {
    if (!postsContainer) return;

    // Llamamos a la API centralizada (obtiene de la base de datos)
    const data = await DevlogAPI.getPosts(page, 5); // 5 posts por página por defecto

    if (!data || !data.posts) {
        postsContainer.innerHTML = "<p class='error-msg'>No se pudieron cargar las publicaciones del servidor.</p>";
        return;
    }

    renderPosts(data.posts);
    renderPagination(data.page, data.total_pages);
}

function renderPosts(postsToDisplay) {
    postsContainer.innerHTML = "";
    
    if (postsToDisplay.length === 0) {
        postsContainer.innerHTML = "<p>No hay publicaciones registradas todavía.</p>";
        return;
    }

    postsToDisplay.forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";
        card.style.cursor = "pointer";
        
        // Manejo seguro de tags (vienen como arreglo o string desde la BD)
        const tagsArray = Array.isArray(post.tags) 
            ? post.tags 
            : (post.tags ? post.tags.split(',') : []);

        const tagsHTML = tagsArray.map(tag => `<span class="tag">${tag.trim()}</span>`).join("");
        
        card.innerHTML = `
            <div>
                <h2 class="post-title">${post.title}</h2>
                <p class="post-date">${post.date}</p>
                <div class="tag-list">${tagsHTML}</div>
            </div>
            <p class="post-description">${post.description}</p>
        `;

        // Redirección a la vista detallada pasando el id real de MySQL
        card.addEventListener("click", () => {
            window.location.href = `post-view.html?id=${post.id}`;
        });

        postsContainer.appendChild(card);
    });
}

function renderPagination(current, totalPages) {
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";

    if (totalPages <= 1) return;

    // Botón Anterior
    const prevBtn = document.createElement("button");
    prevBtn.className = "page-btn";
    prevBtn.textContent = "<";
    prevBtn.disabled = current === 1;
    prevBtn.addEventListener("click", () => cambiarPagina(current - 1));
    paginationContainer.appendChild(prevBtn);

    const pageNumbers = getPageNumbers(current, totalPages);
    
    pageNumbers.forEach(item => {
        if (item === "...") {
            const ellipsis = document.createElement("span");
            ellipsis.className = "pagination-ellipsis";
            ellipsis.textContent = "...";
            paginationContainer.appendChild(ellipsis);
        } else {
            const btn = document.createElement("button");
            btn.className = `page-btn ${item === current ? 'active' : ''}`;
            btn.textContent = item;
            btn.addEventListener("click", () => cambiarPagina(item));
            paginationContainer.appendChild(btn);
        }
    });

    // Botón Siguiente
    const nextBtn = document.createElement("button");
    nextBtn.className = "page-btn";
    nextBtn.textContent = ">";
    nextBtn.disabled = current === totalPages;
    nextBtn.addEventListener("click", () => cambiarPagina(current + 1));
    paginationContainer.appendChild(nextBtn);
}

function getPageNumbers(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 3) {
        return [1, 2, 3, "...", total];
    }
    if (current >= total - 2) {
        return [1, "...", total - 2, total - 1, total];
    }
    return [1, "...", current - 1, current, current + 1, "...", total];
}

function cambiarPagina(newPage) {
    currentPage = newPage;
    cargarYRenderizarPosts(currentPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Inicializar al cargar el DOM de posts.html
document.addEventListener("DOMContentLoaded", () => {
    cargarYRenderizarPosts(currentPage);
});
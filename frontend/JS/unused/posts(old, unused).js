// Estructura de datos simulada (Lista de posts)
// El ID más alto indica que es el post más reciente.
// posts.js (Versión actualizada para recibir datos de draft.js)

const defaultPosts = [
    {
        id: 1,
        title: "TITULO DE POST 1",
        date: "25/10/2026",
        tags: ["tag 1", "tag 2"],
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras eros augue, hendrerit ullamcorper sodales interdum, efficitur a lectus.",
        content: "Contenido completo del post 1..."
    },
    {
        id: 2,
        title: "ESTE ES UN EJEMPLO DE UN TITULO DE POST EXTREMADAMENTE LARGO, TAN ASI QUE OCUPA HASTA UN MAXIMO DE 2 RENGLONES ANTES DE DESAPARECER",
        date: "28/10/2026",
        tags: ["c++", "aws"],
        description: "Quisque at ultricies ex, interdum feugiat neque. Proin tempor lectus sit amet condimentum mattis. Suspendisse eget ante in est vestibulum dapibus.",
        content: "Contenido completo del post 2..."
    }
];

// Cargar desde localStorage o inicializar con los defaults si no existen
function getStoredPosts() {
    const data = localStorage.getItem("devlog_posts");
    if (!data) {
        localStorage.setItem("devlog_posts", JSON.stringify(defaultPosts));
        return defaultPosts;
    }
    return JSON.parse(data);
}

const ITEMS_PER_PAGE = 5;
let currentPage = 1;

const postsContainer = document.getElementById("posts-list");
const paginationContainer = document.getElementById("pagination");

// Se obtienen los datos y se ordenan por ID descendente (más reciente arriba)
const rawData = getStoredPosts();
const postsData = [...rawData].sort((a, b) => b.id - a.id);

function renderPosts(page) {
    postsContainer.innerHTML = "";
    
    const startIndex = (page - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const postsToDisplay = postsData.slice(startIndex, endIndex);

    postsToDisplay.forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";
        card.style.cursor = "pointer";
        
        const tagsHTML = post.tags.map(tag => `<span class="tag">${tag}</span>`).join("");
        
        card.innerHTML = `
            <div>
                <h2 class="post-title">${post.title}</h2>
                <p class="post-date">${post.date}</p>
                <div class="tag-list">${tagsHTML}</div>
            </div>
            <p class="post-description">${post.description}</p>
        `;

        // Navegación futura hacia post-view.html pasando el id del post
        card.addEventListener("click", () => {
            window.location.href = `post-view.html?id=${post.id}`;
        });

        postsContainer.appendChild(card);
    });
}

function renderPagination() {
    paginationContainer.innerHTML = "";
    const totalPages = Math.ceil(postsData.length / ITEMS_PER_PAGE);

    if (totalPages <= 1) return;

    const prevBtn = document.createElement("button");
    prevBtn.className = "page-btn";
    prevBtn.textContent = "<";
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener("click", () => changePage(currentPage - 1));
    paginationContainer.appendChild(prevBtn);

    const pageNumbers = getPageNumbers(currentPage, totalPages);
    
    pageNumbers.forEach(item => {
        if (item === "...") {
            const ellipsis = document.createElement("span");
            ellipsis.className = "pagination-ellipsis";
            ellipsis.textContent = "...";
            paginationContainer.appendChild(ellipsis);
        } else {
            const btn = document.createElement("button");
            btn.className = `page-btn ${item === currentPage ? 'active' : ''}`;
            btn.textContent = item;
            btn.addEventListener("click", () => changePage(item));
            paginationContainer.appendChild(btn);
        }
    });

    const nextBtn = document.createElement("button");
    nextBtn.className = "page-btn";
    nextBtn.textContent = ">";
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener("click", () => changePage(currentPage + 1));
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

function changePage(newPage) {
    currentPage = newPage;
    renderPosts(currentPage);
    renderPagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener("DOMContentLoaded", () => {
    renderPosts(currentPage);
    renderPagination();
});
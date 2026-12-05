let currentPage = 1;
let currentFilterValue = "recent";

const postsContainer = document.getElementById("posts-list");
const paginationContainer = document.getElementById("pagination");
const btnRedactar = document.getElementById("btn-redactar");
const btnLogout = document.getElementById("btn-logout");

const comboboxContainer = document.getElementById("filter-combobox");
const comboToggleBtn = document.getElementById("combo-toggle-btn");
const comboSelectedBox = document.getElementById("combo-selected-box");
const comboSelectedLabel = document.getElementById("combo-selected-label");
const comboDropdown = document.getElementById("combo-dropdown");
const comboOptions = document.querySelectorAll(".combobox-option");
const tagFilterInput = document.getElementById("tag-filter-input");

function actualizarVisibilidadPorRol() {
    const isAdmin = DevlogAPI.isAdmin();
    if (btnRedactar) {
        btnRedactar.style.display = isAdmin ? "inline-flex" : "none";
    }

    const user = DevlogAPI.getUser();
    const navLogin = document.getElementById("nav-login");
    const navSignin = document.getElementById("nav-signin");
    if (navLogin) navLogin.style.display = user ? "none" : "inline";
    if (navSignin) navSignin.style.display = user ? "none" : "inline";

    if (btnLogout) {
        btnLogout.style.display = user ? "inline-flex" : "none";
        btnLogout.onclick = () => {
            DevlogAPI.clearSession();
            window.location.reload();
        };
    }
}

function toggleCombobox(forceClose = false) {
    if (!comboDropdown || !comboboxContainer) return;
    if (forceClose) {
        comboDropdown.classList.add("hidden");
        comboboxContainer.classList.remove("open");
        return;
    }
    const isHidden = comboDropdown.classList.toggle("hidden");
    comboboxContainer.classList.toggle("open", !isHidden);
}

if (comboToggleBtn) {
    comboToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleCombobox();
    });
}

if (comboSelectedBox) {
    comboSelectedBox.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleCombobox();
    });
}

comboOptions.forEach(option => {
    option.addEventListener("click", () => {
        const value = option.dataset.value;
        currentFilterValue = value;

        comboOptions.forEach(opt => opt.classList.remove("active"));
        option.classList.add("active");

        if (comboSelectedLabel) {
            comboSelectedLabel.textContent = option.textContent.trim();
        }

        if (tagFilterInput) {
            if (value === "tags" || value === "title") {
                tagFilterInput.classList.remove("hidden");
                tagFilterInput.value = "";
                tagFilterInput.placeholder = value === "tags" ? "Ej: kot..." : "Buscar título...";
                tagFilterInput.focus();
            } else {
                tagFilterInput.classList.add("hidden");
                tagFilterInput.value = "";
            }
        }

        toggleCombobox(true);
        cargarYRenderizarPosts(1);
    });
});

document.addEventListener("click", (e) => {
    if (comboboxContainer && !comboboxContainer.contains(e.target)) {
        toggleCombobox(true);
    }
});

function getCurrentFilterParams() {
    const queryText = tagFilterInput ? tagFilterInput.value.trim() : "";

    if (currentFilterValue === "oldest") {
        return { sort: "oldest", tag: "", title: "" };
    }
    if (currentFilterValue === "tags") {
        return { sort: "recent", tag: queryText, title: "" };
    }
    if (currentFilterValue === "title") {
        return { sort: "recent", tag: "", title: queryText };
    }
    return { sort: "recent", tag: "", title: "" };
}

if (tagFilterInput) {
    tagFilterInput.addEventListener("input", () => {
        cargarYRenderizarPosts(1);
    });
}

async function cargarYRenderizarPosts(page = 1) {
    if (!postsContainer) return;

    const { sort, tag, title } = getCurrentFilterParams();
    const data = await DevlogAPI.getPosts(page, 5, sort, tag, title);

    if (!data || !data.posts) {
        postsContainer.innerHTML = "<p class='error-msg'>No se pudieron cargar las publicaciones del servidor.</p>";
        return;
    }

    currentPage = data.page || page;
    renderPosts(data.posts);
    renderPagination(currentPage, data.total_pages || 1);
}

function renderPosts(postsToDisplay) {
    postsContainer.innerHTML = "";

    if (postsToDisplay.length === 0) {
        postsContainer.innerHTML = "<p>No hay publicaciones que coincidan.</p>";
        return;
    }

    postsToDisplay.forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";
        card.style.cursor = "pointer";

        const tagsArray = Array.isArray(post.tags)
            ? post.tags
            : (post.tags ? post.tags.split(',') : []);

        const tagsHTML = tagsArray.map(tag => `<span class="tag">${tag.trim()}</span>`).join("");
        const viewsCount = post.views ?? 0;

        card.innerHTML = `
            <div>
                <h2 class="post-title">${post.title}</h2>
                <p class="post-date">${post.date} • ${viewsCount} vistas</p>
                <div class="tag-list">${tagsHTML}</div>
            </div>
            <p class="post-description">${post.description}</p>
        `;

        card.addEventListener("click", async () => {
            await DevlogAPI.incrementPostView(post.id);
            window.location.href = `post-view.html?id=${post.id}`;
        });

        postsContainer.appendChild(card);
    });
}

function renderPagination(current, totalPages) {
    if (!paginationContainer) return;
    paginationContainer.innerHTML = "";
    if (totalPages <= 1) return;

    const prevBtn = document.createElement("button");
    prevBtn.className = "page-btn";
    prevBtn.textContent = "<";
    prevBtn.disabled = current === 1;
    prevBtn.addEventListener("click", () => cambiarPagina(current - 1));
    paginationContainer.appendChild(prevBtn);

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.className = `page-btn ${i === current ? 'active' : ''}`;
        btn.textContent = i;
        btn.addEventListener("click", () => cambiarPagina(i));
        paginationContainer.appendChild(btn);
    }

    const nextBtn = document.createElement("button");
    nextBtn.className = "page-btn";
    nextBtn.textContent = ">";
    nextBtn.disabled = current === totalPages;
    nextBtn.addEventListener("click", () => cambiarPagina(current + 1));
    paginationContainer.appendChild(nextBtn);
}

function cambiarPagina(newPage) {
    cargarYRenderizarPosts(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener("DOMContentLoaded", () => {
    actualizarVisibilidadPorRol();
    cargarYRenderizarPosts(1);
});
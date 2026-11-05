// Al cargar cualquier página, consultamos la versión al backend
document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch('/api/v1/version');
        const data = await response.json();
        
        // Buscamos el elemento del header y le inyectamos la versión
        const versionEl = document.getElementById("app-version");
        if (versionEl) {
            versionEl.textContent = `v${data.version}`;
        }
    } catch (error) {
        console.error("No se pudo obtener la versión del sistema", error);
    }
});
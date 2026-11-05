document.addEventListener("DOMContentLoaded", async () => {
    const brandEl = document.getElementById("brand-version");
    if (brandEl) {
        // Llamamos a la función a través del objeto DevlogAPI
        const versionLimpia = await DevlogAPI.obtenerVersionApp();
        brandEl.textContent = `Devlog v${versionLimpia}`;
    }
});
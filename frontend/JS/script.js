document.addEventListener("DOMContentLoaded", async () => {
    const brandEl = document.getElementById("brand-version");
    if (brandEl) {
        const versionLimpia = await DevlogAPI.obtenerVersionApp();
        brandEl.textContent = `Devlog v${versionLimpia}`;
    }

    // Sesión compartida en el header (Landing + Blog)
    const user = DevlogAPI.getUser();
    const isLoggedIn = Boolean(user && DevlogAPI.getToken());

    const navLogin = document.getElementById("nav-login");
    const navSignin = document.getElementById("nav-signin");
    const navUserBadge = document.getElementById("nav-user-badge");
    const btnLogout = document.getElementById("btn-logout");

    if (navLogin) navLogin.style.display = isLoggedIn ? "none" : "inline";
    if (navSignin) navSignin.style.display = isLoggedIn ? "none" : "inline";

    if (navUserBadge) {
        if (isLoggedIn) {
            navUserBadge.textContent = `${user.username} (${user.role})`;
            navUserBadge.style.display = "inline-block";
        } else {
            navUserBadge.style.display = "none";
        }
    }

    if (btnLogout) {
        btnLogout.style.display = isLoggedIn ? "inline-flex" : "none";
        btnLogout.onclick = () => {
            DevlogAPI.clearSession();
            window.location.reload();
        };
    }
});

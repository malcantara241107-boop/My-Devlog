document.getElementById("signin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("signin-error");
    errorEl.textContent = "";

    const email = document.getElementById("signin-email").value.trim();
    const username = document.getElementById("signin-username").value.trim();
    const password = document.getElementById("signin-password").value;
    const confirmPassword = document.getElementById("signin-confirm").value;

    if (!email || !username || !password || !confirmPassword) {
        errorEl.textContent = "Completa todos los campos.";
        return;
    }
    if (email.length > 48) {
        errorEl.textContent = "El correo supera los 48 caracteres.";
        return;
    }
    if (username.length > 32) {
        errorEl.textContent = "El nombre de usuario supera los 32 caracteres.";
        return;
    }
    if (password.length > 16) {
        errorEl.textContent = "La contraseña supera los 16 caracteres.";
        return;
    }
    if (password !== confirmPassword) {
        errorEl.textContent = "Las contraseñas no coinciden.";
        return;
    }

    try {
        await DevlogAPI.register({ email, username, password, confirmPassword });
        window.location.href = "login.html";
    } catch (err) {
        errorEl.textContent = err.message;
    }
});
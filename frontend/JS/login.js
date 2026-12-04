document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("login-error");
    errorEl.textContent = "";

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    try {
        await DevlogAPI.login({ email, password });
        window.location.href = "posts.html";
    } catch (err) {
        errorEl.textContent = err.message;
    }
});
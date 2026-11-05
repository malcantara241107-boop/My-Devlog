/* ==========================================================================
   DEVLOG — JAVASCRIPT
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("certificate-modal");
    const proofImage = document.getElementById("certificate-proof");
    const certificateCards = document.querySelectorAll(".certificate-card");
    const closeButtons = document.querySelectorAll("[data-close-modal]");

    function openModal(imagePath) {
        proofImage.src = imagePath;
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        proofImage.src = "";
    }

    certificateCards.forEach((card) => {
        card.addEventListener("click", () => {
            const imagePath = card.dataset.certificate;

            if (!imagePath) {
                return;
            }

            openModal(imagePath);
        });
    });

    closeButtons.forEach((button) => {
        button.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("is-open")) {
            closeModal();
        }
    });

    
});

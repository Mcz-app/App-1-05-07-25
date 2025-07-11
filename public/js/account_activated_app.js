console.log("account_activated_app.js cargado.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para account_activated.html completamente cargado.");

    const userNamePlaceholder = document.getElementById('pfql-user-name-placeholder');
    const activationMessageElement = document.getElementById('pfql-activation-message'); // El <p> que contiene el span

    let userName = 'Usuario'; // Default name

    // Leer el nombre del parámetro URL
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const nameFromUrl = decodeURIComponent(urlParams.get('name') || '');
        if (nameFromUrl) {
            userName = nameFromUrl;
        }
    } catch (e) {
        console.error("Error parsing URL params for name:", e);
        // userName permanecerá como 'Usuario'
    }

    if (userNamePlaceholder) {
        userNamePlaceholder.textContent = userName;
    } else if (activationMessageElement) {
        // Fallback si el span específico no se encuentra por alguna razón,
        // aunque es mejor asegurar que el span exista.
        // Esta lógica de fallback podría ser innecesaria si el HTML es estable.
        activationMessageElement.innerHTML = `¡Bienvenido/a a Peacefreq, <span style="font-weight: bold; color: #5a2680;">${userName}</span>! Tu cuenta ya está activa y lista para usar.`;
    }
});

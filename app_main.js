console.log("app_main.js cargado.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para app_main.html completamente cargado.");

    const CURRENT_USER_SESSION_KEY = 'peacefreqCurrentUserEmail'; // Misma clave que en login_app.js
    const currentUserDisplay = document.getElementById('pfql-current-user-display');
    const logoutButton = document.getElementById('pfql-logout-btn');

    // Mostrar el email del usuario actual (simulación de sesión)
    const currentUserEmail = localStorage.getItem(CURRENT_USER_SESSION_KEY);
    if (currentUserDisplay) {
        if (currentUserEmail) {
            currentUserDisplay.textContent = currentUserEmail;
        } else {
            currentUserDisplay.textContent = "No hay sesión activa.";
            // Opcionalmente, redirigir a login.html si no hay sesión
            // window.location.href = 'login.html';
        }
    }

    // Lógica de logout
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem(CURRENT_USER_SESSION_KEY);
            // Opcionalmente, también limpiar la base de datos de usuarios para pruebas limpias,
            // pero para un logout normal, solo se limpia la sesión.
            // localStorage.removeItem('peacefreqUsers');
            alert("Has cerrado sesión.");
            window.location.href = 'login.html'; // Redirigir a la página de inicio de sesión
        });
    }

    // Lógica de navegación interna de la app (placeholder)
    const appNavButtons = document.querySelectorAll('#pfql-app-main-nav .cta-btn');
    const appContentArea = document.getElementById('pfql-app-content-area');

    appNavButtons.forEach(button => {
        button.addEventListener('click', () => {
            const section = button.dataset.section;
            if (appContentArea) {
                appContentArea.innerHTML = `<h1>Contenido para: ${section}</h1> <p>La funcionalidad de esta sección se implementará en la Fase C.</p>`;
            }
            console.log(`Navegando a la sección de la app: ${section}`);
        });
    });

    // Mostrar contenido inicial de la primera pestaña/sección de la app (ej. app-binaural)
    if (appNavButtons.length > 0 && appContentArea) {
        const initialAppSection = appNavButtons[0].dataset.section;
         appContentArea.innerHTML = `<h1>Contenido para: ${initialAppSection}</h1> <p>La funcionalidad de esta sección se implementará en la Fase C.</p>`;
    }

});

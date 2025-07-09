console.log("login_app.js cargado.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para login.html completamente cargado.");
    const loginForm = document.getElementById('pfql-login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Prevenir el envío tradicional del formulario
            alert('Formulario de inicio de sesión enviado (simulación). Lógica de JS pendiente.');
            // Aquí irá la lógica de validación y verificación contra localStorage.
        });
    }
});

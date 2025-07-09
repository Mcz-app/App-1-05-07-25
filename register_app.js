console.log("register_app.js cargado.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para register.html completamente cargado.");
    const registerForm = document.getElementById('pfql-register-form');

    if (registerForm) {
        registerForm.addEventListener('submit', function(event) {
            event.preventDefault(); // Prevenir el envío tradicional del formulario
            alert('Formulario de registro enviado (simulación). Lógica de JS pendiente.');
            // Aquí irá la lógica de validación y guardado en localStorage.
        });
    }
});

console.log("forgot_password_app.js cargado.");

const RESET_EMAIL_KEY = 'peacefreqPasswordResetEmail'; // Misma clave que en reset_password_app.js

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para forgot_password.html completamente cargado.");

    const forgotForm = document.getElementById('pfql-forgot-password-form');
    const emailInput = document.getElementById('pfql-forgot-email');
    const feedbackElement = document.getElementById('pfql-forgot-form-feedback');

    function displayForgotFeedback(message, isError = false) {
        if (feedbackElement) {
            feedbackElement.textContent = message;
            // Usar colores consistentes con los otros formularios
            feedbackElement.style.color = isError ? '#a03030' : '#307030';
            feedbackElement.style.borderColor = isError ? '#a03030' : '#307030'; // Asumiendo que .pfql-feedback-area tiene un borde
            feedbackElement.style.display = 'block';
        } else {
            // Fallback si el elemento de feedback no existe por alguna razón
            alert(message);
        }
    }

    if (forgotForm) {
        forgotForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if(feedbackElement) feedbackElement.style.display = 'none'; // Ocultar feedback anterior

            const email = emailInput.value.trim();

            if (!email) {
                displayForgotFeedback("Por favor, ingresa tu correo electrónico.", true);
                return;
            }

            // Validación simple de formato de email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                displayForgotFeedback("Por favor, ingresa un correo electrónico válido.", true);
                return;
            }

            // Simulación de envío de instrucciones
            console.log(`Simulando envío de instrucciones de reseteo para: ${email}`);

            // Guardar el email para la página de reseteo (simulación de token/enlace)
            localStorage.setItem(RESET_EMAIL_KEY, email);
            console.log(`forgot_password_app.js: Guardado en localStorage - ${RESET_EMAIL_KEY} = ${email}`); // NUEVO LOG

            displayForgotFeedback(`Si una cuenta con el correo electrónico ${email} existe en nuestros registros, hemos enviado (simulado el envío) un enlace con instrucciones para restablecer tu contraseña. Por favor, revisa tu bandeja de entrada y también tu carpeta de spam.`, false);

            emailInput.value = ''; // Limpiar el campo de email
            // Opcionalmente, deshabilitar el botón aquí después de un "envío" exitoso
            // const submitButton = forgotForm.querySelector('button[type="submit"]');
            // if(submitButton) submitButton.disabled = true;
        });
    }
});

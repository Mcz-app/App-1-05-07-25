console.log("verify_email_app.js cargado.");

const USERS_DB_KEY = 'peacefreqUsers'; // Clave consistente para la "base de datos" de usuarios

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para verify_email.html completamente cargado.");

    const emailDisplayElement = document.getElementById('pfql-verify-email-address');
    const simulateVerifyButton = document.getElementById('pfql-simulate-verify-btn');
    const feedbackElement = document.getElementById('pfql-verify-feedback');

    let emailToVerify = '';

    // Leer el email del parámetro URL
    try {
        const urlParams = new URLSearchParams(window.location.search);
        emailToVerify = decodeURIComponent(urlParams.get('email') || '');
        console.log("verify_email_app.js: emailToVerify leído de URL =", emailToVerify); // NUEVO LOG
    } catch (e) {
        console.error("Error parsing URL params:", e);
        emailToVerify = ''; // Asegurar que sea string vacío en caso de error
        console.log("verify_email_app.js: emailToVerify después de error en URL params =", emailToVerify); // NUEVO LOG
    }

    if (emailDisplayElement) {
        if (emailToVerify) {
            emailDisplayElement.textContent = emailToVerify;
        } else {
            emailDisplayElement.textContent = "[Correo no especificado]";
            if(feedbackElement) {
                feedbackElement.textContent = "Error: No se especificó un correo para verificar o el enlace no es válido. Por favor, intenta registrarte de nuevo.";
                feedbackElement.style.color = '#a03030'; // Estilo de error
                feedbackElement.style.borderColor = '#a03030';
                feedbackElement.style.display = 'block';
            }
            if(simulateVerifyButton) simulateVerifyButton.disabled = true;
        }
    }

    function displayVerifyFeedback(message, isError = false) {
        if (feedbackElement) {
            feedbackElement.textContent = message;
            feedbackElement.style.color = isError ? '#a03030' : '#307030';
            feedbackElement.style.borderColor = isError ? '#a03030' : '#307030';
            feedbackElement.style.display = 'block';
        } else {
            alert(message); // Fallback
        }
    }

    if (simulateVerifyButton && emailToVerify) {
        console.log("verify_email_app.js: Adjuntando event listener a simulateVerifyButton."); // NUEVO LOG
        simulateVerifyButton.addEventListener('click', () => {
            console.log("verify_email_app.js: Botón 'Activar Mi Cuenta (Simulación)' CLICADO."); // NUEVO LOG
            if (!emailToVerify) {
                displayVerifyFeedback("No hay un correo electrónico válido para verificar.", true);
                return;
            }

            console.log("verify_email_app.js: Procediendo a activar cuenta para:", emailToVerify); // NUEVO LOG
            let users = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
            const userIndex = users.findIndex(user => user.email.toLowerCase() === emailToVerify.toLowerCase());

            if (userIndex === -1) {
                displayVerifyFeedback("Error: No se encontró una cuenta para este correo electrónico. Por favor, regístrate de nuevo.", true);
                if(simulateVerifyButton) simulateVerifyButton.disabled = true;
                return;
            }

            if (users[userIndex].isVerified) {
                displayVerifyFeedback("Esta cuenta ya ha sido verificada. Puedes proceder a iniciar sesión.", false);
                if(simulateVerifyButton) simulateVerifyButton.disabled = true;
                // Opcional: redirigir a login después de un momento si ya está verificado.
                 setTimeout(() => { window.location.href = 'login.html'; }, 2500);
                return;
            }

            users[userIndex].isVerified = true;
            localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));

            displayVerifyFeedback("¡Cuenta activada exitosamente (simulación)! Serás redirigido en unos momentos...", false);
            if(simulateVerifyButton) simulateVerifyButton.disabled = true;

            setTimeout(() => {
                const userName = users[userIndex].name || 'Usuario'; // Usar 'Usuario' como fallback
                window.location.href = `account_activated.html?name=${encodeURIComponent(userName)}`;
            }, 2500);
        });
    } else if (simulateVerifyButton) {
        // Si no hay emailToVerify desde el principio (ej. URL manipulada), el botón ya debería estar deshabilitado.
        // Este es un chequeo extra por si acaso.
        simulateVerifyButton.disabled = true;
        console.log("Botón de simulación de verificación deshabilitado porque no hay email para verificar.");
    }
});

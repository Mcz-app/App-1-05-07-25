console.log("login_app.js cargado.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para login.html completamente cargado.");

    const USERS_DB_KEY = 'peacefreqUsers'; // Misma clave que en register_app.js
    const CURRENT_USER_SESSION_KEY = 'peacefreqCurrentUserEmail'; // Para simular sesión

    const loginForm = document.getElementById('pfql-login-form');
    const emailInput = document.getElementById('pfql-login-email');
    const passwordInput = document.getElementById('pfql-login-password');
    const formFeedback = document.getElementById('pfql-login-form-feedback');

    function displayLoginFeedback(message, isError = true) {
        if (formFeedback) {
            formFeedback.textContent = message;
            formFeedback.style.color = isError ? '#a03030' : '#307030';
            formFeedback.style.borderColor = isError ? '#a03030' : '#307030';
            formFeedback.style.display = 'block';
        } else if (isError) {
            alert(`Error: ${message}`);
        } else {
            alert(message);
        }
    }

    function validateLoginForm(email, password) {
        const errors = [];
        if (!email.trim()) {
            errors.push("El correo electrónico es obligatorio.");
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                errors.push("El formato del correo electrónico no es válido.");
            }
        }
        if (!password) { // No trim password
            errors.push("La contraseña es obligatoria.");
        }
        return errors;
    }

    function verifyUser(email, password) {
        const usersString = localStorage.getItem(USERS_DB_KEY);
        if (!usersString) {
            return { success: false, message: "Correo electrónico o contraseña incorrectos." };
        }
        const users = JSON.parse(usersString);
        const emailToCompare = email.trim().toLowerCase();

        const foundUser = users.find(user => user.email.toLowerCase() === emailToCompare);

        if (!foundUser) {
            return { success: false, message: "Correo electrónico o contraseña incorrectos." };
        }

        // Verificar contraseña
        if (foundUser.password === password) { // Comparación directa para MVP
            // Verificar si la cuenta está activada
            if (foundUser.isVerified === false) { // Ser explícito con el false
                return {
                    success: false,
                    message: "Tu cuenta aún no ha sido verificada. Por favor, revisa el correo que te enviamos (simulado) y haz clic en el enlace de activación.",
                    verificationPending: true
                };
            }
            // Si isVerified es true, o si la propiedad no existe (para usuarios antiguos antes de esta lógica), permitir login.
            // Para ser más estricto, se podría requerir que isVerified sea explícitamente true.
            // Por ahora, si no es explícitamente false, se asume verificado o antiguo (y se permite).
            return { success: true, user: foundUser };
        } else {
            return { success: false, message: "Correo electrónico o contraseña incorrectos." };
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if(formFeedback) formFeedback.style.display = 'none'; // Ocultar feedback anterior

            const email = emailInput.value;
            const password = passwordInput.value;

            const validationErrors = validateLoginForm(email, password);
            if (validationErrors.length > 0) {
                displayLoginFeedback(validationErrors.join('\n'), true);
                return;
            }

            const verificationResult = verifyUser(email, password);

            if (verificationResult.success) {
                displayLoginFeedback("¡Inicio de sesión exitoso! Redirigiendo...", false);
                localStorage.setItem(CURRENT_USER_SESSION_KEY, verificationResult.user.email);

                setTimeout(() => {
                    window.location.href = 'app_main.html';
                }, 1500);
            } else {
                // Chequear si el fallo fue por verificación pendiente
                if (verificationResult.verificationPending) {
                    displayLoginFeedback(verificationResult.message, true); // Mensaje específico de verificación
                    // Opcional: añadir un enlace/botón para reenviar email de verificación aquí
                } else {
                    displayLoginFeedback(verificationResult.message, true); // Otro tipo de error (ej. credenciales incorrectas)
                }
            }
        });
    }
});

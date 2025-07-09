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

        if (foundUser.password === password) { // Comparación directa para MVP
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
                localStorage.setItem(CURRENT_USER_SESSION_KEY, verificationResult.user.email); // Guardar email del usuario actual

                // Redirigir a app_main.html después de un breve retraso
                setTimeout(() => {
                    window.location.href = 'app_main.html'; // app_main.html se creará después
                }, 1500); // 1.5 segundos de retraso
            } else {
                displayLoginFeedback(verificationResult.message, true);
            }
        });
    }
});

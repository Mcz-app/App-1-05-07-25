console.log("register_app.js cargado.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para register.html completamente cargado.");

    const USERS_DB_KEY = 'peacefreqUsers';

    const registerForm = document.getElementById('pfql-register-form');
    const nameInput = document.getElementById('pfql-register-name');
    const emailInput = document.getElementById('pfql-register-email');
    const passwordInput = document.getElementById('pfql-register-password');
    const passwordConfirmInput = document.getElementById('pfql-register-password-confirm');
    const termsCheckbox = document.getElementById('pfql-register-terms');
    const newsletterCheckbox = document.getElementById('pfql-register-newsletter'); // Opcional
    const formFeedback = document.getElementById('pfql-register-form-feedback');

    function displayFeedback(message, isError = true) {
        if (formFeedback) {
            formFeedback.textContent = message;
            formFeedback.style.color = isError ? '#a03030' : '#307030'; // Rojo oscuro para error, verde oscuro para éxito
            formFeedback.style.borderColor = isError ? '#a03030' : '#307030'; // Ajustar color del borde también
            formFeedback.style.display = 'block';
        } else if (isError) {
            alert(`Error: ${message}`);
        } else {
            alert(message);
        }
    }

    function validateRegistrationForm(name, email, password, passwordConfirm, termsAccepted) {
        const errors = [];
        if (!name.trim()) errors.push("El nombre es obligatorio.");
        if (!email.trim()) {
            errors.push("El correo electrónico es obligatorio.");
        } else {
            // Expresión regular simple para validación de email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                errors.push("El formato del correo electrónico no es válido.");
            }
        }
        if (!password) { // No trim password
            errors.push("La contraseña es obligatoria.");
        } else if (password.length < 6) {
            errors.push("La contraseña debe tener al menos 6 caracteres.");
        }
        if (password !== passwordConfirm) {
            errors.push("Las contraseñas no coinciden.");
        }
        if (!termsAccepted) {
            errors.push("Debes aceptar los Términos y Condiciones y la Política de Privacidad.");
        }

        return errors;
    }

    function saveUserToLocalStorage(newUser) {
        let users = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');

        // Verificar si el email ya existe
        const emailExists = users.some(user => user.email.toLowerCase() === newUser.email.toLowerCase());
        if (emailExists) {
            return { success: false, message: "Este correo electrónico ya está registrado." };
        }

        users.push(newUser);
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
        return { success: true, message: "¡Registro exitoso!" };
    }

    if (registerForm) {
        registerForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if(formFeedback) formFeedback.style.display = 'none'; // Ocultar feedback anterior

            const name = nameInput.value;
            const email = emailInput.value;
            const password = passwordInput.value;
            const passwordConfirm = passwordConfirmInput.value;
            const termsAccepted = termsCheckbox.checked;
            const newsletterSubscribed = newsletterCheckbox.checked; // Obtener estado

            const validationErrors = validateRegistrationForm(name, email, password, passwordConfirm, termsAccepted);

            if (validationErrors.length > 0) {
                displayFeedback(validationErrors.join('\n'), true);
                return;
            }

            const newUser = {
                name: name.trim(),
                email: email.trim().toLowerCase(), // Guardar email en minúsculas para consistencia
                password: password, // Guardar contraseña tal cual (sin hashear para MVP)
                isVerified: false, // Nuevo usuario no está verificado por defecto
                newsletterSubscribed: newsletterSubscribed, // Guardar preferencia
                createdAt: new Date().toISOString()
            };

            const saveResult = saveUserToLocalStorage(newUser);

            if (saveResult.success) {
                // No mostramos "Registro exitoso" aquí, sino que guiamos al siguiente paso.
                // displayFeedback(saveResult.message, false);
                registerForm.reset(); // Limpiar formulario

                // Guardar el email temporalmente para que verify_email.html lo pueda leer si los params fallan
                // Opcional, pero puede ser un fallback. Por ahora, confiaremos en el param URL.
                // localStorage.setItem('peacefreqPendingVerificationEmail', newUser.email);

                displayFeedback("¡Registro casi completo! Serás redirigido para verificar tu correo.", false);

                setTimeout(() => {
                    const targetUrl = `verify_email.html?email=${encodeURIComponent(newUser.email)}`;
                    console.log("register_app.js: Redirigiendo a:", targetUrl, "(Valor de newUser.email:", newUser.email + ")"); // NUEVO LOG
                    window.location.href = targetUrl;
                }, 2500); // 2.5 segundos de retraso
            } else {
                displayFeedback(saveResult.message, true);
            }
        });
    }
});

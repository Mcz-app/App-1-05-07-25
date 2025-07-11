console.log("reset_password_app.js cargado.");

const USERS_DB_KEY = 'peacefreqUsers'; // Consistent key
const RESET_EMAIL_KEY = 'peacefreqPasswordResetEmail'; // Key for the email being reset

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para reset_password.html completamente cargado.");

    console.log(`reset_password_app.js: Leyendo de localStorage ANTES de asignar emailToReset - ${RESET_EMAIL_KEY} = ${localStorage.getItem(RESET_EMAIL_KEY)}`);
    const emailToReset = localStorage.getItem(RESET_EMAIL_KEY);
    console.log(`reset_password_app.js: Valor de emailToReset DESPUÉS de leer localStorage = ${emailToReset}`);

    const resetForm = document.getElementById('pfql-reset-password-form');
    const emailInput = document.getElementById('pfql-reset-email');
    const newPasswordInput = document.getElementById('pfql-reset-new-password');
    const confirmPasswordInput = document.getElementById('pfql-reset-confirm-password');
    const feedbackElement = document.getElementById('pfql-reset-form-feedback');
    const submitButton = resetForm ? resetForm.querySelector('button[type="submit"]') : null;

    function displayResetFeedback(message, isError = false) {
        if (feedbackElement) {
            feedbackElement.textContent = message;
            feedbackElement.style.color = isError ? '#a03030' : '#307030';
            feedbackElement.style.borderColor = isError ? '#a03030' : '#307030';
            feedbackElement.style.display = 'block';
        } else {
            alert(message);
        }
    }

    // Attempt to preload the email from localStorage
    if (emailInput && emailToReset) {
        emailInput.value = emailToReset;
    } else if (emailInput) {
        displayResetFeedback("Enlace de reseteo no válido o expirado. Por favor, solicita un nuevo enlace para restablecer tu contraseña desde la página de 'Olvidé mi contraseña'.", true);
        if (submitButton) submitButton.disabled = true;
            // if (newPasswordInput) newPasswordInput.disabled = true; // Comentado para permitir escritura
            // if (confirmPasswordInput) confirmPasswordInput.disabled = true; // Comentado para permitir escritura
    }


    if (resetForm) {
        resetForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if(feedbackElement) feedbackElement.style.display = 'none';

            const emailFromInput = emailInput.value.trim();
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            if (!emailToReset) { // Chequea el emailToReset obtenido al cargar la página
                displayResetFeedback("No se pudo verificar tu solicitud de reseteo. Por favor, inténtalo de nuevo desde el enlace en tu correo o solicita uno nuevo.", true);
                return;
            }

            if (emailFromInput.toLowerCase() !== emailToReset.toLowerCase()) {
                displayResetFeedback("El correo electrónico ingresado no coincide con la solicitud de reseteo original.", true);
                return;
            }

            if (!newPassword || !confirmPassword) {
                displayResetFeedback("Por favor, completa ambos campos de nueva contraseña.", true);
                return;
            }
            if (newPassword.length < 6) {
                displayResetFeedback("La nueva contraseña debe tener al menos 6 caracteres.", true);
                return;
            }
            if (newPassword !== confirmPassword) {
                displayResetFeedback("Las nuevas contraseñas no coinciden.", true);
                return;
            }

            let users = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
            const userIndex = users.findIndex(user => user.email.toLowerCase() === emailToReset.toLowerCase());

            if (userIndex === -1) {
                displayResetFeedback("Error: No se encontró una cuenta para este correo electrónico. Es posible que el enlace no sea válido.", true);
                localStorage.removeItem(RESET_EMAIL_KEY);
                return;
            }

            users[userIndex].password = newPassword;
            localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
            localStorage.removeItem(RESET_EMAIL_KEY);

            displayResetFeedback("¡Tu contraseña ha sido restablecida exitosamente! Serás redirigido para iniciar sesión.", false);

            if (resetForm) resetForm.reset();
            if (emailInput && emailToReset) emailInput.value = emailToReset;
            if (submitButton) submitButton.disabled = true;

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000);
        });
    }
});

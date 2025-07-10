console.log("reset_password_app.js cargado.");

const USERS_DB_KEY = 'peacefreqUsers'; // Consistent key
const RESET_EMAIL_KEY = 'peacefreqPasswordResetEmail'; // Key for the email being reset

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM para reset_password.html completamente cargado.");

    console.log(`reset_password_app.js: Leyendo de localStorage ANTES de asignar emailToReset - ${RESET_EMAIL_KEY} = ${localStorage.getItem(RESET_EMAIL_KEY)}`); // NUEVO LOG
    const emailToReset = localStorage.getItem(RESET_EMAIL_KEY);
    console.log(`reset_password_app.js: Valor de emailToReset DESPUÉS de leer localStorage = ${emailToReset}`); // NUEVO LOG

    const resetForm = document.getElementById('pfql-reset-password-form');
    const emailInput = document.getElementById('pfql-reset-email'); // For confirmation/display
    const newPasswordInput = document.getElementById('pfql-reset-new-password');
    const confirmPasswordInput = document.getElementById('pfql-reset-confirm-password');
    const feedbackElement = document.getElementById('pfql-reset-form-feedback');
    const submitButton = resetForm ? resetForm.querySelector('button[type="submit"]') : null;

    function displayResetFeedback(message, isError = false) {
        if (feedbackElement) {
            feedbackElement.textContent = message;
            feedbackElement.style.color = isError ? '#a03030' : '#307030';
            // Assuming .pfql-feedback-area has border-left, we can change its color too
            feedbackElement.style.borderColor = isError ? '#a03030' : '#307030';
            feedbackElement.style.display = 'block';
        } else {
            alert(message); // Fallback
        }
    }

    // Attempt to preload the email from localStorage (simulating it came from a link/token)
    const emailToReset = localStorage.getItem(RESET_EMAIL_KEY);
    if (emailInput && emailToReset) {
        emailInput.value = emailToReset;
        // Optional: Make the email field read-only as it's "verified" by the token
        // emailInput.readOnly = true;
        // emailInput.style.backgroundColor = '#f0f0f0'; // Indicate it's read-only
    } else if (emailInput) { // If emailInput exists but no emailToReset
        displayResetFeedback("Enlace de reseteo no válido o expirado. Por favor, solicita un nuevo enlace para restablecer tu contraseña desde la página de 'Olvidé mi contraseña'.", true);
        if (submitButton) submitButton.disabled = true;
        // Opcionalmente, ocultar el formulario o campos de contraseña
            // if (newPasswordInput) newPasswordInput.disabled = true; // Comentado para permitir escritura
            // if (confirmPasswordInput) confirmPasswordInput.disabled = true; // Comentado para permitir escritura
    }


    if (resetForm) {
        resetForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if(feedbackElement) feedbackElement.style.display = 'none'; // Hide previous feedback

            const emailFromInput = emailInput.value.trim(); // Email from the (potentially pre-filled) input
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            if (!emailToReset) {
                displayResetFeedback("No se pudo verificar tu solicitud de reseteo. Por favor, inténtalo de nuevo desde el enlace en tu correo.", true);
                return;
            }
            // Extra check: ensure the email in the form (if editable) matches the one from the "token"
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

            // Simulation of updating password in localStorage
            let users = JSON.parse(localStorage.getItem(USERS_DB_KEY) || '[]');
            const userIndex = users.findIndex(user => user.email.toLowerCase() === emailToReset.toLowerCase());

            if (userIndex === -1) {
                // This case should ideally not happen if emailToReset was set by forgot_password_app.js
                // after verifying the email exists, but good to have a check.
                displayResetFeedback("Error: No se encontró una cuenta para este correo electrónico. Es posible que el enlace no sea válido.", true);
                localStorage.removeItem(RESET_EMAIL_KEY); // Clean up invalid token
                return;
            }

            users[userIndex].password = newPassword; // Update password
            localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
            localStorage.removeItem(RESET_EMAIL_KEY); // Clean up the reset email "token"

            displayResetFeedback("¡Tu contraseña ha sido restablecida exitosamente! Serás redirigido para iniciar sesión.", false);

            if (resetForm) resetForm.reset();
            if (emailInput && emailToReset) emailInput.value = emailToReset; // Re-populate a read-only email if desired, or clear all
            if (submitButton) submitButton.disabled = true;


            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000); // Redirect after 3 seconds
        });
    }
});

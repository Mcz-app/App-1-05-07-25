// Contenido de app.js enfocado en la navegación y las nuevas secciones demo.
// La lógica específica de cada demo se implementará en la Fase 1.

document.addEventListener('DOMContentLoaded', () => {
    const navButtons = document.querySelectorAll('#main-nav button[data-section]');
    const navLinks = document.querySelectorAll('#main-nav a[href]'); // Para el enlace de Página de Ventas
    const contentSections = document.querySelectorAll('.content-section');
    const salesPageURL = 'SALES_PAGE_URL_PLACEHOLDER'; // Reemplazar con la URL real

    // --- Lógica de Navegación de Pestañas/Secciones ---
    function showSection(targetSectionId) {
        contentSections.forEach(section => {
            if (section.id === targetSectionId) {
                section.style.display = 'block';
                section.classList.add('active');
            } else {
                section.style.display = 'none';
                section.classList.remove('active');
            }
        });

        // Actualizar estado activo de botones de navegación (solo los que cambian sección)
        navButtons.forEach(button => {
            if (button.dataset.section === targetSectionId) {
                button.classList.add('active-nav-btn'); // Usar una clase específica para el botón activo del nav
            } else {
                button.classList.remove('active-nav-btn');
            }
        });
        // El CSS general debe definir .active-nav-btn, o podemos usar la clase .active que ya está en el CSS de .cta-btn
        // Por simplicidad, si .cta-btn.active ya tiene un estilo distintivo, no necesitamos .active-nav-btn.
        // Si no, podríamos añadir:
        // navButtons.forEach(button => {
        //     if (button.dataset.section === targetSectionId) {
        //         button.style.backgroundColor = '#5a2680'; // Color más oscuro para activo
        //     } else {
        //         button.style.backgroundColor = ''; // Revertir a original de .cta-btn
        //     }
        // });
    }

    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const sectionId = button.dataset.section;
            if (sectionId) { // Asegurarse de que el botón tiene un data-section
                showSection(sectionId);

                // Lógica específica para el botón "Mi Biblioteca / Registrarse"
                // Podría necesitar cambiar el texto o la funcionalidad basada en el estado de login más adelante.
                // Por ahora, solo muestra la sección.
                if (sectionId === 'library-auth') {
                    // Aquí podríamos en el futuro verificar si el usuario está logueado
                    // y mostrar la biblioteca o el formulario de login/registro.
                    // Por ahora, solo muestra la sección definida en HTML.
                    console.log("Accediendo a la sección de Biblioteca/Autenticación.");
                }
            }
        });
    });

    // Manejar el enlace de la página de ventas para que funcione aunque sea un <a>
    // (ya que tiene la clase .cta-btn que podría tener JS asociado si fuera un <button>)
    // No es estrictamente necesario si el href y target="_blank" funcionan bien.

    // Inicializar mostrando la primera sección (demo-binaural)
    if (navButtons.length > 0 && contentSections.length > 0) {
        const initialSectionId = navButtons[0].dataset.section;
        if (document.getElementById(initialSectionId)) {
            showSection(initialSectionId);
            navButtons[0].classList.add('active-nav-btn'); // Activar el primer botón
        } else if (document.getElementById('demo-binaural')) { // Fallback a demo-binaural si el primero no es estándar
            showSection('demo-binaural');
             // Encontrar y activar el botón correspondiente a demo-binaural
            document.querySelector('#main-nav button[data-section="demo-binaural"]')?.classList.add('active-nav-btn');
        }
    } else {
        console.warn("No se encontraron botones de navegación o secciones de contenido para inicializar.");
    }

    // --- Limpieza de Lógica Anterior ---
    // Toda la lógica anterior relacionada con:
    // - TESTING_MODE_NO_RESTRICTIONS
    // - getCurrentUser, saveUser, logoutUser (versiones complejas con GuestTester)
    // - updateUIForUserStatus (versión compleja)
    // - renderLibrary, playLibraryItem, deleteLibraryItem
    // - validaciones y manejadores de eventos para la sección binaural anterior (con duraciones, etc.)
    // - lógica de generación de frecuencia pura anterior
    // - lógica de mezclador de stock anterior
    // - etc.
    // DEBE SER ELIMINADA O COMENTADA COMPLETAMENTE para esta fase,
    // ya que estamos reconstruyendo desde una base de navegación simple para las demos.
    // La funcionalidad específica de cada demo se construirá en la Fase 1 del nuevo plan.

    // Placeholder para audioContext (se inicializará dentro de las demos cuando sea necesario)
    let audioContext = null;
    function getAudioContext() {
        if (!audioContext || audioContext.state === 'closed') {
            try {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                if (audioContext.state === 'suspended') { // Auto-resume if suspended
                    audioContext.resume();
                }
            } catch (e) {
                console.error("Web Audio API no es soportada por este navegador.", e);
                alert("Este navegador no soporta la Web Audio API, necesaria para generar sonidos.");
                return null;
            }
        }
        return audioContext;
    }

    // La función bufferToWave puede permanecer ya que es una utilidad general.
    function bufferToWave(audioBuffer) {
        const numOfChan = audioBuffer.numberOfChannels;
        const L = audioBuffer.length;
        const sampleRate = audioBuffer.sampleRate;
        const bitsPerSample = 16;
        const bytesPerSample = bitsPerSample / 8;
        const dataSize = numOfChan * L * bytesPerSample;
        const fileSize = dataSize + 44;
        const arrBuffer = new ArrayBuffer(fileSize);
        const view = new DataView(arrBuffer);
        let pos = 0;

        function writeString(view, offset, string) {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        }

        writeString(view, pos, 'RIFF'); pos += 4;
        view.setUint32(pos, fileSize - 8, true); pos += 4;
        writeString(view, pos, 'WAVE'); pos += 4;
        writeString(view, pos, 'fmt '); pos += 4;
        view.setUint32(pos, 16, true); pos += 4;
        view.setUint16(pos, 1, true); pos += 2;
        view.setUint16(pos, numOfChan, true); pos += 2;
        view.setUint32(pos, sampleRate, true); pos += 4;
        view.setUint32(pos, sampleRate * numOfChan * bytesPerSample, true); pos += 4;
        view.setUint16(pos, numOfChan * bytesPerSample, true); pos += 2;
        view.setUint16(pos, bitsPerSample, true); pos += 2;
        writeString(view, pos, 'data'); pos += 4;
        view.setUint32(pos, dataSize, true); pos += 4;

        const channels = [];
        for (let i = 0; i < numOfChan; i++) {
            channels.push(audioBuffer.getChannelData(i));
        }
        for (let i = 0; i < L; i++) {
            for (let j = 0; j < numOfChan; j++) {
                let sample = channels[j][i];
                sample = Math.max(-1, Math.min(1, sample));
                sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
                view.setInt16(pos, sample, true);
                pos += bytesPerSample;
            }
        }
        return new Blob([view], { type: 'audio/wav' });
    }

    console.log("app.js: Navegación básica para demos inicializada.");

});

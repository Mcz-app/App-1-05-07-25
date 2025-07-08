console.log("landing_app.js cargado y listo.");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM completamente cargado y procesado para landing_app.js.");

    // --- Utilidades de Audio ---
    let audioContext = null;

    function getAudioContext() {
        if (!audioContext || audioContext.state === 'closed') {
            try {
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                // No resumimos aquí directamente, lo haremos antes de cada acción de play.
            } catch (e) {
                console.error("Web Audio API no es soportada por este navegador.", e);
                if (document.getElementById('pfql-land-binaural-feedback')) document.getElementById('pfql-land-binaural-feedback').textContent = "Web Audio API no soportada.";
                if (document.getElementById('pfql-land-pure-freq-feedback')) document.getElementById('pfql-land-pure-freq-feedback').textContent = "Web Audio API no soportada.";
                alert("Este navegador no soporta la Web Audio API, necesaria para generar sonidos.");
                return null;
            }
        }
        return audioContext;
    }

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

    // --- Referencias al DOM para Demos ---
    const landBinauralFreqLeftInput = document.getElementById('pfql-land-binaural-freq-left');
    const landBinauralFreqRightInput = document.getElementById('pfql-land-binaural-freq-right');
    const landGenerateSequentialBtn = document.getElementById('pfql-land-generate-sequential-btn');
    const landPlayMixedBinauralBtn = document.getElementById('pfql-land-play-mixed-binaural-btn');
    const landBinauralFeedback = document.getElementById('pfql-land-binaural-feedback');
    const landBinauralGenerationCountEl = document.getElementById('pfql-land-binaural-generation-count');

    const landPureFreqInput = document.getElementById('pfql-land-pure-freq-input');
    const landGeneratePureFreqBtn = document.getElementById('pfql-land-generate-pure-freq-btn');
    const landPureFreqFeedback = document.getElementById('pfql-land-pure-freq-feedback');
    const landPureFreqGenerationCountEl = document.getElementById('pfql-land-pure-freq-generation-count');

    const landStockAudioList = document.getElementById('pfql-land-stock-audio-list'); // Todavía se puede usar para referenciar el contenedor si es necesario en el futuro, pero no para listeners de botones.
    // const landStockFeedback = document.getElementById('pfql-land-stock-feedback'); // Eliminado del HTML

    // --- Estado de Audio para Demos ---
    let currentLandLeftFreq = 0;
    let currentLandRightFreq = 0;
    let activeLandSequentialSourceNode = null;
    let activeLandMixedSourceNode = null;
    let activeLandPureFreqSourceNode = null;
    // Las siguientes variables ya no son necesarias para la demo de stock con <audio controls>
    // let currentLandingStockAudio = null;
    // let currentStockAudioName = '';
    // let currentStockAudioButton = null;

    const DURATION_PER_SIDE_DEMO = 10;
    const DURATION_MIXED_DEMO = 10;
    const DURATION_PURE_FREQ_DEMO = 30;

    // --- Lógica del Límite de Generaciones ---
    const GENERATION_LIMIT_KEY = 'peacefreqLandingDemoGenerations';
    const MAX_GENERATIONS = 10;
    let generationCount = 0;

    function updateGenerationCountDisplay() {
        const remainingGenerations = Math.max(0, MAX_GENERATIONS - generationCount);
        const countText = `Usos restantes para demos: ${remainingGenerations}`;
        if (landBinauralGenerationCountEl) landBinauralGenerationCountEl.textContent = countText;
        if (landPureFreqGenerationCountEl) landPureFreqGenerationCountEl.textContent = countText;
    }

    function checkAndHandleGenerationLimit() {
        generationCount = parseInt(localStorage.getItem(GENERATION_LIMIT_KEY) || '0');
        updateGenerationCountDisplay();

        if (generationCount >= MAX_GENERATIONS) {
            if (landGenerateSequentialBtn) landGenerateSequentialBtn.disabled = true;
            if (landGeneratePureFreqBtn) landGeneratePureFreqBtn.disabled = true;

            const limitMessage = "Has alcanzado el límite de 10 generaciones gratuitas. ¡Regístrate para crear sin límites!";
            if (landBinauralFeedback && landGenerateSequentialBtn && landGenerateSequentialBtn.disabled) landBinauralFeedback.textContent = limitMessage;
            if (landPureFreqFeedback && landGeneratePureFreqBtn && landGeneratePureFreqBtn.disabled) landPureFreqFeedback.textContent = limitMessage;
            console.log("Límite de generación alcanzado.");
            return true;
        }
        return false;
    }

    function incrementGenerationCount() {
        console.log(`Llamado a incrementGenerationCount. Count ANTES: ${generationCount}`);
        if (generationCount < MAX_GENERATIONS) {
            generationCount++;
            localStorage.setItem(GENERATION_LIMIT_KEY, generationCount.toString());
        }
        console.log(`Count DESPUÉS de posible incremento: ${generationCount}`);
        updateGenerationCountDisplay();
        return checkAndHandleGenerationLimit();
    }

    // --- Funciones de Control de Audio para Demos ---
    function stopAllLandingBinauralPlayback() {
        if (activeLandSequentialSourceNode) {
            try { activeLandSequentialSourceNode.stop(); } catch (e) {console.warn("Error stopping sequential node:", e)}
            activeLandSequentialSourceNode.disconnect();
            activeLandSequentialSourceNode = null;
        }
        if (activeLandMixedSourceNode) {
            try { activeLandMixedSourceNode.stop(); } catch (e) {console.warn("Error stopping mixed node:", e)}
            activeLandMixedSourceNode.disconnect();
            activeLandMixedSourceNode = null;
        }
    }

    function stopLandingPureFrequencyPlayback() {
        if (activeLandPureFreqSourceNode) {
            try { activeLandPureFreqSourceNode.stop(); } catch(e) {console.warn("Error stopping pure freq node:", e)}
            activeLandPureFreqSourceNode.disconnect();
            activeLandPureFreqSourceNode = null;
            console.log("Audio de frecuencia pura detenido y nodo nulificado por stopLandingPureFrequencyPlayback.");
        }
        // No modificar UI (texto del botón o feedback) aquí; eso lo hará el listener principal.
    }

    function stopAllDemoAudioPlayback() {
        stopAllLandingBinauralPlayback();
        stopLandingPureFrequencyPlayback();
        // Ya no necesitamos controlar los audios de stock HTML5 desde aquí,
        // el navegador y el usuario los manejan individualmente.
        // Si un audio de Web Audio API comienza, los audios HTML5 no se detendrán automáticamente
        // a menos que el navegador tenga esa política (generalmente no). Esto es aceptable para la demo.
        console.log("Audios de demos Web Audio API detenidos.");
    }

    // --- Lógica Demo Binaural Educativa ---
    function validateLandingBinauralFrequencies() {
        const freqLeftVal = parseFloat(landBinauralFreqLeftInput.value);
        const freqRightVal = parseFloat(landBinauralFreqRightInput.value);
        const isValidFreqLeft = !isNaN(freqLeftVal) && freqLeftVal >= 4 && freqLeftVal <= 10000;
        const isValidFreqRight = !isNaN(freqRightVal) && freqRightVal >= 4 && freqRightVal <= 10000;

        let limitReached = generationCount >= MAX_GENERATIONS;
        if(landGenerateSequentialBtn) landGenerateSequentialBtn.disabled = !(isValidFreqLeft && isValidFreqRight && !limitReached);

        if(landPlayMixedBinauralBtn) {
            landPlayMixedBinauralBtn.disabled = true;
            landPlayMixedBinauralBtn.style.display = 'none';
        }
        return isValidFreqLeft && isValidFreqRight;
    }

    if (landBinauralFreqLeftInput && landBinauralFreqRightInput) {
        landBinauralFreqLeftInput.addEventListener('input', validateLandingBinauralFrequencies);
        landBinauralFreqRightInput.addEventListener('input', validateLandingBinauralFrequencies);
    }

    if (landGenerateSequentialBtn) {
        landGenerateSequentialBtn.addEventListener('click', () => {
            stopAllDemoAudioPlayback();
            const localAudioContext = getAudioContext();
            if (!localAudioContext) {
                if(landBinauralFeedback) landBinauralFeedback.textContent = 'Web Audio API no es soportada.';
                return;
            }

            const playSequentialAudio = () => {
                if (checkAndHandleGenerationLimit()) {
                    validateLandingBinauralFrequencies();
                    return;
                }

                if (!validateLandingBinauralFrequencies()) {
                    if(landBinauralFeedback) landBinauralFeedback.textContent = 'Por favor, introduce frecuencias válidas para ambos canales (4-10000 Hz).';
                    return;
                }

                currentLandLeftFreq = parseFloat(landBinauralFreqLeftInput.value);
                currentLandRightFreq = parseFloat(landBinauralFreqRightInput.value);
                const totalDuration = DURATION_PER_SIDE_DEMO * 2;
                const buffer = localAudioContext.createBuffer(2, localAudioContext.sampleRate * totalDuration, localAudioContext.sampleRate);
                const channelL = buffer.getChannelData(0);
                const channelR = buffer.getChannelData(1);

                for (let i = 0; i < localAudioContext.sampleRate * DURATION_PER_SIDE_DEMO; i++) {
                    channelL[i] = Math.sin(2 * Math.PI * currentLandLeftFreq * i / localAudioContext.sampleRate) * 0.3;
                    channelR[i] = 0;
                }
                for (let i = 0; i < localAudioContext.sampleRate * DURATION_PER_SIDE_DEMO; i++) {
                    const sampleIdx = localAudioContext.sampleRate * DURATION_PER_SIDE_DEMO + i;
                    channelL[sampleIdx] = 0;
                    channelR[sampleIdx] = Math.sin(2 * Math.PI * currentLandRightFreq * i / localAudioContext.sampleRate) * 0.3;
                }

                activeLandSequentialSourceNode = localAudioContext.createBufferSource();
                activeLandSequentialSourceNode.buffer = buffer;
                activeLandSequentialSourceNode.connect(localAudioContext.destination);

                if(landBinauralFeedback) landBinauralFeedback.textContent = 'Escuchando Oído Izquierdo...';
                try {
                    activeLandSequentialSourceNode.start();
                    if (incrementGenerationCount()) {
                        stopAllLandingBinauralPlayback();
                        validateLandingBinauralFrequencies();
                        return;
                    }
                } catch(e) {
                    console.error("Error starting sequential audio:", e);
                    if(landBinauralFeedback) landBinauralFeedback.textContent = "Error al iniciar audio.";
                    activeLandSequentialSourceNode = null;
                    validateLandingBinauralFrequencies();
                    return;
                }

                setTimeout(() => {
                    if (activeLandSequentialSourceNode && landBinauralFeedback) {
                        landBinauralFeedback.textContent = 'Escuchando Oído Derecho...';
                    }
                }, DURATION_PER_SIDE_DEMO * 1000);

                activeLandSequentialSourceNode.onended = () => {
                    if (activeLandSequentialSourceNode && landBinauralFeedback && (landBinauralFeedback.textContent.includes('Derecho') || landBinauralFeedback.textContent.includes('Izquierdo'))) {
                        landBinauralFeedback.textContent = 'Componentes escuchados. Ahora puede escuchar el efecto combinado.';
                        if(landPlayMixedBinauralBtn) {
                            landPlayMixedBinauralBtn.disabled = false;
                            landPlayMixedBinauralBtn.style.display = 'inline-block';
                        }
                    }
                    activeLandSequentialSourceNode = null;
                };
            };

            if (localAudioContext.state === 'suspended') {
                console.log('AudioContext suspendido (Binaural Sequential), intentando resumir...');
                localAudioContext.resume().then(playSequentialAudio).catch(err => {
                    console.error("Error resuming AudioContext (Binaural Sequential):", err);
                    if(landBinauralFeedback) landBinauralFeedback.textContent = "Error al activar audio. Intenta de nuevo.";
                });
            } else {
                playSequentialAudio();
            }
        });
    }

    if (landPlayMixedBinauralBtn) {
        landPlayMixedBinauralBtn.addEventListener('click', () => {
            stopAllDemoAudioPlayback();
            const localAudioContext = getAudioContext();
            if (!localAudioContext) {
                if(landBinauralFeedback) landBinauralFeedback.textContent = 'Web Audio API no es soportada.';
                return;
            }

            const playMixedAudio = () => {
                if (!currentLandLeftFreq || !currentLandRightFreq) {
                    if(landBinauralFeedback) landBinauralFeedback.textContent = 'Error: Frecuencias no definidas. Genere los componentes primero.';
                    return;
                }

                const buffer = localAudioContext.createBuffer(2, localAudioContext.sampleRate * DURATION_MIXED_DEMO, localAudioContext.sampleRate);
                const channelL = buffer.getChannelData(0);
                const channelR = buffer.getChannelData(1);

                for (let i = 0; i < localAudioContext.sampleRate * DURATION_MIXED_DEMO; i++) {
                    channelL[i] = Math.sin(2 * Math.PI * currentLandLeftFreq * i / localAudioContext.sampleRate) * 0.3;
                    channelR[i] = Math.sin(2 * Math.PI * currentLandRightFreq * i / localAudioContext.sampleRate) * 0.3;
                }

                activeLandMixedSourceNode = localAudioContext.createBufferSource();
                activeLandMixedSourceNode.buffer = buffer;
                activeLandMixedSourceNode.connect(localAudioContext.destination);

                if(landBinauralFeedback) landBinauralFeedback.textContent = 'Escuchando Efecto Binaural Combinado...';
                try {
                    activeLandMixedSourceNode.start();
                } catch(e) {
                    console.error("Error starting mixed audio:", e);
                    if(landBinauralFeedback) landBinauralFeedback.textContent = "Error al iniciar audio.";
                    activeLandMixedSourceNode = null;
                    return;
                }

                activeLandMixedSourceNode.onended = () => {
                    if(activeLandMixedSourceNode && landBinauralFeedback) {
                        landBinauralFeedback.textContent = 'Efecto Combinado Finalizado.';
                    }
                    activeLandMixedSourceNode = null;
                };
            };

            if (localAudioContext.state === 'suspended') {
                console.log('AudioContext suspendido (Binaural Mixed), intentando resumir...');
                localAudioContext.resume().then(playMixedAudio).catch(err => {
                    console.error("Error resuming AudioContext (Binaural Mixed):", err);
                    if(landBinauralFeedback) landBinauralFeedback.textContent = "Error al activar audio. Intenta de nuevo.";
                });
            } else {
                playMixedAudio();
            }
        });
    }

    // --- Lógica Demo Frecuencia Pura ---
    function validateLandingPureFrequency() {
        const freqVal = parseFloat(landPureFreqInput.value);
        const isValid = !isNaN(freqVal) && freqVal >= 20 && freqVal <= 20000;
        let limitReached = generationCount >= MAX_GENERATIONS;
        if (landGeneratePureFreqBtn) landGeneratePureFreqBtn.disabled = !(isValid && !limitReached);
        return isValid;
    }

    if (landPureFreqInput) {
        landPureFreqInput.addEventListener('input', validateLandingPureFrequency);
    }

    if (landGeneratePureFreqBtn) {
        landGeneratePureFreqBtn.addEventListener('click', () => {
            stopAllDemoAudioPlayback();

            const localAudioContext = getAudioContext();
            if (!localAudioContext) {
                 if(landPureFreqFeedback) landPureFreqFeedback.textContent = 'Web Audio API no es soportada.';
                return;
            }

            const handlePureFrequencyAction = () => {
                console.log('Estado de activeLandPureFreqSourceNode al inicio de handlePureFrequencyAction (PURE FREQ):', activeLandPureFreqSourceNode);

                // Si el TEXTO del botón es "Detener Frecuencia", significa que el usuario quiere detener el audio actual.
                // activeLandPureFreqSourceNode debería estar activo si el botón dice "Detener".
                if (landGeneratePureFreqBtn && landGeneratePureFreqBtn.textContent === 'Detener Frecuencia') {
                    // La llamada a stopAllDemoAudioPlayback() al inicio del listener general ya se encargó de detener
                    // y nulificar activeLandPureFreqSourceNode. Aquí solo actualizamos UI.
                    if(landPureFreqFeedback) landPureFreqFeedback.textContent = 'Frecuencia pura detenida.';
                    if(landGeneratePureFreqBtn) landGeneratePureFreqBtn.textContent = 'Generar y Escuchar Frecuencia Pura';
                    validateLandingPureFrequency();
                    return;
                }

                // Si no, el botón actúa para GENERAR
                if (checkAndHandleGenerationLimit()) {
                     validateLandingPureFrequency();
                    return;
                }

                if (!validateLandingPureFrequency()) {
                    if(landPureFreqFeedback) landPureFreqFeedback.textContent = 'Por favor, introduce una frecuencia válida (20-20000 Hz).';
                    return;
                }

                const frequency = parseFloat(landPureFreqInput.value);
                const buffer = localAudioContext.createBuffer(1, localAudioContext.sampleRate * DURATION_PURE_FREQ_DEMO, localAudioContext.sampleRate);
                const channelData = buffer.getChannelData(0);
                for (let i = 0; i < buffer.length; i++) {
                    channelData[i] = Math.sin(2 * Math.PI * frequency * i / localAudioContext.sampleRate) * 0.5;
                }

                activeLandPureFreqSourceNode = localAudioContext.createBufferSource();
                activeLandPureFreqSourceNode.buffer = buffer;
                activeLandPureFreqSourceNode.connect(localAudioContext.destination);

                if(landPureFreqFeedback) landPureFreqFeedback.textContent = `Reproduciendo frecuencia pura: ${frequency} Hz...`;
                let audioStartedSuccessfully = false;
                try {
                    console.log('Intentando iniciar audio puro...', activeLandPureFreqSourceNode);
                    activeLandPureFreqSourceNode.start();
                    audioStartedSuccessfully = true;
                    if (incrementGenerationCount()) {
                        stopLandingPureFrequencyPlayback();
                        // El botón y feedback ya se actualizan por checkAndHandleGenerationLimit y stopLandingPureFrequencyPlayback
                        return;
                    }
                } catch(e) {
                    console.error("Error starting pure frequency audio:", e);
                    console.log('Error en start(), activeLandPureFreqSourceNode antes de null:', activeLandPureFreqSourceNode, 'Error:', e);
                    if(landPureFreqFeedback) landPureFreqFeedback.textContent = "Error al iniciar audio.";
                    activeLandPureFreqSourceNode = null;
                }

                if (audioStartedSuccessfully && activeLandPureFreqSourceNode) {
                    if(landGeneratePureFreqBtn) {
                        landGeneratePureFreqBtn.textContent = "Detener Frecuencia";
                        landGeneratePureFreqBtn.disabled = false;
                    }
                    activeLandPureFreqSourceNode.onended = () => {
                        console.log('Callback onended disparado. Estado del nodo en onended (PURE FREQ):', activeLandPureFreqSourceNode, 'Feedback actual:', landPureFreqFeedback ? landPureFreqFeedback.textContent : 'N/A');
                        if (activeLandPureFreqSourceNode) {
                            if(landPureFreqFeedback) landPureFreqFeedback.textContent = `Frecuencia pura de ${frequency} Hz finalizada.`;
                            // No nulificar aquí si stopLandingPureFrequencyPlayback lo hace, para evitar doble lógica.
                            // Pero si onended es por fin natural, sí debe nulificarse.
                            // stopLandingPureFrequencyPlayback() ya se encarga de nulificar.
                        }
                        // El texto del botón y la validación se manejan en stopLandingPureFrequencyPlayback o aquí si termina natural
                        if(landGeneratePureFreqBtn && landGeneratePureFreqBtn.textContent === 'Detener Frecuencia') {
                           if(landPureFreqFeedback && !landPureFreqFeedback.textContent.includes('detenida')) landPureFreqFeedback.textContent = `Frecuencia pura de ${frequency} Hz finalizada.`;
                           landGeneratePureFreqBtn.textContent = 'Generar y Escuchar Frecuencia Pura';
                           validateLandingPureFrequency();
                        }
                         if(activeLandPureFreqSourceNode) activeLandPureFreqSourceNode = null; // Asegurar nulificación si terminó natural
                    };
                } else {
                    if(landGeneratePureFreqBtn) {
                        landGeneratePureFreqBtn.textContent = 'Generar y Escuchar Frecuencia Pura';
                        validateLandingPureFrequency();
                    }
                }
            };

            console.log('AudioContext state (PURE FREQ) antes de resume/play:', localAudioContext.state);
            if (localAudioContext.state === 'suspended') {
                localAudioContext.resume().then(handlePureFrequencyAction).catch(err => {
                     console.error("Error resuming AudioContext (Pure Freq):", err);
                    if(landPureFreqFeedback) landPureFreqFeedback.textContent = "Error al activar audio. Por favor, interactúa con la página e intenta de nuevo.";
                });
            } else {
                handlePureFrequencyAction();
            }
        });
    }

    // --- Lógica para Demo de Audios de Stock (Escucha) ---
    if (landStockAudioList) {
        const playButtons = landStockAudioList.querySelectorAll('.pfql-stock-audio-item button.cta-btn');
        playButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const clickedButton = e.target;
                const audioSrc = clickedButton.dataset.src;
                const audioNameElement = clickedButton.closest('.pfql-stock-audio-item').querySelector('strong');
                const audioName = audioNameElement ? audioNameElement.textContent : 'Audio de stock';

                if (currentLandingStockAudio && currentStockAudioName === audioName && !currentLandingStockAudio.paused) {
                    currentLandingStockAudio.pause();
                    if(landStockFeedback) landStockFeedback.textContent = `${audioName} pausado.`;
                    clickedButton.textContent = 'Reproducir';
                } else if (currentLandingStockAudio && currentStockAudioName === audioName && currentLandingStockAudio.paused) {
                    // Antes de reanudar, detener otros audios de Web Audio API
                    stopAllLandingBinauralPlayback();
                    stopLandingPureFrequencyPlayback();
                    currentLandingStockAudio.play().then(() => {
                        if(landStockFeedback) landStockFeedback.textContent = `Reproduciendo: ${audioName}`;
                        clickedButton.textContent = 'Detener';
                    }).catch(err => {
                        console.error("Error al reanudar stock audio:", err);
                        if(landStockFeedback) landStockFeedback.textContent = `Error al reanudar ${audioName}.`;
                    });
                } else {
                    stopAllDemoAudioPlayback();

                    currentLandingStockAudio = new Audio(audioSrc);
                    currentStockAudioName = audioName;
                    currentStockAudioButton = clickedButton;

                    currentLandingStockAudio.play().then(() => {
                        if(landStockFeedback) landStockFeedback.textContent = `Reproduciendo: ${audioName}`;
                        clickedButton.textContent = 'Detener';
                        playButtons.forEach(btn => {
                            if (btn !== clickedButton) {
                                btn.textContent = 'Reproducir';
                            }
                        });
                    }).catch(err => {
                        console.error(`Error al reproducir ${audioName} desde ${audioSrc}:`, err);
                        if(landStockFeedback) landStockFeedback.textContent = `Error al intentar reproducir ${audioName}. (Archivo no encontrado o formato no soportado).`;
                        currentLandingStockAudio = null;
                        currentStockAudioName = '';
                        currentStockAudioButton = null;
                        clickedButton.textContent = 'Reproducir';
                    });

                    currentLandingStockAudio.onended = () => {
                        if(landStockFeedback) landStockFeedback.textContent = `${audioName} finalizado.`;
                        clickedButton.textContent = 'Reproducir';
                        currentLandingStockAudio = null;
                        currentStockAudioName = '';
                        currentStockAudioButton = null;
                    };

                    currentLandingStockAudio.onerror = (err) => {
                        console.error(`Error en el elemento de audio para ${audioName} desde ${audioSrc}:`, err);
                        if(landStockFeedback) landStockFeedback.textContent = `No se pudo cargar el audio: ${audioName}.`;
                        clickedButton.textContent = 'Reproducir';
                        currentLandingStockAudio = null;
                        currentStockAudioName = '';
                        currentStockAudioButton = null;
                    };
                }
            });
        });
    }

    // Inicializar validaciones y contador al cargar
    if (landBinauralFreqLeftInput && landBinauralFreqRightInput) {
        validateLandingBinauralFrequencies();
    }
    if (landPureFreqInput) {
        validateLandingPureFrequency();
    }
    checkAndHandleGenerationLimit();
});

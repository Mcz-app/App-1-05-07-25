# Peacefreq Wellness Studio - Aplicación Frontend MVP

Este repositorio contiene el frontend para la aplicación Peacefreq Wellness Studio, incluyendo una landing page con demos interactivas y un flujo de autenticación simulado que lleva a un placeholder de la aplicación principal.

## Estructura del Proyecto

```
peacefreq-app/
|-- public/                   # Archivos frontend accesibles por el navegador
|   |-- landing.html
|   |-- register.html
|   |-- login.html
|   |-- forgot_password.html
|   |-- reset_password.html
|   |-- verify_email.html
|   |-- account_activated.html
|   |-- app_main.html         # Placeholder para la app principal
|   |
|   |-- css/                  # Hojas de estilo dedicadas
|   |   |-- landing_styles.css
|   |   |-- register_styles.css
|   |   |-- login_styles.css
|   |   |-- forgot_password_styles.css
|   |   |-- reset_password_styles.css
|   |   |-- verify_email_styles.css
|   |   |-- account_activated_styles.css
|   |   |-- app_main_styles.css
|   |
|   |-- js/                   # Scripts de JavaScript dedicados
|   |   |-- landing_app.js
|   |   |-- register_app.js
|   |   |-- login_app.js
|   |   |-- forgot_password_app.js
|   |   |-- reset_password_app.js
|   |   |-- verify_email_app.js
|   |   |-- account_activated_app.js
|   |   |-- app_main_app.js
|   |
|   |-- assets/               # Recursos como imágenes, audio local (placeholders)
|       |-- audio/
|       |-- images/
|
|-- backend/                  # Placeholder para el futuro código del servidor
|
|-- .gitignore
|-- README.md
```

## Descripción de Fases Implementadas (Frontend)

### Fase A: Sitio Web de Aterrizaje y Demos (`landing.html`)
- Página de aterrizaje educativa con introducción a las frecuencias.
- Demos interactivas:
    - Generador Binaural Educativo (10s izq -> 10s der -> 10s mezclado).
    - Generador de Frecuencia Pura (30s).
    - Escucha de Audios de Stock (usando elementos `<audio>` HTML5).
- Límite de 10 generaciones combinadas para las demos Web Audio API, con contador en `localStorage`.
- CTAs a la página de registro y a la página de ventas (Guía Maestra).

### Fase B: Proceso de Registro e Inicio de Sesión (Simulado con `localStorage`)
- **`register.html`**: Formulario de registro. Guarda usuarios en `localStorage` (clave `peacefreqUsers`). Incluye validación y manejo de email duplicado. Redirige a `verify_email.html`.
- **`verify_email.html`**: Página que simula la espera de verificación de email. Un botón permite "activar" la cuenta (actualiza `isVerified: true` en `localStorage`). Redirige a `account_activated.html`.
- **`account_activated.html`**: Confirma la activación de la cuenta. Enlaza a `login.html`.
- **`login.html`**: Formulario de inicio de sesión. Verifica credenciales contra `localStorage`. Chequea el flag `isVerified`. Si es exitoso, guarda el email del usuario en `localStorage` (clave `peacefreqCurrentUserEmail`) para simular una sesión y redirige a `app_main.html`.
- **`forgot_password.html`**: Formulario para solicitar reseteo de contraseña. Guarda el email en `localStorage` (clave `peacefreqPasswordResetEmail`) para simular un token.
- **`reset_password.html`**: Formulario para ingresar nueva contraseña. Verifica el "token" (email de `localStorage`), actualiza la contraseña en `localStorage` y limpia el "token". Redirige a `login.html`.
- Cada página de autenticación tiene su propio archivo CSS y JS dedicado y prefijado para evitar colisiones.

### Estilo
- Se utiliza una guía de estilo base (colores violeta, tipografías Raleway y Playfair Display) aplicada a través de archivos CSS dedicados para cada página principal (`landing_styles.css`, `register_styles.css`, etc.).
- IDs y clases específicas de la aplicación usan el prefijo `pfql-` para encapsulación.

## Cómo Ejecutar Localmente (Frontend)

1.  Clona o descarga este repositorio.
2.  Asegúrate de tener Node.js y npm instalados (para `http-server`).
3.  Instala `http-server` globalmente si no lo has hecho:
    ```bash
    npm install -g http-server
    ```
4.  Navega en tu terminal a la carpeta raíz del proyecto (`peacefreq-app/`).
5.  Inicia el servidor desde la carpeta raíz:
    ```bash
    http-server .
    ```
    o si quieres servir directamente la carpeta `public`:
    ```bash
    http-server public
    ```
    Si sirves desde la raíz, accede a los archivos a través de `http://localhost:8080/public/landing.html` (o el puerto que indique `http-server`). Si sirves desde `public`, accede directamente con `http://localhost:8080/landing.html`.
6.  Abre la URL proporcionada en tu navegador. Comienza por `public/landing.html`.

## Próximos Pasos (Fase C)
- Desarrollo de la funcionalidad dentro de `app_main.html` y `app_main_app.js`:
    - Navegación interna de la aplicación.
    - Módulos de creación de Audio Binaural, Frecuencia Pura (versiones de app registrada con duración de 1 min y guardado).
    - Módulo Mezclador Simple (Frecuencia Pura + 1 Audio de Stock, 1 min, guardado).
    - Funcionalidad de "Mi Biblioteca" (listar, reproducir, eliminar, límite de 10 audios).
    - Sección de "Audios de Sanación (Vista Previa)".
```

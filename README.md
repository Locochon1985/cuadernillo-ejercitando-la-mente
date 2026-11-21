# Cuadernillo Virtual — Taller "Ejercitando la mente"

Web App Mobile-First con estética de papel y fotocopia real, diseñada para acompañar la presentación del seminario sobre el taller cognitivo municipal en el Centro de Jubilados y Pensionados de Reconquista (2025).

## Estructura del proyecto

- `app/index.html` — Cuadernillo interactivo de 5 vistas (Portada + 3 actividades + Cierre con datos).
- `app/styles.css` — Estética de hoja fotocopiada sobre tablón de madera y burbujas de diálogo.
- `app/app.js` — Lógica de las 3 experiencias (desenfoque/lentes, completado con Teresa, botón esquivo/ayuda de Rosi).
- `app/qr.html` — Pantalla con código QR gigante para proyectar en la primera diapositiva.
- `firebase.json` — Configuración lista para publicar la carpeta `app/` en Firebase Hosting.

## Cómo probarla en tu computadora

Desde la raíz del proyecto, levantá un servidor estático simple:

```bash
python3 -m http.server 8080 --directory app
```

Luego abrí `http://localhost:8080` en tu navegador (podés activar la vista móvil en DevTools para simular el celular de la audiencia).

## Cómo publicarla en Firebase Hosting

1. Creá un proyecto en Firebase Console (o usá Firebase Studio).
2. Inicializá o vinculá el proyecto con Firebase CLI:
   ```bash
   firebase login
   firebase use --add
   ```
3. Publicá el sitio:
   ```bash
   firebase deploy --only hosting
   ```
4. Abrí `https://<tu-proyecto>.web.app/qr.html` para obtener el código QR gigante de tu primera diapositiva.

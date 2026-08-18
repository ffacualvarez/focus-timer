# Focus Timer — cómo publicarlo y ponerlo en el iPhone

Son 6 archivos que van juntos en la raíz de un repo. Toda la app está en `index.html`;
`sw.js` es lo que la hace funcionar sin conexión.

## 1. Crear el repo (una vez, ~2 min)

1. Entrá a https://github.com/new
2. **Repository name:** `focus-timer` — dejalo en **Public** (GitHub Pages gratis solo publica repos públicos)
3. **Create repository**
4. En la pantalla que sigue, hacé click en **uploading an existing file**
5. Arrastrá los **6 archivos** (no la carpeta: abrí la carpeta y seleccioná todo adentro):
   - `index.html`
   - `manifest.webmanifest`
   - `sw.js`
   - `icon-180.png`
   - `icon-192.png`
   - `icon-512.png`
6. **Commit changes**

## 2. Encender GitHub Pages (~1 min)

1. En el repo: **Settings** → menú lateral **Pages**
2. **Source:** Deploy from a branch
3. **Branch:** `main` y carpeta `/ (root)` → **Save**
4. Esperá 1–2 minutos y recargá esa misma página: arriba aparece la URL

   `https://TU-USUARIO.github.io/focus-timer/`

## 3. Instalarlo en el iPhone

1. Abrí esa URL en **Safari** (tiene que ser Safari, no Chrome, para que iOS lo instale bien)
2. Botón **Compartir** → **Agregar a inicio** / *Add to Home Screen*
3. Abrilo desde el ícono al menos una vez **con conexión**: ahí el service worker guarda todo

Listo. Desde ese momento abre a pantalla completa, sin barra de Safari, y funciona en modo avión.

## Actualizarlo más adelante

Subí el `index.html` nuevo al repo y **cambiá la versión** en la primera línea de `sw.js`
(`focus-timer-v1` → `focus-timer-v2`). Sin ese cambio el teléfono sigue mostrando la copia vieja
que tiene cacheada.

## Notas

- El archivo `index.html` también funciona solo, abierto directo desde Archivos: pierde el ícono
  y el modo pantalla completa, pero el timer y los sonidos andan igual.
- El "wake lock" (mantener la pantalla prendida mientras corre) solo funciona servido por https,
  o sea desde la URL de GitHub Pages, no desde el archivo local.

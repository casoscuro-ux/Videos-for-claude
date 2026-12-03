# Publicar Almanth en Google Play

Guía paso a paso para subir la app. Los archivos están en este repositorio:

| Archivo | Para qué sirve |
|---|---|
| `Almanth.aab` | El paquete que se sube a Play Console (formato obligatorio). |
| `Almanth.apk` | Para instalarla directamente en tu teléfono y probarla. |
| `store/icon-512.png` | Ícono de la ficha (512 × 512). |
| `store/feature-1024x500.png` | Gráfico destacado (1024 × 500). |
| `store/screen-es-*.png`, `store/screen-en-*.png` | Capturas de teléfono (1080 × 1920) en español e inglés. |
| `docs/privacy.html`, `docs/terms.html` | Política de privacidad y Términos listos para publicar en una URL. |

---

## 1. Antes de compilar la versión final (obligatorio)

1. **Tus datos legales.** Abre `Organiza/app/src/main/assets/legal.js` y rellena `LEGAL_CONFIG`:
   - `developer`: tu nombre o el de tu empresa.
   - `email`: tu correo de contacto.
   - `country`: tu país (la ley que rige los términos).

   Después vuelve a generar `docs/` (o edita los HTML a mano) para que coincidan.
2. **Tus IDs de AdMob.** En `Organiza/gradle.properties` cambia los IDs de prueba por los tuyos:
   - `ADMOB_APP_ID=ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`
   - `ADMOB_BANNER_ID=ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ`

   Mientras tengan los IDs de prueba (`3940256099942544`) solo verás anuncios de prueba y no ganarás nada. **Nunca hagas clic en tus propios anuncios reales**: AdMob suspende la cuenta.
3. **Mensajes de consentimiento.** En AdMob ve a *Privacidad y mensajes* y crea:
   - Un mensaje **RGPD** (Europa, Reino Unido y Suiza).
   - Un mensaje de **leyes de privacidad de EE. UU.**

   La app ya incluye la plataforma de mensajes de Google (UMP). Sin estos mensajes, en Europa no se mostrarán anuncios personalizados.
4. **Llave de firma.** El archivo `organiza.jks` y su contraseña (`keystore.properties`) **no están en el repositorio** por seguridad. Guárdalos en un lugar seguro, por ejemplo en un gestor de contraseñas y una copia en la nube privada.
   - Con *Play App Signing* (recomendado) esa llave es solo tu "llave de subida". Si la pierdes, Google puede restablecerla.
5. Compila:
   ```
   cd Organiza
   gradle assembleRelease bundleRelease
   ```

## 2. Publicar las páginas legales

Play exige una **URL pública** de tu política de privacidad. La opción más fácil es GitHub Pages:

1. En GitHub ve a *Settings > Pages*.
2. Elige la rama y la carpeta `/docs`.
3. Las direcciones quedarán así:
   - `https://TU-USUARIO.github.io/TU-REPO/privacy.html`
   - `https://TU-USUARIO.github.io/TU-REPO/terms.html`

Nota: GitHub Pages en repos privados requiere un plan de pago. Si tu repo es privado, sube la carpeta `docs/` a cualquier hosting gratuito (Netlify, Cloudflare Pages, Google Sites).

## 3. Crear la app en Play Console

1. Crea una cuenta de desarrollador en https://play.google.com/console (pago único de 25 USD).
   - Las cuentas personales nuevas deben hacer una **prueba cerrada con al menos 12 testers durante 14 días** antes de poder publicar en producción.
2. *Crear app*:
   - Nombre **Almanth**
   - Idioma predeterminado Español
   - App
   - Gratis
3. *Probar y publicar > Configuración de la app > Integridad de la app*: acepta **Play App Signing**.
4. Sube `Almanth.aab` a *Prueba interna* (o cerrada) primero e instálala desde ahí para comprobar que todo funciona.

## 4. Formularios de "Contenido de la app" (cómo responder)

| Sección | Respuesta |
|---|---|
| Política de privacidad | La URL de `privacy.html`. |
| Anuncios | **Sí, mi app contiene anuncios.** |
| Acceso a la app | Toda la funcionalidad está disponible sin restricciones (no hay inicio de sesión). |
| Clasificación de contenido | Categoría *Utilidades / Productividad*. Sin violencia, sexo, drogas ni apuestas. Los usuarios **no** interactúan entre sí. Resultado esperado: PEGI 3 / Para todos. |
| Público objetivo | **13 años o más** (13-15, 16-17, 18+). No elijas menores de 13: activaría las reglas de Familias. |
| ¿Atrae a niños? | No. |
| App de noticias / gubernamental / salud / financiera | No. |
| ID de publicidad | **Sí**, se usa para publicidad (AdMob). |

### Seguridad de los datos

¿Recopila o comparte datos? **Sí**, solo a través del SDK de anuncios de Google.

**Datos recopilados y compartidos** (todos para *Publicidad o marketing*, *Estadísticas* y *Prevención de fraude*):
- **Identificadores del dispositivo u otros**: ID de publicidad. Recopilado y compartido.
- **Ubicación aproximada** (deducida de la IP): recopilada y compartida.
- **Actividad en la app**: interacciones con anuncios. Recopilada y compartida.
- **Información y rendimiento de la app**: registros de fallos y diagnóstico. Recopilada.

Para cada uno, marca:
- ¿Es efímero? No.
- ¿Es obligatorio u opcional? Obligatorio. El usuario controla la personalización desde el mensaje de consentimiento.

**Prácticas de seguridad:**
- ¿Los datos se cifran en tránsito? **Sí** (HTTPS).
- ¿Puede el usuario pedir que se borren? **Sí**: *Ajustes > Borrar todos mis datos* o desinstalando la app.

Tareas, ideas, archivos, nombre y foto de perfil **no** se recopilan: se quedan en el teléfono. No los declares.

### Permiso "Acceso a todos los archivos" (MANAGE_EXTERNAL_STORAGE)

Play revisa este permiso a mano. En *Contenido de la app > Permisos de archivos y multimedia* declara:

- **Uso principal:** *Administración de archivos* (gestor de archivos).
- **Justificación sugerida:**
  > Almanth incluye un administrador de archivos completo en la pestaña "Archivos": el usuario explora todo el almacenamiento del teléfono, crea carpetas y archivos de texto, los edita, renombra, mueve entre carpetas, duplica y elimina (con papelera). Esta función principal requiere acceso amplio al almacenamiento compartido, que no se puede lograr con el Storage Access Framework ni con MediaStore porque el usuario gestiona archivos de cualquier tipo en cualquier carpeta.
- Adjunta un **video corto** (YouTube no listado) que muestre: abrir Archivos, conceder el permiso, navegar carpetas, crear, mover y borrar un archivo.

Si Google lo rechaza, la app sigue funcionando sin ese permiso con la carpeta **Privado** (almacenamiento propio de la app). En ese caso puedo quitar el permiso y adaptar la sección de Archivos.

### Alarmas exactas (SCHEDULE_EXACT_ALARM)

En Android 14 o superior, el usuario concede este permiso desde la app. Si Play pregunta, la justificación es:
- Recordatorios de tareas a la hora elegida por el usuario.
- Fin del temporizador de enfoque.

## 5. Ficha de la tienda

**Nombre:** Almanth

**Descripción breve (ES, ≤ 80):**
Organiza tu tiempo, ideas y archivos del teléfono en un solo lugar.

**Descripción breve (EN, ≤ 80):**
Organize your time, ideas and phone files in one place.

**Descripción completa (ES):**
```
Almanth reúne tu día en una sola app: agenda, temporizador de enfoque, ideas, proyectos visuales y un administrador de archivos.

AGENDA Y TAREAS
• Vista semanal con progreso del día.
• Prioridades, duración, categorías y recordatorios.
• Atrasadas y sin fecha siempre a la vista.

ENFOQUE
• Temporizador tipo pomodoro con descansos automáticos.
• Gráfica de tus minutos de concentración de la semana.

IDEAS
• Tarjetas con colores y etiquetas.
• Conviértelas en tareas o en archivos de texto con un toque.

PROYECTOS
• Cada proyecto es una carpeta real de tu teléfono.
• Tablero visual: acomoda notas, carpetas e ideas y conéctalas con líneas.

ARCHIVOS
• Explora el almacenamiento de tu teléfono.
• Crea, edita, renombra, mueve y duplica archivos y carpetas.
• Editor de texto con casillas, viñetas y búsqueda.
• Papelera de 30 días para recuperar lo que borres.

PRIVACIDAD
• Sin cuentas ni servidores: tu contenido se queda en tu teléfono.
• Respaldo y restauración en un archivo.
• Modo claro y oscuro, español e inglés.

Almanth es gratis y muestra un banner discreto. Nunca anuncios de pantalla completa.
```

**Descripción completa (EN):**
```
Almanth brings your day together in one app: agenda, focus timer, ideas, visual projects and a file manager.

AGENDA & TASKS
• Weekly view with daily progress.
• Priorities, duration, categories and reminders.
• Overdue and undated tasks always in sight.

FOCUS
• Pomodoro-style timer with automatic breaks.
• Chart of your weekly focus minutes.

IDEAS
• Cards with colors and tags.
• Turn them into tasks or text files with one tap.

PROJECTS
• Each project is a real folder on your phone.
• Visual board: arrange notes, folders and ideas and connect them with lines.

FILES
• Browse your phone's storage.
• Create, edit, rename, move and duplicate files and folders.
• Text editor with checkboxes, bullets and search.
• 30-day trash to recover what you delete.

PRIVACY
• No accounts, no servers: your content stays on your phone.
• Backup and restore to a file.
• Light and dark mode, English and Spanish.

Almanth is free and shows a discreet banner. Never full-screen ads.
```

- **Categoría:** Productividad.
- **Correo de contacto:** el mismo de `LEGAL_CONFIG`.
- **Gráficos:** usa `store/icon-512.png`, `store/feature-1024x500.png` y las capturas de `store/` (mínimo 2, máximo 8 por idioma).

## 6. app-ads.txt (recomendado por AdMob)

1. Publica en la raíz de **tu sitio web de desarrollador** un archivo `app-ads.txt` con esta línea:
   ```
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```
   (`pub-...` es tu ID de editor de AdMob.)
2. Pon ese mismo sitio web en la ficha de Play.

## 7. Actualizaciones futuras

- Sube `versionCode` (y `versionName`) en `Organiza/app/build.gradle` en cada versión.
- Si cambias los Términos o la Privacidad, sube `TERMS_VERSION` en `legal.js`. La app pedirá aceptarlos de nuevo.
- Firma siempre con la misma llave de subida (`organiza.jks`).

> Los textos legales son una plantilla redactada con cuidado, pero no sustituyen el consejo de un abogado de tu país.

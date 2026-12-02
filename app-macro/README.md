# App Macro

App para Android que toca y desliza la pantalla por ti en cualquier app:
- cada cierto tiempo, con variación aleatoria;
- con eventos al azar (toques, zonas, deslizamientos, pausas);
- o repitiendo los toques que tú grabes.

## Instalar (desde el celular, sin computador)

1. En el celular, abre la página de *Releases* del repositorio en GitHub. Entra en **App Macro (última versión)** y descarga `app-macro.apk`.
2. Ábrelo. Si Android lo pide, permite **instalar apps desconocidas** para tu navegador o gestor de archivos.
3. Abre **App Macro** y pulsa **Abrir ajustes de accesibilidad**. Busca *App Macro* y actívalo.
   - Si sale **"Ajuste restringido"** (Android 13 o más reciente):
     1. Vuelve a la app y pulsa **Abrir info de la app**.
     2. Toca ⋮ arriba a la derecha y elige **Permitir ajustes restringidos**.
     3. Intenta activar el servicio de nuevo.
4. (Opcional) Permite las notificaciones. Así tendrás un botón **Detener** en la barra de notificaciones.

Las versiones nuevas se instalan encima de la anterior y se conservan tus macros.

## Uso

### Macro aleatoria
1. Pulsa **Nueva macro** y deja el modo en **Aleatoria**.
2. Elige **cada cuánto** (en ms; 1000 = 1 segundo) y la **variación aleatoria** (±%).
3. Agrega acciones:
   - **+ Toque:** un punto fijo. Con 500 ms o más es una pulsación larga.
   - **+ Zona:** un punto al azar dentro de un rectángulo.
   - **+ Deslizar:** atajos ↑ ↓ ← → para desplazar listas, videos o páginas, o coordenadas propias.
   - **+ Pausa:** un descanso de duración aleatoria.
   - **● Grabar toques:** haces los gestos en la app real y cada uno queda como acción.
4. La **probabilidad** de cada acción es relativa. Con 3 y 1, la primera sale el 75 % de las veces. Con 0, la acción queda desactivada.

### Macro grabada
1. Elige el modo **Grabada** y pulsa **● Grabar toques en pantalla**.
2. La app se va al fondo y aparece un panel flotante. Abre la app donde quieres grabar.
3. Pulsa **●** en el panel. Toca, mantén y desliza con normalidad: cada gesto se graba con sus tiempos y también llega a la app.
4. Pulsa **■** para terminar. La grabación se guarda y sigues en la misma app. El panel ofrece:
   - **✎ Editar:** abre la app directamente en el editor de esa macro;
   - **▶ Probar:** la reproduce ahí mismo;
   - **● Grabar más:** agrega más gestos;
   - **✕ Cerrar:** quita el panel.

En el editor puedes:
- cambiar la espera de cada paso;
- reordenar los pasos;
- añadir variación aleatoria a los tiempos.

### Variación aleatoria
Cada macro tiene dos variaciones:
- **Tiempo (±%):** cuánto varía la espera entre acciones.
- **Posición (±px):** cuánto se mueve al azar cada toque y deslizamiento. En los deslizamientos varían el inicio y el final.

Así parece un dedo real. Las macros nuevas empiezan con ±15 % y ±8 px.

### Usar una macro
1. Pulsa **▶ Usar** y abre la app donde quieres usarla.
2. En el panel flotante:
   - **▶** empieza;
   - **❚❚** pausa;
   - **✕** cierra el panel (te quedas en la app donde estás).
3. Arrastra el panel desde **⠿** si tapa algo. La macro también toca el panel si está debajo.
4. Mientras el panel está visible, la pantalla no se apaga.

## Limitaciones
- Algunas apps (bancos, juegos con anti-trampas) bloquean o ignoran los toques automáticos. Usar macros en juegos en línea puede ir contra sus reglas.
- Mientras grabas, cada gesto se reproduce un instante después de que levantas el dedo. Los gestos con varios dedos (pellizcar) no se graban.
- La app no "ve" la pantalla: no reacciona a lo que aparece, solo toca donde se le indica.

## Capturas

| Inicio | Editor (aleatoria) | Editor (grabada) |
|---|---|---|
| ![](docs/capturas/lista.png) | ![](docs/capturas/editor_aleatoria.png) | ![](docs/capturas/editor_grabada.png) |

Para generarlas:

```
./gradlew :app:testDebugUnitTest
```

Usan Robolectric y quedan en `app/build/screenshots/`.

## Estructura
- `engine/`: motor en Kotlin puro (intervalos, eventos aleatorios, secuencias, grabación, JSON) con pruebas: `./gradlew :engine:test`.
- `app/`: app Android:
  - servicio de accesibilidad (`service/`);
  - pantallas Compose (`ui/`);
  - guardado de macros (`data/`).
- `debug.keystore`: llave de depuración pública (contraseña `android`). Sirve para que cada APK nuevo se instale encima del anterior.

# App Macro

App para Android que toca y desliza la pantalla por ti en cualquier app:
- cada cierto tiempo, con variación aleatoria;
- con eventos al azar (toques, zonas, deslizamientos, pausas);
- o repitiendo los toques que tú grabes.

## Instalar (desde el celular, sin computador)

1. En el celular, abre la página de *Releases* del repositorio en GitHub. Entra en **App Macro (última versión)** y descarga `app-macro-vX.Y.apk` (el número es la versión, y aparece junto al título dentro de la app). Si el celular ya tiene un APK viejo en Descargas, bórralo antes para no abrir el equivocado.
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
1. Pulsa **Nueva** y deja el modo en **Aleatoria**.
2. Elige **Cada** (en ms; 1000 = 1 segundo) y la variación de **Tiempo** (±%).
3. Agrega acciones con **Agregar**:
   - **Toque:** un punto fijo. Con 400 ms o más es una pulsación larga.
   - **Toque en zona:** un punto al azar dentro de un rectángulo.
   - **Deslizar:** atajos arriba, abajo, izquierda y derecha, o coordenadas propias.
   - **Varios dedos:** deslizar con 2 o 3 dedos a la vez, pellizcar o separar.
   - **Pausa:** un descanso de duración aleatoria.
   - **Grabar:** haces los gestos en la app real y cada uno queda como acción.
4. La probabilidad de cada acción se ajusta con **−** y **+**. Es relativa: con 3 y 1, la primera sale el 75 % de las veces. Con 0, la acción queda desactivada.

### Macro grabada
1. Elige el modo **Grabada** y pulsa **Grabar**.
2. La app se va al fondo y aparece un panel flotante. Abre la app donde quieres grabar.
3. Pulsa el botón rojo de grabar en el panel. Toca, mantén y desliza, también con varios dedos: cada gesto se guarda con sus coordenadas, su recorrido y sus tiempos (los ves como números en el editor), su rastro se dibuja en pantalla y **se pasa a la app** para que reaccione.
   - Marco **rojo**: puedes tocar.
   - Marco **dorado** ("Pasando el gesto a la app · espera"): la app está recibiendo tu gesto; espera a que vuelva el rojo antes de tocar de nuevo.
   - Con **pausa** usas la app con normalidad sin grabar; el tiempo en pausa no cuenta como espera.
4. Pulsa el cuadrado (detener) para terminar. La grabación se guarda y sigues en la misma app. El panel ofrece **Editar**, **Probar**, **Grabar más** y **Cerrar**.

En el editor tocas un paso para cambiar su espera o borrarlo, y lo reordenas con las flechas.

### Grabación simultánea (Shizuku, opcional)
Con Shizuku, tus toques llegan a la app **al instante y con normalidad** mientras App Macro solo los anota. Sin Shizuku se usa la grabación con capa (el gesto llega a la app un instante después).

Requiere Android 11 o más nuevo. Una sola vez:
1. Instala **Shizuku** (botón **Instalar** en App Macro, o desde Google Play).
2. Abre Shizuku y elige **Iniciar mediante depuración inalámbrica**. Sigue sus pasos: activa *Opciones de desarrollador* (toca 7 veces "Número de compilación") y *Depuración inalámbrica*, y empareja con el código que muestra Shizuku en la notificación.
3. Vuelve a App Macro y pulsa **Permitir** en la fila de Shizuku.

Tras **cada reinicio del celular** hay que abrir Shizuku y pulsar **Iniciar** otra vez (ya no hace falta emparejar).

Cuando está activa, la fila dice "Grabación simultánea activa (Shizuku)" y el panel muestra "Grabando (simultáneo)". Los toques sobre el panel flotante no se graban. El rastro dorado debe quedar justo bajo tu dedo; si aparece corrido o en espejo, avísame y copia el registro de diagnóstico.

### Variación aleatoria
Cada macro tiene dos variaciones:
- **Tiempo (±%):** cuánto varía la espera entre acciones.
- **Posición (±px):** cuánto se mueve al azar cada toque y deslizamiento. En los deslizamientos varían el inicio y el final; en los de varios dedos se mueve el gesto completo sin deformarlo.

Las macros nuevas empiezan con ±15 % y ±8 px.

### Usar una macro
1. Pulsa el botón de reproducir de la macro (o **Usar esta macro**) y abre la app donde quieres usarla.
2. En el panel flotante:
   - **Reproducir** empieza;
   - **Pausa** la detiene sin perder dónde iba; **Reproducir** la retoma desde ahí;
   - **Detener** la termina (la próxima vez empieza de cero);
   - **Cerrar** quita el panel (te quedas en la app donde estás).
3. La notificación también tiene **Pausar/Reanudar** y **Detener**.
4. Arrastra el panel desde el asa de la izquierda si tapa algo. La macro también toca el panel si está debajo.
5. Mientras el panel está visible, la pantalla no se apaga.

## Limitaciones
- Algunas apps (bancos, juegos con anti-trampas) bloquean o ignoran los toques automáticos. Usar macros en juegos en línea puede ir contra sus reglas.
- **Al grabar, el gesto llega a la app un instante después** de levantar el dedo (unos 30 ms más lo que dure el gesto). Android no deja que una app vea un toque y a la vez lo deje pasar (salvo con root o con la grabación simultánea de Shizuku, ver arriba). Si tocas mientras el marco está dorado, ese toque llega a la app pero no se graba y puede cortar el gesto anterior.
- Si algo falla, en la app abre el menú de tres puntos, toca **Copiar registro de diagnóstico** y pégalo en tu mensaje.
- Android permite como máximo 10 dedos y 60 segundos por gesto.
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

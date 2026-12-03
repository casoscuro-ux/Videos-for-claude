# Cómo escalar los videos (resumen del chat de Somerton)

Todo lo necesario para hacer el siguiente video sin repetir el chat. El proyecto de referencia es `Video 1/somerton/` (16:9). `Video 2/hikaru/` usa el mismo kit en una versión anterior.

## 1. Entradas por video
1. `Guion_[tema].txt`: solo la locución. Usar la skill de guiones de misterio y true crime.
2. `Audio_Video_N.mp3`: la voz. Copiarla a `public/voz.mp3`, que está en `.gitignore`.
3. `scripts/words.json`: los tiempos de cada palabra, para cortar las escenas en las pausas de la voz.

## 2. Reglas visuales (obligatorias)
1. **Cero escenas vacías.** Toda escena tiene un personaje o unas manos haciendo algo. Un plano de detalle también lleva a alguien: por ejemplo, el reloj con el detective delante.
2. **Ritmo:** 14 escenas por minuto en video largo, que son 101 escenas en 7:14. Se corta en las pausas de la voz, nunca a tiempo fijo. Una subescena (b, c) tiene encuadre y acción propios, no es un zoom de la anterior.
3. **Sombras en dos pasadas** (`Obj`/`Passes`). Primero se dibujan todas las sombras y después los cuerpos, así ninguna sombra pisa el contorno de otro objeto.
4. **Contorno blanco grueso** alrededor del objeto entero (filtro `ol{r}`), no de cada pieza. No poner `edge={…}` a mano.
5. **La luz con la forma de su haz.** `cone` para lámparas y farolas, `quad` para ventanas y persianas, `pt` para el ambiente. Cada emisor lleva su `Halo`. Una sola luz principal por escena.
6. **Vista fija por plano.** El personaje no cambia de vista (front, q, side, back) a mitad de toma.
7. **Animación continua y variada**, nunca en bucle visible: humo, vapor, olas, gaviotas, ventilador, polvo, respiración, parpadeo. Usar `nz()` con una semilla distinta en cada objeto.
8. **Props detallados**, con piezas, brillo y sombra propia: mesas, máquinas, archivadores, maletas…
9. **Capas en orden:** cielo → lejos (parallax) → `under` (decorado plano) → objetos y personajes → primer plano → luz → viñeta. Lo que está detrás de un mostrador va en el prop `behind`.
10. **Transiciones:** ver la tabla de abajo.

    | Transición | Cuándo |
    |---|---|
    | Papel rasgado (`tearR`, `tearL`) | Cambio de lugar o de capítulo |
    | Iris | Entrar en un detalle |
    | Fundido | Paso del tiempo |
    | Corte seco | Entre subescenas |

11. **Texto en pantalla** siempre en español, de 4 palabras como mucho, y sin subtítulos salvo que se pidan.
12. **Ética:** la víctima nunca se muestra con violencia. Un dato dudoso no se pone en pantalla; por ejemplo, el cartel de S60 dice solo "JULIO", sin año.

## 3. Estructura del código
```
src/timeline.json        planos {id, start, dur}, generado desde words.json
src/Main.tsx             TransitionSeries + mapa IN (transición de entrada por plano) + <Audio voz.mp3>
src/transitions.tsx      tear(dir) e iris(x, y)
src/kit/                 paper (Cut, Label, rect), obj (sombras y contorno), light, toon (personajes), props, fonts
src/env/                 escenarios reutilizables: beach, office, table, street, lab, station
src/scenes/s1..s5.tsx    un componente por plano: export const S02b = ...
src/scenes/common.tsx    World, prog, pop, lerp, useCam
src/Thumb.tsx            miniatura de YouTube (composición "Thumb")
```
- **Cámara:** `useCam` usa claves `[frame, x, y, z]`. Para centrar un punto P, cam = P − (960, 540).
- **Personajes:** `LOOKS` en `toon.tsx`, con un color fijo por personaje. Poses con `walkPose`, `seated` y `reclined`. Ojos cerrados con `closed`. Lo que va pegado a la ropa, con `collar`.
- **Duración de las transiciones:** corte 0, fundido 18, iris 22 y rasgado 20 fotogramas. TransitionSeries solapa las escenas, así que cada escena dura `dur + n`.

## 4. Flujo de trabajo y comandos
```
# 1. Revisar escenas sueltas (hoja de contactos en out/sheet.png)
node scripts/stills.mjs Somerton 0.25 <frames…>
python3 scripts/at.py S02b:60          # convierte plano:fotograma local en fotograma global

# 2. Comprobar que no falta ninguna escena (debe imprimir [])
python3 scripts/missing.py

# 3. Render completo: unas 2 h para 13.000 fotogramas, siempre en segundo plano
npx remotion render Somerton out/somerton_v2.mp4 --concurrency=4 --gl=swangle --log=error

# 4. Verificar
ffprobe out/somerton_v2.mp4      # 1920x1080, 30 fps, duración igual a la del audio, pista de audio presente
ffmpeg -i out/somerton_v2.mp4 -vf blackdetect=d=0.5 -an -f null -   # no debe aparecer black_start

# 5. Miniatura
npx remotion still Thumb out/miniatura.png --scale=0.6667 --gl=swangle
```

## 5. Errores que ya pasaron (no repetir)
- **"inputRange must be strictly monotonically increasing":** los tiempos de una escena superan su `d`. Al volver a dividir el timeline, hay que reescribir los tiempos de esas escenas.
- **Cámara apuntando al lado equivocado:** el signo de cam está invertido. Usar cam = P − centro.
- **Objeto pequeño invisible** (el cigarrillo sobre la camisa blanca): moverlo a una zona con contraste.
- **Personaje tapado por un objeto** (el sobre sobre la cara, el empleado delante del mostrador): revisar el orden de capas y el prop `behind`.
- **Escenas vacías por demasiado zoom:** comprobar en la hoja de contactos que siempre se ve a alguien.
- **El vigilante del render tiene un límite de 2 h.** Para un render largo, esperar con `run_in_background` y `timeout` de 7.200.000 ms.

## 6. Entrega
- El MP4 final pesa unos 150 MB. Se entrega por el chat, sin comprimir, y no se sube a git (`out/` está ignorado).
- Al repositorio van el código, el guión y el `.md` de título y miniatura, más los PNG de la miniatura.
- Para el título y la miniatura, seguir la sección 13 de la skill de guiones. Lo que funcionó está en `Video 1/Titulo_Miniatura_Somerton.md`: cara grande, flecha, 2 palabras con una en rojo y fondo oscuro.

## 7. Para el siguiente video (lista corta)
1. Guión con la skill, verificado con `wc -w`, y el audio.
2. Copiar `somerton/` a la carpeta nueva sin `node_modules` ni `out`, y ejecutar `npm i`.
3. Generar `words.json` y `timeline.json` con 14 escenas por minuto, cortadas en las pausas.
4. Reutilizar `kit/` y `env/`. Crear solo los escenarios nuevos.
5. Escribir las escenas por bloques de unos 20, revisar la hoja de contactos de cada bloque y corregir antes de seguir.
6. Comprobar que no falta ninguna escena, lanzar el render en segundo plano, verificar y entregar.
7. Título y miniatura con `Thumb.tsx`, cambiando el sujeto y el detalle. Para primeros planos grandes, dibujar un retrato propio como `Bust`, no escalar el `Toon`. El Toon pierde detalle y sus filtros de contorno y sombra solo existen para r = 3 a 8; un r mayor deja el cuerpo sin contorno y la sombra despegada.

## 8. Shorts 9:16 (Mittens y Ajedrez, proyecto `shorts-ajedrez/`)
Un solo proyecto con varias composiciones (`Mittens`, `Ajedrez`), 1080x1920 a 30 fps, con subtítulos de una palabra abajo.
- **Sin sombras como objetos.** `Obj` ignora `drop`/`cast`: la profundidad sale solo de `Lighting`. Lo pidió el usuario para los shorts.
- **Ritmo:** unas 15 tomas por minuto, cortadas en las pausas de la voz.
- **Archivos por short `<v>`:** `public/<v>.mp3` (ignorado en git), `scripts/words_<v>.json`, `scripts/cues_<v>.txt` (una línea por toma: `ID palabras de inicio`), `src/<v>/timeline.json`, `src/<v>/subs.json` y `src/<v>/scenes.tsx`.
- **Sincronía:** dentro de una escena, `cue('A05', '16')` da el fotograma local en que se dice esa frase. Whisper escribe los números con cifras y a veces cambia nombres ("Levi Rosman"), así que hay que comprobarlo antes de renderizar:
```
python3 scripts/timeline.py scripts/words_<v>.json scripts/cues_<v>.txt src/<v>/timeline.json
python3 scripts/subs.py "../Video N/Guion.txt" scripts/words_<v>.json src/<v>/subs.json
python3 scripts/checkcues.py src/<v>/scenes.tsx scripts/words_<v>.json src/<v>/timeline.json   # debe decir bad 0
node scripts/stills.mjs <Comp> 0.25 <fotogramas…>    # hoja de contactos en out/sheet.png
npx remotion render <Comp> out/<v>.mp4 --concurrency=4 --gl=swangle --log=error
```
- **Kit nuevo:**
  - `kit/cat.tsx`: Mittens (`Cat`, `CatHead`). Otros gatos se hacen con el mismo dibujo y un filtro de color (`Tinted` en `mittens/scenes.tsx`).
  - `kit/boardkit.tsx`: tablero en perspectiva (`mkBoard`, `Pieces`, `Sq`, `BArrow`, `START`).
  - `kit/sets.tsx`: sala de juego (`DenUnder`, `DenTable`, `ChairBack`), escenario, pantalla, teléfono, pata de gato, fuegos artificiales y `Card`.
- **Errores que pasaron:** carteles fuera de cuadro con zoom alto, cabezas cortadas por la cámara y piezas demasiado grandes que se solapaban. Revisar siempre la hoja de contactos antes del render.

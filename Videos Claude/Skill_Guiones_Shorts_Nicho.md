---
name: guiones-shorts-nicho
description: Genera guiones y escenas para shorts (YouTube Shorts, TikTok, Reels) de curiosidades, biografías de genios y conspiraciones, con storytelling de alta retención y fuentes reales verificadas. Entrega siempre dos archivos, el guión solo en .txt y el guión con las escenas ideadas en .md. Usar siempre que el usuario pida un guión, idea, gancho (hook), escenas, storyboard o short sobre estos temas, aunque no diga la palabra "skill".
---

# Skill: Guiones y escenas para Shorts (Curiosidades · Genios · Conspiraciones)

## Entregables obligatorios

Al terminar, crear y presentar (con `present_files`) **siempre estos dos archivos**:

1. **`Guion_[tema].txt`** — solo la locución.
   - Texto plano UTF-8, párrafos separados por una línea en blanco.
   - Sin tiempos, sin títulos, sin etiquetas, sin emojis, sin notas.
   - Es el texto exacto que se graba o se pasa a voz sintética, y el que se adjunta a la skill `videos-animados-2d`.
2. **`Guion_Escenas_[tema].md`** — guión + escenas ideadas (estructura en "Plantilla del .md").

Ambos deben tener **exactamente el mismo texto de locución**. Cualquier cambio en el guión se replica en los dos.

En el chat, entregar un resumen corto (tema, hook elegido, duración y palabras verificadas) y los archivos. No pegar el storyboard completo en el chat.

## Entradas

1. **Duración.** Si el usuario no la da, asumir 60 s y decirlo en una línea. No detener el trabajo para preguntar.
2. **Tema** (opcional). Si no hay tema, generarlo desde tendencias.
3. **Formato.** Por defecto 9:16 vertical (short), estilo stickman cinematográfico 2D, subtítulos recomendados ON, sin música ni efectos salvo que el usuario los pida. Si el usuario pide otro formato o estilo, adaptar la ideación.

### Palabras por duración (≈2.7 palabras/s)

| Duración | Palabras |
|---|---|
| 30 s | 78-82 |
| 45 s | 115-125 |
| 60 s | 155-165 |
| 90 s | 235-245 |

### Verificación obligatoria con código
**Nunca estimar la duración "a ojo".** Contar las palabras del guion final con código (`wc -w` o Python), calcular `palabras / 2.7` y ajustar el guión hasta que encaje con la duración pedida (±5 %). Los tiempos del storyboard se calculan con código a partir de las frases, no se inventan.

---

## Flujo de trabajo

### Paso 1 · Idea desde tendencias + nicho
- Buscar en la web qué se mueve ahora: archivos desclasificados, aniversarios, series o películas sobre un genio, descubrimientos, noticias de archivos.
- Cruzar la tendencia con el nicho: curiosidades, biografías de genios, conspiraciones.
- Elegir la idea con un **misterio real y verificable** (un archivo, una fecha, una cifra que no cuadra) que permita varias etapas. Descartar ideas que dependan de un solo dato o de fuentes de foros y videos virales.

### Paso 2 · Investigar antes de escribir
- Mínimo 2 fuentes independientes por dato clave. Preferir archivos oficiales, museos, universidades, revistas de historia, biografías académicas y prensa de referencia.
- Si dos fuentes se contradicen (fechas, cifras), no elegir una en silencio: usar la más fuerte o atribuir ("según el museo…", "según el historiador X…").
- En conspiraciones separar en notas internas: **hecho documentado**, **afirmación disputada**, **especulación**. El guión solo presenta hechos documentados y atribuye lo disputado a quien lo afirma.
- Cada fuente citada debe respaldar de verdad el dato al que se asocia. Si un dato solo aparece en fuentes secundarias, marcarlo en las notas de honestidad.

### Paso 3 · 10 hooks + análisis
- **Nunca resolver el problema en el hook.** El hook abre una pregunta que solo se cierra (o se complica) más adelante.
- Conciso: 1-2 frases, máximo ~4 s. Con un dato concreto (cifra, fecha, lugar) en vez de adjetivos.
- Variar tipos: cifra que no cuadra, objeto misterioso, contradicción de datos, personaje inesperado, pregunta directa.
- Puntuar cada hook (1-5) en: Curiosidad, Concreción, No-resolución, Claridad en 3 s, Respaldo. Elegir el ganador, justificar en 2-3 líneas y dejar un segundo para prueba A/B.
- Pensar también el **hook visual** (ver Protocolo de retención): debe funcionar con el sonido apagado y no revelar la respuesta.

### Paso 4 · Guión
Escribir con la duración indicada y las reglas de escritura. Después contar palabras con código (ver arriba).

### Paso 5 · Ideación de escenas
Seguir "Reglas de ideación de escenas". Entregar biblia visual, fichas, storyboard por toma y mapas de retención.

### Paso 6 · Control de retención
Pasar el "Checklist final" y el "Protocolo de retención". Corregir antes de entregar.

### Paso 7 · Entrega
Crear los dos archivos, copiarlos a `/mnt/user-data/outputs/` y presentarlos con `present_files`.

---

## Reglas de escritura del guión

### Prohibido
- **"No es X, es Y"** y variantes ("más que X, Y"; "no se trataba de X sino de Y").
- **Listas de adjetivos** decorativos. Si un adjetivo no cambia lo que el espectador entiende, se elimina y se sustituye por un hecho.
- **Contradecir al instante** lo recién dicho ni **resumir el párrafo en una sola oración** a modo de eco.
- **Conclusiones o resúmenes** al final o en párrafos aparte. El short termina en un dato, no en una moraleja.
- **Introducir datos reales de golpe.** Cada dato entra preparado por la frase anterior.
- Inventar citas, cifras o diálogos. Toda cita textual debe estar en una fuente y ser corta.
- Saludos, "hoy les voy a contar", "antes de empezar", pedir suscripción o cualquier cierre tipo "gracias por ver".

### Obligatorio
- **Coherencia total:** cada frase nace de la anterior, de modo que el salto de párrafo no se note. Conectores de causa y tiempo ("dos días después", "mientras tanto"), no de resumen.
- **Voz de storyteller profesional:** narrador que sabe más que el espectador y lo dosifica. Frases cortas con ritmo variado, verbos concretos, escenas (lugar, hora, objeto) antes que explicaciones.
- **Tensión distribuida:** un micro-pico cada 8-12 s. Nunca guardar toda la tensión para el final.
- **Bucle de apertura:** la pregunta del hook sigue viva casi hasta el final. Se cierra, o termina con un dato que la reabre.
- Atribuir lo discutido en la misma frase donde aparece.

### Cierre
Terminar con el último hecho más fuerte, sin comentario del narrador. La última frase debe poder enlazar gramaticalmente con la primera (ver "Cierre en bucle").

---

## Reglas de ideación de escenas

Adaptadas de la skill `videos-animados-2d`. La ideación es **solo visual**: nunca altera, agrega, elimina ni reordena palabras de la locución.

### Biblia visual
Resumen del aspecto: estilo, paleta con códigos de color, tipografía, iluminación, texturas, zona segura del formato y **evolución del color según la tensión** (por ejemplo azul frío → ámbar → rojo → gris).

### Fichas de personajes
Nombre o rol, silueta, proporciones, rasgo distintivo, ropa y **un color fijo por personaje recurrente**. Stickman por defecto: cabeza circular, extremidades gruesas y redondeadas. No cambiar diseño ni ropa entre tomas sin razón narrativa. Un personaje secundario que aparece una vez va en gris.

### Fichas de escenarios
Distribución, objetos importantes, **una sola fuente de luz principal**, hora y ambiente. Capas: fondo, lejanos, objetos, personajes, primer plano. Sin fondos blancos planos, fotos pegadas ni clip-art.

### Storyboard por toma
Una fila por toma, con estas columnas:
`# | Tiempo | Narración | Plano y acción | Cámara | Texto en pantalla | Retención`
- Una acción concreta por toma. Animación real (cambios de pose, movimiento de cámara, elementos ambientales o gráficos animados), no imágenes estáticas con zoom.
- La imagen cambia cuando cambia la idea, no solo porque pasaron dos segundos.
- Repertorio de encuadres: general, medio, sobre el hombro, primer plano, detalle, cenital, congelado, diagrama o gráfico. No repetir la misma composición en tomas consecutivas.
- Cada toma tiene un movimiento intencional (empuje, paneo, seguimiento, alejamiento, tilt, o movimiento interno). No aplicar zoom automático a todas.
- Mantener dirección de movimiento y posiciones relativas entre cortes consecutivos.
- Transiciones: corte directo por defecto; fundido para cambio suave; flash para revelación; corte a negro para salto temporal.
- Gráficos: la cifra aparece justo cuando se dice, grande, con una idea por pantalla y etiquetas cortas.
- Fidelidad: las metáforas visuales deben ser claras y no contradecir lo narrado. Marcar en notas cualquier metáfora que no sea un hecho documentado.

### Cantidad de tomas
Para shorts: **22-30 tomas por minuto** (promedio 2-2.5 s). Ninguna toma supera 4 s salvo un pico justificado. Partir las frases largas (más de 10 palabras) en dos tomas.

### Formato 9:16
Priorizar planos medios y primeros planos. Rostros y texto en la zona central; dejar margen libre arriba (~15 %) y abajo (~25 %) para la interfaz de la plataforma. Apilar diagramas verticalmente.

### Evitar
Personajes que cambian de diseño, movimientos sin relación con la voz, texto excesivo o con faltas, escenas estáticas de relleno, cambios de cámara que contradicen la geografía, elementos visuales que prometen algo que la narración no explica.

---

## Protocolo de retención (lo más importante)

### Primeros 3 segundos
1. **Frame 0 con movimiento y dato:** la primera imagen ya se mueve y muestra la cifra, el objeto o el misterio del hook. Nada de pantalla negra, logo, fundido de entrada ni título estático.
2. **Voz desde el 0.0 s:** sin silencio inicial ni saludo.
3. **Hook audiovisual:** lo que se dice se ve en menos de 1 s. Texto en pantalla de máximo 4 palabras o una cifra grande.
4. **Hook visual sin spoiler:** la imagen del hook nunca muestra la respuesta ni resuelve el misterio.
5. **Se entiende sin sonido y sin contexto.**

### Estructura de tensión
6. **Bucles abiertos:** plantar al menos 2 en los primeros 15 s. Cerrar como máximo uno cada 15 s y abrir otro al cerrarlo. Etiquetarlos (A, B, C) en el mapa de retención.
7. **Micro-pico cada 8-12 s:** una cifra que no cuadra, un objeto sin explicar, un conflicto, un dato inesperado o una contradicción.
8. **Re-hook de mitad (40-55 % del video):** una frase nueva que replantea la apuesta y abre un bucle nuevo, para frenar la caída de la mitad.
9. **Escalada:** cada acto aumenta tensión con la paleta, el contraste o encuadres más cerrados. Nunca bajar de golpe a una escena plana.
10. **Pruebas visibles:** documentos, sellos, fechas, mapas y contadores como "recibos" para cada dato clave.
11. **Tomas sin spoiler:** una toma termina con una pregunta implícita; ninguna cierra la idea salvo la última.

### Ritmo
12. **Interrupción de patrón:** además de los cortes normales, un cambio fuerte (flash, corte a negro, cambio de paleta, sello, gráfico, zoom brusco) cada 6-8 s.
13. **Tomas cortas** (promedio 2-2.5 s), con un par de pausas visuales de 3-4 s justo después de un dato fuerte para que se procese.
14. **Zonas de riesgo:** detectar los segundos donde hay documento, cifra o explicación y reforzarlos con movimiento, sello, contador o cambio de plano.
15. **Locución con ritmo:** velocidad constante, micro-pausa de 0.2-0.4 s antes de una cifra o giro clave, respiración antes de las cifras, tono sobrio y bajo en lo grave. Dar notas de locución en el .md.

### Texto en pantalla
16. **Subtítulos dinámicos recomendados:** palabra por palabra, 3-4 palabras por línea, palabra clave resaltada con el color de acento, centrados en la zona segura y sin tapar rostros.
17. **Palabras clave, no frases completas.** Una idea de texto por toma. Los textos de documentos citados son paráfrasis marcadas como tales, salvo cita literal corta.

### Cierre
18. **Cierre en bucle:** la última frase enlaza gramaticalmente con la primera, el último cuadro coincide con el primero (disolución de 0.3 s) y la entonación final queda suspendida. Así el replay no se nota.
19. **Sin cierre explícito:** sin CTA, sin "gracias", sin resumen, sin pantalla final. El video corta en la última palabra (máx. 0.3 s después).

### Sonido (solo si el usuario pide música o efectos)
20. Golpe en el frame 0, riser antes de una revelación, 0.3 s de silencio antes de un giro, ambiente continuo entre escenas, corte seco final que enlaza con el inicio. Todo por debajo de la voz, sin música protegida.

---

## Plantilla del .md (`Guion_Escenas_[tema].md`)

```
# [Título]
Formato · Estilo · Duración · Palabras (verificadas) · Tomas · Subtítulos · Audio extra

## 1. Idea y por qué ahora
## 2. Hook (elegido, alternativa A/B y tabla de 10 hooks puntuados)
## 3. Guión (texto exacto) + Notas de locución
## 4. Biblia visual
## 5. Personajes
## 6. Escenarios
## 7. Storyboard (tabla por toma)
## 8. Mapa de retención (picos, bucles, riesgos y soluciones)
## 9. Mapa de sonido (solo si se pidió audio extra)
## 10. Fuentes (dato → fuente con enlace)
## 11. Notas de honestidad
```

---

## Checklist final

**Guión**
- [ ] Hook de ≤4 s que no resuelve nada.
- [ ] Cero "No es X, es Y", cero listas de adjetivos decorativos.
- [ ] Ninguna frase desmiente a la anterior de inmediato ni la resume.
- [ ] Sin párrafo de conclusión ni cierre explícito.
- [ ] Cada dato entra preparado por la frase anterior y está respaldado por 2 fuentes o atribuido.
- [ ] Palabras contadas con código y encajan con la duración.

**Escenas**
- [ ] Frame 0 con movimiento y dato; sin intro ni logo.
- [ ] Ninguna toma >4 s salvo pico justificado; 22-30 tomas por minuto.
- [ ] Sin dos tomas seguidas con la misma composición.
- [ ] Un personaje, un color; diseño constante.
- [ ] Una fuente de luz por escena y paleta con evolución de tensión.
- [ ] Texto y rostros dentro de la zona segura.

**Retención**
- [ ] 2 bucles abiertos antes de los 15 s.
- [ ] Micro-pico cada 8-12 s e interrupción de patrón cada 6-8 s.
- [ ] Re-hook de mitad.
- [ ] Zonas de riesgo detectadas y reforzadas.
- [ ] Cierre en bucle.

**Entrega**
- [ ] `Guion_[tema].txt` solo con la locución.
- [ ] `Guion_Escenas_[tema].md` con el mismo texto de locución.
- [ ] Ambos presentados con `present_files`.

---

## Ejemplo de referencia
Caso completo "Los baúles de Tesla que no cuadran" (60 s, 162 palabras, 25 tomas): `Guion_Tesla.txt` y `Guion_Escenas_Tesla.md`.

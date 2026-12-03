---
name: guiones-misterio-true-crime
description: Genera guiones y escenas de misterio y true crime narrado para YouTube, en formato Short (9:16, 30-90 s) y en video largo (16:9, 5-30 min), con storytelling de alta retención, rigor documental y fuentes reales verificadas. Entrega siempre dos archivos, el guión solo en .txt y el guión con las escenas ideadas en .md. Usar siempre que el usuario pida un guión, idea, caso, gancho (hook), capítulos, escenas, storyboard, serie, short o video largo sobre crímenes, desapariciones, casos sin resolver, errores judiciales, fraudes, misterios de archivo o historias inexplicables, y también cuando pida el título, la miniatura, la portada o el empaquetado (CTR) de un video de ese nicho, aunque no diga la palabra "skill".
---

# Skill: Guiones y escenas de Misterio y True Crime (Shorts y videos largos)

## 0. Cómo usar esta skill

1. Detectar el **modo**: Short (hasta 90 s) o Largo (5 min en adelante). Si no lo dice, asumir Short de 60 s y decirlo en una línea. Si pide "video largo" sin duración, asumir 10 min y decirlo.
2. Aplicar las secciones comunes (1 a 5) y después **solo** las reglas del modo elegido (6 = Short, 7 = Largo).
3. Diseñar siempre el **paquete de clic** (título + miniatura/portada + hook) con la sección 13, en Short y en Largo.
4. Pasar el checklist (sección 11) y entregar.

No detener el trabajo para preguntar: asumir, declarar la suposición en una línea y avanzar.

---

## 1. Entregables obligatorios

Al terminar, crear y presentar (con `present_files`) **siempre estos dos archivos**:

1. **`Guion_[tema].txt`** — solo la locución.
   - Texto plano UTF-8, párrafos separados por una línea en blanco.
   - Sin tiempos, sin títulos, sin etiquetas, sin emojis, sin notas. En largos, los capítulos se separan solo con una línea en blanco (los títulos de capítulo viven en el .md).
   - Es el texto exacto que se graba o se pasa a voz sintética, y el que se adjunta a la skill `videos-animados-2d`.
2. **`Guion_Escenas_[tema].md`** — guión + escenas ideadas (estructura en la sección 9).

Ambos deben tener **exactamente el mismo texto de locución**. Cualquier cambio en el guión se replica en los dos.

En el chat, entregar un resumen corto (caso, hook elegido, duración, palabras verificadas, título y miniatura propuestos) y los archivos. No pegar el storyboard completo en el chat.

---

## 2. Entradas

1. **Modo y duración** (ver sección 0).
2. **Tema o caso** (opcional). Si no hay, generarlo desde tendencias y el banco de ideas (sección 8).
3. **Idioma y voz.** Por defecto español neutro, narrador sobrio, en pasado y presente histórico.
4. **Formato visual.** Short: 9:16, estilo 2D cinematográfico oscuro (stickman), subtítulos ON. Largo: 16:9, mismo estilo más mapas, documentos, líneas de tiempo y reconstrucciones en sombra. Sin música ni efectos salvo que el usuario los pida. Si pide otro estilo, adaptar solo la ideación.

### Palabras por duración

| Modo | Velocidad | Duración | Palabras |
|---|---|---|---|
| Short | 2.7 pal/s | 30 s | 78-82 |
| Short | 2.7 pal/s | 60 s | 155-165 |
| Short | 2.7 pal/s | 90 s | 235-245 |
| Largo | 2.5 pal/s | 5 min | 730-770 |
| Largo | 2.5 pal/s | 8 min | 1160-1240 |
| Largo | 2.5 pal/s | 10 min | 1450-1550 |
| Largo | 2.5 pal/s | 15 min | 2180-2320 |
| Largo | 2.5 pal/s | 20 min | 2900-3100 |
| Largo | 2.5 pal/s | 30 min | 4350-4650 |

El largo es más lento porque el narrador de true crime respira, hace pausas y deja pesar los datos.

### Verificación obligatoria con código
**Nunca estimar la duración "a ojo".** Contar las palabras del guion final con código (`wc -w` o Python), calcular `palabras / velocidad` y ajustar hasta que encaje (±5 %). En largos, contar también **por capítulo** y reportar la tabla capítulo → palabras → minutos. Los tiempos del storyboard se calculan con código a partir de las frases, no se inventan.

---

## 3. Flujo de trabajo

### Paso 1 · Elegir el caso (tendencia + nicho)
- Buscar en la web qué se mueve ahora: aniversarios, juicios y apelaciones, archivos desclasificados, nuevos análisis de ADN o genealogía forense, documentales y series recientes, hallazgos, casos reabiertos.
- Cruzar la tendencia con el nicho (sección 8) y elegir un caso con **un misterio real y verificable** (un expediente, una hora que no cuadra, una cifra, un objeto) que permita varias etapas. Descartar casos que dependan de un solo dato, de foros o de videos virales.
- Preferir casos con **documentación pública sólida**: sentencias, expedientes, archivos oficiales, prensa de referencia. Evitar casos recientes con personas vivas sin condena firme.

### Paso 2 · Investigar antes de escribir
- Mínimo 2 fuentes independientes por dato clave. Preferir archivos oficiales, sentencias, hemerotecas de prensa de referencia, universidades, museos, biografías y libros académicos o periodísticos serios.
- Si dos fuentes se contradicen (fechas, cifras, nombres), no elegir una en silencio: usar la más fuerte o atribuir ("según la sentencia…", "según el diario X…").
- Mantener una **ficha de caso** (sección 9, bloque 10) con tres columnas separadas: **hecho documentado**, **afirmación disputada** (con quién la afirma) y **especulación**. El guión solo presenta hechos documentados y atribuye lo disputado a quien lo afirma. La especulación solo entra marcada como tal y nunca apunta a una persona concreta sin sentencia.
- Cada fuente citada debe respaldar de verdad el dato al que se asocia. Si un dato solo aparece en fuentes secundarias, marcarlo en las notas de honestidad.

### Paso 3 · 10 hooks + análisis
- **Nunca resolver el problema en el hook.** Abre una pregunta que solo se cierra (o se complica) más adelante.
- Short: 1-2 frases, máximo ~4 s. Largo: *cold open* de 15-30 s (ver sección 7.2).
- Con un dato concreto (cifra, fecha, lugar, objeto) en vez de adjetivos.
- Variar tipos: cifra que no cuadra, objeto o prueba sin explicar, contradicción entre versiones, personaje inesperado, hora imposible, pregunta directa.
- Puntuar cada hook (1-5) en: Curiosidad, Concreción, No-resolución, Claridad en 3 s, Respaldo. Elegir el ganador, justificar en 2-3 líneas y dejar un segundo para prueba A/B.
- Pensar también el **hook visual**: debe funcionar con el sonido apagado y no revelar la respuesta.
- Definir el **paquete de clic** (título + miniatura o portada, sección 13) a partir de la misma pregunta maestra del hook. Los tres deben prometer lo mismo y el guión debe cumplirlo.

### Paso 4 · Guión
Escribir con la duración indicada y las reglas de escritura (sección 5) y de estructura del modo (6 o 7). Después contar palabras con código.

### Paso 5 · Ideación de escenas
Seguir la sección 6.3 (Short) o 7.5 (Largo). Entregar biblia visual, fichas, storyboard por toma y mapa de retención.

### Paso 6 · Control de retención y ética
Pasar el protocolo de retención (sección 4), la lista ética (sección 10) y el checklist. Corregir antes de entregar.

### Paso 7 · Entrega
Crear los dos archivos, copiarlos a `/mnt/user-data/outputs/` y presentarlos con `present_files`.

---

## 4. Protocolo de retención (común)

### Apertura
1. **Frame 0 con movimiento y dato:** la primera imagen ya se mueve y muestra la cifra, el objeto o el misterio del hook. Nada de pantalla negra, logo, fundido de entrada ni título estático.
2. **Voz desde el 0.0 s:** sin silencio inicial ni saludo.
3. **Lo que se dice se ve en menos de 1 s.** Texto en pantalla de máximo 4 palabras o una cifra grande.
4. **Hook visual sin spoiler:** nunca muestra la respuesta ni resuelve el misterio.
5. **Se entiende sin sonido y sin contexto.**

### Tensión
6. **Bucles abiertos** etiquetados A, B, C en el mapa de retención. Se abren varios al inicio y se cierra como máximo uno cada vez, abriendo otro al cerrarlo.
7. **Micro-picos:** una cifra que no cuadra, un objeto sin explicar, un conflicto, un dato inesperado o una contradicción.
8. **Re-hook de mitad** (40-55 %): una frase nueva que replantea la apuesta y abre un bucle nuevo.
9. **Escalada:** cada acto aumenta tensión con paleta, contraste o encuadres más cerrados. Nunca bajar de golpe a una escena plana.
10. **Pruebas visibles:** documentos, sellos, fechas, mapas, planos y contadores como "recibos" de cada dato clave.
11. **Tomas sin spoiler:** una toma termina con una pregunta implícita; ninguna cierra la idea salvo la última.

### Ritmo y texto
12. **Interrupción de patrón** (flash, corte a negro, cambio de paleta, sello, gráfico, zoom brusco) con la frecuencia del modo.
13. **Zonas de riesgo:** detectar los segundos donde hay documento, cifra o explicación y reforzarlos con movimiento, sello, contador o cambio de plano.
14. **Locución con ritmo:** velocidad constante, micro-pausa de 0.2-0.4 s antes de una cifra o giro clave, tono sobrio y grave, sin dramatizar de más. Dar notas de locución en el .md.
15. **Subtítulos dinámicos** (obligatorios en Short, recomendados en Largo): 3-4 palabras por línea, palabra clave resaltada con el color de acento, centrados y sin tapar rostros. Palabras clave, no frases completas; los textos de documentos citados son paráfrasis marcadas como tales, salvo cita literal corta.

### Sonido (solo si el usuario pide música o efectos)
16. Golpe en el frame 0, riser antes de una revelación, 0.3 s de silencio antes de un giro, ambiente continuo entre escenas, corte seco final. Todo por debajo de la voz, sin música protegida.

---

## 5. Reglas de escritura del guión (comunes)

### Prohibido
- **"No es X, es Y"** y variantes ("más que X, Y"; "no se trataba de X sino de Y").
- **Listas de adjetivos** decorativos. Si un adjetivo no cambia lo que el espectador entiende, se elimina y se sustituye por un hecho.
- **Contradecir al instante** lo recién dicho ni **resumir el párrafo en una sola oración** a modo de eco.
- **Introducir datos reales de golpe.** Cada dato entra preparado por la frase anterior.
- **Inventar** citas, cifras, diálogos, pensamientos de la víctima o del agresor. Toda cita textual debe estar en una fuente y ser corta. Las reconstrucciones se narran como "según el expediente…", nunca como escena imaginada presentada como hecho.
- **Veredictos propios.** El narrador no declara culpable a nadie. Usa "acusado", "condenado por…", "según la fiscalía…", "la defensa sostuvo…".
- Saludos, "hoy les voy a contar", "antes de empezar", pedir suscripción, "gracias por ver" o cualquier CTA dentro de la locución (el CTA va en la descripción o el comentario fijado).
- Lenguaje de shock gratuito ("horrible", "macabro", "escalofriante") y detalles gráficos innecesarios.

### Obligatorio
- **Coherencia total:** cada frase nace de la anterior, de modo que el salto de párrafo no se note. Conectores de causa y tiempo ("dos días después", "mientras tanto", "esa misma noche"), no de resumen.
- **Voz de storyteller profesional:** narrador que sabe más que el espectador y lo dosifica. Frases cortas con ritmo variado, verbos concretos, escenas (lugar, hora, objeto) antes que explicaciones.
- **Humanizar:** en cada caso, dar a la víctima nombre, oficio o un detalle de vida real documentado antes del crimen. La víctima no es solo el dato del caso.
- **Atribuir** lo discutido en la misma frase donde aparece.
- **Cronología clara:** fecha y lugar cuando entra cada bloque nuevo, para que el espectador nunca se pierda.

---

## 6. Modo SHORT (9:16, 30-90 s)

### 6.1 Estructura
- Hook (≤4 s) → contexto mínimo (una escena concreta) → 2 giros → último hecho fuerte.
- **Tensión distribuida:** micro-pico cada 8-12 s. Nunca guardar toda la tensión para el final.
- **Bucles:** al menos 2 abiertos en los primeros 15 s; cerrar como máximo uno cada 15 s.
- **Interrupción de patrón** cada 6-8 s.
- **Re-hook** a mitad (40-55 %).

### 6.2 Cierre
Terminar con el último hecho más fuerte, sin comentario del narrador, sin moraleja ni resumen. La última frase enlaza gramaticalmente con la primera, el último cuadro coincide con el primero (disolución de 0.3 s) y la entonación queda suspendida. El video corta en la última palabra (máx. 0.3 s después).

### 6.3 Ideación de escenas (Short)
La ideación es **solo visual**: nunca altera, agrega, elimina ni reordena palabras de la locución.

- **Biblia visual:** estilo, paleta con códigos de color, tipografía, iluminación, texturas, zona segura y **evolución del color según la tensión** (por ejemplo azul frío → ámbar → rojo → gris).
- **Fichas de personajes:** nombre o rol, silueta, proporciones, rasgo distintivo, ropa y **un color fijo por personaje recurrente**. Stickman por defecto: cabeza circular, extremidades gruesas y redondeadas. Un personaje secundario que aparece una vez va en gris. En casos reales, las víctimas se representan siempre con respeto: siluetas, sin violencia explícita en pantalla.
- **Fichas de escenarios:** distribución, objetos importantes, **una sola fuente de luz principal**, hora y ambiente. Capas: fondo, lejanos, objetos, personajes, primer plano. Sin fondos blancos planos, fotos pegadas ni clip-art.
- **Storyboard por toma**, una fila por toma: `# | Tiempo | Narración | Plano y acción | Cámara | Texto en pantalla | Retención`.
  - Una acción concreta por toma. Animación real, no imágenes estáticas con zoom.
  - La imagen cambia cuando cambia la idea, no solo porque pasaron dos segundos.
  - Encuadres: general, medio, sobre el hombro, primer plano, detalle, cenital, congelado, diagrama o gráfico. No repetir composición en tomas consecutivas.
  - Cada toma tiene un movimiento intencional (empuje, paneo, seguimiento, alejamiento, tilt o movimiento interno).
  - Mantener dirección de movimiento y posiciones relativas entre cortes.
  - Transiciones: corte directo por defecto; fundido para cambio suave; flash para revelación; corte a negro para salto temporal.
  - Gráficos: la cifra aparece justo cuando se dice, grande, una idea por pantalla.
  - Las metáforas visuales no deben contradecir lo narrado. Marcar en notas cualquier metáfora que no sea un hecho documentado.
- **Cantidad:** 22-30 tomas por minuto (promedio 2-2.5 s). Ninguna toma supera 4 s salvo un pico justificado. Partir frases de más de 10 palabras en dos tomas.
- **Formato 9:16:** planos medios y primeros planos; rostros y texto al centro; margen libre arriba (~15 %) y abajo (~25 %); diagramas apilados verticalmente.
- **Evitar:** personajes que cambian de diseño, movimientos sin relación con la voz, texto excesivo o con faltas, escenas estáticas de relleno, cambios de cámara que contradicen la geografía, imágenes que prometen algo que la narración no explica.

---

## 7. Modo LARGO (16:9, 5-30 min)

### 7.1 Principio rector
Un video largo es una **cadena de capítulos de 2-4 minutos**, cada uno con su mini-pregunta y su mini-giro, colgados de **una pregunta maestra** (el misterio central) que se mantiene viva hasta el 85-90 % del video. Si un capítulo no abre ni cierra nada, se corta o se fusiona.

### 7.2 Cold open (0:00-0:30)
- Empieza en el momento más intrigante y concreto del caso (una hora, un objeto, una llamada, un hallazgo), no en el principio cronológico.
- Contiene el **hook** y plantea la **pregunta maestra** de forma implícita. Abre **3 bucles** (A, B, C) antes del minuto 1.
- Termina en un punto suspendido y **salta a la cronología** con una fecha y un lugar. Nada de presentación del canal ni de "en este video veremos".

### 7.3 Arquitectura en actos

| Bloque | % del video | Función |
|---|---|---|
| Cold open | 0-3 % | Hook, pregunta maestra, 3 bucles abiertos |
| Acto I · La persona y el lugar | 3-18 % | Humanizar a la víctima, ambiente, rutina; el hecho que rompe la rutina |
| Acto II · El hecho y la investigación | 18-50 % | Qué se encontró, primeras hipótesis, primeros errores o contradicciones |
| Re-hook de mitad | 45-55 % | Dato nuevo que desmonta la versión que el espectador ya creía; abre bucle nuevo |
| Acto III · El giro | 50-80 % | Pruebas nuevas, segundo sospechoso o segunda lectura, juicio o archivo |
| Acto IV · Lo que sigue sin cuadrar | 80-95 % | Cierre de la pregunta maestra o su reapertura; versión de cada parte, atribuida |
| Cierre | 95-100 % | Estado actual del caso (último hecho fuerte), sin moraleja |

Los porcentajes son guía. Para 5-8 min se funden los actos I y II. Para 20-30 min se subdividen en más capítulos o se usa estructura de serie (sección 7.8).

### 7.4 Reglas de ritmo del largo
- **Micro-pico cada 20-30 s** (cifra que no cuadra, objeto sin explicar, contradicción, dato inesperado).
- **Re-hook al final de cada capítulo** (cada 3-4 min): una frase que deja una pregunta nueva abierta. No es un resumen ni un "ahora veremos".
- **Interrupción de patrón visual** cada 8-12 s.
- **Tensión en olas:** tras un pico fuerte, bajar a una escena de información o contexto (30-60 s) y volver a subir. Nunca mantener intensidad máxima constante.
- **Nunca dos capítulos consecutivos con la misma estructura** (por ejemplo, ambos terminan con un descubrimiento). Alternar: hallazgo, contradicción, testimonio, documento, giro.
- **Bucles:** el maestro (el misterio central) se cierra o se reabre después del 85 %. Los de capítulo se cierran dentro del capítulo siguiente.
- **Zonas de riesgo del largo:** listados de fechas, explicaciones procesales y descripciones de lugares. Reforzar con mapa animado, línea de tiempo o documento con sello.
- **Reorientación:** cada vez que entra un personaje, fecha o lugar nuevo, una frase de anclaje (quién es, cuándo, dónde) para que el espectador no se pierda.

### 7.5 Ideación de escenas (Largo)
Misma base que la sección 6.3, con estos cambios:
- **Cantidad:** 12-18 tomas por minuto (promedio 3.5-5 s). Ninguna toma supera 8 s salvo pico justificado (un documento que se lee, un plano de la casa).
- **Formato 16:9:** composición con regla de tercios, zona segura central para texto, rótulos en el tercio inferior.
- **Repertorio visual ampliado:** mapas animados con ruta, planos de planta, línea de tiempo con contador de horas, documentos con sello y subrayado, tablero de pruebas con hilos, siluetas y sombras para reconstrucciones, clima y hora como ambiente.
- **Tarjetas de capítulo** de 2-3 s con título en pantalla (no narrado). Sus títulos son preguntas o fechas, nunca spoilers.
- **Paleta por acto:** definir un color de acento por acto (por ejemplo, frío para Acto I, ámbar para II, rojo contenido para III, gris para IV).
- **Storyboard por capítulo:** una tabla por capítulo, con las mismas columnas del Short más la columna `Capítulo`. Para videos de 20 min o más, detallar toma a toma solo el cold open, el re-hook de mitad y los dos últimos capítulos; el resto en bloques de escena (una fila por 15-30 s) con instrucciones de ritmo.
- **Variedad de tomas:** no repetir la misma composición en más de 2 tomas seguidas; cada 60-90 s, una toma de "respiro" visual (paisaje, objeto, plano detalle).

### 7.6 Cierre del largo
- Terminar con el **estado actual del caso** como dato (sentencia, caso abierto, última novedad, objeto que sigue sin aparecer), sin comentario del narrador.
- Cierre en bucle opcional: la última frase puede enlazar con la primera si el cold open lo permite.
- Sin resumen, sin moraleja, sin CTA en la locución. Si el canal quiere cierre con recomendación de otro video, va como pantalla final del editor, no en el guión.

### 7.7 Paquete de título y miniatura
Aplicar la **sección 13** completa. En largos, la promesa del título y la miniatura se cumple antes del minuto 3 o 4 como máximo, y el elemento clave de la miniatura aparece o se explica en el video.

### 7.8 Series y videos muy largos (20-60 min)
- **Capítulos numerados** (Parte 1, 2, 3) con cliffhanger de capítulo cerrado al final de cada uno.
- **Formato "ventana de sueño" (30-60 min):** compilación de 3-5 casos con un hilo temático común (mismo lugar, década o tipo de pista), narración más lenta (2.2-2.4 pal/s), tono más sereno y menos picos. Mantener un bucle maestro por caso.
- **Recap integrado:** al inicio de la Parte 2 o 3, una recapitulación de 20-30 s en forma de nuevo dato, no de resumen plano.

### 7.9 Del largo a los Shorts
Al terminar el largo, proponer en el .md **3-5 cortes para Shorts**: cada uno es un capítulo, un giro o un dato que se sostiene solo. Indicar minutaje del largo, hook propio de 4 s y cierre en bucle. Cada Short remite al largo sin decirlo en la locución (con el enlace o el comentario fijado).

---

## 8. Banco de ideas

### 8.1 Subnichos (elegir uno y mantenerlo en el canal)
- **Desapariciones documentadas** (personas, aviones, barcos, expediciones).
- **Crímenes sin resolver** con expediente público.
- **Errores judiciales y condenas revocadas.**
- **Estafas y fraudes famosos** (identidades falsas, esquemas Ponzi, falsificaciones).
- **Misterios históricos de archivo** (siglos XIX-XX, cables, expedientes desclasificados).
- **Casos cerrados con un detalle que no cuadra.**
- **Casos de un país o región concretos** (útil para diferenciarse por idioma y localía).
- **Misterios no criminales** (fenómenos inexplicados con documentación oficial, accidentes con causa disputada).

### 8.2 Formatos de guión para video largo
1. **Caso profundo** (10-25 min): un caso, estructura en actos (sección 7.3).
2. **Hora por hora:** el día del suceso contado por horas, con contador en pantalla y una pista nueva por hora.
3. **Dos versiones:** el mismo hecho contado primero por una parte y luego por la otra, atribuidas, con el dato que no encaja con ninguna.
4. **Las X pistas que no cuadran:** cada pista es un capítulo con su mini-giro; cerrar con la pista más fuerte.
5. **El expediente:** guion apoyado en documentos (informes, cartas, telegramas, declaraciones), con la reconstrucción visual de cada uno.
6. **El detalle que lo cambió todo:** un solo objeto, huella o testigo que cambió el rumbo del caso; el video se estructura en torno a él.
7. **Qué pasó después:** seguimiento de un caso famoso (apelaciones, nuevos análisis, hallazgos).
8. **Línea de tiempo de un fraude:** cómo creció, quién lo vio venir, cuándo cayó.
9. **Compilación temática** (30-60 min): 3-5 casos unidos por un hilo.
10. **Serie en partes:** casos que no caben en 25 min.

### 8.3 Ganchos que funcionan en el nicho
- La hora o la fecha que no puede ser.
- El objeto que apareció donde no debía.
- La declaración que cambió entre el primer y el tercer día.
- El detalle que ninguna investigación pudo explicar.
- La persona que estuvo ahí y nadie preguntó.
- El expediente que lleva años cerrado y acaba de reabrirse.

### 8.4 Fuentes por tipo
Sentencias y expedientes judiciales, archivos nacionales y de la policía, hemerotecas de prensa de referencia, archivos desclasificados, libros de periodistas de investigación, entrevistas verificables con protagonistas, informes oficiales de accidentes y comisiones, artículos académicos de historia y criminología.

---

## 9. Plantilla del .md (`Guion_Escenas_[tema].md`)

```
# [Título]
Modo · Formato · Estilo · Duración · Palabras (verificadas) · Tomas · Subtítulos · Audio extra

## 1. Idea y por qué ahora
## 2. Hook (elegido, alternativa A/B y tabla de 10 hooks puntuados)
## 3. Paquete de clic: título y miniatura/portada (Short y Largo, sección 13)
## 4. Guión (texto exacto) + Notas de locución
   (largos: tabla capítulo → palabras → minutos)
## 5. Biblia visual
## 6. Personajes
## 7. Escenarios
## 8. Storyboard (tabla por toma; en largos, una tabla por capítulo)
## 9. Mapa de retención (picos, bucles A/B/C, re-hooks, riesgos y soluciones)
## 10. Ficha del caso (hecho documentado / afirmación disputada / especulación; línea temporal)
## 11. Mapa de sonido (solo si se pidió audio extra)
## 12. Cortes para Shorts (solo largos)
## 13. Fuentes (dato → fuente con enlace)
## 14. Notas de honestidad
```

---

## 10. Ética y seguridad del contenido (obligatorio en este nicho)

1. **Presunción de inocencia.** Quien no tiene condena firme es "sospechoso", "investigado" o "acusado", nunca culpable.
2. **Personas vivas.** No sugerir culpabilidad de personas vivas sin sentencia. Atribuir siempre la acusación a quien la hace.
3. **Menores.** No nombrar a menores víctimas ni a menores implicados; hablar de "una niña de 12 años", "un adolescente".
4. **Familias de las víctimas.** Evitar detalles innecesarios sobre la muerte; no inventar sus reacciones. Priorizar la persona, no el cuerpo.
5. **Sin detalles gráficos.** Ni en la narración ni en la imagen (sin sangre, cuerpos, violencia explícita). Siluetas, sombras, objetos y documentos.
6. **Lenguaje compatible con la monetización.** Usar eufemismos neutros ("murió", "perdió la vida", "se quitó la vida" solo cuando es un hecho documentado). Evitar describir métodos de autolesión y de crímenes de forma replicable.
7. **Cero instrucciones.** No explicar cómo se comete un delito, cómo se evade a la justicia o cómo se fabrica un arma o sustancia.
8. **Honestidad sobre lo desconocido.** Cuando algo no se sabe, decirlo. Las hipótesis se presentan como hipótesis y atribuidas.
9. **Derechos de imagen y material.** Sin fotos de víctimas o sospechosos ajenos a fuentes licenciadas o de dominio público; preferir ilustraciones propias. Sin música protegida.
10. **Cierre sin moraleja.** El narrador no juzga ni sermonea.

---

## 11. Checklist final

**Guión (común)**
- [ ] Hook de ≤4 s (Short) o cold open de 15-30 s (Largo) que no resuelve nada.
- [ ] Cero "No es X, es Y", cero listas de adjetivos decorativos.
- [ ] Ninguna frase desmiente a la anterior de inmediato ni la resume.
- [ ] Sin párrafo de conclusión, sin moraleja, sin CTA en la locución.
- [ ] Cada dato entra preparado, respaldado por 2 fuentes o atribuido.
- [ ] La víctima está humanizada con un dato documentado.
- [ ] Nadie es declarado culpable por el narrador.
- [ ] Palabras contadas con código y encajan con la duración (por capítulo en largos).

**Escenas**
- [ ] Frame 0 con movimiento y dato; sin intro ni logo.
- [ ] Cantidad de tomas del modo (22-30/min Short; 12-18/min Largo) y ninguna toma sobre el máximo.
- [ ] Sin dos tomas seguidas con la misma composición.
- [ ] Un personaje, un color; diseño constante.
- [ ] Una fuente de luz por escena y paleta con evolución de tensión (por acto en Largo).
- [ ] Sin violencia explícita en pantalla; víctimas representadas con respeto.
- [ ] Texto y rostros dentro de la zona segura.

**Retención**
- [ ] Short: 2 bucles abiertos antes de 15 s, micro-pico cada 8-12 s, interrupción de patrón cada 6-8 s.
- [ ] Largo: 3 bucles abiertos antes del minuto 1, micro-pico cada 20-30 s, re-hook cada capítulo y de mitad, bucle maestro vivo hasta el 85 %.
- [ ] Zonas de riesgo detectadas y reforzadas.
- [ ] Cierre en bucle (Short) o último hecho fuerte (Largo).

**Título y miniatura**
- [ ] Título ≤60 caracteres, con keyword del caso y sin spoiler ni veredicto.
- [ ] 10 títulos puntuados y 3 finalistas + 1 variante A/B.
- [ ] Miniatura con máximo 3 elementos, 0-3 palabras y un punto focal.
- [ ] Texto de la miniatura distinto al del título.
- [ ] Pruebas de legibilidad pasadas (160 px, desenfoque, gris, junto a la competencia).
- [ ] La promesa se cumple en el video (largo: antes del minuto 3-4).
- [ ] Sin víctimas reales, sangre ni violencia explícita; paleta y tipografía del canal.

**Entrega**
- [ ] `Guion_[tema].txt` solo con la locución.
- [ ] `Guion_Escenas_[tema].md` con el mismo texto de locución.
- [ ] Paquete de clic (sección 13) incluido en el .md; largos: también cortes para Shorts.
- [ ] Ambos archivos presentados con `present_files`.

---

## 12. Ejemplo de referencia
Caso completo adaptable al nicho: `Guion_[tema].txt` y `Guion_Escenas_[tema].md` de un Short de 60 s (162 palabras, 25 tomas) y su versión larga de 10 min (≈1500 palabras, 4 capítulos, 150-170 tomas).

---

## 13. Título y miniatura (empaquetado para clic)

### 13.1 Principio rector
Título, miniatura y hook son **un solo paquete** que hace una sola promesa: la pregunta maestra del caso. Cada pieza hace un trabajo distinto y ninguna repite a las otras:

| Pieza | Trabajo | Qué contiene |
|---|---|---|
| Miniatura | Detiene el dedo | Una imagen con un elemento que no cuadra y 0-3 palabras |
| Título | Convierte la curiosidad en clic | Contexto concreto + la pregunta sin su respuesta |
| Hook (0-30 s) | Confirma la promesa | El dato más intrigante del caso, dicho en voz y visto |

Orden de trabajo: **1)** pregunta maestra, **2)** título y miniatura, **3)** hook, **4)** guión. Si el guión no puede cumplir la promesa, se cambia el paquete, no se infla el guión.

### 13.2 Título: criterios
- **Longitud:** ≤60 caracteres. Lo más importante (keyword del caso + gancho) en los primeros 40, porque en móvil se corta.
- **Brecha de curiosidad honesta:** el título dice de qué va el caso y oculta la respuesta. Nunca promete algo que el video no muestra.
- **Específico gana a genérico:** nombre, lugar, año, hora o cifra concretos ("a las 3:17", "tras 40 años") en vez de "un caso increíble".
- **Keyword primero:** nombre del caso o del lugar al inicio para búsqueda y sugeridos.
- **Se entiende en 2 s y sin contexto.** Si hay que releerlo, está mal.
- **Sin** MAYÚSCULAS totales, cadenas de signos, emojis, spoilers, adjetivos de shock ("macabro", "brutal") ni veredictos sobre personas vivas ("el asesino de…"). Respetar la sección 10.
- **Una idea por título.** Dos ideas diluyen el clic.

**Fórmulas base** (adaptar al caso, no copiar literal):

| Fórmula | Patrón | Ejemplo con marcador |
|---|---|---|
| Anomalía | "[Dato imposible] en el caso [X]" | "La hora que no cuadra en el caso [X]" |
| Pregunta abierta | "¿Quién/qué/por qué [hecho concreto]?" | "¿Por qué nadie vio salir a [X] del edificio?" |
| Contradicción | "Dos versiones de la misma noche" | "[X]: dos versiones, un solo hecho que no encaja" |
| Cuenta atrás | "Las últimas [N] horas de [X]" | "Las últimas 12 horas de [X]" |
| Objeto o detalle | "El [objeto] que [lugar] no debía tener" | "La carta que apareció 30 años después" |
| Estado del caso | "El caso [X] sigue abierto tras [N] años" | "El expediente [X] que acaba de reabrirse" |
| Error o giro | "Lo que la investigación pasó por alto" | "El detalle que la policía ignoró en [X]" |

**Proceso:** generar **10 títulos**, puntuar cada uno (1-5) en Curiosidad, Especificidad, Claridad en 2 s, Promesa cumplible y Búsqueda (keyword). Entregar **3 finalistas** y marcar uno como variante A/B.

### 13.3 Miniatura: criterios
- **Formato:** 1280×720 px (16:9), JPG o PNG, menos de 2 MB. Para Short, la portada es el frame 0 (hook visual) en 9:16.
- **Regla de 3:** máximo **tres elementos**: 1 sujeto principal + 1 elemento que no cuadra + 0-3 palabras. Un solo punto focal.
- **Elemento que no cuadra:** el detalle del caso hecho imagen (una hora, un objeto fuera de lugar, una puerta abierta, una huella). Se puede marcar con un círculo, un sello o una flecha sutil. Es la brecha de curiosidad visual.
- **Texto:** 0-3 palabras (máximo 4), grande y legible a 160×90 px. No repite el título; lo complementa o lo abre ("¿QUIÉN?", "3:17 AM", "SIN RESOLVER").
- **Contraste y silueta:** fondo oscuro con un acento brillante (en el canal: fondo #0E1116, ámbar #F2B01E, papel #ECE6D6, tipografía Bebas Neue). El sujeto ocupa entre el 40 % y el 60 % del cuadro. Dejar libre la esquina inferior derecha (duración del video).
- **Emoción sin sangre:** ojos, manos, objetos y siluetas. Sin cuerpos, sangre ni violencia explícita. Sin fotos de víctimas ni de sospechosos ajenos a fuentes licenciadas; preferir ilustración propia. Sin menores identificables.
- **Coherencia de canal:** misma paleta, tipografía y composición base en todas las miniaturas, para que se reconozcan en el feed.
- **Entrega del concepto:** descripción por capas (fondo, sujeto, elemento que no cuadra, texto, color de acento), composición en tercios y **2 variantes** que cambian **una sola variable** (por ejemplo, el elemento o la palabra).

### 13.4 Pruebas antes de publicar
1. **Prueba de tamaño:** verla a 160×90 px; el elemento y el texto siguen claros.
2. **Prueba de desenfoque:** con desenfoque fuerte, aún se distingue un punto focal.
3. **Prueba de grises:** en escala de grises mantiene el contraste.
4. **Prueba de vecindario:** ponerla junto a 5 miniaturas del nicho; debe destacar sin parecer una copia.
5. **Prueba de promesa:** título + miniatura, sin el video, deben generar la pregunta "¿y qué pasó?". Con el video, la respuesta o la tensión que prometen se encuentra.

### 13.5 Paquete completo: plantilla de entrega
En el .md, sección 3:
- Pregunta maestra (1 línea).
- Tabla de 10 títulos puntuados + 3 finalistas + variante A/B.
- Concepto de miniatura (capas y composición) + 2 variantes.
- Hook (30 s en Largo, 4 s en Short) y cómo cumple la promesa.
- Palabras clave de búsqueda (nombre, lugar, año, tipo de caso).
- Minuto del video donde se cumple la promesa (Largo).

### 13.6 Modo Short
- **Título:** ≤50 caracteres, keyword al inicio, una pregunta o una anomalía. Los hashtags van en la descripción.
- **Portada:** el frame 0 con el dato y 3-4 palabras como máximo. Debe funcionar en el feed vertical y en la cuadrícula del perfil.
- La promesa se cumple en menos de 30 s.

### 13.7 Después de publicar (iteración)
Revisar a las 48-72 h en YouTube Studio, comparando con la mediana del propio canal, no con cifras ajenas:
- **CTR bajo, retención normal:** el contenido funciona, el empaquetado no. Cambiar primero la miniatura (una variable) y luego el título.
- **CTR alto, retención baja:** la promesa no se cumple. No tocar el empaquetado; corregir el guion de los próximos videos (hook y primeros 3 minutos).
- **CTR y retención bajos:** revisar el tema y la pregunta maestra.
- Cambiar **una variable por vez**. Si Studio ofrece pruebas A/B de miniatura o título, usarlas.
- Guardar en una hoja las fórmulas ganadoras y perdedoras para reutilizarlas en el canal.

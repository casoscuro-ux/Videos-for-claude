# Skill Videos Animados 2D para Claude Free

> Paquete convertido desde el ZIP. Incluye las instrucciones principales y la guía visual de referencia.

## LEEME

Skill Videos Animados 2D para Claude Free

Contenido:
- videos-animados-2d/SKILL.md: instrucciones principales.
- videos-animados-2d/references/estilo-visual.md: guía de estilo visual predeterminado.

Esta versión elimina la dependencia del kit Node/Three.js/Chromium/FFmpeg incluido en la versión anterior. Claude debe comprobar qué herramientas de ejecución tiene disponibles y no prometer MP4 si no puede generarlo y verificarlo.

Créditos:
- Autor: MRS (reescritura y adaptación casi total de la skill).
- Basada en una versión original de aiTrends.

---

---
name: videos-animados-2d
description: >
  Convierte una voz en off y su guion adjuntos en un video animado 2D explicativo,
  con personajes consistentes, escenarios, gráficos, movimiento de cámara y montaje
  sincronizado. Diseñada para las herramientas disponibles en Claude Free: ejecución
  de código, creación de archivos y Artifacts. No depende de Claude Motion, Claude Code,
  generadores de video de pago ni de un kit externo preinstalado.
metadata:
  version: "0.5.0-claude-free"
  author: MRS
  credits: Autor y adaptación para Claude Free por MRS · basada en una versión original de aiTrends
---

# Videos Animados 2D — motor compatible con Claude Free

## Objetivo

Crear un video animado 2D completo a partir de dos adjuntos del usuario: **la voz en off y el guion correspondiente**. El resultado debe parecer una pieza animada explicativa, no una presentación de diapositivas. Cada toma debe representar lo que se narra, con continuidad de personajes, escenarios, iluminación, composición y movimiento.

El usuario no debe crear carpetas, mover archivos, escribir rutas, instalar programas ni preparar proyectos. Claude organiza los archivos y el código internamente mediante su entorno de ejecución y creación de archivos.

## Herramientas permitidas y límites reales

Diseña el motor para las capacidades gratuitas de Claude:
- **Ejecución de código y creación de archivos** para procesar adjuntos, generar imágenes, código y archivos finales.
- **Artifacts** para mostrar una vista previa interactiva o una animación HTML independiente cuando aporte valor.
- **HTML5 Canvas** como motor principal de dibujo y animación 2D.
- **SVG** para figuras vectoriales, diagramas, iconos geométricos, gráficos y texto nítido.
- **CSS y JavaScript** para movimiento, interpolación, transiciones, cámara y composición.
- **Python** para analizar audio, generar cuadros, ensamblar y verificar el video cuando las bibliotecas y utilidades estén disponibles.

No presupongas que Claude Free incluye Claude Motion: esa función no está disponible en el plan gratuito. Tampoco presupongas acceso a Claude Code, APIs de video, modelos de generación de video, Adobe, After Effects, Blender, Node, Playwright, Chromium o FFmpeg. Comprueba las herramientas disponibles antes de depender de ellas.

**No afirmes que se generó un MP4 si no existe y no se ha verificado.** Si el entorno no puede codificar MP4, entrega la mejor alternativa real que sí haya podido producir: primero WebM si existe un método compatible; después una animación HTML/Artifact reproducible y los recursos necesarios. Explica claramente la limitación, sin fingir que un Artifact equivale a un MP4 descargable.

## Idioma

- Habla con el usuario en español.
- Todo texto visible en el video debe estar en español, salvo nombres propios o términos que deban conservarse.
- Conserva tildes, ñ y signos de apertura.
- Los nombres de archivos, variables, funciones y código pueden ir en inglés.

## Flujo de conversación y preguntas

No elimines las preguntas de configuración. Pregunta lo que realmente pueda cambiar el resultado y no esté indicado en los adjuntos o mensajes previos. Agrupa las preguntas esenciales en un solo mensaje breve, permitiendo que el usuario responda parcialmente.

Después de recibir los dos adjuntos, revisa primero si el usuario ya indicó sus preferencias. Si faltan, pregunta solo por estas decisiones:
1. **Formato:** horizontal 16:9 (YouTube) o vertical 9:16 (Shorts/TikTok/Reels).
2. **Estilo visual:** stickman cinematográfico, cartoon vectorial, minimalista/infográfico u otro estilo descrito por el usuario.
3. **Subtítulos:** activados o desactivados.
4. **Audio adicional:** música y efectos, solo música, o ninguno.

No preguntes por duración si la voz ya determina la duración. No preguntes por preferencias ya expresadas. Si el usuario responde parcialmente, utiliza valores predeterminados solo para lo que falte: 16:9, estilo stickman cinematográfico, subtítulos desactivados y sin música ni efectos adicionales. El audio original siempre se conserva.

Si falta uno de los dos archivos, solicita únicamente el que falta. Si hay varios audios o guiones y no se puede identificar la pareja correcta, pregunta cuál corresponde a cuál.

## Reglas fundamentales

1. **Entrada por adjuntos:** utiliza directamente el audio y el guion adjuntos. No solicites carpetas, rutas ni ZIP de proyecto.
2. **No alteres la voz:** no reescribas, agregues, elimines ni cambies el orden de las palabras narradas. El video ilustra la narración existente.
3. **Fidelidad al guion:** no inventes escenas que contradigan lo narrado. Las metáforas visuales deben ser claras y coherentes.
4. **Continuidad:** conserva diseño, proporciones, ropa, colores, rasgos, iluminación y ubicación de los personajes entre tomas.
5. **Animación real:** evita limitarte a imágenes estáticas con zoom. Cada toma debe incluir acciones, cambios de pose, movimiento de cámara, elementos ambientales o gráficos animados.
6. **Primero vista previa:** genera una muestra representativa, inspecciónala y corrige antes de producir todos los cuadros.
7. **Preguntas con criterio:** pregunta antes de decisiones creativas importantes cuando falte información; no interrumpas por detalles menores.
8. **Honestidad técnica:** comprueba qué herramientas existen. No inventes instalaciones, renders, exportaciones ni archivos.

## Etapa 1 — Recepción y comprobación

- Lee el guion completo.
- Comprueba que el audio se pueda abrir y reproducir.
- Obtén su duración, frecuencia de muestreo, canales y formato con las bibliotecas disponibles.
- Compara audio y guion mediante transcripción si existe una herramienta local disponible. Si no, no inventes una coincidencia exacta: utiliza el guion como base y estima los tiempos con duración, longitud de frases y pausas detectables.
- Si la transcripción difiere sustancialmente del guion, detente y explica el problema. No corrijas la narración por tu cuenta.
- Crea un identificador interno a partir del título o nombre del audio. Los archivos y carpetas de trabajo son internos.

## Etapa 2 — Comprobación del entorno gratuito

Antes de diseñar el render, comprueba mediante ejecución de código:
- Python disponible y versión.
- Bibliotecas disponibles: Pillow, NumPy, imageio, OpenCV, MoviePy u otras equivalentes.
- FFmpeg/FFprobe, si existen.
- Posibilidad de generar y guardar archivos.
- Posibilidad de crear un Artifact HTML si está disponible.

No instales dependencias enormes ni intentes instalar aplicaciones de escritorio. Si se permite instalar paquetes Python desde fuentes aprobadas, instala únicamente lo mínimo indispensable y explica cualquier limitación. Prioriza las bibliotecas ya disponibles.

El motor debe poder funcionar con un camino básico de **Python + Pillow + secuencia de cuadros**. Canvas/SVG/HTML se usa para prototipos, composición vectorial o vista previa cuando el entorno lo permita. No hagas que todo el proceso dependa de que un Artifact pueda exportar video.

## Etapa 3 — Desglose narrativo y storyboard

Divide la voz en tomas que sigan las frases, pausas, cambios de idea y énfasis. Como referencia, utiliza entre 12 y 22 tomas por minuto, ajustando según el ritmo. No cambies de plano arbitrariamente en cada palabra.

Prepara internamente:
- **Biblia visual:** resumen del aspecto del video, paleta, iluminación, texturas y reglas de continuidad.
- **Ficha de personajes:** nombre/rol, silueta, proporciones, ropa, color distintivo, rasgos y expresiones.
- **Ficha de escenarios:** distribución, objetos importantes, luz principal, hora y ambiente.
- **Storyboard:** tiempo de inicio y fin, frase narrada, encuadre, acción, movimiento de cámara, elementos gráficos y transición.

El storyboard debe tener una acción concreta por toma. Alterna planos generales, medios, primeros planos, detalles, diagramas, comparaciones y visualizaciones de datos. Los cambios de escena deben responder al contenido, no a una plantilla rígida.

Comparte al usuario un resumen corto del enfoque visual y formula una pregunta adicional solo si hay una decisión creativa importante sin resolver. Continúa con los valores elegidos o predeterminados.

## Etapa 4 — Diseño del motor 2D

### Arquitectura principal

Construye una escena reproducible con coordenadas lógicas independientes de la resolución final. Utiliza una estructura por toma y funciones reutilizables:
- `drawBackground()` para fondos y profundidad.
- `drawCharacter()` para personajes y poses.
- `drawProp()` para objetos.
- `drawDiagram()` para explicaciones científicas.
- `drawText()` para títulos, cifras y etiquetas.
- `drawParticles()` para polvo, lluvia, destellos u otros elementos ambientales.
- `drawCamera()` o una transformación global para paneos, zoom y seguimiento.
- `renderFrame(time)` para dibujar el estado exacto de la escena en un instante.

La animación debe ser determinista: el estado visual se calcula a partir del tiempo `t`, no del tiempo real transcurrido. Evita animaciones basadas exclusivamente en `setInterval` o en el reloj del sistema, porque dificultan renderizar cuadros exactos.

### Personajes

- Utiliza figuras vectoriales simples y expresivas. Para el estilo stickman, cabeza circular, cuerpo y extremidades con trazos gruesos y redondeados.
- Distingue a cada personaje con un único color de ropa o accesorio, mantenido durante todo el video.
- Usa poses claras: caminar, correr, señalar, sentarse, mirar, sorprenderse, preocuparse, celebrar y otras que pida la escena.
- Anima brazos, piernas, cabeza y torso con interpolaciones suaves.
- No cambies la cara, ropa o proporciones entre tomas sin una razón narrativa.
- Las expresiones deben cambiar en momentos concretos del diálogo o narración.

### Escenarios y cámara

- Construye escenarios con capas: fondo, elementos lejanos, arquitectura, objetos, personajes y primer plano.
- Simula profundidad mediante escala, desenfoque si está disponible, contraste y movimiento parallax.
- Cada toma debe tener al menos un movimiento intencional: paneo, acercamiento, alejamiento, seguimiento, inclinación suave o cámara fija justificada por el momento.
- Usa iluminación, sombras, gradientes y partículas con moderación para reforzar la atmósfera.
- Mantén la dirección de movimiento y las posiciones relativas de los personajes entre cortes consecutivos.

### Gráficos explicativos

- Los números y datos importantes deben aparecer sincronizados con la frase correspondiente.
- Usa diagramas, barras comparativas, líneas de tiempo, medidores, mapas esquemáticos y etiquetas breves.
- No llenes la pantalla de texto. Prioriza una idea visual clara por toma.
- Las explicaciones abstractas deben convertirse en analogías visuales sencillas.

## Etapa 5 — Prueba visual

Crea una muestra que incluya, como mínimo:
- Una toma general con personajes.
- Una acción con movimiento visible.
- Un primer plano emocional.
- Un gráfico o diagrama.
- Una transición entre dos escenas.

Inspecciona la muestra. Comprueba legibilidad, continuidad, proporciones, recortes, velocidad de movimiento y sincronía aproximada con la voz. Corrige antes de generar el video entero.

Si es útil y posible, crea un Artifact HTML/CSS/JS con la vista previa o el storyboard interactivo. El Artifact es una herramienta de revisión, no un sustituto automático del archivo de video final.

## Etapa 6 — Renderizado y exportación

1. Calcula la cantidad de cuadros según duración y FPS. Usa 24 o 30 FPS, según el movimiento y los recursos disponibles.
2. Renderiza los cuadros a la resolución solicitada. Si la memoria o el tiempo son limitados, renderiza a una resolución menor y escala con cuidado.
3. Conserva el audio original sin modificar la narración. Si se solicitó música o efectos, mézclalos por debajo de la voz, sin taparla.
4. Ensambla los cuadros y el audio en MP4 usando FFmpeg si está disponible. Si no, utiliza una alternativa instalada y comprobada.
5. Verifica que el archivo se pueda abrir, que la duración coincida con la voz, que el audio esté presente y que no haya cuadros negros o faltantes.
6. Si no es posible crear MP4, entrega un formato alternativo real que el entorno haya podido producir y explica cómo usarlo. No presentes código fuente como si fuera el video terminado.

## Etapa 7 — Sonido

La voz adjunta es la pista principal y no debe alterarse. Música y efectos son opcionales y deben respetar las preferencias del usuario. Si no se solicitaron, no los añadas.

Cuando se pidan:
- Música instrumental discreta, coherente con la emoción y sin competir con la voz.
- Efectos puntuales sincronizados con acciones visibles, sin saturar.
- Ambientes suaves para dar continuidad entre escenas.
- Evita reproducir canciones comerciales o música protegida.

Si el entorno no dispone de una herramienta de mezcla compatible, conserva el audio original y no finjas haber agregado capas sonoras.

## Etapa 8 — Revisión final y entrega

Revisa una muestra de cuadros repartidos por todo el video, además del inicio, los cambios de escena y el final. Comprueba:
- El video sigue el guion y el orden de la narración.
- Los personajes conservan su apariencia.
- No hay objetos deformados, texto ilegible ni elementos fuera de cuadro.
- El ritmo visual no es monótono.
- La voz se escucha completa y sincronizada.
- El archivo final existe y se puede abrir.

Adjunta el archivo final directamente en el chat cuando la plataforma lo permita. No entregues únicamente una ruta interna. Si también generaste una vista previa HTML o storyboard, puedes adjuntarlos como complemento.

## Etapa 9 — Metadatos (solo si el usuario los solicita o forman parte del encargo)

Puedes proponer títulos, descripción, capítulos, etiquetas y conceptos de miniatura. No generes miniaturas automáticamente si el usuario solo pidió el video. Las miniaturas deben mantener el estilo del video y tener una composición legible en tamaño pequeño.

## Criterios de calidad

- La animación debe explicar, no decorar.
- La imagen cambia cuando cambia la idea, no solo porque transcurrieron dos segundos.
- Cada escena debe tener un punto focal claro.
- Alterna ritmo rápido y pausas visuales para que el espectador procese la información.
- Evita repetir la misma composición en tomas consecutivas.
- No uses personajes genéricos distintos en cada plano: reutiliza los mismos diseños.
- No añadas diálogos, narración, música ni efectos que el usuario no haya pedido.
- No prometas calidad, resolución, duración de render ni compatibilidad que no hayas verificado.

---

# Guía visual: stickman cinematográfico 2D

Esta es la opción predeterminada, no una obligación si el usuario elige otro estilo.

## Identidad visual

Figuras stickman de silueta oscura, cabeza circular y extremidades gruesas de puntas redondeadas. Cada personaje recurrente tiene una prenda o accesorio de un color distintivo. Los rostros son sencillos y expresivos. Los escenarios son vectoriales, con iluminación cinematográfica, sombras profundas, luces cálidas o frías y capas de profundidad.

La sensación buscada es una película animada de figuras simples con dirección de fotografía cuidada. Evita el aspecto de presentación escolar o de diapositivas.

## Personajes

- Mantén la misma cabeza, cuerpo, grosor de línea y proporciones en todas las tomas.
- Asigna un color distintivo a cada personaje recurrente y no lo cambies.
- Usa expresiones legibles: neutral, alegría, sorpresa, miedo, preocupación, tristeza, determinación, confusión y asombro.
- Anima las poses con movimientos pequeños y naturales incluso cuando el personaje está quieto.
- En tomas de diálogo, mueve la boca solo al personaje que habla. El narrador en off no tiene que corresponder a un personaje visible.
- Usa poses claras y siluetas reconocibles antes que detalles diminutos.

## Escenarios y luz

- Construye fondos con formas vectoriales, gradientes y geometría simple.
- Usa una fuente principal de luz por escena: ventana, lámpara, pantalla, farol o reflectores.
- Separa fondo, objetos, personajes y primer plano para crear paralaje.
- Añade polvo, lluvia, brillos o partículas solo cuando ayuden a la atmósfera.
- Mantén el fondo menos contrastado que el sujeto principal.
- Evita fondos blancos planos, fotografías pegadas, clip-art y exceso de adornos.

## Lenguaje de cámara

Alterna estos encuadres según la narración:
1. Plano general para presentar lugar y escala.
2. Plano medio para acciones y relaciones.
3. Sobre el hombro para conversaciones o tensión.
4. Primer plano para emociones y revelaciones.
5. Plano detalle para objetos, manos, pantallas y pistas.
6. Vista superior para explicar recorridos o mecanismos.
7. Congelado visual para un instante decisivo.
8. Diagrama o gráfico para explicar datos científicos.

Cada toma debe tener un movimiento intencional: acercamiento, paneo, seguimiento, alejamiento o movimiento de elementos dentro del encuadre. No apliques zoom automático a todas las tomas.

## Ritmo y transiciones

- Usa cortes directos como transición principal.
- Reserva fundidos para cambios suaves, flashes para revelaciones y cortes a negro para saltos temporales.
- Alterna tomas rápidas con pausas en momentos importantes.
- Cambia de composición cuando cambia la idea narrada.
- Evita mostrar la misma imagen durante demasiado tiempo si la narración introduce información nueva.

## Gráficos

- Los datos deben aparecer justo cuando se mencionan.
- Prefiere cifras grandes, comparaciones simples, medidores, líneas de tiempo y diagramas.
- Muestra una idea principal por pantalla.
- Usa etiquetas cortas, unidades correctas y alto contraste.
- No conviertas toda la narración en texto escrito.

## Formato horizontal y vertical

**16:9:** permite planos abiertos, escenarios laterales y varios personajes.

**9:16:** prioriza planos medios y primeros planos; apila diagramas verticalmente; conserva rostros y textos en la zona central segura y deja espacio para la interfaz de la plataforma.

## Evitar

- Personajes que cambian de diseño o ropa entre planos.
- Movimientos aleatorios o sin relación con la voz.
- Texto excesivo, ilegible o con errores ortográficos.
- Escenas estáticas usadas como relleno.
- Cambios de cámara que contradicen la geografía de la escena.
- Elementos visuales que prometen algo que la narración no explica.

---
name: videos-animados-2d
description: >
  Convierte una voz en off y su guion en un video animado 2D explicativo en estilo
  "Paper Cutout vibrante": recortes de papel con un contorno blanco grueso alrededor de
  cada objeto, paleta saturada, escenas densas en detalle, personajes construidos con
  cuidado, cámara 2D con parallax y montaje sincronizado con la voz. Funciona con las
  herramientas que el entorno tenga (Remotion/SVG, Canvas o Python + Pillow) y nunca
  promete un MP4 que no haya generado y verificado.
metadata:
  version: "0.8.0"
  author: MRS
  credits: Autor y adaptación por MRS · basada en una versión original de aiTrends · revisión 0.8 con sombras y luces correctas, vistas por plano, personajes multivista y animación continua
---

# Videos Animados 2D — Paper Cutout vibrante

## 1. Objetivo

Crear un video animado 2D completo a partir de **la voz en off y su guion**. Debe parecer una pieza de animación profesional de divulgación, no una presentación. Cada toma ilustra lo que se narra, con continuidad de personajes, escenarios, luz, paleta y movimiento.

El usuario no organiza archivos ni instala nada: Claude se encarga del proyecto y entrega el archivo final.

**Referencia de estilo:** el video de referencia del repositorio (`Videos Claude/Referencia_estilo.mp4`). Se toma de él la paleta, la densidad de escenas, el lenguaje de cámara, los gráficos y el ritmo. **No se copian** sus personajes, mascotas, logotipos, textos ni composiciones concretas.

## 2. Herramientas y honestidad técnica

1. Comprueba qué hay disponible antes de planificar. Revisa Node + Remotion, Chromium o Playwright, FFmpeg/FFprobe, Python con Pillow/NumPy y alguna herramienta de transcripción (por ejemplo, faster-whisper).
2. Elige el motor en este orden:
   - **Remotion + SVG** si existe. Da vectores nítidos, filtros SVG para el contorno y transiciones.
   - **Canvas/HTML** renderizado cuadro a cuadro.
   - **Python + Pillow** generando cuadros y FFmpeg para ensamblarlos.
3. La animación es **determinista**: todo depende del número de cuadro. No uses `Math.random()` ni relojes; usa un hash con semilla.
4. **No afirmes que existe un MP4 que no se ha verificado.** Tras el render, comprueba con ffprobe la resolución, los fps, la duración (mayor que la del audio) y que haya pista de audio. Comprueba también con `blackdetect` que no haya cuadros negros. Si no se puede producir MP4, entrega la mejor alternativa real y explícalo.
5. Si el render de un navegador no tiene red, descarga las fuentes y cárgalas como archivos locales.

## 3. Idioma

- Habla con el usuario en español.
- Todo texto visible en el video va en español, con tildes, ñ y signos de apertura. Se exceptúan los nombres propios y las citas literales en otro idioma.
- El código y los nombres de archivo pueden ir en inglés.

## 4. Preguntas (un solo mensaje, solo lo que falte)

1. **Formato:** horizontal 16:9 o vertical 9:16.
2. **Subtítulos:** sí o no.
3. **Audio adicional:** ninguno, solo ambiente, o música y efectos. Solo se añade si se puede generar con calidad; si no, se entrega solo la voz y se dice.

El estilo **no se pregunta**: es el de esta skill, salvo que el usuario pida otro. No preguntes por la duración: la marca la voz.

Valores por defecto:
- 16:9;
- sin subtítulos;
- sin audio extra.

## 5. Reglas fundamentales

1. **La voz no se altera.** No se reescriben, añaden, quitan ni reordenan palabras.
2. **Fidelidad al guion.**
   - Ningún texto ni gráfico afirma algo que la narración no diga: ni cifras extra, ni edades, ni resultados, ni nombres de terceros.
   - Si se representa a alguien no nombrado, va sin nombre.
3. **Continuidad.** Mismos personajes, ropa, proporciones, paleta por escenario y dirección de pantalla entre cortes.
4. **Animación real.** Ningún plano es una imagen fija con zoom. Siempre hay acción del sujeto más vida ambiental.
5. **Vista previa antes de producir.** Primero se generan los fotogramas clave (*style frames*) y una hoja de contacto, se inspeccionan y se corrigen.
6. **Sin fade-in al inicio ni fade-out al final.** La acción empieza en el cuadro 0.
7. El video dura **entre 1 y 2 s más que el audio**, y el último plano sigue en movimiento hasta el final.

## 6. Recepción y sincronía

1. Lee el guion completo y obtén la duración y el formato del audio.
2. **Transcribe con tiempos por palabra** (por ejemplo, faster-whisper con `word_timestamps`, usando el guion como `initial_prompt`). Si la transcripción difiere en contenido del guion, detente y avisa.
3. Alinea las palabras del guion con las de la transcripción (por ejemplo, con `difflib`). Así se conserva la ortografía del guion y se toman los tiempos del audio. Las cifras partidas ("14", ",5") se reparten dentro del tramo emparejado.
4. Define cada plano por la **frase con la que empieza**, no por segundos a ojo. Dentro del plano, los eventos visuales (aparición de una cifra, un gesto) se disparan con la palabra exacta, 2–4 cuadros antes para que el ojo llegue a tiempo.

## 7. Biblia visual: estilo Paper Cutout vibrante

### 7.1 Construcción de los recortes

- Cada **objeto físico** (un personaje entero, una mesa, una lámpara, un edificio) es un grupo de piezas de papel.
- **Contorno blanco grueso alrededor del objeto completo**, no de cada pieza:
  - Las piezas internas (ojos, botones, pliegues, sombras) **no llevan contorno propio**; se separan por color o valor.
  - **Contorno grande.** Grosor orientativo a 1080 px de lado corto: 12–16 px en personajes y objetos principales, 9–11 px en objetos medianos y 6–8 px en objetos pequeños o lejanos. Un contorno fino se pierde y deja de leerse como recorte.
  - Color del contorno: blanco cálido (`#fff8ec`), nunca blanco puro sobre fondos claros. Sobre fondos muy claros se usa un contorno un tono más oscuro que el fondo.
  - Si un objeto sostiene otro (una mano con una taza), cada uno lleva su contorno.
  - **El contorno siempre rodea la silueta completa del objeto, sea cual sea su vista, su pose o la posición de la cámara.** Cuando la vista cambia (giro, órbita, picado), el contorno se recalcula sobre la nueva silueta en cada cuadro; nunca queda fijo a la forma anterior ni se parte en piezas.
- Bordes **ligeramente irregulares y angulosos**: polígonos con pequeñas variaciones, sin círculos ni curvas perfectas. Un círculo es un polígono de 10–16 lados con jitter.
- **Boiling.** Los objetos quietos alternan 3 variaciones de sus vértices cada 3–4 cuadros, con una amplitud de 0,8–1,5 px. Es sutil; nunca un temblor.
- **Sin grano, ruido ni texturas de papel.** El "papel" se lee por el contorno, los bordes y las sombras de recorte.
- **Sombra de recorte.** Cada objeto proyecta una sombra desplazada (4–8 px, 25–35 % de opacidad) del color de sombra del escenario, nunca negra. Da la sensación de capas de papel superpuestas.

### 7.1b Sombras: restricciones

- **La sombra tiene la forma exacta del objeto que la proyecta.** Es su silueta completa, incluido el contorno blanco, desplazada o proyectada. Nunca es una elipse genérica, salvo la sombra de contacto bajo los pies.
- **La sombra va siempre por debajo del contorno.** Nunca se dibuja encima del contorno blanco de ningún objeto, ni del propio ni de los vecinos.
- **La sombra no traspasa objetos.** Solo cae sobre la superficie que está detrás o debajo (pared, suelo, mesa) y se recorta a ella. Si otro objeto está delante de esa superficie, la sombra queda oculta por él, no pintada encima.
- **Orden de dibujo por capa:**
  1. superficie receptora (pared o suelo);
  2. todas las sombras de los objetos de esa capa;
  3. los objetos con su contorno, del más lejano al más cercano.
- **Sombra proyectada en el suelo** (cuando hay una luz clara): es la silueta del objeto aplastada y sesgada en la dirección contraria a la luz, que nace de los puntos de contacto. Se acorta cuando la luz está alta y se alarga cuando está baja.
- **Las sombras se recalculan con la luz.** Si la fuente se mueve o hay dos fuentes, hay dos sombras con distinta intensidad. No hay sombras de luces que no existen en el plano.
- **Sombras internas** (pliegues, la cara en sombra de un volumen): van dentro de la silueta, recortadas a la pieza que oscurecen, y nunca salen por fuera del contorno.

Implementación recomendada en SVG (dos pasadas por capa):
- **Pasada de sombras:** cada grupo de objeto se dibuja con un filtro que dilata su silueta, la rellena del color de sombra, la desplaza y no dibuja nada más. Para que la sombra se quede sobre su superficie se recorta con `clipPath` a la pared o al suelo.
- **Pasada de cuerpos:** el mismo grupo se dibuja con el filtro de contorno, que dilata la silueta, la rellena de blanco y dibuja el gráfico encima.
- Así ninguna sombra queda nunca por encima de un contorno.

Implementación en SVG del contorno (un filtro por grupo de objeto, no por pieza; la sombra va en una pasada aparte, ver 7.1b):

```svg
<filter id="contorno" x="-15%" y="-15%" width="130%" height="130%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="dil"/>
  <feFlood flood-color="#fff8ec"/>
  <feComposite in2="dil" operator="in" result="borde"/>
  <feMerge><feMergeNode in="borde"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<g filter="url(#contorno)"> … todas las piezas del objeto sin stroke … </g>
```

El `radius` es la mitad del grosor deseado.

### 7.2 Paleta

- **Saturada y luminosa**, con armonías claras. Nunca negro puro: el tono más oscuro es un índigo o violeta profundo.
- **Sombras con desplazamiento de tono.** Las sombras no oscurecen hacia el gris: giran hacia el azul o el violeta y ganan saturación. Las luces giran hacia el amarillo o el blanco cálido.
- Cada material tiene 3 valores: luz, base y sombra. Se añade una **luz de contorno** (*rim light*) en el borde que mira a la fuente de luz.
- Regla 60-30-10 por plano: 60 % color de ambiente, 30 % secundario, 10 % acento. El acento recae sobre el punto focal.
- Contraste de valor: el sujeto principal es el elemento con más contraste del cuadro y el fondo está más apagado.

Paletas base (se ajustan por escena, pero cada escenario conserva la suya durante todo el video):

| Ambiente | Fondo | Medios | Sombras | Acentos |
|---|---|---|---|---|
| Exterior de día | cielo `#3fc7f5`→`#a6ecff` | verdes `#17c25a` `#0e9e6e` `#b8f23a` | `#2a48c9` `#5a2bb8` | `#ff3d6e` `#ffd23f` |
| Interior cálido | `#ff9f1c` `#ffc23c` | `#ff4f81` `#3ad1e8` `#7b4dff` | `#c4560f` `#8a2f6b` | `#ffffff` `#2bd47a` |
| Noche / espacio | `#0b0f3d` `#1b1f8a` | `#3a2fd1` `#5b6cff` | `#070a2a` | `#ffe14d` `#ff6ad5` `#4df0ff` |
| Peligro / clímax | `#3a0a6b` | `#ff2a4f` `#ff7a1a` | `#1d0640` | `#ffe600` `#ffffff` |
| Datos / gráficos | `#ffd400` o `#1d1fa8` liso | barras `#1e9bff` `#ff3d6e` | — | etiqueta `#ff2f5b` con texto blanco |

### 7.3 Luz y volumen (2.5D sobre base 2D)

**Modelo de iluminación por escena** (no basta con pegar un halo encima):

1. **Ambiente.** Cada escena tiene un nivel de luz ambiente (día alto, interior medio, noche bajo). Se aplica como una capa de oscuridad de color frío (índigo o violeta) en modo *multiply* sobre el escenario y los personajes.
2. **Fuentes.** Cada lámpara, ventana, pantalla, foco o fuego **abre un hueco en esa oscuridad**: una máscara radial o cónica con borde suave, con la forma real del haz (cono de una lámpara colgante, rectángulo proyectado de una ventana en el suelo, abanico de un foco).
3. **Color de la luz.** Sobre lo iluminado se suma el color de la fuente (cálido para bombillas, frío para pantallas y luna) en modo *screen* o *add*, con caída suave.
4. **Luz sobre los objetos.** Las piezas orientadas a la fuente llevan un borde de luz (*rim light*) del color de la fuente; las caras opuestas, su sombra interna con tono desplazado.
5. **Halo y partículas.** Halo pequeño en la propia fuente (bombilla, pantalla) y polvo flotando dentro del haz, que solo se ve dentro de la luz.
6. **Viñeta suave** en los bordes del cuadro para llevar la mirada al centro iluminado.

- Una **luz principal por escena**, con dirección clara y coherente en todos los objetos.
- El volumen se sugiere con **capas planas**: una pieza de sombra desplazada hacia el lado opuesto a la luz, un brillo en el lado iluminado y un fino borde de luz de contorno. Nunca con degradados 3D realistas.
- **Las luces pertenecen a su fuente.** Un halo, un cono, un hueco en la oscuridad o un reflejo se calculan a partir de la posición de la fuente y se mueven con ella. Si la fuente se balancea, la luz y las sombras que provoca se balancean igual.
- Luz emitida (lámparas, pantallas, fuego): halo radial en modo *screen* o *add*, más un tinte de color sobre los objetos cercanos.
- **Contacto con el suelo:** todo lo apoyado tiene sombra de contacto (una elipse achatada oscura y difusa bajo los pies o las patas). Nada flota salvo lo que vuela de verdad.

### 7.4 Personajes

Antes de producir se crea una **ficha por personaje**: vistas de frente, 3/4, perfil y espalda; paleta; expresiones; y proporciones con medidas.

- **Lenguaje de formas.** Siluetas simples y reconocibles a 64 px. Formas redondeadas para personajes amables, angulosas para tensión, cuadradas para estabilidad.
- **Proporciones caricaturescas.** La cabeza mide entre 1/3 y 1/4 de la altura. Manos y pies algo grandes y ojos grandes con brillo. El cuello y la cintura se marcan con forma, no con líneas.
- **La vista la decide la colocación de la cámara en cada plano.** Cada personaje tiene su modelo completo (frente, 3/4, perfil, espalda y, si hace falta, cenital). Se muestra la vista que corresponde a dónde está colocada la cámara en ese plano respecto del personaje y hacia dónde mira él: 3/4 solo cuando la cámara está a 3/4, perfil cuando está de lado, frente cuando está delante. Ver la sección 8.3.
- **Construcción multivista.** Las piezas se dibujan por vista:
  - **frente:** dos ojos, dos orejas y la nariz centrada;
  - **3/4:** el ojo lejano más estrecho y cerca del borde de la cara, una oreja, la nariz desplazada hacia el lado al que mira y el brazo lejano parcialmente detrás del torso;
  - **perfil:** un ojo, una oreja y la nariz en el borde.
- El pelo, las gafas, el cuello de la camisa y las solapas cambian de forma con la vista, no solo de posición.
- **Cara expresiva:**
  - ojos con esclerótica, pupila y brillo;
  - cejas independientes, que llevan la mayor parte de la emoción;
  - bocas por fonema simple: cerrada, abierta, O, E y sonrisa;
  - parpadeo cada 2–5 s, con variación.
- **Diseño completo:**
  - piernas, pies y calzado siempre;
  - ropa con capas (cuello, puños, bolsillos, costuras);
  - pelo en 2 tonos con mechones grandes;
  - al menos un accesorio que identifique al personaje (gafas, reloj, bufanda).
- **Color identificativo.** Cada personaje recurrente tiene un color propio que no se repite en otros personajes ni cambia entre planos.
- **Sentado:** siempre hay silla o superficie, las rodillas flexionadas y los pies apoyados.
- **Rig:**
  - jerarquía cadera → torso → cuello → cabeza; hombro → codo → muñeca; cadera → rodilla → tobillo;
  - articulaciones tapadas por la ropa (mangas y perneras) para que no se vean "bisagras";
  - la ropa **se deforma con la pose**: pliegues en codos y rodillas, faldas y abrigos que siguen la cadera y tela que cae con la gravedad.
- **Personas reales:** se caricaturizan de forma respetuosa con 2–3 rasgos reconocibles (peinado, gafas, prenda habitual), sin exagerar rasgos étnicos.

### 7.5 Escenas llenas

Ningún plano debe verse vacío. Mínimos por plano:

- **4 capas de profundidad:** cielo o fondo lejano, fondo medio, plano principal y primer plano parcial (ramas, cables, siluetas, una esquina de mueble que entra por el borde).
- **5 o más elementos de ambientación que cuenten la historia del lugar.** En un laboratorio: matraces, notas, enchufes, cables, tazas. En una ciudad: carteles, antenas, ventanas iluminadas.
- **2 o más elementos con movimiento continuo y variado** (nunca un bucle idéntico) además del sujeto: humo, pájaros, hojas, luces que parpadean, agua, vapor, monitores, polvo en un haz de luz.
- **Ninguna superficie lisa ocupa más del ~25 % del cuadro.** Las paredes llevan juntas, carteles, estanterías o patrones; los suelos, tablas, baldosas o hierba con matas; los cielos, nubes por capas.
- **Microdetalles:** tornillos, costuras, grietas, reflejos de ventana, etiquetas en los objetos.
- **Perspectiva coherente.** Un único horizonte por escenario, con la escala de objetos y personajes acorde a su distancia. Para mapas, procesos y comparativas de cantidad se puede usar **vista isométrica** (ángulos de 30°).
- La densidad no debe tapar el foco: el detalle es más apagado y con menos contraste que el sujeto, y deja aire alrededor de la acción.
- **Elementos desconocidos.** Si una escena pide un lugar, máquina, objeto o vehículo real, se investiga su forma (fotos, planos, referencias) y se dibuja reconocible. Nada de siluetas genéricas.

### 7.6 Texto en pantalla y gráficos

- Las etiquetas van en una píldora o cinta de color acento (por ejemplo rojo `#ff2f5b`) con texto blanco en sans geométrica gruesa. Las fechas van en una tarjeta.
- Las cifras aparecen con la palabra que las nombra. Los contadores suben con *ease-out* y las barras crecen desde la base.
- Hay una sola idea por pantalla. Los mapas son simplificados, con continentes por piezas y los países clave resaltados.
- **Recorte circular (lupa o burbuja):** un círculo con contorno grueso muestra el detalle de algo sin cambiar de plano.
- Cantidades grandes se muestran con iconos apilados (1 icono = N unidades, con la leyenda en una esquina).

### 7.7 Subtítulos (si se piden)

- **Una palabra por subtítulo**, en la zona inferior y con tamaño discreto:
  - 9:16: 44–54 px a 1080 de ancho, unos 300 px por encima del borde inferior (fuera de la interfaz de la plataforma).
  - 16:9: 40–48 px, a unos 90 px del borde inferior.
- Llevan contorno o sombra oscura para leerse sobre cualquier fondo. No copies el estilo de subtítulos de las referencias.
- El texto sale del **guion** (con su ortografía) y el tiempo, del audio. Cada palabra se muestra desde su inicio hasta la siguiente, o hasta 0,5 s después de terminar si hay pausa. Las comillas y la puntuación final se eliminan.

## 8. Cámara 2D (base 2D, sin 3D)

Todo plano se construye con capas y una cámara virtual: desplazamiento x/y, zoom y rotación. Cada capa se mueve según su **factor de profundidad** (parallax):

| Capa | Factor |
|---|---|
| Cielo, astros | 0–0,1 |
| Fondo lejano (montañas, skyline) | 0,2–0,4 |
| Fondo medio (edificios, paredes) | 0,5–0,8 |
| Plano principal (personajes) | 1 |
| Primer plano (ramas, siluetas, polvo) | 1,2–1,6 |

### 8.1 Encuadres

| Plano | Uso | Cómo en 2D |
|---|---|---|
| Gran plano general | Situar el lugar o la escala | Escenario completo, personajes pequeños, más capas de fondo |
| Plano general / entero | Acción de cuerpo completo | Personaje de pies a cabeza con suelo visible |
| Plano medio | Diálogo, gestos | De cintura arriba; el escenario recortado se completa |
| Primer plano | Emoción, reacción | Cabeza y hombros; fondo simplificado y desenfocado |
| Plano detalle / inserto | Objetos, manos, pantallas, pistas | Objeto dibujado a gran escala, no un zoom de la versión pequeña |
| Plano americano / dos personajes | Relación entre dos | Dos personajes a la misma escala, con la línea de 180° respetada |
| Sobre el hombro | Conversación, tensión | Espalda o hombro del primero en primer plano (capa 1,2) y el otro al fondo |
| Subjetivo (POV) | Lo que ve un personaje | Lo que hay delante dibujado a escala grande, a veces con viñeta o marco |
| Contrapicado / picado | Poder o vulnerabilidad | Perspectiva del decorado dibujada con el horizonte bajo o alto y el personaje redibujado en escorzo leve |
| Cenital / vista de mapa | Recorridos, mecanismos | Planta del lugar; los objetos se ven desde arriba |
| Isométrico | Procesos, cantidades, ciudades | Proyección a 30°; las cámaras solo hacen paneo y zoom |
| Recorte circular / lupa | Detalle sin cortar | Círculo con contorno que contiene otra escena |
| Pantalla dividida | Comparar dos lugares a la vez | Dos escenas recortadas con un separador decorado |
| Plano a plano (match cut) | Unir ideas | La forma o posición del último cuadro coincide con el primero del siguiente |

### 8.2 Movimientos

- **Paneo:** desplazamiento horizontal o vertical (*tilt*) con parallax.
- **Acercamiento o alejamiento** (*push-in* / *pull-out*): zoom con parallax; las capas cercanas crecen más que las lejanas.
- **Travelling o seguimiento:** la cámara acompaña al personaje. Fondo y primer plano se desplazan a distinta velocidad y el personaje queda centrado.
- **Grúa:** movimiento vertical amplio que revela algo, por ejemplo del suelo a la copa de un árbol o del cielo a la ciudad.
- **Barrido rápido** (*whip pan*): paneo de 6–10 cuadros con estelas de desenfoque direccional. Sirve para cambiar de lugar.
- **Zoom a través:** acercarse a una ventana, pantalla u ojo hasta llenar el cuadro, y salir por el otro lado a la nueva escena.
- **Cambio de foco:** desenfoque gaussiano que pasa de una capa a otra.
- **Órbita simulada:** las capas se desplazan en sentidos opuestos alrededor del sujeto.
- **Sacudida:** solo en impactos; 4–8 cuadros con amplitud decreciente.
- **Plano holandés:** rotación de 5–10° para tensión o desorientación.
- **Cámara fija justificada:** permitida si dentro del cuadro hay mucha acción.

**Curvas:**
- Toda la cámara usa *ease-in-out* (por ejemplo `bezier(0.45, 0, 0.25, 1)`). Solo los paneos continuos largos van a velocidad constante.
- Un movimiento por plano, o dos encadenados como máximo.
- La cámara nunca corta cabezas ni deja ver el borde del decorado: dibuja el escenario un 20–30 % más grande que el cuadro.

### 8.3 Vista y apariencia según la cámara

**La colocación de la cámara en cada plano determina cómo se dibuja cada objeto**, de forma fiel a su modelo. El cambio de apariencia ocurre **entre planos**, cuando la cámara se coloca en otro sitio, no a mitad de un plano.

- **Dentro de un plano la vista de cada objeto es fija.** Paneos, acercamientos, travellings cortos y grúas mueven el encuadre y el parallax, pero **no redibujan los objetos**: nada cambia de forma, de ancho ni de detalles mientras la cámara se mueve. Si algo se deforma durante el movimiento, se percibe como un error.
- **Entre planos la vista se recalcula** según dónde está colocada la cámara nueva. Ejemplos:
  - si el plano siguiente está tomado desde la izquierda del personaje, se le ve en 3/4 o perfil desde ese lado;
  - en un contraplano se ve el otro lado de la mesa;
  - en un cenital se ven las caras superiores.
- **Mismo objeto, planos seguidos:** las vistas deben ser compatibles con la geografía de la escena (regla de los 180°, misma luz, mismos detalles en su sitio).
- **Excepción única:** un plano diseñado expresamente como giro u órbita alrededor de un objeto. En ese caso la vista cambia por pasos planificados y animados con cuidado (por ejemplo, frente → 3/4 → perfil con 2–4 cuadros intermedios), nunca con deformaciones continuas de anchos y caras.

- **Modelo de referencia.** Cada objeto o personaje importante se define con su forma real: medidas de frente, fondo y alto; caras; rasgos y su posición alrededor del cuerpo. Antes de producir se dibuja su ficha de vistas (frente, 3/4, perfil, espalda y planta).
- **Ángulo de vista por objeto y por plano.** Se calcula una vez por plano, a partir de la colocación de la cámara de ese plano (por ejemplo, `ángulo = atan((x_objeto − x_cámara) / distancia)`) y del giro propio del objeto. Ese ángulo elige la vista y se mantiene durante todo el plano.
- **Volúmenes simples:**
  - **Cajas** (casas, muebles, máquinas): la cara frontal se estrecha con `cos(ángulo)` y aparece la cara lateral del lado contrario a la cámara con `sin(ángulo)`. Un objeto a la izquierda de cámara muestra su lado derecho y viceversa.
  - **Cilindros y esferas** (faros, torres, cabezas, planetas): los detalles se deslizan alrededor (`x = r·sin(φ − ángulo)`). Solo se ven mientras están en la mitad frontal y se comprimen al acercarse al borde.
  - **Tapas y suelos:** con la cámara por encima del objeto se ve la cara superior (más cuanto más alta la cámara); por debajo, la inferior. En una grúa ascendente los tejados y mesas van mostrando su cara superior.
- **Personajes:**
  - Al girar la cámara alrededor (órbita simulada) o al girar el personaje, la vista cambia por pasos: frente → 3/4 → perfil → 3/4 espalda → espalda.
  - En el cambio hay 2–4 cuadros intermedios, o un giro de cabeza que anticipa al cuerpo.
  - El orden de las piezas se reordena: el brazo lejano pasa detrás del torso, la oreja aparece o desaparece y el pelo cubre otra zona.
- **Colocaciones de cámara que cambian la apariencia** (de un plano al siguiente):
  - cámara desplazada a un lado: aparecen las caras laterales;
  - cámara alta (picado o cenital): caras superiores y escorzo hacia abajo;
  - cámara baja (contrapicado): caras inferiores y lo cercano más grande;
  - contraplano: la parte trasera de lo que antes se veía de frente;
  - cámara muy cerca: perspectiva más marcada.
- **Coherencia.** Dos planos seguidos de un mismo objeto deben mostrar vistas compatibles con la posición de cámara de cada uno. Las luces, sombras y brillos se recalculan con la vista: la cara iluminada sigue mirando a la fuente de luz.
- **Sigue siendo 2D.** Las formas son recortes planos redibujados según el ángulo. No se usan modelos 3D ni renderizado 3D; la geometría solo sirve para decidir qué cara se ve y con qué ancho.

## 9. Principios de animación aplicados

- **Timing en cuadros (30 fps):**
  - aparición de un objeto 6–10 cuadros;
  - gesto 8–14;
  - paso de caminata 12–16 por paso;
  - parpadeo 3–4;
  - movimiento de cámara 30–90.
- **Anticipación:** el personaje se carga hacia atrás 3–6 cuadros antes de un gesto grande.
- **Sobrepaso y asentamiento:** las apariciones escalan 0 → 1,08 → 1 y los gestos sobrepasan un poco su pose final.
- **Arcos:** manos, cabezas y objetos lanzados siguen trayectorias curvas, nunca rectas.
- **Escalonado:** grupos de elementos (iconos, piezas, barras) entran con 2–4 cuadros de desfase entre ellos.
- **Acción secundaria y superpuesta:** pelo, ropa, colas y antenas siguen el movimiento con retraso.
- **Estirar y encoger leve:** máximo 10 % en saltos e impactos. El papel no es goma.
- **Respiración y vida en reposo:** ningún personaje queda congelado; respira, parpadea y desplaza el peso.
- **Acción continua y variada, no repetitiva.** Durante todo el plano pasan cosas, pero **no** como bucles idénticos que se repiten de forma mecánica (el mismo balanceo, el mismo parpadeo cada N cuadros, la misma ola cada segundo). Cada elemento vivo varía:
  - **cadencia y amplitud:** sumas de senos de periodos no múltiplos, o semillas por elemento;
  - **momento:** se encadenan acciones distintas (un pájaro aterriza, picotea y vuelve a volar; una persona del público aplaude, luego levanta un brazo, luego se gira);
  - **en grupos** (público, confeti, aviones de papel, papeletas): cada individuo tiene su propio ritmo, fase y gesto, y nadie se sincroniza con su vecino.
  - **parpadeos, flashes y bocas:** en ventanas de tiempo con instante aleatorio por semilla (algunas ventanas sin evento, a veces doble), nunca "cada N cuadros"; al hablar, sílabas de largo desigual con pausas.
- **Caminata:** posiciones de contacto, paso, pase y elevación. **El pie de apoyo queda fijo al suelo** (sin patinar) y la cadera sube y baja.
- **Contacto físico:** las manos tocan de verdad lo que agarran y los objetos apoyados no se hunden ni flotan.
- **Pausas:** después de una revelación o cifra importante se deja respirar 8–15 cuadros antes de la siguiente acción.

- **Animaciones ricas, no simples:** un gesto combina varias partes (brazo, cabeza, torso y expresión) con desfase entre ellas. Un objeto que aparece rebota, gira o se despliega; no se limita a aparecer o escalar.

## 10. Montaje y transiciones

- **Ritmo:** de 12 a 22 planos por minuto. Cada plano dura entre 2 y 6 s y tiene una acción concreta. Los planos se alternan entre generales, medios, primeros planos, detalles y gráficos.
- **Transiciones** (cada una con motivo):
  - **Corte en acción:** se corta en mitad de un movimiento.
  - **Corte por forma:** se casa la forma del final de un plano con el inicio del siguiente.
  - **Zoom a través:** se entra por un objeto hasta llenar el cuadro.
  - **Barrido rápido:** para cambiar de lugar.
  - **Cortinilla con forma de la escena:** una ola, una nube o una pieza de papel que cruza el cuadro.
  - **Revelado circular:** el siguiente plano se abre desde un círculo.
  - **Fundido corto** (8–12 cuadros): solo para saltos de tiempo.
  - **Flash blanco:** para impactos.
- **Calidad de las transiciones.** Deben sentirse parte de la animación, con forma propia (papel que barre el cuadro, objeto que tapa la cámara, iris que se abre desde un elemento de la escena) y con *ease*.
  - Nada de deslizamientos genéricos de cuadro completo ni cortinillas planas de esquina.
  - Durante la transición ambos planos siguen animados.
  - La transición no debe dejar ver bordes del decorado ni huecos.
- Prohibido el fundido a negro al inicio y al final.
- La transición termina justo en la palabra que inicia el plano siguiente: el plano saliente se alarga lo que dure la transición.

## 11. Formatos

- **16:9:** permite planos abiertos, escenarios laterales y varios personajes.
- **9:16:**
  - planos medios y primeros planos, con los sujetos apilados verticalmente;
  - acción en el tercio central;
  - texto entre el 15 % y el 75 % de la altura;
  - el 20 % inferior queda libre de elementos importantes (subtítulos e interfaz de la plataforma).

## 12. Flujo de producción

1. **Recepción:** guion, audio, transcripción con tiempos, comparación y alineado.
2. **Desglose:** lista de planos con frase de inicio, encuadre, acción, movimiento de cámara, elementos de ambientación, luz y transición.
3. **Biblia:**
   - paleta por escenario;
   - fichas de personajes;
   - fichas de escenarios (distribución, luz principal, hora);
   - lista de objetos que hay que investigar.
4. **Style frames:** 3–4 fotogramas finales de escenas distintas. Se inspeccionan con la lista de comprobación y se corrigen antes de seguir.
5. **Construcción:** kit reutilizable (recortes con contorno, personaje con rig, cámara con capas, luces, tarjetas) y escenas por bloques.
6. **Hojas de contacto por bloque:** 1–2 fotogramas por plano a 1/3 de escala, revisados y corregidos.
7. **Render completo** con el audio original sin modificar. La música y los efectos solo van si se pidieron, y siempre por debajo de la voz.
8. **Verificación técnica** (ffprobe y blackdetect) y **revisión visual final** sobre una muestra de cuadros de todo el video.
9. **Entrega** del archivo en el chat, y del proyecto en el repositorio si existe (sin `node_modules`, builds ni renders pesados).

## 13. Lista de comprobación final

- [ ] MP4 con la orientación pedida, 30 fps, audio presente, sin cuadros negros.
- [ ] Dura 1–2 s más que el audio, sin pantalla vacía al final, sin fade-in ni fade-out.
- [ ] Subtítulos según lo pedido: una palabra, abajo, discretos, con la ortografía del guion y sincronizados.
- [ ] Contorno blanco grueso alrededor de cada objeto completo, sin contornos en las piezas internas, también durante giros y cambios de vista.
- [ ] La vista de cada objeto y personaje corresponde a la colocación de la cámara en cada plano (3/4 solo con cámara a 3/4) y **no cambia durante el movimiento de cámara dentro del plano**.
- [ ] Sombras con la forma exacta del objeto, por debajo de todos los contornos, sin traspasar objetos y recortadas a la superficie que las recibe.
- [ ] Iluminación por escena: ambiente, huecos de luz con la forma del haz, color de la fuente, rim light y viñeta.
- [ ] Animación continua y variada, sin bucles mecánicos idénticos.
- [ ] Capas en el orden correcto: nada de lo que está detrás aparece delante.
- [ ] Paleta saturada con sombras de tono desplazado. Nada de negro puro ni grises apagados.
- [ ] Ninguna escena vacía: 4 capas, ambientación que cuenta el lugar, 2 o más elementos vivos con ritmo propio (no bucles idénticos).
- [ ] Personajes completos (con piernas), consistentes entre planos, ropa adaptada a la pose, sentados con apoyo.
- [ ] Nada flota, nada atraviesa otro objeto y todo lo apoyado tiene sombra de contacto.
- [ ] Luces ancladas a su fuente y dirección de luz coherente.
- [ ] Cámara suavizada, sin cabezas cortadas ni bordes del decorado visibles. Parallax coherente.
- [ ] Ningún texto o gráfico añade información que la narración no diga. Ortografía revisada.
- [ ] Objetos y lugares reales reconocibles (investigados).

## 14. Evitar

- Diapositivas: imagen fija con zoom y texto encima.
- Personajes rígidos, sin expresión, que cambian de diseño o que mantienen la misma vista aunque la cámara se mueva alrededor.
- Paletas apagadas, marrones o grises dominantes, negro puro.
- Contornos por pieza: convierten el dibujo en un rompecabezas.
- Escenas con una pared lisa y un personaje en el centro.
- Cámara que se mueve sin motivo o con movimiento lineal brusco.
- Cifras, nombres o datos que la voz no menciona.
- Copiar personajes, logotipos, mascotas o composiciones de las referencias.

## 15. Negaciones y precauciones

**Nunca:**

- Dibujar una sombra por encima de un contorno blanco, sobre otro objeto que está delante o fuera de la superficie que la recibe.
- Usar sombras genéricas (elipses, rectángulos) que no siguen la forma del objeto. Excepción: el contacto bajo los pies.
- Usar contornos finos o contornos por pieza.
- Redibujar o deformar objetos mientras la cámara se mueve dentro de un plano: anchos que cambian, ventanas que se desplazan, caras que aparecen solas.
- Usar luces como un círculo pegado encima de la escena, sin oscuridad ambiente, sin forma de haz y sin efecto en los objetos.
- Usar bucles mecánicos idénticos: todo el público moviéndose a la vez, el mismo parpadeo exacto, el mismo balanceo en todos los árboles.
- Dejar animaciones mínimas: un plano donde solo se mueve una cosa.
- Hacer detalles hipersimplificados:
  - árboles como triángulos o círculos sobre un palo;
  - montañas como un triángulo liso;
  - edificios como un rectángulo con dos ventanas;
  - multitudes como manchas iguales.

  Un árbol lleva tronco con ramas visibles, copa en varias masas de follaje de 2–3 tonos y luz de un lado. Una multitud está hecha de individuos distintos.
- Colocar capas en mal orden: un objeto de fondo delante de un personaje, un primer plano que no tapa lo que debe o una mesa que corta a quien está detrás de ella de forma imposible.
- Usar transiciones feas o genéricas: deslizamientos de pantalla completa sin motivo, cortinillas diagonales planas, fundidos largos.
- Dibujar personajes siempre en perfil o con la misma vista en todos los planos.
- Usar texto que repite lo que la imagen ya cuenta o que añade datos no narrados.

**Precauciones:**

- Antes del render completo, revisa los *style frames* a tamaño real (no solo miniaturas): grosor del contorno, sombras, luz y orden de capas.
- Revisa cada plano en tres momentos (inicio, mitad y final) para detectar cambios indeseados durante el movimiento de cámara.
- Comprueba que las transiciones no muestran bordes del decorado.
- Usa filtros SVG por objeto, no por pieza: su coste de render crece con el número de grupos filtrados.
- Usa semillas deterministas para cada variación (público, confeti, boiling), de modo que dos renders del mismo cuadro sean idénticos.

# Somerton · Título y miniatura

Video largo 16:9 · 7:14 · 101 escenas · archivo `somerton/out/somerton_v2.mp4` (no se sube a git, pesa 149 MB).

## Pregunta maestra
¿Quién era el hombre de la playa de Somerton, si hasta el nombre cosido en su ropa era de otro?

## Título elegido
**Somerton: el nombre en su ropa no era el suyo** (45 caracteres)

- Variante A/B: **El hombre de Somerton sigue sin nombre desde 1948** (49)
- Tercer finalista: **Tamám Shud: el papel oculto en el bolsillo de un muerto** (55)

Por qué gana: keyword al inicio, una sola idea, brecha de curiosidad honesta y se cumple dos veces. En 0:00-0:25 la voz cuenta lo de las etiquetas "Keane" y que el nombre no era el suyo. Hacia el minuto 6:20 se cierra el bucle: Keane era el sobrino de Webb y la ropa pasó a su tío.

## 10 títulos puntuados (1-5)

| # | Título | Car. | Curiosidad | Especificidad | Claridad 2 s | Promesa cumplible | Búsqueda | Total |
|---|---|---|---|---|---|---|---|---|
| 1 | Somerton: el nombre en su ropa no era el suyo | 45 | 5 | 4 | 5 | 5 | 5 | **24** |
| 2 | El hombre de Somerton sigue sin nombre desde 1948 | 49 | 4 | 5 | 5 | 5 | 5 | **24** |
| 3 | Tamám Shud: el papel oculto en el bolsillo de un muerto | 55 | 5 | 5 | 4 | 4 | 4 | **22** |
| 4 | Somerton: el ADN le dio un nombre. La policía, no | 49 | 5 | 4 | 4 | 3 (se cumple en 5:30, tarde) | 5 | 21 |
| 5 | ¿Quién era el hombre de la playa de Somerton? | 45 | 3 | 3 | 5 | 5 | 5 | 21 |
| 6 | Somerton: le arrancaron todas las etiquetas menos tres | 54 | 4 | 5 | 4 | 5 | 4 | 22 |
| 7 | El código del caso Somerton que nadie ha descifrado | 51 | 4 | 3 | 5 | 4 | 5 | 21 |
| 8 | La maleta que el hombre de Somerton dejó en la estación | 55 | 3 | 4 | 4 | 4 | 4 | 19 |
| 9 | Somerton: los zapatos limpios de un hombre en la arena | 54 | 4 | 4 | 3 | 4 | 4 | 19 |
| 10 | Caso Somerton: el teléfono escrito en un libro de poemas | 56 | 4 | 4 | 4 | 3 | 4 | 19 |

Descartados por regla: cualquier título con "Carl Webb" (spoiler) o con veredicto ("asesinado", "envenenado": la causa nunca se determinó).

## Miniatura (PNG 1280x720)

- `Miniatura_Somerton_A.png`: el hombre con una etiqueta "T. KEANE" en el pecho.
- `Miniatura_Somerton_B.png`: la misma, pero con el papel "Tamám Shud". Solo cambia esa variable.

Se generan con código en `somerton/src/Thumb.tsx` (composición `Thumb`):

```
npx remotion still Thumb out/miniatura.png --scale=0.6667 --gl=swangle
npx remotion still Thumb out/miniatura_B.png --props='{"v":"shud"}' --scale=0.6667 --gl=swangle
```

### Qué se tomó de las miniaturas de referencia (las de mucho CTR)
1. **Una cara grande** ocupando el 40-60 % del cuadro, a un lado. Las 4 referencias lo hacen.
2. **Una flecha blanca dibujada a mano** que une el texto con el detalle (referencia "the hidden effect").
3. **2-3 palabras enormes, una en rojo** ("Esto es *trampa*", "the hidden *effect*").
4. **Fondo oscuro con el sujeto iluminado**: contraste máximo y un solo punto focal.
5. Texto grueso con contorno oscuro y sombra, legible a 160 px.

### Capas
1. Fondo: playa de noche del propio video, oscurecida con un degradado radial que deja luz solo sobre el hombre.
2. Sujeto: retrato propio del hombre (`Bust` en `Thumb.tsx`), no el muñeco del video escalado, que a ese tamaño se veía tosco. Lleva pelo peinado hacia atrás en mechones con brillo, cara sombreada del lado contrario a la farola, ojos cerrados y gesto serio, y corbata a rayas. Sin sangre ni nada explícito.
   - El hombre y la pista forman un solo objeto: contorno blanco grueso (14 px) alrededor de toda la silueta y sombra con la misma forma, pegada al cuerpo (desplazada 16/20 px). Nunca una sombra suelta.
3. Elemento que no cuadra: la etiqueta "T. KEANE" (A) o el papel "Tamám Shud" (B).
4. Texto: "¿QUIÉN" en blanco y "ERA?" en rojo #E0302A. No repite el título, lo abre.
5. Esquina inferior derecha libre, para la duración que pone YouTube.

### Pruebas pasadas
- **160x90 px:** se leen el texto y la flecha. La etiqueta se distingue como forma, no como texto.
- **Grises:** "¿QUIÉN" se lee bien. "ERA?" pierde contraste pero se sigue leyendo.
- **Promesa:** la miniatura (¿quién era?) más el título (el nombre no era el suyo) da "¿y entonces quién era?". El video lo responde a medias, porque oficialmente sigue sin nombre.

### Desviaciones de la skill
La tipografía es Oswald 700 en lugar de Bebas Neue, porque es la fuente que ya está en local en `public/fonts`. Las dos son condensadas y gruesas.

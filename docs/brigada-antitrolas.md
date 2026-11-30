# La Brigada Antitrolas · leer primero

Aventura de Matemáticas de 5.º para el bloque de medida, áreas, estadística y azar. Mecánicas propias: no hay ninguna actividad, maqueta ni nombre del programa del cole ni de editoriales.

**La idea:** en el barrio hay anuncios que prometen demasiado («Bocadillo de 1 metro», «Botella de litro y medio», «Piso de 90 m²», «1 de cada 4 sobres trae brillante»). Goma, Boli y Fosforito montan una brigada que mide, pesa, cuenta y sella **VERDAD** o **TROLA**. Casi todos los retos acaban con un sello de tinta.

## Qué hay

Mapa: `/juegos/la-brigada-antitrolas/`. Seis expedientes, once juegos y el informe final.

| Expediente | Juego | Motor | Contenido |
|---|---|---|---|
| Longitudes | Un metro de bocadillo | inspeccion | Sumas y multiplicaciones con mm, cm, m y km; comparar con el anuncio; cuánto falta o sobra |
| | Titulares imposibles | unidades | Unidad con sentido (referencias: uña, dedo, paso, paseo), cambios de unidad prediciendo antes, intruso (¼ m = 0,25 m = 25 cm), ordenar con unidades mezcladas |
| Masas | La báscula del mercado | balanza | Equilibrar con la caja de pesas (1 kg 350 g, ¾ kg, 1,25 kg), pesas en los dos platos, báscula que marca de más (fija y por kilo) |
| | Medio kilo de chuches | mezcla | Inspecciones de masa (g, kg, mg, t) + cambios, intruso y ordenar |
| Capacidades | La botella de litro y medio | mezcla | Jarra graduada con rayas sin número: llenar hasta una cantidad, leer y sellar etiquetas, l/cl/ml |
| | Las jarras del comedor | probeta | Servir cantidades con medidas de 1 l, ½ l, ¼ l, 200 ml (mínimo de viajes) y trasvases con dos garrafas |
| Superficies | El piso de 90 m² | superficie | Área de rectángulos (largo × ancho), pisos en L, construir rectángulos de N u², medios cuadraditos (7,5 u²), cm² |
| | Vallas y baldosas | superficie | Perímetro de poliominós y polígonos con lados marcados iguales, todos los rectángulos de un área, misma área/distinto perímetro |
| Datos | La trituradora de números | datos | Persistencia multiplicativa, gráficos de barras con escala 1/2/5/10, sectores |
| | Nueve de cada diez | datos | Media (nivelando torres), mediana, moda, rango, histograma, muestras sesgadas, gráficos con el eje cortado |
| Azar | Los sobres de cromos | azar | Comparar probabilidades, Laplace en fracción / regla 0-1 / decimal / %, fabricar bolsas, ley de los grandes números, quiosco tramposo |
| Final | El gran informe | mezcla | Un caso de cada expediente |

Lo que ya estaba en la Feria de Otoño (ángulos, pares y nones, sumas y restas de cuatro cifras, problemas de grupos) no se repite.

## Decisiones

- **Siete motores nuevos** en `public/juegos/motores/`: `inspeccion`, `unidades`, `balanza`, `probeta`, `superficie`, `datos`, `azar`. Piezas comunes en `expediente.js`; estilos en `brigada.css` con prefijo `bg-` (había una colisión con `.mango`, ya resuelta).
- **Escena nueva** `brigada` (corcho con hilo rojo, carpeta, lupa, tampón) y **portada nueva** `arte: "brigada"` (carpeta de expediente con el anuncio grapado; al pulsar Jugar cae el sello TROLA).
- **Predecir antes de comprobar:** la balanza tiene freno; en los cambios de unidad se predice si el número crece o mengua; en la ley de los grandes números se predice antes de girar.
- **Trampas de verdad:** los anuncios son VERDAD más o menos la mitad de las veces; el gráfico con eje cortado también tiene casos honrados para que no se sellen todos como TROLA a ciegas.
- **Sin rayas que hagan la cuenta:** las garrafas del trasvase no tienen marcas; la jarra grande de las medidas, tampoco; el rectángulo que se arrastra enseña los lados, no el área.
- Los juegos se generan con `herramientas/brigada.py`; las fichas del catálogo, con `herramientas/brigada_catalogo.py` (tema `matematicas-brigada`).
- Las portadas del catálogo son capturas de la pantalla de título (como las demás).

## Probado

- Todos los niveles de los 12 juegos arrancan 4 veces seguidas sin errores de consola ni desborde (98 niveles).
- 210 retos resueltos automáticamente con la respuesta correcta: todos aceptados.
- Flujos completos (sello, balanza, jarra, medidas, rectángulo, barras, torres, histograma, quiosco): llegan a la corrección.
- Tablet vertical y horizontal. `npm run build` correcto. Los mapas y juegos anteriores siguen funcionando.

## Arte (30-11-2026)

Las 46 piezas del encargo (`docs/brigada-encargo-imagenes.md`) están en `public/juegos/motores/brigada/` en WebP (1,3 MB en total):
- `fondo-oficina.webp`: fondo de la escena `brigada`. En el mapa se ve entero; dentro de los juegos, en penumbra (velo azul al 80 %) para que no compita con el reto.
- `carpeta-<expediente>.webp`: cada compartimento del mapa es su carpeta (campo `carpeta` en el config del mapa; el mapa añade la clase `estilo-brigada`).
- `escena-<slug>.webp`: portada de cada juego (en `portada.js`, conjunto `BRIGADA`); al pulsar Jugar cae el sello TROLA.
- `placa-<slug>.webp` y `-silueta`: álbum de placas (en `pegatinas.js`, conjunto `BRIGADA`).
- `tampon-verdad.webp` y `tampon-trola.webp`: los tampones de los retos.

## Pendiente o por decidir

- `motores/brigada/placa-brigada.webp` (la insignia) está subida pero sin usar todavía.
- El texto de las fichas del catálogo es descriptivo; falta tu párrafo de cómo lo usas en clase.
- `matematicas-brigada` tiene `orden: -2` (sale antes que la Limpieza). Cámbialo si lo prefieres en otro sitio.

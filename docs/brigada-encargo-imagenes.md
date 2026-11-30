# La Brigada Antitrolas · encargo de imágenes

Para el generador de imágenes. Entrega en `Documents\ChatGPT\Imágenes Cajón del profe\para-claude-brigada\`, con las subcarpetas que se indican. Todo en **PNG con fondo transparente** salvo que se diga otra cosa. Claude las pasa a WebP y las coloca.

## Estilo común (pegar al principio de cada encargo)

> Ilustración plana para un juego educativo de niños de 10-11 años que tiene que parecer **guay, no infantil**: estética de expediente policial y cómic de detectives hecho con manualidades. Todo parece **cartulina recortada** con un poco de canto, sobre una mesa: celo, grapas, clips, tampones de tinta, hilo rojo de tablero de pistas. **Contorno azul marino (#1b1e3a) de grosor uniforme**, colores sólidos de esta paleta: amarillo #ffc531, cobalto #2f5bd3, fucsia #e8417a, cielo #5ec3ff, lima #9bd84a, naranja #ff8a1f, cartulina manila #f6dfa9, corcho #c99658, papel #fffdf6. Textura de papel muy suave. Luz desde arriba a la izquierda y sombra dura desplazada. **Nada de 3D realista, degradados de app, emojis, logotipos ni personajes de otras marcas.** Sin texto salvo el que se pide, en mayúsculas de rótulo.

Los tres personajes (Goma, Boli y Fosforito) **no** se dibujan en estas imágenes: ya están en la biblioteca de sprites.

## 1. El mapa: la oficina de la brigada (`mapa/`)

1. `fondo-oficina.png` — **1600 × 1000, sin transparencia.** Vista cenital de una mesa de oficina de detective dentro de un cajón, de noche, con un flexo que deja un círculo de luz cálida arriba a la izquierda. Bordes cargados y centro despejado (encima irán las seis carpetas): arriba a la derecha un tablero de corcho con fichas y hilo rojo entre chinchetas; abajo a la izquierda, carpetas apiladas y una taza con lápices; abajo a la derecha, una lupa y dos tampones (uno azul, uno rojo). Tono general azul noche con la mesa en madera oscura.
2. `carpeta-longitudes.png`, `carpeta-masas.png`, `carpeta-capacidades.png`, `carpeta-superficies.png`, `carpeta-datos.png`, `carpeta-azar.png` — **640 × 420.** Carpeta de expediente manila vista de frente, con pestaña, y grapada encima una «foto de la prueba» del caso:
   - longitudes: un bocadillo larguísimo con una cinta métrica al lado;
   - masas: una balanza de mercado de dos platos con una sandía;
   - capacidades: una botella con etiqueta «1,5 L» y una jarra graduada;
   - superficies: el plano de un piso con habitaciones de colores;
   - datos: un gráfico de barras con la barra de un lado exageradamente alta;
   - azar: sobres de cromos abiertos con un cromo brillante tornasolado.
   Cada carpeta con un clip de color distinto. Sin texto en la carpeta (el nombre lo pone la web).
3. `placa-brigada.png` — **600 × 600.** Insignia de inspector de cartulina dorada con estrella, borde azul marino y la leyenda **BRIGADA ANTITROLAS** en una cinta. Que parezca de juguete pero con orgullo.

## 2. Portadas de los juegos (`escenas/`)

**640 × 800, PNG transparente**, recortadas por el contorno, como las escenas de la Gran Limpieza (se ven al lado del título). Cada una, la prueba principal del caso sobre un trozo de cartulina, con algo que la haga sospechosa:

| Archivo | Qué sale |
|---|---|
| `escena-un-metro-de-bocadillo.png` | Bocadillo largo hecho de varios panes en fila, con un cartel de «1 METRO» pinchado con un palillo y una cinta métrica que no llega |
| `escena-titulares-imposibles.png` | Periódico doblado con un titular enorme «HORMIGA DE 4 METROS» y una hormiga pequeñita encima, mirándolo |
| `escena-la-bascula-del-mercado.png` | Balanza de dos platos de latón con freno rojo, pesas cilíndricas de 1 kg y 500 g y una sandía |
| `escena-medio-kilo-de-chuches.png` | Bolsa de chuches con etiqueta «½ KG», algunas chuches fuera y una lupa |
| `escena-la-botella-de-litro-y-medio.png` | Botella de agua con etiqueta «1,5 L» vaciándose en una jarra graduada que no llega a la raya |
| `escena-las-jarras-del-comedor.png` | Dos garrafas sin rayas (una grande, una mediana) y medidas de 1 l, ½ l y ¼ l en fila, en una bandeja de comedor |
| `escena-el-piso-de-90-metros.png` | Plano de un piso en forma de L sobre un cartel de inmobiliaria «90 m²» con una esquina despegada |
| `escena-vallas-y-baldosas.png` | Huerto escolar visto desde arriba, hecho de baldosas cuadradas, rodeado de una valla de madera con un rollo de valla al lado |
| `escena-la-trituradora-de-numeros.png` | Máquina de cartulina con embudo arriba, engranajes y una manivela; entra un «39» y sale un «27» |
| `escena-nueve-de-cada-diez.png` | Cartel publicitario «9 DE CADA 10» con un gráfico de barras tramposo (eje que no empieza en 0) |
| `escena-los-sobres-de-cromos.png` | Quiosco pequeño con sobres de cromos colgados, uno abierto con un cromo brillante tornasolado |
| `escena-el-gran-informe.png` | Carpeta gorda de informe con seis sellos de tinta («VERDAD» en azul y «TROLA» en rojo) y un lazo |

## 3. Placas del álbum (`placas/`)

**320 × 320, PNG transparente.** Una placa por juego: insignia de cartulina (forma de estrella de sheriff, escudo o medalla, que varíe) con el objeto del caso en el centro, contorno azul marino, con un poco de canto. Además, **la misma placa en silueta gris plana** (#c9cfdd, sin detalles) para los huecos del álbum, con `-silueta` al final del nombre.

`placa-un-metro-de-bocadillo` (bocadillo), `placa-titulares-imposibles` (periódico), `placa-la-bascula-del-mercado` (balanza), `placa-medio-kilo-de-chuches` (chuche), `placa-la-botella-de-litro-y-medio` (botella), `placa-las-jarras-del-comedor` (jarra), `placa-el-piso-de-90-metros` (casita con plano), `placa-vallas-y-baldosas` (valla), `placa-la-trituradora-de-numeros` (engranaje), `placa-nueve-de-cada-diez` (gráfico de barras), `placa-los-sobres-de-cromos` (cromo brillante), `placa-el-gran-informe` (estrella dorada grande, la más vistosa).

## 4. Opcional: el tampón

`tampon-verdad.png` y `tampon-trola.png` — **300 × 300**: tampones de madera vistos de lado con la goma entintada (azul y roja). Si quedan bien, sustituyen a los tampones dibujados con CSS.

## leer-primero.md de la entrega

Que diga qué imágenes hay, cuáles faltan o no han salido bien y si alguna tiene fondo que haya que recortar.

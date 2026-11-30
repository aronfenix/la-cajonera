# Fichas del catálogo de La Brigada Antitrolas. Uso: python3 herramientas/brigada_catalogo.py
import os, re, json
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(AQUI, '..')
FECHA = '2026-11-30'
TEXTOS = {
  'la-brigada-antitrolas': ('Mapa de la aventura: anuncios del barrio que prometen demasiado y una brigada que mide, pesa, cuenta y sella VERDAD o TROLA.', 'La portada de la aventura: seis expedientes (longitudes, masas, capacidades, superficies, datos y azar) con sus juegos, y el informe final, que se abre cuando están todos resueltos en esa tablet. No bloquea nada: cada juego se puede jugar suelto.'),
  'un-metro-de-bocadillo': (None, 'Cada anuncio promete una medida y la brigada tiene las pruebas: cuántas piezas hay y cuánto mide cada una. Se calcula el total en la unidad que se pide (sumando y multiplicando, y pasando de mm a cm o de m a km cuando hace falta), se compara con el anuncio y se sella. En los niveles altos hay que decir también cuánto le falta o le sobra.'),
  'titulares-imposibles': (None, 'Titulares con la unidad cambiada («una hormiga de 4 m») que se arreglan con referencias: una uña, un dedo, un paso, diez minutos andando. Después, cambios de unidad prediciendo antes si el número saldrá más grande o más pequeño, la tarjeta intrusa entre medidas que dicen lo mismo (¼ m, 0,25 m, 25 cm) y medidas para ordenar con unidades mezcladas.'),
  'la-bascula-del-mercado': (None, 'Una balanza de dos platos con freno: se ponen las pesas pensando y luego se suelta. Hay que equilibrar lo que dice la etiqueta (1 kg 350 g, ¾ kg, 1,25 kg), averiguar cuánto pesa algo cuando también hay pesas en su plato y pillar a una báscula de frutería que marca de más.'),
  'medio-kilo-de-chuches': (None, 'Anuncios de masa: bolsas de medio kilo, mochilas que «casi no pesan», un camión y un puente, una tarta. Se suman y multiplican gramos, kilos, miligramos y toneladas, y se relacionan ½ kg, 0,5 kg y 500 g.'),
  'la-botella-de-litro-y-medio': (None, 'Jarras graduadas en las que no todas las rayas tienen número: hay que averiguar cuánto vale cada raya para llenar hasta una cantidad o para leer lo que trae una botella y sellar su etiqueta. Con cambios entre litros, centilitros y mililitros.'),
  'las-jarras-del-comedor': (None, 'Servir una cantidad exacta (1 ¾ l, 2 l 350 ml…) con medidas de 1 l, ½ l, ¼ l y 200 ml en los menos viajes posibles, y el reto de las dos garrafas sin rayas: con una de 5 l y otra de 3 l, conseguir justo 4 l.'),
  'el-piso-de-90-metros': (None, 'Planos de pisos de anuncio hechos de habitaciones rectangulares: área de cada una (largo × ancho), suma y sello. También construir rectángulos de un área dada en la cuadrícula y medir romboides, trapecios y triángulos con medios cuadraditos.'),
  'vallas-y-baldosas': (None, 'Perímetro: cuánta valla rodea un huerto de cuadraditos o una parcela con lados iguales marcados. Y la relación con el área: todos los rectángulos de 24 baldosas y cuánta valla necesita cada uno, o pintar figuras con la misma área y distinto perímetro.'),
  'la-trituradora-de-numeros': (None, 'Una máquina que multiplica las cifras de un número hasta que queda una sola (persistencia multiplicativa), gráficos de barras que se construyen arrastrando cada barra con escalas de 1, 2, 5 y 10, y gráficos de sectores que se leen con fracciones.'),
  'nueve-de-cada-diez': (None, 'Media (primero nivelando torres de cubos), mediana, moda y rango de estimaciones de medidas, un histograma por intervalos, y estadística que hace trampa: encuestas hechas a quien no toca y gráficos con el eje cortado.'),
  'los-sobres-de-cromos': (None, 'Probabilidad con cromos y ruletas: en qué caja es más fácil que salga brillante, la probabilidad como fracción, en la regla del 0 al 1, en decimal y en porcentaje, bolsas fabricadas a medida, girar 10, 100 y 1 000 veces, y abrir sobres para decidir si un quiosco miente.'),
  'el-gran-informe': (None, 'El final de la aventura: un caso de cada expediente.'),
}
ORDEN = list(TEXTOS)
for k, slug in enumerate(ORDEN):
    html = open(os.path.join(RAIZ, 'public', 'juegos', slug, 'index.html')).read()
    titulo = re.search(r'<title>(.*?) · La cajonera</title>', html).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', html).group(1)
    resumen, cuerpo = TEXTOS[slug]
    md = f'''---
titulo: "{titulo}"
tema: matematicas-brigada
tipo: juego
resumen: "{resumen or desc}"
fecha: {FECHA}
portada: /src/media/portadas/{slug}.jpg
enlace: /juegos/{slug}/
orden: {k}
---

{cuerpo}
'''
    open(os.path.join(RAIZ, 'src', 'content', 'materiales', f'{slug}.md'), 'w').write(md)
print('fichas:', len(ORDEN))

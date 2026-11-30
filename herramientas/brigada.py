# La Brigada Antitrolas: medida (longitud, masa, capacidad), área y perímetro, estadística y azar.
# Uso: python3 herramientas/brigada.py   (desde la raíz del repo o desde herramientas/)
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(AQUI, 'juegos.py')).read().split("PERSONAJES =")[0])
BASE = os.path.join(AQUI, '..', 'public', 'juegos')
VOLVER = '../la-brigada-antitrolas/'
T = True

def escribe(slug, desc, cfg, quien='boli'):
    cfg = {"area": "matematicas", "escena": "brigada", "volver": VOLVER, **cfg, 'personaje': quien}
    os.makedirs(f'{BASE}/{slug}', exist_ok=True)
    with open(f'{BASE}/{slug}/index.html', 'w') as f:
        f.write(PLANTILLA.format(titulo=cfg['titulo'], desc=desc, config=json.dumps(cfg, ensure_ascii=False, indent=2)))

PLACA = {"nota": "BRIGADA ANTITROLAS. SI ALGO NO CUADRA, SE MIDE.", "firma": "La jefatura"}

# ------------------------------------------------------------ Expediente 1: longitudes
escribe('un-metro-de-bocadillo', 'Comprobar anuncios de longitudes: sumar y multiplicar medidas (panes, vagones, hormigas, vueltas a la pista, trozos de bufanda) y comparar con lo que promete el anuncio, pasando de mm a cm, de cm a m y de m a km.', {
  "motor": "inspeccion", "titulo": "Un metro de bocadillo",
  "subtitulo": "Los anuncios del barrio prometen medidas espectaculares. La brigada tiene las pruebas: piezas, vagones, hormigas, vueltas.",
  "portada": {"arte": "brigada", "rotulo": "1 METRO", "objetivo": "Calcula cuánto mide de verdad, compáralo con el anuncio y sella: VERDAD o TROLA.", "frase": "Un metro son cien centímetros. Aquí y en Bocatas Lola."},
  "historia": [PLACA,
    {"quien": "boli", "pose": "seguro", "texto": "Nueva denuncia. Bocatas Lola dice que su bocadillo mide un metro. Yo lo he visto de cerca."},
    {"quien": "boli", "pose": "pista", "texto": "Tenemos las pruebas: cuántos panes lleva y cuánto mide cada uno. El resto es cuenta y sello."}],
  "saludo": "Primero **el total**, luego **el sello**.",
  "observa": "Una hormiga mide 4 mm. ¿Puede una fila de 5 hormigas medir 200 cm? ¿Cómo lo sabes sin hacer la cuenta?",
  "niveles": [
    {"modo": "inspecciona", "generar": {"mag": "longitud", "dif": 1}},
    {"modo": "inspecciona", "diferencia": T, "generar": {"mag": "longitud", "dif": 1}},
    {"modo": "inspecciona", "generar": {"mag": "longitud", "dif": 2}},
    {"modo": "inspecciona", "diferencia": T, "generar": {"mag": "longitud", "dif": 3}},
    {"modo": "inspecciona", "generar": {"mag": "longitud", "dif": 3}},
    {"modo": "inspecciona", "diferencia": T, "generar": {"mag": "longitud", "dif": 4}},
    {"modo": "inspecciona", "diferencia": T, "generar": {"mag": "longitud", "dif": 5}}
  ]
}, 'boli')

escribe('titulares-imposibles', 'Medidas con sentido: arreglar titulares con la unidad equivocada usando referencias (una uña, un dedo, un paso), pasar de una unidad a otra prediciendo antes si el número crece o mengua, encontrar la medida intrusa y ordenar medidas con unidades mezcladas.', {
  "motor": "unidades", "titulo": "Titulares imposibles",
  "subtitulo": "El Diario del Cajón tiene un becario nuevo. Escribe los números bien… y las unidades como le da la gana.",
  "portada": {"arte": "brigada", "rotulo": "DIARIO", "objetivo": "Arregla los titulares antes de que salga el periódico: la unidad tiene que tener sentido.", "frase": "Una hormiga de 4 metros. Ya.", "piezas": ["mm", "cm", "km"]},
  "historia": [PLACA,
    {"quien": "fosforito", "pose": "asombro", "texto": "¡Titular de hoy: «Una hormiga mide 4 m»! ¡Hay que avisar a todo el mundo!"},
    {"quien": "boli", "pose": "seguro", "texto": "O hay que avisar al becario. Un metro es un paso largo. Una hormiga es… el grosor de unas uñas."},
    {"quien": "fosforito", "pose": "pista", "texto": "Vale. Antes de creernos un número, miramos si la unidad tiene sentido."}],
  "saludo": "Piensa en **una uña, un dedo, un paso** y **un paseo**.",
  "observa": "Cuando pasas de metros a centímetros, ¿por qué el número se hace más grande si la medida es la misma?",
  "niveles": [
    {"modo": "arregla", "generar": {"mag": "longitud"}},
    {"modo": "cambia", "generar": {"mag": "longitud", "dif": 1}},
    {"modo": "arregla", "generar": {"mag": ["longitud", "masa", "capacidad"]}},
    {"modo": "cambia", "generar": {"mag": "longitud", "dif": 2}},
    {"modo": "intruso", "generar": {"mag": "longitud", "dif": 2}},
    {"modo": "cambia", "generar": {"mag": "longitud", "dif": 4}},
    {"modo": "ordena", "generar": {"mag": "longitud", "dif": 2}},
    {"modo": "cambia", "generar": {"mag": "longitud", "dif": 5}}
  ]
}, 'fosforito')

# ------------------------------------------------------------ Expediente 2: masas
escribe('la-bascula-del-mercado', 'Masas con una balanza de dos platos: equilibrar con la caja de pesas lo que dice la etiqueta (1 kg 350 g, ¾ kg, 1,25 kg), averiguar cuánto pesa algo con pesas en los dos platos, y desenmascarar una báscula que marca de más.', {
  "motor": "balanza", "titulo": "La báscula del mercado",
  "subtitulo": "En el mercado hay quejas: etiquetas que no cuadran y una báscula que marca de más. La brigada trae su balanza y su caja de pesas.",
  "portada": {"arte": "brigada", "rotulo": "MERCADO", "objetivo": "Equilibra la balanza con las pesas justas, descubre cuánto pesa lo que no tiene etiqueta y pilla a la báscula tramposa.", "frase": "Un kilo de verdad pesa mil gramos. Ni uno menos."},
  "historia": [PLACA,
    {"quien": "goma", "pose": "seguro", "texto": "Esta balanza tiene más años que yo. Y no se equivoca nunca: si los dos platos pesan igual, se queda quieta."},
    {"quien": "goma", "pose": "pista", "texto": "Tiene freno. Pones las pesas pensando, quitas el freno y miras. Nada de probar a lo loco."}],
  "saludo": "Antes de quitar el freno, **haz la cuenta**.",
  "observa": "Si en los dos platos de una balanza en equilibrio quitas una pesa de 100 g de cada lado, ¿qué pasa? ¿Por qué sirve eso para averiguar lo que pesa algo?",
  "niveles": [
    {"modo": "equilibra", "generar": {"dif": 1}},
    {"modo": "misterio", "generar": {"dif": 1}},
    {"modo": "equilibra", "generar": {"dif": 2}},
    {"modo": "equilibra", "generar": {"dif": 3}},
    {"modo": "misterio", "generar": {"dif": 3}},
    {"modo": "trucada", "generar": {"dif": 2}},
    {"modo": "equilibra", "generar": {"dif": 4}},
    {"modo": "misterio", "generar": {"dif": 4}},
    {"modo": "trucada", "generar": {"dif": 4}}
  ]
}, 'goma')

escribe('medio-kilo-de-chuches', 'Masas en anuncios: sumar y multiplicar gramos, kilos, miligramos y toneladas para comprobar bolsas, mochilas, camiones y tartas, y relacionar ½ kg, ¼ kg, 0,25 kg y 250 g.', {
  "motor": "mezcla", "titulo": "Medio kilo de chuches",
  "subtitulo": "Bolsas que no llegan al medio kilo, mochilas que «casi no pesan» y un camión que dice que el puente aguanta. Toca pesar.",
  "portada": {"arte": "brigada", "rotulo": "½ KG", "objetivo": "Calcula lo que pesa de verdad, compáralo con lo que promete el anuncio y sella.", "frase": "Medio kilo son quinientos gramos. No cuatrocientos ochenta."},
  "historia": [PLACA,
    {"quien": "fosforito", "pose": "asombro", "texto": "¡Bolsa de medio kilo de chuches! Las he contado: cuarenta y ocho. ¿Es mucho? ¿Es poco?"},
    {"quien": "boli", "pose": "seguro", "texto": "Depende de lo que pese cada una. Contar no basta. Hay que multiplicar."}],
  "saludo": "**½ kg = 500 g** y **¼ kg = 250 g**.",
  "observa": "¿Qué pesa más, ¼ kg de plumas o 250 g de clavos? ¿Y 0,5 kg de chuches o medio kilo de chuches?",
  "niveles": [
    {"motor": "inspeccion", "modo": "inspecciona", "generar": {"mag": "masa", "dif": 1}},
    {"motor": "unidades", "modo": "cambia", "generar": {"mag": "masa", "dif": 1}},
    {"motor": "inspeccion", "modo": "inspecciona", "diferencia": T, "generar": {"mag": "masa", "dif": 2}},
    {"motor": "unidades", "modo": "intruso", "generar": {"mag": "masa", "dif": 2}},
    {"motor": "inspeccion", "modo": "inspecciona", "generar": {"mag": "masa", "dif": 3}},
    {"motor": "unidades", "modo": "ordena", "generar": {"mag": "masa", "dif": 3}},
    {"motor": "inspeccion", "modo": "inspecciona", "diferencia": T, "generar": {"mag": "masa", "dif": 4}},
    {"motor": "unidades", "modo": "cambia", "generar": {"mag": "masa", "dif": 5}},
    {"motor": "inspeccion", "modo": "inspecciona", "generar": {"mag": "masa", "dif": 5}}
  ]
}, 'fosforito')

# ------------------------------------------------------------ Expediente 3: capacidades
escribe('la-botella-de-litro-y-medio', 'Capacidades con jarras graduadas: llenar hasta ¾ l o 1 400 ml averiguando cuánto vale cada raya, comprobar si una botella trae lo que dice la etiqueta y relacionar litros, centilitros y mililitros.', {
  "motor": "mezcla", "titulo": "La botella de litro y medio",
  "subtitulo": "Aguas del Cajón vende botellas «de litro y medio». La brigada tiene una jarra graduada y muchas ganas de vaciarlas.",
  "portada": {"arte": "brigada", "rotulo": "1,5 L", "objetivo": "Llena la jarra justo hasta donde dice el pedido y destapa las etiquetas que mienten.", "frase": "Las rayas sin número también cuentan."},
  "historia": [PLACA,
    {"quien": "goma", "pose": "seguro", "texto": "Una jarra graduada. Fíjate: no todas las rayas tienen número. Algunas hay que adivinarlas."},
    {"quien": "goma", "pose": "pista", "texto": "Adivinar no. Contar. Entre dos números, cuántos saltos hay. Y ya sabes cuánto vale cada raya."}],
  "saludo": "¿Cuánto vale **cada raya**?",
  "observa": "Si entre el 0 y el 100 de una jarra hay cuatro rayas, ¿cuánto vale cada una? ¿Y si hubiera nueve?",
  "niveles": [
    {"motor": "probeta", "modo": "llena", "generar": {"dif": 1}},
    {"motor": "probeta", "modo": "inspecciona", "generar": {"dif": 1}},
    {"motor": "probeta", "modo": "llena", "generar": {"dif": 2}},
    {"motor": "unidades", "modo": "cambia", "generar": {"mag": "capacidad", "dif": 3}},
    {"motor": "probeta", "modo": "llena", "generar": {"dif": 3}},
    {"motor": "probeta", "modo": "inspecciona", "generar": {"dif": 4}},
    {"motor": "unidades", "modo": "intruso", "generar": {"mag": "capacidad", "dif": 3}},
    {"motor": "probeta", "modo": "llena", "generar": {"dif": 5}},
    {"motor": "inspeccion", "modo": "inspecciona", "diferencia": T, "generar": {"mag": "capacidad", "dif": 4}}
  ]
}, 'goma')

escribe('las-jarras-del-comedor', 'Capacidades sumando y restando: servir una cantidad exacta con medidas de 1 l, ½ l, ¼ l y 200 ml en los menos viajes posibles, y conseguir una cantidad con dos garrafas sin rayas.', {
  "motor": "probeta", "titulo": "Las jarras del comedor",
  "subtitulo": "La cocinera del comedor pide cantidades exactas y en la cocina no hay ni una jarra con rayas. Solo medidas sueltas y dos garrafas.",
  "portada": {"arte": "brigada", "rotulo": "COMEDOR", "objetivo": "Sirve la cantidad exacta con los menos viajes posibles. Y luego, el reto de las dos garrafas.", "frase": "Sin rayas también se mide. Con la cabeza."},
  "historia": [PLACA,
    {"quien": "fosforito", "pose": "asombro", "texto": "¡Un litro y tres cuartos de zumo! ¡Y no hay ni una jarra con rayas!"},
    {"quien": "boli", "pose": "seguro", "texto": "Hay una medida de litro, una de medio y una de cuarto. Con eso se sirve cualquier cosa. Con cabeza."}],
  "saludo": "**½ l = 500 ml**. **¼ l = 250 ml**.",
  "observa": "Con una garrafa de 5 l y otra de 3 l, ¿cómo consigues 4 l? ¿Y 1 l? ¿Qué cuenta estás haciendo cuando trasvasas?",
  "niveles": [
    {"modo": "jarras", "generar": {"dif": 1}},
    {"modo": "jarras", "generar": {"dif": 2}},
    {"modo": "jarras", "generar": {"dif": 3}},
    {"modo": "trasvasa", "generar": {"dif": 1}},
    {"modo": "jarras", "generar": {"dif": 4}},
    {"modo": "trasvasa", "generar": {"dif": 3}},
    {"modo": "jarras", "generar": {"dif": 5}},
    {"modo": "trasvasa", "generar": {"dif": 5}}
  ]
}, 'boli')

# ------------------------------------------------------------ Expediente 4: superficies
escribe('el-piso-de-90-metros', 'Áreas: calcular la superficie de pisos de anuncio sumando habitaciones rectangulares (largo × ancho), construir rectángulos de un área dada en la cuadrícula y medir figuras con medios cuadraditos (romboides, trapecios, triángulos) en u², m² y cm².', {
  "motor": "superficie", "titulo": "El piso de 90 m²",
  "subtitulo": "La Inmobiliaria Cercanías anuncia pisos enormes. Los planos dicen otra cosa.",
  "portada": {"arte": "brigada", "rotulo": "90 m²", "objetivo": "Calcula el área de verdad de cada piso y sella el anuncio. Y aprende a medir figuras que no son rectángulos.", "frase": "Metro cuadrado: un cuadrado de un metro de lado. No otra cosa."},
  "historia": [PLACA,
    {"quien": "boli", "pose": "piensa", "texto": "«Piso de 90 metros cuadrados, luminoso». Luminoso será. Noventa, ya lo veremos."},
    {"quien": "goma", "pose": "seguro", "texto": "Cada cuadradito del plano es un metro cuadrado. Un rectángulo de 5 por 4 son 4 filas de 5."},
    {"quien": "boli", "pose": "seguro", "texto": "Largo por ancho. Habitación por habitación. Y luego, a sumar."}],
  "saludo": "El área de un rectángulo: **largo × ancho**.",
  "observa": "¿Por qué el área de un rectángulo se calcula multiplicando? ¿Y por qué un triángulo es la mitad de su rectángulo?",
  "niveles": [
    {"modo": "construye", "generar": {"dif": 1}},
    {"modo": "piso", "generar": {"dif": 1}},
    {"modo": "piso", "generar": {"dif": 2}},
    {"modo": "mitades", "generar": {"dif": 2}},
    {"modo": "construye", "generar": {"dif": 3}},
    {"modo": "piso", "generar": {"dif": 3}},
    {"modo": "mitades", "generar": {"dif": 4}},
    {"modo": "piso", "generar": {"dif": 4}},
    {"modo": "piso", "generar": {"dif": 5}}
  ]
}, 'boli')

escribe('vallas-y-baldosas', 'Perímetros y su relación con el área: calcular cuánta valla rodea huertos de cuadraditos y polígonos con lados iguales marcados, encontrar todos los rectángulos de un área y pintar figuras con la misma área y distinto perímetro.', {
  "motor": "superficie", "titulo": "Vallas y baldosas",
  "subtitulo": "Denuncia en el huerto del cole: dos parcelas con las mismas baldosas necesitan distinta valla. ¿Truco o verdad?",
  "portada": {"arte": "brigada", "rotulo": "VALLA", "objetivo": "Calcula la valla de cada parcela y descubre si más baldosas significa siempre más valla.", "frase": "La valla va por fuera. Las baldosas, por dentro."},
  "historia": [PLACA,
    {"quien": "fosforito", "pose": "asombro", "texto": "¡Dos huertos con 12 baldosas cada uno! ¡Y uno necesita el doble de valla! ¡Trampa!"},
    {"quien": "goma", "pose": "seguro", "texto": "O no. Las baldosas son el área: lo de dentro. La valla es el perímetro: el borde. No tienen por qué ir juntos."}],
  "saludo": "**Área**: lo de dentro. **Perímetro**: el borde.",
  "observa": "¿Puede una figura tener más área que otra y menos perímetro? Dibuja un ejemplo.",
  "niveles": [
    {"modo": "perimetro", "generar": {"dif": 1, "tipo": "poli"}},
    {"modo": "perimetro", "generar": {"dif": 3}},
    {"modo": "construye", "todos": T, "generar": {"dif": 2}},
    {"modo": "perimetro", "generar": {"dif": 2, "tipo": "poli"}},
    {"modo": "pinta", "generar": {"dif": 2}},
    {"modo": "perimetro", "generar": {"dif": 4}},
    {"modo": "pinta", "generar": {"dif": 4, "tipo": "mismoP"}},
    {"modo": "construye", "todos": T, "generar": {"dif": 4}},
    {"modo": "pinta", "generar": {"dif": 5, "tipo": "exacto"}}
  ]
}, 'goma')

# ------------------------------------------------------------ Expediente 5: datos
escribe('la-trituradora-de-numeros', 'Multiplicaciones y gráficos: la persistencia multiplicativa (multiplicar las cifras de un número hasta que quede una), construir gráficos de barras con escalas de 1, 2, 5 y 10 y leer gráficos de sectores.', {
  "motor": "datos", "titulo": "La trituradora de números",
  "subtitulo": "En el sótano de la brigada hay una máquina que se come números y escupe otros más pequeños. Y una pila de encuestas sin dibujar.",
  "portada": {"arte": "brigada", "rotulo": "DATOS", "objetivo": "Alimenta la trituradora multiplicando cifras y convierte las encuestas en gráficos que se entiendan de un vistazo.", "frase": "Un número entra. Otro sale. Y así hasta que se cansa."},
  "historia": [PLACA,
    {"quien": "fosforito", "pose": "celebra", "texto": "¡Le meto el 39 y sale 27! ¡Le meto el 27 y sale 14! ¡Y luego 4! ¡Tres vueltas!"},
    {"quien": "boli", "pose": "seguro", "texto": "Multiplica las cifras. Hasta que queda una sola. Y apunta cuántas vueltas aguanta cada número."}],
  "saludo": "La trituradora **multiplica** las cifras.",
  "observa": "¿Por qué los números con un 0 se paran enseguida en la trituradora? ¿Y con un 5 y una cifra par?",
  "niveles": [
    {"modo": "trituradora", "generar": {"dif": 1}},
    {"modo": "barras", "generar": {"dif": 1}},
    {"modo": "trituradora", "generar": {"dif": 2}},
    {"modo": "sectores", "generar": {"dif": 1}},
    {"modo": "barras", "generar": {"dif": 2}},
    {"modo": "trituradora", "generar": {"dif": 4}},
    {"modo": "barras", "generar": {"dif": 3}},
    {"modo": "sectores", "generar": {"dif": 3}},
    {"modo": "barras", "generar": {"dif": 4}}
  ]
}, 'fosforito')

escribe('nueve-de-cada-diez', 'Estadística crítica: media (nivelando torres), mediana, moda y rango de estimaciones de medidas, histogramas por intervalos, elegir a quién preguntar para que una encuesta no salga sesgada y gráficos con el eje cortado.', {
  "motor": "datos", "titulo": "Nueve de cada diez",
  "subtitulo": "«Nueve de cada diez alumnos prefieren…». ¿Qué diez? ¿Preguntados dónde? La brigada revisa encuestas y gráficos.",
  "portada": {"arte": "brigada", "rotulo": "9 / 10", "objetivo": "Resume los datos con media, mediana, moda y rango, y descubre qué encuestas y qué gráficos hacen trampa.", "frase": "Los números no mienten. Los que los dibujan, a veces."},
  "historia": [PLACA,
    {"quien": "boli", "pose": "piensa", "texto": "«Nueve de cada diez alumnos prefieren el baloncesto». Preguntaron a la salida del entrenamiento de baloncesto."},
    {"quien": "goma", "pose": "seguro", "texto": "Los datos pueden ser ciertos y la conclusión, una trola. Depende de a quién preguntes y de cómo lo dibujes."}],
  "saludo": "Media, mediana, moda… y **mucho ojo**.",
  "observa": "Si en una clase la media de hermanos es 1,5, ¿hay alguien con un hermano y medio? ¿Qué significa entonces?",
  "niveles": [
    {"modo": "resumen", "generar": {"dif": 1, "que": "media"}},
    {"modo": "resumen", "generar": {"dif": 2, "que": "rango"}},
    {"modo": "muestra", "generar": {"dif": 1}},
    {"modo": "resumen", "generar": {"dif": 3, "que": "mediana"}},
    {"modo": "grafico", "generar": {"dif": 2}},
    {"modo": "resumen", "generar": {"dif": 3, "que": "moda"}},
    {"modo": "histograma", "generar": {"dif": 3}},
    {"modo": "resumen", "generar": {"dif": 4, "que": "media"}},
    {"modo": "muestra", "generar": {"dif": 4}},
    {"modo": "resumen", "generar": {"dif": 5, "que": "mediana"}}
  ]
}, 'boli')

# ------------------------------------------------------------ Expediente 6: azar
escribe('los-sobres-de-cromos', 'Probabilidad: comparar dónde es más fácil que salga un cromo brillante, calcular probabilidades con la regla de Laplace como fracción, en la regla del 0 al 1, en decimal y en porcentaje, construir bolsas que cumplan una probabilidad y comprobar con muchos sobres si un quiosco dice la verdad.', {
  "motor": "azar", "titulo": "Los sobres de cromos",
  "subtitulo": "El Kiosko Lolo jura que uno de cada cuatro sobres trae cromo brillante. Medio colegio sospecha. La brigada compra sobres.",
  "portada": {"arte": "brigada", "rotulo": "CROMOS", "objetivo": "Calcula qué es más probable, fabrica bolsas a medida y abre los sobres que hagan falta para pillar al quiosco.", "frase": "La suerte no se adivina. Se calcula."},
  "historia": [PLACA,
    {"quien": "fosforito", "pose": "celebra", "texto": "¡He abierto dos sobres y los dos traían brillante! ¡El quiosco dice la verdad!"},
    {"quien": "goma", "pose": "seguro", "texto": "Dos sobres son muy pocos. La suerte engaña cuando se mira poco rato."},
    {"quien": "boli", "pose": "seguro", "texto": "Casos que valen entre casos posibles. Y luego, muchos sobres. Así se pilla a un tramposo."}],
  "saludo": "Probabilidad = **casos que valen / casos posibles**.",
  "observa": "Si lanzas una moneda 10 veces y salen 7 caras, ¿está trucada? ¿Y si la lanzas 1 000 veces y salen 700?",
  "niveles": [
    {"modo": "apuesta", "generar": {"dif": 1}},
    {"modo": "probabilidad", "generar": {"dif": 1}},
    {"modo": "apuesta", "generar": {"dif": 2}},
    {"modo": "probabilidad", "generar": {"dif": 3}},
    {"modo": "fabrica", "generar": {"dif": 2}},
    {"modo": "grandes", "generar": {"dif": 3}},
    {"modo": "probabilidad", "generar": {"dif": 4}},
    {"modo": "trucada", "generar": {"dif": 4}},
    {"modo": "fabrica", "generar": {"dif": 4}},
    {"modo": "apuesta", "generar": {"dif": 5}}
  ]
}, 'goma')

# ------------------------------------------------------------ El final: el gran informe (un reto de cada motor)
escribe('el-gran-informe', 'El final de la Brigada Antitrolas: un caso de cada expediente (longitudes, masas, capacidades, áreas y perímetros, datos y azar) para escribir el informe de fin de trimestre.', {
  "motor": "mezcla", "titulo": "El gran informe",
  "subtitulo": "Fin de trimestre. La jefatura quiere un informe con un caso de cada expediente. Sin trolas.",
  "portada": {"arte": "brigada", "rotulo": "INFORME", "objetivo": "Un caso de cada expediente. Calcula, compara y sella.", "frase": "Diez casos. Diez sellos. Cero trolas."},
  "historia": [{"nota": "QUIERO EL INFORME EL VIERNES. CON PRUEBAS.", "firma": "La jefatura"},
    {"quien": "boli", "pose": "seguro", "texto": "El informe final. Un caso de cada expediente, y nada de corregir con tipex."},
    {"quien": "goma", "pose": "animo", "texto": "Lo que no te salga, lo piensas otra vez. Para eso estoy."}],
  "saludo": "Un caso de cada. **Con calma.**",
  "observa": "De todo lo que ha investigado la brigada, ¿qué trola te ha parecido más difícil de pillar? ¿Por qué?",
  "rondas": [
    {"motor": "inspeccion", "modo": "inspecciona", "generar": {"mag": "longitud", "dif": 3}},
    {"motor": "unidades", "modo": "cambia", "generar": {"mag": ["longitud", "masa", "capacidad"], "dif": 3}},
    {"motor": "balanza", "modo": "misterio", "generar": {"dif": 3}},
    {"motor": "probeta", "modo": "llena", "generar": {"dif": 4}},
    {"motor": "inspeccion", "modo": "inspecciona", "generar": {"mag": "capacidad", "dif": 3}},
    {"motor": "superficie", "modo": "piso", "generar": {"dif": 3}},
    {"motor": "superficie", "modo": "perimetro", "generar": {"dif": 4}},
    {"motor": "datos", "modo": "resumen", "generar": {"dif": 4, "que": "mediana"}},
    {"motor": "datos", "modo": "grafico", "generar": {"dif": 3}},
    {"motor": "azar", "modo": "probabilidad", "generar": {"dif": 4}}
  ]
}, 'boli')

# ------------------------------------------------------------ el mapa de la aventura
MAPA = {
  "titulo": "La Brigada Antitrolas",
  "subtitulo": "En el barrio hay anuncios que prometen demasiado. La brigada mide, pesa, cuenta y sella: VERDAD o TROLA. Se puede empezar por cualquier expediente.",
  "escena": "brigada",
  "volver": "../../matematicas/",
  "textos": {"sello": "RESUELTO", "hechos": "expedientes resueltos", "album": "Placas", "albumTitulo": "Mis placas de la brigada", "albumTexto": "Cada caso resuelto, una placa.", "icono": "el-gran-informe", "listo": "Todos los expedientes resueltos. Toca escribir el informe.", "boton": "Escribir el informe", "repetir": "Repetir el informe"},
  "historia": [
    {"nota": "SE BUSCAN INSPECTORES. IMPRESCINDIBLE SABER MEDIR. NO SE ADMITEN TROLEROS.", "firma": "La jefatura"},
    {"quien": "boli", "pose": "seguro", "texto": "Brigada Antitrolas. Yo corrijo exámenes; esto es lo mismo, pero con anuncios."},
    {"quien": "fosforito", "pose": "celebra", "texto": "¡Bocadillos de un metro, botellas de litro y medio, pisos de noventa metros! ¡Todo subrayado!"},
    {"quien": "goma", "pose": "seguro", "texto": "Y todo por comprobar. Con regla, balanza, jarra… y la cabeza."}],
  "compartimentos": [
    {"nombre": "Longitudes", "material": "expediente", "carpeta": "longitudes", "quien": "boli", "color": "#7fd6ff", "juegos": [
      {"slug": "un-metro-de-bocadillo", "titulo": "Un metro de bocadillo"}, {"slug": "titulares-imposibles", "titulo": "Titulares imposibles"}]},
    {"nombre": "Masas", "material": "expediente", "carpeta": "masas", "quien": "goma", "color": "#ff8ac4", "juegos": [
      {"slug": "la-bascula-del-mercado", "titulo": "La báscula del mercado"}, {"slug": "medio-kilo-de-chuches", "titulo": "Medio kilo de chuches"}]},
    {"nombre": "Capacidades", "material": "expediente", "carpeta": "capacidades", "quien": "goma", "color": "#5ec3ff", "juegos": [
      {"slug": "la-botella-de-litro-y-medio", "titulo": "La botella de litro y medio"}, {"slug": "las-jarras-del-comedor", "titulo": "Las jarras del comedor"}]},
    {"nombre": "Superficies", "material": "expediente", "carpeta": "superficies", "quien": "boli", "color": "#ffc531", "juegos": [
      {"slug": "el-piso-de-90-metros", "titulo": "El piso de 90 m²"}, {"slug": "vallas-y-baldosas", "titulo": "Vallas y baldosas"}]},
    {"nombre": "Datos", "material": "expediente", "carpeta": "datos", "quien": "fosforito", "color": "#9bd84a", "juegos": [
      {"slug": "la-trituradora-de-numeros", "titulo": "La trituradora de números"}, {"slug": "nueve-de-cada-diez", "titulo": "Nueve de cada diez"}]},
    {"nombre": "Azar", "material": "expediente", "carpeta": "azar", "quien": "goma", "color": "#cda8ff", "juegos": [
      {"slug": "los-sobres-de-cromos", "titulo": "Los sobres de cromos"}]}
  ],
  "final": {
    "nombre": "El gran informe",
    "slug": "el-gran-informe",
    "cerrado": "Se abre cuando todos los expedientes estén resueltos.",
    "abierto": "Informe entregado. En el barrio ya nadie se atreve a anunciar un bocadillo de un metro.",
    "historia": [
      {"quien": "boli", "pose": "seguro", "texto": "Informe entregado. Diez casos, diez sellos. Ni una tachadura."},
      {"quien": "fosforito", "pose": "celebra", "texto": "¡Bocatas Lola ha cambiado el cartel! ¡Ahora pone «bocadillo de 90 cm»!"},
      {"quien": "goma", "pose": "animo", "texto": "Eso es lo que hace la brigada: que los números digan la verdad. Gracias, inspector."}]
  }
}
os.makedirs(f'{BASE}/la-brigada-antitrolas', exist_ok=True)
open(f'{BASE}/la-brigada-antitrolas/index.html', 'w').write(f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>La Brigada Antitrolas · La cajonera</title>
<meta name="description" content="Aventura de matemáticas: medidas, áreas, perímetros, estadística y probabilidad para comprobar si los anuncios del barrio dicen la verdad.">
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../motores/base.css">
</head>
<body data-area="matematicas">
<!-- Mapa de una aventura. Se genera con herramientas/brigada.py -->
<script type="application/json" id="mapa">
{json.dumps(MAPA, ensure_ascii=False, indent=2)}
</script>
<script type="module">
import {{ montaMapa }} from '../motores/mapa.js';
montaMapa(JSON.parse(document.getElementById('mapa').textContent));
</script>
</body>
</html>
''')

print('brigada: juegos escritos')

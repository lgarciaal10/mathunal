# Uso: python3 tools/admisiones_bancos.py admisiones/bancos
# Genera los bancos de admisiones (UNAL matemáticas y UdeA razonamiento logico).
# Preguntas originales escritas para MathUNAL. Ninguna copia de examenes reales.
# Esquema compatible con EXAMS de index.html (tipo, texto, opciones, correcta, resumen, pasos)
# mas: tema (para "temas debiles") y diag (entra en el diagnostico gratis de 10).
# La opcion correcta va siempre en la posicion 0; el motor baraja al mostrar.
import json, math, sys
from fractions import Fraction as F

OUT = sys.argv[1]

def q(tema, texto, opciones, resumen, pasos, diag=False):
    assert len(opciones) == 4 and len(set(opciones)) == 4, texto[:40]
    d = {"tipo": "mcq", "tema": tema, "texto": texto, "opciones": opciones,
         "correcta": 0, "resumen": resumen, "pasos": pasos}
    if diag: d["diag"] = True
    return d

# ---------- figuras SVG (usan las variables de color de la pagina) ----------
FIG_CUARTO = ('<svg viewBox="0 0 220 200" class="fig" role="img" aria-label="Cuadrado ABCD de lado 10 cm con un cuarto de círculo de centro A y radio 10 cm; la región sombreada queda fuera del cuarto de círculo">'
  '<path d="M40 170 L180 170 L180 30 L40 30 Z" fill="var(--sh)" stroke="var(--t1)" stroke-width="1.6"/>'
  '<path d="M40 170 L180 170 A140 140 0 0 0 40 30 Z" fill="var(--card)" stroke="var(--acc)" stroke-width="1.8"/>'
  '<text x="26" y="186" class="fl">A</text><text x="186" y="186" class="fl">B</text>'
  '<text x="186" y="26" class="fl">C</text><text x="26" y="26" class="fl">D</text>'
  '<text x="102" y="192" class="fs">10 cm</text></svg>')

def barras(vals, etiquetas, unidad):
    w, h, x0, base = 300, 200, 46, 165
    mx = 70
    s = ['<svg viewBox="0 0 %d %d" class="fig" role="img" aria-label="Gráfica de barras: %s">' % (w, h, ", ".join("%s %d" % (e, v) for e, v in zip(etiquetas, vals)))]
    for t in range(0, 71, 10):
        y = base - t * 140 / mx
        s.append('<line x1="%d" y1="%.1f" x2="290" y2="%.1f" class="gl"/>' % (x0, y, y))
        s.append('<text x="%d" y="%.1f" class="fs" text-anchor="end">%d</text>' % (x0 - 6, y + 4, t))
    for i, (v, e) in enumerate(zip(vals, etiquetas)):
        bx = x0 + 18 + i * 60
        y = base - v * 140 / mx
        s.append('<rect x="%d" y="%.1f" width="34" height="%.1f" rx="5" fill="var(--acc)"/>' % (bx, y, base - y))
        s.append('<text x="%d" y="%.1f" class="fs" text-anchor="middle">%d</text>' % (bx + 17, y - 5, v))
        s.append('<text x="%d" y="184" class="fs" text-anchor="middle">%s</text>' % (bx + 17, e))
    s.append('<text x="8" y="14" class="fs">%s</text></svg>' % unidad)
    return "".join(s)

def puntos_triangulares():
    s = ['<svg viewBox="0 0 360 120" class="fig" role="img" aria-label="Figuras 1 a 4 formadas por 1, 3, 6 y 10 puntos dispuestos en triángulo">']
    for n in range(1, 5):
        c = 45 + (n - 1) * 90
        for fila in range(n):
            for k in range(fila + 1):
                s.append('<circle cx="%d" cy="%d" r="5" fill="var(--acc)"/>' % (c - fila * 9 + k * 18, 20 + fila * 18))
        s.append('<text x="%d" y="110" class="fs" text-anchor="middle">Figura %d</text>' % (c, n))
    s.append('</svg>')
    return "".join(s)

FIG_TRIANGULOS = ('<svg viewBox="0 0 240 190" class="fig" role="img" aria-label="Triángulo con dos segmentos desde el vértice superior hasta la base y un segmento horizontal paralelo a la base que corta todos los lados">'
  '<path d="M120 15 L20 175 L220 175 Z" fill="none" stroke="var(--t1)" stroke-width="1.8" stroke-linejoin="round"/>'
  '<line x1="120" y1="15" x2="90" y2="175" stroke="var(--t1)" stroke-width="1.6"/>'
  '<line x1="120" y1="15" x2="160" y2="175" stroke="var(--t1)" stroke-width="1.6"/>'
  '<line x1="57.5" y1="115" x2="182.5" y2="115" stroke="var(--acc)" stroke-width="1.8"/></svg>')

def tabla(enc, filas):
    h = '<table class="tb">' + ('<thead><tr>' + "".join("<th>%s</th>" % e for e in enc) + "</tr></thead>" if enc else "") + "<tbody>"
    for f in filas:
        h += "<tr>" + "".join("<td>%s</td>" % c for c in f) + "</tr>"
    return h + "</tbody></table>"

# ---------- verificaciones numericas ----------
assert round(800000 * 1.1 * 0.9) == 792000
assert 150 / (F(3, 4) - F(1, 3)) == 360
assert F(3, 10**4) * 4 * 10**7 / (6 * 10**2) == 20
assert math.lcm(12, 18, 30) == 180
assert 6 * 15 / 9 == 10
vals = {"9/4": 9 / 4, "r5": 5 ** .5, "pi": math.pi - .9, "2.2": 2.2}
assert max(vals, key=vals.get) == "9/4"
assert all((n * n + 3) % 2 == 0 and (n * n + 2 * n) % 2 == 1 and (n ** 3) % 2 == 1 for n in range(-9, 10, 2))
assert 1200000 * 3 / 4 / 6 == 150000
assert (14900 - 5000) / 900 == 11
assert 8 * 12 == 96
assert 60 + 60 == 120 and 15000 * 60 + 9000 * 60 == 1440000
assert F(4 - 1, 4 + 2) == F(1, 2) and F(1, 2) * -2 + 2 == 1 and F(1, 2) * 4 + 2 == 4
assert 500 * 2 ** (12 // 3) == 8000
assert all(abs(2 * x - 3) < 5 for x in [-0.99, 0, 3.99]) and abs(2 * -1 - 3) == 5 and abs(2 * 4 - 3) == 5
assert 2 ** 2 - 4 * 2 + 1 == -3
assert (5 ** 2 - 3 ** 2) ** .5 == 4 and (5 ** 2 - 4 ** 2) ** .5 == 3
assert abs((100 - 25 * math.pi) - 21.46) < .01
assert round(90 * math.pi - 216) == 67
assert abs(40 * math.tan(math.radians(30)) - 40 * 3 ** .5 / 3) < 1e-9
assert 3 / 2 * 18 == 27
assert 360 / (180 - 140) == 9
assert F(16,10)*250/100 * F(24,10)*250/100 == 24
assert F(4, 10) * F(3, 9) == F(2, 15)
assert abs(3.8 * 6 - 3.6 * 5 - 4.8) < 1e-9
datos = [2, 3, 3, 5, 7, 8, 8, 8, 10]
assert sum(datos) / 9 == 6 and sorted(datos)[4] == 7
assert 5 * 4 * 3 * 10 * 10 == 6000
assert 1 - F(3, 36) == F(11, 12)
assert F(52 - 40, 40) == F(3, 10) and F(60 - 48, 48) == F(1, 4)
assert F(70, 120) == F(7, 12)

UNAL = {
 "slug": "admi_unal_mat",
 "titulo": "Admisión UNAL · Matemáticas",
 "examen": "UNAL",
 "desc": "30 preguntas originales del componente de matemáticas, con los cuatro tipos de pensamiento que evalúa la prueba de la UNAL.",
 "tiempo": 55,
 "tiempoDiag": 18,
 "nota": "El examen real tiene 120 preguntas en 3 horas y 30 minutos, de las cuales 25 son de matemáticas. Este simulacro practica solo ese componente, al mismo ritmo de la prueba.",
 "preguntas": [
  # --- Pensamiento numérico ---
  q("Pensamiento numérico",
    "Un celular cuesta 800.000 pesos. En diciembre su precio sube un 10 % y en enero baja un 10 % sobre el precio de diciembre. ¿Cuánto cuesta en enero?",
    ["792.000 pesos", "800.000 pesos", "808.000 pesos", "720.000 pesos"],
    "Un aumento y una rebaja del mismo porcentaje no se cancelan, porque la rebaja se calcula sobre un valor mayor.",
    [r"Diciembre $800.000\times1{,}10=880.000$", r"Enero $880.000\times0{,}90=\boxed{792.000}$",
     r"Atajo $1{,}10\times0{,}90=0{,}99$, así que el precio final es el 99 % del inicial"], diag=True),
  q("Pensamiento numérico",
    "Un tanque está lleno hasta $\\tfrac{1}{3}$ de su capacidad. Después de agregar 150 litros queda lleno hasta $\\tfrac{3}{4}$. ¿Cuál es la capacidad del tanque?",
    ["360 litros", "300 litros", "450 litros", "200 litros"],
    "Los 150 litros equivalen a la diferencia entre las dos fracciones de la capacidad.",
    [r"$\tfrac34-\tfrac13=\tfrac{9-4}{12}=\tfrac{5}{12}$ de la capacidad", r"$\tfrac{5}{12}C=150\Rightarrow C=150\cdot\tfrac{12}{5}=\boxed{360}$ litros"]),
  q("Pensamiento numérico",
    "¿Cuál es el valor de $\\dfrac{(3\\times10^{-4})(4\\times10^{7})}{6\\times10^{2}}$?",
    ["$20$", "$2$", "$200$", "$0{,}2$"],
    "Se multiplican los coeficientes por un lado y las potencias de 10 por otro.",
    [r"Numerador $12\times10^{3}$", r"$\dfrac{12\times10^{3}}{6\times10^{2}}=2\times10^{1}=\boxed{20}$"]),
  q("Pensamiento numérico",
    "Tres rutas de bus salen juntas de la terminal a las 6:00 a. m. La primera sale cada 12 minutos, la segunda cada 18 y la tercera cada 30. ¿A qué hora vuelven a salir las tres al mismo tiempo?",
    ["9:00 a. m.", "7:30 a. m.", "8:00 a. m.", "10:30 a. m."],
    "Las salidas coinciden en el mínimo común múltiplo de los tres intervalos.",
    [r"$12=2^2\cdot3$, $18=2\cdot3^2$, $30=2\cdot3\cdot5$", r"$\text{mcm}=2^2\cdot3^2\cdot5=180$ minutos $=3$ horas", r"$6{:}00+3\text{ h}=\boxed{9{:}00\text{ a. m.}}$"], diag=True),
  q("Pensamiento numérico",
    "Seis obreros terminan una obra en 15 días. Si todos trabajan al mismo ritmo, ¿en cuántos días la terminan nueve obreros?",
    ["10 días", "22,5 días", "12 días", "9 días"],
    "Más obreros tardan menos, así que la proporción es inversa y el producto obreros por días se conserva.",
    [r"Trabajo total $6\times15=90$ obrero-días", r"$90\div9=\boxed{10}$ días"]),
  q("Pensamiento numérico",
    "¿Cuál de los siguientes números es el mayor?",
    ["$\\tfrac{9}{4}$", "$\\sqrt{5}$", "$\\pi-0{,}9$", "$2{,}2$"],
    "Conviene llevar todos a decimal con tres cifras para compararlos.",
    [r"$\tfrac94=2{,}250$, $\sqrt5\approx2{,}236$, $\pi-0{,}9\approx2{,}242$, $2{,}2=2{,}200$", r"El mayor es $\boxed{\tfrac94}$"], diag=True),
  q("Pensamiento numérico",
    "Si $n$ es un número entero impar, ¿cuál de las siguientes expresiones es siempre par?",
    ["$n^2+3$", "$2n+1$", "$n^3$", "$n^2+2n$"],
    "Un impar al cuadrado o al cubo sigue siendo impar, y impar más impar da par.",
    [r"$n^2$ es impar y $3$ es impar, así que $n^2+3$ es par", r"$2n+1$ es impar, $n^3$ es impar y $n^2+2n$ es impar más par, que es impar", r"Respuesta $\boxed{n^2+3}$"]),
  q("Pensamiento numérico",
    "Una deuda de 1.200.000 pesos se paga así: una cuota inicial del 25 % y el resto en 6 cuotas iguales sin intereses. ¿Cuál es el valor de cada una de esas 6 cuotas?",
    ["150.000 pesos", "200.000 pesos", "175.000 pesos", "125.000 pesos"],
    "Primero se resta la cuota inicial y lo que queda se reparte en 6.",
    [r"Cuota inicial $0{,}25\times1.200.000=300.000$", r"Saldo $900.000$", r"$900.000\div6=\boxed{150.000}$"]),
  # --- Pensamiento variacional ---
  q("Pensamiento variacional",
    "Una plataforma de transporte cobra 5.000 pesos fijos por servicio más 900 pesos por cada kilómetro recorrido. Si un viaje costó 14.900 pesos, ¿cuántos kilómetros se recorrieron?",
    ["11 km", "9,9 km", "16,6 km", "12 km"],
    "El costo es una función lineal $C(d)=5000+900d$, así que se despeja $d$.",
    [r"$5000+900d=14900$", r"$900d=9900\Rightarrow d=\boxed{11}$ km"]),
  q("Pensamiento variacional",
    "Un lote rectangular tiene un área de $96\\ \\text{m}^2$ y su largo mide 4 m más que su ancho. ¿Cuánto mide el ancho?",
    ["8 m", "12 m", "6 m", "10 m"],
    "Se plantea $x(x+4)=96$ y se descarta la raíz negativa.",
    [r"$x^2+4x-96=0$", r"$(x+12)(x-8)=0$", r"El ancho es positivo, así que $x=\boxed{8}$ m y el largo es 12 m"], diag=True),
  q("Pensamiento variacional",
    "En una función de cine se vendieron 120 boletas entre generales, a 15.000 pesos, y de estudiante, a 9.000 pesos. Si se recaudaron 1.440.000 pesos, ¿cuántas boletas generales se vendieron?",
    ["60", "40", "80", "72"],
    "Son dos incógnitas con dos ecuaciones, una de cantidad y otra de dinero.",
    [r"$g+s=120$ y $15g+9s=1440$ (en miles)", r"$15g+9(120-g)=1440\Rightarrow6g=360$", r"$g=\boxed{60}$"], diag=True),
  q("Pensamiento variacional",
    "¿Cuál es la ecuación de la recta que pasa por los puntos $(-2,\\,1)$ y $(4,\\,4)$?",
    ["$y=\\tfrac{1}{2}x+2$", "$y=2x+5$", "$y=\\tfrac{1}{2}x-2$", "$y=-\\tfrac{1}{2}x$"],
    "Se calcula la pendiente con los dos puntos y luego el corte con el eje $y$.",
    [r"$m=\dfrac{4-1}{4-(-2)}=\dfrac{3}{6}=\dfrac12$", r"$1=\tfrac12(-2)+b\Rightarrow b=2$", r"$\boxed{y=\tfrac12x+2}$, que también cumple $4=\tfrac12(4)+2$"]),
  q("Pensamiento variacional",
    "Un cultivo empieza con 500 bacterias y su cantidad se duplica cada 3 horas. ¿Cuántas bacterias habrá al cabo de 12 horas?",
    ["8.000", "2.000", "6.000", "4.000"],
    "En 12 horas hay 4 periodos de 3 horas, así que se duplica 4 veces.",
    [r"$N(t)=500\cdot2^{t/3}$", r"$N(12)=500\cdot2^{4}=500\cdot16=\boxed{8000}$"]),
  q("Pensamiento variacional",
    "¿Cuál es el conjunto solución de la desigualdad $|2x-3|<5$?",
    ["$-1<x<4$", "$-4<x<1$", "$x<-1$ o $x>4$", "$1<x<4$"],
    "Un valor absoluto menor que 5 significa que la expresión está entre $-5$ y $5$.",
    [r"$-5<2x-3<5$", r"$-2<2x<8$", r"$\boxed{-1<x<4}$"]),
  q("Pensamiento variacional",
    "¿Cuál es el valor mínimo de la función $f(x)=x^2-4x+1$?",
    ["$-3$", "$1$", "$-4$", "$2$"],
    "Es una parábola que abre hacia arriba, así que el mínimo está en el vértice.",
    [r"$x_v=-\dfrac{b}{2a}=\dfrac{4}{2}=2$", r"$f(2)=4-8+1=\boxed{-3}$"], diag=True),
  q("Pensamiento variacional",
    "Para $x\\neq-3$ y $x\\neq2$, ¿a qué es igual $\\dfrac{x^2-9}{x^2+x-6}$?",
    ["$\\dfrac{x-3}{x-2}$", "$\\dfrac{x+3}{x-2}$", "$\\dfrac{x-3}{x+2}$", "$\\dfrac{3}{2}$"],
    "Se factorizan numerador y denominador y se cancela el factor común.",
    [r"$x^2-9=(x-3)(x+3)$", r"$x^2+x-6=(x+3)(x-2)$", r"$\boxed{\dfrac{x-3}{x-2}}$"]),
  # --- Pensamiento espacial y métrico ---
  q("Pensamiento espacial y métrico",
    "Una escalera de 5 m está apoyada en una pared con su pie a 3 m de la base. Si el pie de la escalera se aleja 1 m más de la pared, ¿cuánto baja el extremo superior?",
    ["1 m", "2 m", "0,5 m", "1,5 m"],
    "La escalera, la pared y el piso forman un triángulo rectángulo antes y después del movimiento.",
    [r"Antes $\sqrt{5^2-3^2}=4$ m de altura", r"Después $\sqrt{5^2-4^2}=3$ m de altura", r"Baja $4-3=\boxed{1}$ m"], diag=True),
  q("Pensamiento espacial y métrico",
    "En la figura, $ABCD$ es un cuadrado de 10 cm de lado y el arco es un cuarto de círculo con centro en $A$. ¿Cuál es el área de la región sombreada?<br>" + FIG_CUARTO,
    ["$100-25\\pi\\ \\text{cm}^2$", "$25\\pi\\ \\text{cm}^2$", "$100-10\\pi\\ \\text{cm}^2$", "$100-50\\pi\\ \\text{cm}^2$"],
    "La región sombreada es el cuadrado menos el cuarto de círculo de radio 10 cm.",
    [r"Cuadrado $10^2=100$", r"Cuarto de círculo $\tfrac14\pi(10)^2=25\pi$", r"Sombreada $\boxed{100-25\pi}\approx21{,}5\ \text{cm}^2$"]),
  q("Pensamiento espacial y métrico",
    "Un vaso cilíndrico de 3 cm de radio y 10 cm de altura está lleno de agua. Toda el agua se vierte en un recipiente cúbico vacío de 6 cm de arista. ¿Qué pasa con el agua?",
    ["Se derraman unos 67 cm³", "Cabe toda y sobran unos 67 cm³ de espacio", "Se derraman unos 216 cm³", "Cabe toda y el cubo queda lleno justo"],
    "Hay que comparar el volumen del cilindro con el del cubo.",
    [r"Cilindro $\pi(3)^2(10)=90\pi\approx282{,}7\ \text{cm}^3$", r"Cubo $6^3=216\ \text{cm}^3$", r"Sobran $282{,}7-216\approx\boxed{67}\ \text{cm}^3$ que se derraman"]),
  q("Pensamiento espacial y métrico",
    "Desde un punto en el suelo, a 40 m de la base de un edificio, se ve la parte más alta con un ángulo de elevación de $30^\\circ$. ¿Cuál es la altura del edificio?",
    ["$\\dfrac{40\\sqrt{3}}{3}$ m", "$20$ m", "$40\\sqrt{3}$ m", "$80$ m"],
    "La tangente del ángulo relaciona la altura (cateto opuesto) con la distancia (cateto adyacente).",
    [r"$\tan30^\circ=\dfrac{h}{40}$ y $\tan30^\circ=\dfrac{1}{\sqrt3}$", r"$h=\dfrac{40}{\sqrt3}=\boxed{\dfrac{40\sqrt3}{3}}\approx23{,}1$ m"], diag=True),
  q("Pensamiento espacial y métrico",
    "A la misma hora, un poste de 3 m proyecta una sombra de 2 m y un edificio proyecta una sombra de 18 m. ¿Cuánto mide el edificio?",
    ["27 m", "12 m", "21 m", "36 m"],
    "Los rayos del sol son paralelos, así que los triángulos son semejantes.",
    [r"$\dfrac{h}{18}=\dfrac{3}{2}$", r"$h=\boxed{27}$ m"]),
  q("Pensamiento espacial y métrico",
    "Cada ángulo interior de un polígono regular mide $140^\\circ$. ¿Cuántos lados tiene?",
    ["9", "7", "8", "10"],
    "Cada ángulo exterior mide $180^\\circ-140^\\circ$ y todos los exteriores suman $360^\\circ$.",
    [r"Exterior $40^\circ$", r"$n=\dfrac{360^\circ}{40^\circ}=\boxed{9}$"]),
  q("Pensamiento espacial y métrico",
    "En un plano a escala 1:250, una habitación rectangular mide 1,6 cm por 2,4 cm. ¿Cuál es el área real de la habitación?",
    ["24 m²", "9,6 m²", "3,84 m²", "60 m²"],
    "La escala se aplica a cada longitud, no al área directamente.",
    [r"$1{,}6\times250=400$ cm $=4$ m y $2{,}4\times250=600$ cm $=6$ m", r"Área $4\times6=\boxed{24}\ \text{m}^2$"]),
  # --- Pensamiento aleatorio ---
  q("Pensamiento aleatorio",
    "Una bolsa tiene 4 balotas rojas y 6 azules. Se sacan dos balotas al azar, una tras otra y sin devolver la primera. ¿Cuál es la probabilidad de que ambas sean rojas?",
    ["$\\tfrac{2}{15}$", "$\\tfrac{4}{25}$", "$\\tfrac{1}{5}$", "$\\tfrac{2}{5}$"],
    "Sin reposición, la segunda extracción tiene una balota roja y una balota total menos.",
    [r"$P=\dfrac{4}{10}\cdot\dfrac{3}{9}=\dfrac{12}{90}=\boxed{\dfrac{2}{15}}$"], diag=True),
  q("Pensamiento aleatorio",
    "El promedio de las cinco primeras notas de Laura es 3,6. Después de la sexta nota, su promedio sube a 3,8. ¿Cuánto sacó en la sexta nota?",
    ["4,8", "4,0", "3,7", "5,0"],
    "Se trabaja con las sumas de notas, no con los promedios.",
    [r"Suma de 5 notas $5\times3{,}6=18$", r"Suma de 6 notas $6\times3{,}8=22{,}8$", r"Sexta nota $22{,}8-18=\boxed{4{,}8}$"]),
  q("Pensamiento aleatorio",
    "Los goles de un equipo en nueve partidos fueron 2, 3, 3, 5, 7, 8, 8, 8 y 10. ¿Cuál afirmación es correcta?",
    ["La moda es mayor que la mediana", "La media es mayor que la mediana", "La mediana es 5", "La media y la moda son iguales"],
    "Se calculan las tres medidas con los datos ya ordenados.",
    [r"Media $\dfrac{54}{9}=6$", r"Mediana (dato 5 de 9) $=7$", r"Moda $=8$, así que $\boxed{\text{moda}>\text{mediana}}$"]),
  q("Pensamiento aleatorio",
    "Un código tiene 3 letras distintas tomadas de {A, B, C, D, E} seguidas de 2 dígitos del 0 al 9, que sí se pueden repetir. ¿Cuántos códigos se pueden formar?",
    ["6.000", "12.500", "1.200", "600"],
    "Principio de multiplicación, con letras sin repetición y dígitos con repetición.",
    [r"Letras $5\cdot4\cdot3=60$", r"Dígitos $10\cdot10=100$", r"Total $60\cdot100=\boxed{6000}$"]),
  q("Pensamiento aleatorio",
    "Se lanzan dos dados normales. ¿Cuál es la probabilidad de que la suma sea por lo menos 4?",
    ["$\\tfrac{11}{12}$", "$\\tfrac{3}{4}$", "$\\tfrac{5}{6}$", "$\\tfrac{1}{12}$"],
    "Es más corto contar el caso contrario, que la suma sea 2 o 3.",
    [r"Suma 2 con $(1,1)$ y suma 3 con $(1,2),(2,1)$, que son 3 casos de 36", r"$P=1-\dfrac{3}{36}=\boxed{\dfrac{11}{12}}$"]),
  q("Pensamiento aleatorio",
    "La gráfica muestra las unidades vendidas por una papelería entre enero y abril. ¿Entre qué meses seguidos fue mayor el aumento porcentual de las ventas?<br>" + barras([40, 52, 48, 60], ["Ene", "Feb", "Mar", "Abr"], "Unidades"),
    ["De enero a febrero", "De marzo a abril", "Fue igual en los dos casos", "De febrero a marzo"],
    "Los dos aumentos son de 12 unidades, pero el porcentaje depende del valor de partida.",
    [r"Enero a febrero $\dfrac{12}{40}=30\,\%$", r"Marzo a abril $\dfrac{12}{48}=25\,\%$", r"Febrero a marzo bajó. Mayor aumento $\boxed{\text{enero a febrero}}$"], diag=True),
  q("Pensamiento aleatorio",
    "En una encuesta a 200 estudiantes sobre la modalidad que prefieren se obtuvo esta tabla.<br>" + tabla(["", "Virtual", "Presencial"], [["Hombres", "50", "40"], ["Mujeres", "70", "40"]]) + "Si se escoge al azar a una persona que prefiere la modalidad virtual, ¿cuál es la probabilidad de que sea mujer?",
    ["$\\tfrac{7}{12}$", "$\\tfrac{7}{11}$", "$\\tfrac{7}{20}$", "$\\tfrac{11}{20}$"],
    "La condición reduce el total a quienes prefieren lo virtual.",
    [r"Prefieren virtual $50+70=120$", r"$P=\dfrac{70}{120}=\boxed{\dfrac{7}{12}}$"]),
 ]
}

# ---------- UdeA razonamiento logico ----------
assert [3, 7, 15, 31, 63][-1] * 2 + 1 == 127
assert 6 * 7 == 42
alf = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"
assert alf[alf.index("K") + 3] == "N"
assert 28 - 2 == 26
assert 3 * 8 / 4 == 6
assert abs((0.35 * 40 + 4) / 44 - 0.409) < .001
assert 3 * 12 + 12 == 2 * (12 + 12)
assert (50000 - 26000) / 2 == 12000
# verdad o mentira: solo Carlos hace que haya exactamente una verdad
for culp in "ABC":
    verdades = [culp == "B", culp != "B", culp != "C"]
    assert (sum(verdades) == 1) == (culp == "C")
assert 30 + 25 - (50 - 8) == 13
assert math.factorial(3) * 2 == 12
assert F(3, 8) == F(math.comb(3, 2), 8)
assert (2 + 30) % 7 == 4  # martes=2 -> jueves=4
assert abs(30 * 3 - 5.5 * 30) == 75
prod = [120, 150, 90, 140]
assert sum(1 for p in prod if p > sum(prod) / 4) == 2
assert 90 / (20 + 25) == 2
assert 1 / (F(1, 6) + F(1, 3)) == 2
assert F(20*32+30*37, 500) == F(35,10)
assert 6 * 7 // 2 == 21
assert "".join(alf[alf.index(c) + 1] for c in "CASA") == "DBTB"
assert "".join(alf[alf.index(c) + 1] for c in "MESA") == "NFTB"
assert 64000 * 10 / 8 == 80000
assert 4 ** 3 == 64

UDEA = {
 "slug": "admi_udea_rl",
 "titulo": "Admisión UdeA · Razonamiento lógico",
 "examen": "UdeA",
 "desc": "30 preguntas originales de razonamiento lógico, la prueba que desempata en la UdeA cuando hay empate en el límite de cupos.",
 "tiempo": 70,
 "tiempoDiag": 23,
 "nota": "El examen real tiene 80 preguntas en 3 horas, repartidas entre competencia lectora y razonamiento lógico, que pesan 50 % cada una. Este simulacro practica solo razonamiento lógico, al mismo ritmo de la prueba.",
 "preguntas": [
  q("Sucesiones", "¿Qué número sigue en la sucesión 3, 7, 15, 31, 63, …?",
    ["127", "125", "126", "95"],
    "Cada término es el doble del anterior más uno.",
    [r"$3\cdot2+1=7$, $7\cdot2+1=15$, $15\cdot2+1=31$", r"$63\cdot2+1=\boxed{127}$"], diag=True),
  q("Sucesiones", "¿Qué número sigue en la sucesión 2, 6, 12, 20, 30, …?",
    ["42", "40", "36", "44"],
    "Las diferencias crecen de 2 en 2, o bien cada término es $n(n+1)$.",
    [r"Diferencias 4, 6, 8, 10, así que la siguiente es 12", r"$30+12=\boxed{42}$, que también es $6\cdot7$"]),
  q("Sucesiones", "¿Qué letra sigue en la sucesión B, E, H, K, …? (usa el alfabeto español)",
    ["N", "Ñ", "M", "O"],
    "Se avanza de tres en tres letras.",
    [r"B (+3) E (+3) H (+3) K", r"Después de K vienen L, M, N, así que sigue $\boxed{\text{N}}$"]),
  q("Sucesiones", "¿Qué número sigue en la sucesión 5, 10, 8, 16, 14, 28, …?",
    ["26", "56", "30", "24"],
    "Se alternan dos operaciones, multiplicar por 2 y restar 2.",
    [r"$5\times2=10$, $10-2=8$, $8\times2=16$, $16-2=14$, $14\times2=28$", r"Sigue $28-2=\boxed{26}$"]),
  q("Analogías numéricas", "El número 4 es a 64 como el número 5 es a",
    ["125", "25", "80", "100"],
    "La relación es elevar al cubo.",
    [r"$4^3=64$", r"$5^3=\boxed{125}$"]),
  q("Proporcionalidad", "Tres llaves iguales llenan un tanque en 8 horas. ¿En cuánto tiempo lo llenan cuatro llaves iguales a esas?",
    ["6 horas", "10 horas y 40 minutos", "5 horas", "4 horas"],
    "Más llaves llenan más rápido, así que la proporción es inversa.",
    [r"$3\times8=24$ llave-horas", r"$24\div4=\boxed{6}$ horas"]),
  q("Proporcionalidad", "En un curso de 40 estudiantes, el 35 % son mujeres. Si llegan 4 mujeres nuevas, ¿qué porcentaje del curso son mujeres ahora?",
    ["Aproximadamente 41 %", "39 %", "45 %", "35 %"],
    "Cambian tanto la cantidad de mujeres como el total del curso.",
    [r"Mujeres al inicio $0{,}35\times40=14$", r"Ahora $\dfrac{18}{44}\approx0{,}409=\boxed{41\,\%}$"], diag=True),
  q("Planteamiento de problemas", "Ana tiene el triple de la edad de su hijo. Dentro de 12 años tendrá el doble de la edad que tenga su hijo. ¿Cuántos años tiene Ana hoy?",
    ["36", "24", "48", "30"],
    "Se plantea una ecuación con la edad actual del hijo.",
    [r"Hijo $x$, Ana $3x$", r"$3x+12=2(x+12)\Rightarrow x=12$", r"Ana tiene $\boxed{36}$ años"], diag=True),
  q("Planteamiento de problemas", "Un libro y un cuaderno cuestan juntos 50.000 pesos. El libro cuesta 26.000 pesos más que el cuaderno. ¿Cuánto cuesta el cuaderno?",
    ["12.000 pesos", "24.000 pesos", "26.000 pesos", "13.000 pesos"],
    "Si al total se le quita la diferencia, queda el doble del cuaderno.",
    [r"$c+(c+26.000)=50.000$", r"$2c=24.000\Rightarrow c=\boxed{12.000}$"]),
  q("Lógica y deducción", "Se sabe que «si llueve, el partido se cancela». Hoy el partido no se canceló. ¿Qué se puede concluir con certeza?",
    ["No llovió", "Llovió, pero el partido se jugó igual", "No se puede concluir nada sobre la lluvia", "Si no llueve, el partido siempre se juega"],
    "Si la consecuencia no ocurrió, la condición tampoco pudo ocurrir.",
    [r"$p\to q$ con $p$ llover y $q$ cancelar", r"Se tiene $\neg q$, así que por contraposición $\boxed{\neg p}$, no llovió", r"La última opción afirma la inversa, que no se deduce"], diag=True),
  q("Lógica y deducción", "¿Cuál es la negación de «todos los estudiantes aprobaron el examen»?",
    ["Al menos un estudiante no aprobó el examen", "Ningún estudiante aprobó el examen", "Algunos estudiantes aprobaron el examen", "Todos los estudiantes reprobaron el examen"],
    "Para negar «todos» basta un caso que no cumpla.",
    [r"$\neg(\forall x\,A(x))\equiv\exists x\,\neg A(x)$", r"$\boxed{\text{Al menos uno no aprobó}}$"]),
  q("Lógica y deducción", "Todos los ingenieros saben cálculo y algunos músicos son ingenieros. ¿Qué se concluye con certeza?",
    ["Algunos músicos saben cálculo", "Todos los músicos saben cálculo", "Algunas personas que saben cálculo no son ingenieras", "Ningún músico sabe cálculo"],
    "Los músicos que son ingenieros heredan la propiedad de los ingenieros.",
    [r"Hay músicos dentro del grupo de ingenieros", r"Todo ingeniero sabe cálculo, así que $\boxed{\text{algunos músicos saben cálculo}}$", r"Las otras opciones no se pueden asegurar con la información dada"]),
  q("Lógica y deducción", "Uno de tres amigos rompió un vidrio. Ana dice «fue Beto», Beto dice «yo no fui» y Carlos dice «yo no fui». Si solo uno de los tres dice la verdad, ¿quién rompió el vidrio?",
    ["Carlos", "Beto", "Ana", "No se puede saber"],
    "Se prueba cada posible culpable y se cuentan las frases verdaderas.",
    [r"Si fue Ana, Beto y Carlos dicen la verdad, son dos", r"Si fue Beto, Ana y Carlos dicen la verdad, son dos", r"Si fue Carlos, solo Beto dice la verdad, así que fue $\boxed{\text{Carlos}}$"], diag=True),
  q("Orden y posiciones", "Cinco personas, P, Q, R, S y T, hacen una fila numerada del 1 (primera) al 5. R está en la posición 3, P está justo antes de R, T está en un extremo pero no es la primera y S está antes que Q. ¿Quién es la primera de la fila?",
    ["S", "Q", "P", "T"],
    "Se ubica primero lo que está fijo y al final lo que es relativo.",
    [r"R en 3, P en 2 y T en 5", r"Quedan las posiciones 1 y 4 para S y Q", r"Como S va antes que Q, $\boxed{\text{S}}$ es la primera"], diag=True),
  q("Conjuntos", "En un grupo de 50 estudiantes, 30 estudian inglés, 25 estudian francés y 8 no estudian ninguno de los dos idiomas. ¿Cuántos estudian ambos?",
    ["13", "5", "17", "8"],
    "Quienes estudian al menos un idioma se cuentan con la fórmula de la unión.",
    [r"Al menos un idioma $50-8=42$", r"$42=30+25-x\Rightarrow x=\boxed{13}$"], diag=True),
  q("Conteo y probabilidad", "¿De cuántas maneras se pueden sentar cuatro personas en una fila de cuatro sillas si dos de ellas, Juan y Sara, deben quedar juntas?",
    ["12", "24", "6", "8"],
    "Se trata a Juan y Sara como un solo bloque y luego se ordenan dentro del bloque.",
    [r"Bloque más 2 personas, $3!=6$ ordenamientos", r"Dentro del bloque $2!=2$", r"Total $6\cdot2=\boxed{12}$"]),
  q("Conteo y probabilidad", "Se lanza una moneda tres veces. ¿Cuál es la probabilidad de obtener exactamente dos caras?",
    ["$\\tfrac{3}{8}$", "$\\tfrac{1}{2}$", "$\\tfrac{1}{4}$", "$\\tfrac{2}{3}$"],
    "Hay 8 resultados igual de probables y se cuentan los que tienen dos caras.",
    [r"CCS, CSC y SCC, que son 3 de 8", r"$P=\boxed{\tfrac38}$"]),
  q("Tiempo y calendario", "Si el 1 de marzo de cierto año fue martes, ¿qué día de la semana fue el 31 de marzo de ese año?",
    ["Jueves", "Miércoles", "Martes", "Viernes"],
    "Cada 7 días se repite el día de la semana, así que importa el residuo.",
    [r"Del 1 al 31 pasan 30 días", r"$30=4\cdot7+2$, así que son dos días después del martes", r"$\boxed{\text{Jueves}}$"]),
  q("Tiempo y calendario", "¿Qué ángulo forman las manecillas de un reloj a las 3:30?",
    ["$75^\\circ$", "$90^\\circ$", "$60^\\circ$", "$105^\\circ$"],
    "A las 3:30 la manecilla de la hora ya avanzó la mitad del camino entre el 3 y el 4.",
    [r"Horario $3\cdot30^\circ+30\cdot0{,}5^\circ=105^\circ$", r"Minutero $30\cdot6^\circ=180^\circ$", r"Diferencia $180^\circ-105^\circ=\boxed{75^\circ}$"], diag=True),
  q("Lectura de datos", "La tabla muestra la producción de una panadería en cuatro días.<br>" + tabla(["Día", "Lunes", "Martes", "Miércoles", "Jueves"], [["Panes", "120", "150", "90", "140"]]) + "¿En cuántos de esos días la producción estuvo por encima del promedio de los cuatro días?",
    ["2", "1", "3", "4"],
    "Primero se calcula el promedio y luego se compara cada día.",
    [r"Promedio $\dfrac{120+150+90+140}{4}=125$", r"Superan 125 el martes y el jueves, así que son $\boxed{2}$ días"]),
  q("Planteamiento de problemas", "Hay 9 monedas iguales en apariencia y una de ellas pesa más que las demás. Con una balanza de dos platillos, ¿cuál es el menor número de pesadas que garantiza encontrar la moneda pesada?",
    ["2", "3", "4", "1"],
    "Cada pesada deja tres resultados posibles, así que puede descartar dos tercios de las monedas.",
    [r"Se pesan 3 contra 3 y se dejan 3 aparte, así que el grupo pesado queda identificado", r"Con ese grupo de 3 se pesa 1 contra 1 y se deja 1 aparte", r"Siempre bastan $\boxed{2}$ pesadas"]),
  q("Planteamiento de problemas", "Dos ciclistas salen al mismo tiempo desde dos ciudades separadas 90 km y van uno hacia el otro, a 20 km/h y a 25 km/h. ¿Después de cuánto tiempo se encuentran?",
    ["2 horas", "1,5 horas", "4,5 horas", "2,5 horas"],
    "Cuando van uno hacia el otro, la distancia entre ellos se reduce con la suma de las velocidades.",
    [r"Se acercan a $20+25=45$ km/h", r"$t=\dfrac{90}{45}=\boxed{2}$ horas"], diag=True),
  q("Planteamiento de problemas", "Andrés pinta una pared en 6 horas y Bernardo pinta la misma pared en 3 horas. Si trabajan juntos, ¿en cuánto tiempo la pintan?",
    ["2 horas", "4,5 horas", "3 horas", "1,5 horas"],
    "Se suman las partes de la pared que cada uno pinta en una hora.",
    [r"En una hora $\tfrac16+\tfrac13=\tfrac12$ de la pared", r"Tardan $\boxed{2}$ horas"]),
  q("Proporcionalidad", "En un examen, los 20 hombres de un curso tuvieron promedio 3,2 y las 30 mujeres tuvieron promedio 3,7. ¿Cuál fue el promedio de todo el curso?",
    ["3,5", "3,45", "3,4", "3,6"],
    "Es un promedio ponderado, porque los grupos no tienen el mismo tamaño.",
    [r"Suma de notas $20\cdot3{,}2+30\cdot3{,}7=64+111=175$", r"$\dfrac{175}{50}=\boxed{3{,}5}$"]),
  q("Sucesiones", "Las figuras se forman con puntos, como se muestra. Si el patrón continúa, ¿cuántos puntos tendrá la figura 6?<br>" + puntos_triangulares(),
    ["21", "15", "18", "28"],
    "Cada figura agrega una fila con un punto más que la fila anterior.",
    [r"Figuras con 1, 3, 6 y 10 puntos, que suman 2, 3 y 4", r"Figura 5 $10+5=15$ y figura 6 $15+6=\boxed{21}$"], diag=True),
  q("Razonamiento espacial", "¿Cuántos triángulos hay en total en la figura?<br>" + FIG_TRIANGULOS,
    ["12", "6", "9", "10"],
    "Todo triángulo usa dos de los cuatro segmentos que salen del vértice superior y uno de los dos segmentos horizontales.",
    [r"Segmentos que salen del vértice $4$, pares posibles $\binom42=6$", r"Cada par forma un triángulo con la base y otro con el segmento horizontal", r"Total $6\cdot2=\boxed{12}$"]),
  q("Analogías numéricas", "En cierto código, la palabra CASA se escribe DBTB. ¿Cómo se escribe MESA en ese código?",
    ["NFTB", "NETB", "MFTB", "NFSB"],
    "Cada letra se cambia por la que le sigue en el alfabeto.",
    [r"C→D, A→B, S→T, A→B", r"M→N, E→F, S→T, A→B, así que $\boxed{\text{NFTB}}$"]),
  q("Orden y posiciones", "Juan es más alto que Pedro, Pedro es más alto que Luis y Mario es más bajo que Luis. ¿Cuál afirmación es necesariamente cierta?",
    ["Juan es más alto que Mario", "Pedro es el más alto", "Mario es más alto que Pedro", "Luis es el más bajo"],
    "Se ordena a todos en una sola línea de mayor a menor.",
    [r"Juan $>$ Pedro $>$ Luis $>$ Mario", r"Por eso $\boxed{\text{Juan es más alto que Mario}}$"]),
  q("Proporcionalidad", "Después de un descuento del 20 %, un artículo cuesta 64.000 pesos. ¿Cuánto costaba antes del descuento?",
    ["80.000 pesos", "76.800 pesos", "84.000 pesos", "51.200 pesos"],
    "El precio con descuento es el 80 % del precio original, así que se divide entre 0,8.",
    [r"$0{,}8P=64.000$", r"$P=\boxed{80.000}$ pesos", r"Sumarle el 20 % a 64.000 da 76.800, que es la trampa"]),
  q("Analogías numéricas", "Observa la tabla de números. ¿Qué número va en el lugar de la incógnita?<br>" + tabla(None, [["2", "4", "8"], ["3", "9", "27"], ["4", "16", "?"]]),
    ["64", "32", "48", "20"],
    "En cada fila se elevan las potencias del primer número.",
    [r"Fila 1 $2,\,2^2,\,2^3$ y fila 2 $3,\,3^2,\,3^3$", r"Fila 3 $4,\,4^2,\,4^3=\boxed{64}$"]),
 ]
}

MAPA_UDEA = {"Sucesiones": "Sucesiones y patrones", "Analogías numéricas": "Sucesiones y patrones",
  "Proporcionalidad": "Proporciones y porcentajes", "Planteamiento de problemas": "Planteamiento de problemas",
  "Tiempo y calendario": "Planteamiento de problemas", "Lógica y deducción": "Lógica y orden", "Orden y posiciones": "Lógica y orden",
  "Conjuntos": "Conteo, datos y figuras", "Conteo y probabilidad": "Conteo, datos y figuras", "Lectura de datos": "Conteo, datos y figuras",
  "Razonamiento espacial": "Conteo, datos y figuras"}
for p in UDEA["preguntas"]:
    p["tema"] = MAPA_UDEA[p["tema"]]

for B in (UNAL, UDEA):
    assert len(B["preguntas"]) == 30, (B["slug"], len(B["preguntas"]))
    nd = sum(1 for p in B["preguntas"] if p.get("diag"))
    assert nd == 10, (B["slug"], nd)
    json.dump(B, open("%s/%s.json" % (OUT, B["slug"]), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    temas = {}
    for p in B["preguntas"]:
        temas[p["tema"]] = temas.get(p["tema"], 0) + 1
    print(B["slug"], len(B["preguntas"]), "diag", nd, temas)

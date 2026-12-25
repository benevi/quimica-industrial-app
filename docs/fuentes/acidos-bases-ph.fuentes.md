# Fuentes de «Ácidos, bases y pH a fondo» (`acidos-bases-a-fondo`)

Documentos leídos en esta sesión:

- **Reglamento (CE) n.º 1272/2008 (CLP)**, texto original en español publicado en el DOUE L 353 de 31.12.2008, descargado del BOE: https://www.boe.es/doue/2008/353/L00001-01355.pdf (anexo II, apartados 1.2.2 y 1.2.3; anexo III, textos en español de H290 y H314). Es el texto original de 2008, no la versión consolidada; los textos citados de H290, H314, EUH031 y EUH032 coinciden con los de `src/content/fds.ts`, que ya estaban verificados.
- **NTP 500 del INSST**, «Prevención del riesgo en el laboratorio: elementos de actuación y protección en casos de emergencia» (1998), ficha HTML: https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/14-serie-ntp-numeros-471-a-505-ano-1999/ntp-500-prevencion-del-riesgo-en-el-laboratorio-elementos-de-actuacion-y-proteccion-en-casos-de-emergencia
- **Fichas de datos de seguridad ficticias de la app**, `src/content/fds.ts` (fichas `sosa-50` y `hcl-35`, y el diccionario `hStatements`), verificadas en su momento con el texto CLP.
- Lecciones del repo leídas enteras para no repetirlas: `acidos-bases-ph` y `disoluciones` (nivel1.ts), `volumetrias-acido-base` (nivel6.ts), `equilibrio-quimico` (nivel2.ts), el apartado de pH de `instrumentos-a-fondo` (nivel13-instrumentos.ts). También el apartado de incompatibilidades de `nivel15-emergencias.ts`, el de acumulación de `nivel12-reactor.ts` y la extracción de `nivel12-separacion.ts`, para remitir a ellas por su título.

| Dato, fórmula o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| El ion H⁺ es un protón; en agua se une a una molécula de agua y forma H₃O⁺ | Conocimiento de libro de texto | No leído en esta sesión; definición universal |
| Definición de Brønsted-Lowry: ácido da un protón, base lo acepta | Conocimiento de libro de texto | No leído en esta sesión |
| HCl + H₂O da H₃O⁺ + Cl⁻; NH₃ + H₂O ⇌ NH₄⁺ + OH⁻; base conjugada | Conocimiento de libro de texto | No leído en esta sesión |
| HCl, H₂SO₄, NaOH, KOH fuertes; ácido acético, amoníaco, carbonato, bicarbonato y aminas débiles | Conocimiento de libro de texto | No leído en esta sesión |
| Carbonato y bicarbonato con ácidos sueltan CO₂ (espuma) | Conocimiento de libro de texto | No leído en esta sesión |
| Kw = [H⁺][OH⁻] = 1,0 × 10⁻¹⁴ a 25 °C; en agua pura cada uno 1,0 × 10⁻⁷ mol/L | Conocimiento de libro de texto | Recalculado: (10⁻⁷)² = 10⁻¹⁴ |
| Kw aumenta con la temperatura; el agua neutra caliente no da pH 7 exacto | Conocimiento de libro de texto | Solo cualitativo, sin cifras |
| Potencias de diez y logaritmos de la tabla; log 0,005 = −2,30 | Cálculo | Recalculado con python (log10(0,005) = −2,301) |
| pH = −log[H⁺]; pOH = −log[OH⁻]; pH + pOH = 14 a 25 °C | Conocimiento de libro de texto, comprobado por cálculo | −log(10⁻¹⁴) = 14 |
| HCl 0,1 mol/L pH 1; HCl 0,001 mol/L pH 3; NaOH 0,01 mol/L pH 12 | Cálculo | Recalculado con python |
| pH 4,5 da [H⁺] = 3,16 × 10⁻⁵ mol/L | Cálculo | 10⁻⁴·⁵ = 3,162 × 10⁻⁵ |
| pH 2 frente a pH 5: 1000 veces | Cálculo | 10³ |
| Diluir 10 veces HCl 0,01 mol/L da pH 3; diluir no cruza pH 7 | Cálculo y libro de texto | Recalculado |
| pKa del ácido acético ≈ 4,76 | Valor de libro de texto (pedido así en el encargo) | No leído en esta sesión en una fuente primaria |
| Ka = 10⁻⁴·⁷⁶ ≈ 1,74 × 10⁻⁵ | Cálculo | 1,738 × 10⁻⁵ |
| [H⁺] ≈ raíz(Ka·c); acético 0,1 mol/L: 1,32 × 10⁻³ mol/L, pH 2,88, 1,3 % disociado | Aproximación de libro de texto, comprobada por cálculo | Python: aproximación 1,318 × 10⁻³ (pH 2,880); solución exacta de la ecuación de segundo grado 1,310 × 10⁻³ (pH 2,883); ambas redondean a 2,88 |
| HCl + NaOH da NaCl + H₂O; H₂SO₄ + 2 NaOH da Na₂SO₄ + 2 H₂O; NaHCO₃ con HCl mol a mol | Conocimiento de libro de texto | Ajuste de ecuaciones comprobado a mano |
| Masas atómicas redondeadas H 1, C 12, O 16, Na 23, S 32, Cl 35,5 | Valores estándar de la IUPAC, no leídos en esta sesión, redondeados como permite el encargo | NaOH = 40 (exacto con valores IUPAC: 39,997); H₂SO₄ = 98; HCl = 36,5; NaHCO₃ = 84 |
| Cuenta 1: 2000 L × 0,05 mol/L = 100 mol; 4,0 kg NaOH; 8,0 kg sosa al 50 % | Valor de ejemplo declarado + cálculo | Recalculado con python |
| Cuenta 2: 1,96 kg H₂SO₄ = 20 mol; 40 mol NaOH = 1,6 kg; 3,2 kg sosa al 50 % | Valor de ejemplo declarado + cálculo | Recalculado con python |
| Cuenta 3: densidad del HCl 35 % 1,17 g/cm³ | `src/content/fds.ts`, ficha `hcl-35`, sección 9 | Leído en el repo |
| Derrame de HCl: neutralizar con carbonato o bicarbonato sódico o cal | `src/content/fds.ts`, ficha `hcl-35`, sección 6 | Leído en el repo |
| 1 L × 1,17 × 0,35 = 409,5 g HCl = 11,2 mol; 942 g NaHCO₃ | Cálculo | Recalculado con python (11,22 mol; 942,4 g) |
| La neutralización ácido fuerte con base fuerte desprende mucho calor; añadir despacio y con frío | `acidos-bases-ph` (nivel1.ts) y fichas `sosa-50`/`hcl-35` («reacciona violentamente») | Leído en el repo; sin cifra de calor |
| Acumulación de reactivo y camisa | Remite a «El reactor a fondo» (nivel12-reactor.ts) | Leído en el repo; no se repite |
| Amina: sal en agua en medio ácido, base libre en orgánico en medio básico; ácido carboxílico al revés | Conocimiento de libro de texto; coincide con `extraccion-liquido-liquido` (nivel12-separacion.ts) | Leído en el repo |
| Formación del clorhidrato y liberación de la base libre al subir el pH | Conocimiento de libro de texto; coincide con nivel3.ts («Polimorfismo, sales y solvatos») | Solo cualitativo |
| Tampón: ácido débil y base conjugada; Henderson-Hasselbalch pH = pKa + log([base]/[ácido]) | Conocimiento de libro de texto | No leído en esta sesión |
| Ejemplo de tampón: 0,10/0,10 mol da pH 4,76; con 0,01 mol de HCl pasa a 4,67; agua pura con 0,01 mol de HCl en 1 L, pH 2 | Valor de ejemplo declarado + cálculo | Python: 4,76 + log(0,09/0,11) = 4,673; −log 0,01 = 2 |
| Calibración del pHmetro con tampones; electrodo no debe secarse; la temperatura influye | `instrumentos-a-fondo` (nivel13-instrumentos.ts) y `acidos-bases-ph` | Leído en el repo |
| Pendiente del electrodo 59,2 mV por unidad de pH a 25 °C y 64,1 mV a 50 °C | Ecuación de Nernst (libro de texto), comprobada por cálculo | 2,3026·R·T/F con R = 8,314 J/(mol·K), F = 96485 C/mol: 59,16 mV (298,15 K) y 64,12 mV (323,15 K). La constante de Faraday no se leyó en esta sesión |
| La compensación de temperatura corrige la pendiente del electrodo, no el cambio real del pH de la muestra | Conocimiento de libro de texto | No leído en esta sesión |
| El pH en disolventes orgánicos o mezclas no es comparable al pH acuoso; el disolvente daña la membrana | Conocimiento de libro de texto | No leído en esta sesión; se da como advertencia, sin cifras |
| H314: «Provoca quemaduras graves en la piel y lesiones oculares graves» | CLP, anexo III, DOUE L 353 (pdf del BOE) | Leído en el documento; coincide con fds.ts |
| H290: «Puede ser corrosivo para los metales» | CLP, anexo III, DOUE L 353 (pdf del BOE) | Leído en el documento; coincide con fds.ts |
| EUH031: «En contacto con ácidos libera gases tóxicos», con el hipoclorito de sodio y el polisulfuro de bario como ejemplos | CLP, anexo II, 1.2.2 (pdf del BOE) | Leído en el documento |
| EUH032: «En contacto con ácidos libera gases muy tóxicos», con las sales de cianuro de hidrógeno y la azida sódica como ejemplos | CLP, anexo II, 1.2.3 (pdf del BOE) | Leído en el documento |
| HCl con hipocloritos desprende cloro; con sulfuros, sulfuro de hidrógeno; con metales, hidrógeno | `src/content/fds.ts`, ficha `hcl-35`, sección 10 | Leído en el repo (la lección de emergencias lo apoya en NTP 479 y 237, que no se releyeron) |
| Sosa con aluminio, zinc o estaño desprende hidrógeno | `src/content/fds.ts`, ficha `sosa-50`, secciones 5 y 10 | Leído en el repo |
| Los álcalis siguen penetrando en el ojo, pueden dejar ceguera; quemaduras que al principio duelen poco | `src/content/fds.ts`, ficha `sosa-50`, secciones 4 y 11 | Leído en el repo |
| Gafas de montura integral y pantalla facial | `src/content/fds.ts`, fichas `sosa-50` y `hcl-35`, sección 8 | Leído en el repo |
| Echar el ácido (o la sosa) sobre el agua, poco a poco | `disoluciones` (nivel1.ts) y ficha `sosa-50`, sección 7 | Leído en el repo |
| Ducha y lavaojos: sistema habitual ante proyecciones con riesgo de quemadura química, cerca del puesto, agua templada, apertura rápida; lavado de ojos «habitualmente 20 minutos» | NTP 500 del INSST | Leído en la ficha HTML |
| Lavado de ojos de al menos 15 minutos | `src/content/fds.ts`, fichas `sosa-50` y `hcl-35`, sección 4 | Leído en el repo |
| No neutralizar en el ojo | `src/content/fds.ts`, ficha `sosa-50`, explicación de la pregunta 1 | Leído en el repo |
| Plant y batchRecord: R-112, R-114, PH-112, intermedio AM-3, volúmenes, pH 1,4, 11,3, rangos y temperaturas | Valores de ejemplo, ficticios | Coherentes con la lección (amina en ácido al agua, en base al orgánico) |
| Preguntas numéricas: pH 2, pH 11, 0,0001 mol/L, 1000 veces, 2 kg de NaOH, pH 3 | Cálculo | Recalculadas con python |

## Solo vistos en fragmentos del buscador (no usados para cifras)

- Listas de frases EUH de universidades y administraciones (uv.es, comunidad.madrid, saludcastillayleon.es) y la explicación de reachonline.eu sobre EUH032: solo sirvieron para localizar el texto; el texto citado se leyó en el CLP del BOE.

## Lo que se dejó fuera por no poder verificarlo

- El valor numérico del calor de neutralización (en torno a 56–57 kJ/mol según textos de química general): no se leyó en una fuente de esta sesión; la lección se queda en lo cualitativo y remite a «El reactor a fondo».
- Valores de Kw y del pH neutro a otras temperaturas (por ejemplo, a 50 o 60 °C).
- pKa de otras sustancias (amoníaco, bicarbonato, aminas, segundo protón del sulfúrico); por eso no se calcula el pH del ácido sulfúrico.
- Precisión del papel indicador en unidades de pH.
- Tiempos de ducha de seguridad y caudales de duchas y lavaojos de la norma UNE-EN 15154 (de pago).
- Valores de pH concretos de precipitación o de extracción de un producto real.

## Apartados traídos de `acido-base-avanzado-a-fondo` (6/12/2026)

La lección `acido-base-avanzado-a-fondo` («Equilibrios ácido-base en profundidad») se retiró y estos apartados suyos pasaron a esta lección: «Tampones: cómo funcionan y cuánto aguantan», «En planta: el pH decide la fase». Abajo van sus filas tal como estaban; las que tratan apartados que no se trajeron ya no se usan aquí. La tabla original completa, con su explicación de la columna «Comprobación», está en `archivo/acido-base-avanzado-a-fondo.fuentes.md`.

| Dato, fórmula o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| La Química de 2.º de Bachillerato pide: teorías de Arrhenius y de Brønsted y Lowry; fuertes y débiles; grado de disociación; pH; Ka y Kb; pares conjugados; hidrólisis de una sal | RD 243/2022, anexo II, Química, bloque B.4 | Leído en el BOE |
| Definición de tipo Arrhenius: ácido produce H⁺ en agua; base (cáustico, álcali) produce OH⁻; HCl, NaOH como ejemplos | Kuphaldt, «Basics of pH…» (lista de ácidos y cáusticos con sus iones) | Leído. El nombre «Arrhenius» para esta definición es de libro de texto y del RD 243/2022, que la nombra; Kuphaldt no le pone nombre |
| Límites de Arrhenius (NH₃ y aminas sin OH⁻; exige agua); amina en tolueno con HCl precipita el clorhidrato | Libro de texto; el clorhidrato como forma de precipitar coincide con `acidos-bases-a-fondo` | No leído en fuente externa; razonamiento a partir de las definiciones |
| Brønsted-Lowry, pares conjugados, NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ | `acidos-bases-a-fondo` (ya en la app) | Leído en el repo; no se releyó en fuente externa |
| Kw = 1,0 × 10⁻¹⁴ a 25 °C (Kuphaldt: 1,008 × 10⁻¹⁴); Kw cambia con T | Kuphaldt, «Basics of pH…», tabla de Kw | Leído |
| Expresiones de Ka y Kb; el agua no entra en la constante | Libro de texto; coherente con `equilibrio-a-fondo` | No leído en fuente externa |
| Ka × Kb = Kw y pKa + pKb = 14 para un par conjugado | Deducción algebraica mostrada en el texto | Comprobado: 1,738 × 10⁻⁵ × 5,754 × 10⁻¹⁰ = 1,0 × 10⁻¹⁴ |
| pKa del ácido acético 4,76 | **Valor de ejemplo declarado** («valor de libro de texto, el mismo de las demás lecciones de la app») | No leído en fuente primaria. Fragmentos de buscador: 4,756 (evaluación del gobierno de Canadá, citando a Serjeant y Dempsey 1979) y 4,757 (LibreTexts); hosts no accesibles |
| pKa del ion amonio 9,25 | **Valor de ejemplo declarado** | No leído; fragmento de buscador (tabla de Britannica, 9,25). No usado como dato verificado |
| pKb acetato 9,24, Kb 5,75 × 10⁻¹⁰; pKb NH₃ 4,75, Kb 1,78 × 10⁻⁵ | Cálculo | Recalculado (calc.py) |
| Grado de disociación: Ka = c·α²/(1 − α); c·α² + Ka·α − Ka = 0; α = [−Ka + raíz(Ka² + 4·Ka·c)]/(2c) | Álgebra | Deducido y comprobado numéricamente |
| Acético 0,001 mol/L: Ka² = 3,020 × 10⁻¹⁰; 4Kac = 6,951 × 10⁻⁸; suma 6,982 × 10⁻⁸; raíz 2,642 × 10⁻⁴; α = 0,1234; pH 3,91; atajo 1,318 × 10⁻⁴, 13,2 %, pH 3,88 | Cálculo | Recalculado. Comprobado además con el balance completo incluyendo el agua: pH 3,909 |
| Tabla α/pH: 0,1 M 1,31 %/1,32 %, 2,88/2,88; 0,01 M 4,08 %/4,17 %, 3,39/3,38; 0,001 M 12,3 %/13,2 %, 3,91/3,88 | Cálculo | Recalculado |
| Al diluir, α aumenta | Se deduce de la tabla | Cálculo |
| Ácido 0,020 M a pH 3,00: α 5,0 %, Ka 5,26 × 10⁻⁵, pKa 4,28 | Valor de ejemplo + cálculo | Recalculado |
| NH₃ 0,05 M: [OH⁻] 9,34 × 10⁻⁴, α 1,87 %, pOH 3,03, pH 10,97 | Cálculo (Kb de ejemplo) | Recalculado (pOH 3,030; pH 10,970) |
| NaCl y KCl no cambian el pH (sus iones no aportan ni quitan H⁺) | Kuphaldt, «Basics of pH…» (lista de sales) | Leído |
| Acetato de sodio: «La disolución en agua es una base débil» | ICSC 0565 | Leído |
| Cloruro de amonio: «La disolución en agua es un ácido débil» | ICSC 1051 | Leído |
| Tabla de tipos de sal (fuerte/fuerte neutra; débil/fuerte básica; fuerte/débil ácida; débil/débil depende) | Libro de texto, coherente con Ka·Kb = Kw y las dos ICSC | Razonado; los dos casos centrales, confirmados por ICSC |
| NaAc 0,10 M: [OH⁻] 7,59 × 10⁻⁶, pOH 5,12, pH 8,88; 0,008 % hidrolizado | Cálculo | Recalculado (exacto y atajo coinciden: pH 8,880) |
| NaAc 0,05 M da pH 8,73, igual que la equivalencia de `valoraciones-a-fondo` | Cálculo + lección de la app | Recalculado: 8,729 |
| NH₄Cl 0,10 M: Ka 5,62 × 10⁻¹⁰, [H₃O⁺] 7,50 × 10⁻⁶, pH 5,13 | Cálculo | Recalculado: 5,125 (5,12502), redondeado a 5,13 |
| El clorhidrato de una amina se comporta como el cloruro de amonio; la sal sódica de un carboxílico, como el acetato | Analogía química de libro de texto apoyada en ICSC 1051 y 0565 | Razonado, sin cifras |
| Polipróticos: sueltan los protones uno tras otro, Ka1 > Ka2 > Ka3 | Libro de texto. Kuphaldt muestra el sulfúrico dando 2 H⁺ | No leído el orden de las Ka en fuente externa |
| Diácido ficticio pKa 3,0 y 8,0: tabla de fracciones (99,0/1,0/0; 50/50/0; 0,3/99,4/0,3; 0/50/50; 0/1,0/99,0) | Valores de ejemplo + cálculo | Recalculado |
| Anfótero: agua, HX⁻, HCO₃⁻, H₂PO₄⁻ | Libro de texto | No leído en fuente externa |
| pH de NaHX ≈ (pKa1 + pKa2)/2 = 5,5; cuenta completa 0,1 M: 5,50 | Cálculo | Recalculado con balance de cargas: 5,502 |
| API anfótero ficticio pKa 4,0 y 9,0: tabla de cargas; punto isoeléctrico 6,5 | Valores de ejemplo + cálculo | Recalculado |
| Zwitterión, punto isoeléctrico | Definiciones de libro de texto | No leídas en fuente externa (Gold Book IUPAC bloqueado) |
| Cerca del punto isoeléctrico estas moléculas «suelen» ser menos solubles en agua | Razonamiento con la regla de la app («lo que tiene carga prefiere el agua»); dado con cautela | No verificado en fuente externa; el texto remite al desarrollo del producto |
| ICH M9 pide medir la solubilidad en el intervalo de pH 1,2–6,8, al menos a pH 1,2, 4,5 y 6,8, con tampones de farmacopea, y también en el pH de menor solubilidad si cae en el intervalo | ICH M9, apartado 2.1 y condiciones de disolución | Leído |
| ICH M9: medir el pH tras añadir el principio activo y al final, y ajustarlo si es necesario | ICH M9, apartado 2.1 | Leído |
| Tampón: «disolución preparada para mantener un pH estable incluso con una pequeña contaminación»; se usan para calibrar el pHmetro | Kuphaldt, «pH measurement» | Leído |
| Henderson-Hasselbalch deducida de Ka | Álgebra | Deducción mostrada |
| Tampón pH 5,00, 0,10 mol: cociente 1,74; HA 0,0365 mol; A⁻ 0,0635 mol; 0,0635 mol de NaOH sobre 0,10 mol de acético | Valor de ejemplo + cálculo | Recalculado; cuenta completa da pH 5,000 |
| La capacidad crece con la concentración y es máxima a pH = pKa; uso entre pKa − 1 y pKa + 1 | Libro de texto; comprobado por cálculo | β calculado (C = 0,2 M): 0,115 a pH 4,76; 0,084 a ±0,5; 0,038 a ±1 |
| Tampón A (0,10/0,10) + 0,005 mol HCl: 4,72; B (0,010/0,010): 4,28 | Cálculo | HH 4,717 y 4,283; cuenta completa 4,717 y 4,289 |
| HCl para bajar de 4,76 a 3,76: 0,082 mol (A) y 0,0082 mol (B) | Cálculo | 0,10 − 0,2/11 = 0,0818 |
| Tabla de exceso de capacidad: 0,05 mol 4,28; 0,08 mol 3,81; 0,10 mol 2,73; 0,12 mol 1,70 | Cálculo | Cuenta completa con balance de cargas: 4,283; 3,809; 2,732; 1,695 |
| Fórmula de extracción 1/(1 + K·Vo/Va) | `extraccion-a-fondo` y `equilibrio-a-fondo` | Leído en el repo |
| Solo la forma sin carga pasa al orgánico; D = K × fracción sin carga; fracciones de amina y de ácido | Libro de texto; coherente con `extraccion-a-fondo` (la forma ionizada se queda casi entera en el agua) | Modelo simplificado, declarado en el texto; no leído en fuente externa |
| Amina AM-7 pKa 9,0, K 50: tabla (pH 2: 0,00001 %, D 0,000005, 100 %; pH 7: 0,99 %, 0,495, 66,9 %; pH 9: 50 %, 25, 3,85 %; pH 11: 99,0 %, 49,5, 1,98 %; pH 12: 99,9 %, 49,95, 1,96 %) | Valores de ejemplo + cálculo | Recalculado |
| Impureza ácida pKa 4,5, K 20: a pH 11 queda en el agua 99,999 % | Valores de ejemplo + cálculo | Recalculado (99,9994 %) |
| 30 kg / 250 g/mol = 120 mol; + 0,01 × 300 = 3 mol; 123 mol = 123 L de HCl 1 M | Valores de ejemplo + cálculo | Recalculado |
| Preguntas numéricas: 4,75; 2,5 %; 2,56 (× 10⁻⁵); 8,88; 3,16; 18 % | Cálculo | Recalculadas: 10⁻⁶/0,039 = 2,564 × 10⁻⁵; 10^0,5 = 3,162; 1/(1 + 4,545) = 0,1803 |
| Plant y batchRecord: R-236, AM-7, PH-236, volúmenes, pH 9,4 y 10,9, intervalo 10,5–11,5, tampones 10 y 12 | Ficticios. Elegir tampones que encierren el valor medido: `potenciometria-a-fondo` (Kuphaldt) | Coherente con la tabla del cuerpo |

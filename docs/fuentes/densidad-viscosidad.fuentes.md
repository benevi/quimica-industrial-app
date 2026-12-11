# Fuentes: densidad-y-viscosidad-a-fondo

Cálculos en `src_densidad/calc.py` (python con el paquete `iapws` 1.5.5 para el agua). Documentos descargados en `src_densidad/dl/`.

Documentos leídos de verdad:
- ICH Q7: https://database.ich.org/sites/default/files/Q7%20Guideline.pdf (apartados 5.30-5.35, 7.30-7.33, 8.30-8.36).
- ICH Q6A: https://database.ich.org/sites/default/files/Q6A%20Guideline.pdf (3.3.1 a; 3.3.2.2 k).
- FDA, guía ICH Q4B anexo 13 (mayo de 2013): https://www.fda.gov/media/78958/download (completa).
- BOE, Orden de 28 de diciembre de 1988 (alcoholímetros y tablas alcoholimétricas), texto consolidado: https://www.boe.es/buscar/pdf/1989/BOE-A-1989-1728-consolidado.pdf, y original del BOE n.º 20 de 24-1-1989: https://www.boe.es/boe/dias/1989/01/24/pdfs/A01947-01950.pdf.
- Real Decreto 2032/2009 (BOE-A-2010-927), copia en `src_dens/dl/rd2032.txt` descargada antes en esta sesión desde boe.es.

| Dato o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| ICH Q7 pide al menos un ensayo de identidad de cada lote de material recibido (7.30) | ICH Q7 | Leído |
| Personal de producción cualificado puede hacer controles en proceso y ajustar dentro de límites aprobados por calidad, documentado en la hoja (8.33) | ICH Q7 | Leído |
| En controles en proceso para vigilar o ajustar el proceso normalmente no hace falta investigación OOS (8.36) | ICH Q7 | Leído |
| Los ensayos entran en la especificación cuando influyen en la calidad del lote; propiedades fisicoquímicas caso por caso | ICH Q6A, 3.3 y 3.3.1 a | Leído |
| Para líquidos orales bastante viscosos puede incluirse la viscosidad/densidad relativa (*viscosity/specific gravity*) | ICH Q6A, 3.3.2.2 k | Leído |
| Ph. Eur. 2.9.34, JP 3.01 y USP <616> declarados intercambiables; los textos no contienen criterios de aceptación | Guía FDA de ICH Q4B anexo 13 | Leído |
| Definiciones de densidad aparente (sin golpear) y compactada (golpear la probeta hasta que el volumen casi no cambia); fórmulas del índice de Carr = 100 × (V₀ − V_f) / V₀ y razón de Hausner = V₀ / V_f | Fragmento de buscador (resumen de Ph. Eur. 2.9.34 y 2.9.36) | Solo fragmento; las fórmulas se comprobaron por cálculo y por álgebra: Carr = 100 × (1 − 1/H) |
| Tabla de clasificación de fluidez por Carr/Hausner | Ph. Eur. 2.9.36 (de pago) | No se reproduce. Solo se vio en fragmentos de buscador y en copias no oficiales de universidades (hosts no accesibles) |
| Densidad del agua a 4, 15, 20, 25 °C: 0,999975; 0,999101; 0,998206; 0,997048 g/mL | Formulación IAPWS-IF97 (paquete iapws) | Calculado a 0,101325 MPa |
| Viscosidad del agua a 5, 20, 40, 60, 80 °C: 1,518; 1,0016; 0,653; 0,466; 0,354 mPa·s | Formulación IAPWS de viscosidad implementada en iapws | Calculado |
| ν agua 20 °C = 1,0016 / 0,998206 = 1,0034 mm²/s | Cálculo | Recalculado |
| Densidad del aire 0,0012 g/mL | Lección «Densidad a fondo» (1,20 kg/m³ a 20 °C y 1 atm, gases ideales) | Repo y recalculado |
| Corrección de empuje del aire en picnometría ρ = ρa + (Ms/Mw)(ρw − ρa) | Deducción: la lectura de la balanza es proporcional a V(ρ − ρa) y el volumen es el mismo | Cálculo; formulación de libro de texto, no leída en fuente |
| Picnómetro: 24,9526 g, 24,9974 mL, 23,1226 g, 0,9250 g/mL; corregido 0,9251 | Valores de ejemplo declarados; cálculo | Recalculado |
| Tubo vibrante: ρ = A·τ² − B | Deducción del oscilador masa-muelle (τ² proporcional a la masa total) | Cálculo; principio de libro de texto, no leído en fuente |
| Ajuste A = 1,3855; B = 8,6582; muestra τ = 2,6224 ms da 0,8699 g/cm³ | Periodos de ejemplo declarados; cálculo | Recalculado |
| Tolueno 0,87 g/cm³; metanol 0,79 g/cm³ | src/content/fds.ts | Repo |
| Burbujas: lectura más baja (menos masa en el tubo) | Consecuencia directa de ρ = A·τ² − B | Razonamiento; cualitativo |
| Agua baja 0,00205 g/mL entre 15 y 25 °C, unos 0,0002 por grado | IAPWS, cálculo | Recalculado |
| Los disolventes se dilatan más que el agua | Lección «Densidad a fondo» | Repo, cualitativo, sin cifra |
| d20/20 = 0,8716 y d20/4 = 0,8700 para 0,8700 g/mL | Cálculo con IAPWS | Recalculado |
| Definiciones de título alcoholimétrico másico y volúmico (a 20 °C); fórmula oficial de densidad de mezclas etanol-agua de −20 a +40 °C; tablas de la OIML; transpone la Directiva 76/766/CEE | Orden de 28-12-1988, anexos I y II (BOE) | Leído |
| Orden derogada con efectos de 1-12-2015 por la Orden ITC/2451/2011 | Texto consolidado del BOE | Leído |
| Tabla de densidades etanol-agua a 20 °C (0 a 100 % en masa) | Fórmula del anexo II, solo coeficientes A_k (a 20 °C los términos de temperatura valen cero) | Calculado. Aviso: en el PDF del BOE de 1989 (escaneado) las mantisas se leen, pero los exponentes salen ilegibles. A₁ = 9,982012300·10² se lee. Los demás exponentes se reconstruyeron y se comprobaron así: p = 0 da 998,20 kg/m³ (IAPWS da 998,21), la curva baja de forma suave y monótona y p = 1 da 789,2391 kg/m³, la cifra que un documento de la agencia tributaria de Canadá atribuye al etanol puro según la fórmula de la OIML (visto solo en fragmento de buscador). Los coeficientes B dan agua a 25 °C 997,04 frente a 997,05 de IAPWS |
| Interpolación lineal 0,9250 g/mL: 44,7 %; fórmula exacta 44,9 % en masa | Cálculo | Recalculado (brentq) |
| % vol = % mas × ρ mezcla / ρ etanol; 52,6 % vol | Deducción de las definiciones de la Orden | Recalculado |
| Contracción 50 + 50 mL: 89,37 g, 44,2 %, 0,9265 g/mL, 96,5 mL, faltan 3,5 mL | Cálculo con la fórmula | Recalculado |
| Pendiente cerca del 45 %: 0,00214 g/mL por 1 % en masa; 0,0002 g/mL equivale a un 0,1 % | Cálculo con la fórmula | Recalculado |
| Polvo: 0,400 y 0,500 g/mL, Carr 20 %, Hausner 1,25; porosidad 0,69 con sólido de 1,30 g/mL; bidones 48/60 kg, 7 o 5 bidones | Valores de ejemplo declarados; cálculo | Recalculado |
| Cliente que llena comprimidos o cápsulas por volumen; influencia de tamaño, forma, humedad, molienda | Libro de texto | Cualitativo, no leído en fuente |
| Unidad legal de la viscosidad dinámica: pascal segundo (m⁻¹·kg·s⁻¹) | RD 2032/2009 | Leído |
| Unidad de ν: m²/s | Análisis dimensional a partir del RD 2032/2009 (Pa·s entre kg/m³) | Cálculo |
| 1 cP = 1 mPa·s; 1 cSt = 1 mm²/s | Libro de texto (1 P = 0,1 Pa·s; 1 St = 1 cm²/s) | No leído en fuente |
| Viscosímetro capilar da la cinemática (ν = K·t); rotacional da la dinámica | Fragmento de buscador (Chemical Engineering, Anton Paar) y libro de texto | Solo fragmento; sin cifras |
| K = 0,01000 mm²/s², t = 152,4 s, ν = 1,524 mm²/s, η = 1,410 mPa·s | Valores de ejemplo; cálculo | Recalculado |
| Newtoniano / no newtoniano, pseudoplástico, dilatante, tixotrópico; ejemplos cotidianos | Fragmento de buscador y libro de texto | Cualitativo |
| 850 y 420 mPa·s a 10 y 50 rpm | Valores de ejemplo declarados | — |
| Ley de Darcy: caudal inversamente proporcional a la viscosidad | Lección «Filtros a fondo» (repo) y libro de texto | Repo |
| 1,002 / 0,466 = 2,15; 60 min pasan a unos 129 | Cálculo con IAPWS | Recalculado |
| Calibración de equipos críticos (balanza, densímetro, cronómetro) | ICH Q7 5.30-5.34 | Leído |
| Todas las respuestas numéricas del test (0,875; 1,2; 16,7; 0,678; 0,5925; 5) | Cálculo | Recalculado |

## Lo que quería incluir y dejé fuera
- La tabla de clasificación de fluidez de la Farmacopea Europea 2.9.36 / USP <1174> (de pago; no se leyó en ningún documento oficial gratuito). La lección corta `densidad-viscosidad` de `src/content/nivel8.ts` tampoco la reproduce (dice que es de pago y que el límite lo fija la especificación); sus preguntas solo dicen si el polvo se asienta mucho o poco y remiten a la especificación (revisión cruzada de noviembre de 2026).
- Detalles del método de densidad aparente y compactada (probeta de 250 mL, 100 g, número de golpes): solo en los textos de farmacopea, de pago. El borrador de la OMS para la Farmacopea Internacional (2011) solo se vio en un registro de ProQuest, no accesible.
- Números de capítulo de la Farmacopea Europea para densidad relativa y viscosidad: no se pudieron comprobar en una fuente gratuita.
- Dilatación de mezclas etanol-agua con la temperatura: los coeficientes C de la fórmula salen con exponentes ilegibles en el BOE y no se reconstruyeron.
- Viscosidad real de disolventes (tolueno, metanol, etanol) y de mezclas etanol-agua: sin fuente accesible; en el test se usa un valor de ejemplo.
- Corrección por viscosidad de los densímetros de tubo vibrante: solo conocida por fuentes de fabricantes, no accesibles.
- Hosts sin acceso: control.com (403), pmda.go.jp, mhlw.go.jp, apps.who.int, digicollections.net, legislation.gov.uk, assets.publishing.service.gov.uk (tabla alcoholimétrica de HMRC), proquest.com.

## Apartados traídos de `tecnicas-opticas-a-fondo` (6/12/2026)

La lección `tecnicas-opticas-a-fondo` («Refractometría, polarimetría y turbidez a fondo») se retiró y estos apartados suyos pasaron a esta lección: «La luz se frena al entrar en un líquido», «La ley de Snell: por qué la cuchara parece rota», «El ángulo límite: la idea del refractómetro», «Cómo se mide bien», «La temperatura cambia el índice», «Para qué sirve el índice de refracción». Abajo van sus filas tal como estaban; las que tratan apartados que no se trajeron ya no se usan aquí. La tabla original completa, con su explicación de la columna «Comprobación», está en `archivo/tecnicas-opticas-a-fondo.fuentes.md`.

| Dato, fórmula o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| n = velocidad de la luz en el vacío / velocidad en la sustancia; en la práctica se refiere al aire | BOE-1977, aceites, 6.1 | Leído en el documento |
| n es también la relación seno del ángulo de incidencia / seno del de refracción | BOE-1977, 6.1 | Leído |
| Ley de Snell (sen θ₁ / v₁ = sen θ₂ / v₂) y su forma con índices n₁ sen θ₁ = n₂ sen θ₂ | Kuphaldt-FO; paso a índices con n = c/v | Leído; la forma con n se obtiene sustituyendo v = c/n (cálculo) |
| El índice varía con la longitud de onda y la temperatura; referencia línea D del sodio 589,3 nm; notación con t y D | BOE-1977, 6.1 | Leído |
| Luz blanca válida si el refractómetro tiene compensación cromática | BOE-1977, 6.2.1 y mantequilla 2.2.2 | Leído |
| Refractómetro de precisión que aprecia al menos las diezmilésimas; prismas termostatados ± 0,1 °C | BOE-1977, 6.2.1 | Leído |
| Aceite limpio y sin agua, filtrado; lectura tras al menos 5 minutos | BOE-1977, 6.3 (en la lección quedó como «muestra limpia y sin agua») | Leído |
| Agua destilada debe dar 1,3330 a 20 °C; si no, corregir; muestra en baño a 20 °C en recipiente cerrado; conversión a grados Brix con tabla | BOE-1988, 1.3 y 1.4 | Leído (las tablas I y II son imágenes no legibles con pdftotext: no se usan cifras de ellas) |
| c = 299 792 458 m/s | Ya verificada en «Espectroscopia a fondo» (RD 2032/2009) | Dato de la lección existente |
| v en agua = 224 900 000 m/s | Cálculo 299 792 458 / 1,3330 = 224 900 569 | Recalculado |
| Aire n ≈ 1 en el ejemplo de Snell | BOE-1977 («por conveniencia se refiere al aire»); valor 1 como aproximación | Aproximación declarada (≈) |
| 30° aire-agua da 22,0°; sen θ₂ = 0,3751 | Cálculo | Recalculado (22,03°) |
| Ángulo límite y reflexión total; sen θc = n₂/n₁ | Kuphaldt-FO (concepto); fórmula por cálculo con sen 90° = 1 | Leído y deducido |
| Prisma n = 1,75 | Valor de ejemplo declarado | — |
| θc = 49,6° (agua) y 54,7° (n 1,4283) | Cálculo | Recalculado (49,62° y 54,70°) |
| Muchos refractómetros buscan la frontera clara/oscura del ángulo límite sobre un prisma de índice conocido | Patentes y artículo arXiv vistos solo en el buscador | **Fragmento de buscador** (afirmación cualitativa, sin cifras) |
| ICH Q6A cita el índice de refracción como propiedad fisicoquímica y la «Abbé refractometry» | ICH Q6A 3.3.1 a) | Leído |
| Corrección de temperatura F = 0,00035 por °C para referir a 20 °C (grasas); n baja al calentar | BOE-1977, 6.4 (primera fórmula, caso t' > t) | Leído. Nota: la segunda fórmula del texto consolidado (t' < t) suma también la corrección, lo que daría un signo físicamente incoherente con la primera; parece errata de transcripción. En la lección se usa una sola fórmula n20 = n leído + (t' − 20)·F, idéntica a la primera del BOE y con el signo correcto por debajo de 20 °C |
| 1,4652 a 24 °C da 1,4666; 1,4688 a 22 °C da 1,4695 | Cálculo | Recalculado |
| Etilenglicol reactivo: índice a 20 °C entre 1,4274 y 1,4292 | BOE-1979, 11(b).3.2 (el guion entre cifras se pierde en el texto: «1,42741,4292») | Leído |
| Recta de calibrado de índice frente a % (1,3330 / 1,3475 / 1,3620) y muestra 1,3548 | Valores de ejemplo declarados; pendiente 0,00145 y 15,0 % | Recalculado (15,03 %) |
| La OMS cita el detector de índice de refracción entre los opcionales del HPLC | OMS TRS 957, anexo 1, tabla de equipos | Leído |
| Polarimetría = medida de la rotación óptica; sustancias que giran el plano de la luz polarizada; (+) dextrógiras, (−) levógiras; son quirales | FDA ORA IV-03, 6.4.4.C, respuesta 1 | Leído |
| Placa de cuarzo de calibración, trazable al NIST, estabilizada a 25 °C, en el portatubos | FDA ORA IV-03, 6.4.4.C, respuesta 2 | Leído |
| [α] = 100a/(l·c), l en dm, c en g/100 mL; temperatura dentro de 0,5 °C | FDA ORA IV-03, 6.4.4.C, respuesta 3 | Leído |
| [α] = α/(l·c) con c en g/mL es la misma cuenta | Cálculo (1 g/mL = 100 g/100 mL) | Comprobado con el ejemplo: 66,0 por las dos vías |
| Polarímetro con lámpara de vapor de sodio y tubo de 20 cm; comprobar el cero con campo uniforme; sin burbujas; líquido incoloro y limpio; temperatura próxima a 20 °C | BOE-1979, método 48.2.2 y 48.3.2 | Leído |
| Alternativa de luz verde de mercurio | BOE-1977, leche condensada 9.2.9.1 | Leído |
| Ejemplos de rotación: +2,64° en 2 dm a 0,0200 g/mL da +66,0°; [α] −40 a 0,050 g/mL y 1 dm da −2,00°; −1,86° en 2 dm a 0,0150 g/mL da −62° | Valores de ejemplo declarados | Recalculados |
| Racemato sin actividad óptica; enantiómeros idénticos salvo el sentido de giro | ICH Q6A y guía EMA, ya verificados en «Isómeros y quiralidad a fondo» | Remisión a lección existente |
| Pureza óptica = [α] medida / [α] del puro × 100; en el caso ideal coincide con el ee | Definición IUPAC (Gold Book O04310) vista solo en el buscador; equivalencia deducida suponiendo contribución proporcional a la cantidad | **Fragmento de buscador** para la definición; la equivalencia se presenta como cálculo con hipótesis declarada («caso ideal») |
| 48,6/50,0 = 97,2 %; mayoritario 98,6 %; 47,0/50,0 = 94 % y minoritario 3 % | Cálculo con valores de ejemplo | Recalculado |
| La rotación da una cifra para toda la muestra; para cuantificar se usa HPLC quiral | «Isómeros y quiralidad a fondo» (EMA) | Remisión a lección existente |
| Principio de la nefelometría: las partículas desvían parte de la luz, que recogida en una célula fotoeléctrica da una corriente función de la turbidez | BOE-1987, 3.1 | Leído |
| Turbidimetría como medida de la luz que sigue en línea recta | Deducción de la definición de transmitancia («Espectroscopia a fondo»); sin documento específico | Explicación conceptual, sin cifras |
| Formacina: 1,00 g sulfato de hidracina / 100,0 mL; 10,00 g hexametilentetramina / 100,0 mL; 5,0 mL de cada en 100 mL; 48 h a 20-25 °C; precipitado blanco; 400 UNF; preparación mensual; patrones semanales con agua filtrada 0,2 µm; intervalo 0-40 UNF; preferir patrones altos a diluir; dilución con la misma agua filtrada; sin burbujas | BOE-1987, 3.3 y 3.4 | Leído |
| Resultados en «unidades nefelométricas de formacina (UNF)» | BOE-1987, 3.5 | Leído |
| Unidad NTU en EE. UU. | 40 CFR 141.73 y 141.173 | Leído |
| UNF y NTU son unidades nefelométricas equivalentes referidas a la formacina; ángulo de 90° del nefelómetro | Solo fragmentos de buscador (patentes, artículos) | **Fragmento de buscador**: la lección no da la equivalencia como segura: dice que las dos se refieren a la formacina, que cada norma fija su equipo y que cada resultado se compara con el límite de su norma; no se da el ángulo de 90° |
| RD 3/2023: turbidez 4,0 UNF valor paramétrico (depósitos y red); 0,8 UNF de referencia a la salida de ETAP o depósito de cabecera; ≤ 0,3 UNF en el 95 % de las muestras anuales a la salida de la filtración (control operacional); no aptitud 2 UNF en ETAP y 6 UNF en red | RD 3/2023, anexo I, parte C, parámetro 54, nota 17 | Leído |
| RD 3/2023: color, valor de referencia 15 mg/L Pt/Co | RD 3/2023, anexo I, parte D, parámetro 56 | Leído |
| EE. UU.: ≤ 0,3 NTU en el 95 % de las medidas mensuales y nunca más de 1 NTU (filtración convencional o directa, apartado a). El 99,9 % de quistes de *Giardia*, 99,99 % de virus y 99 % de ooquistes de *Cryptosporidium* se exige en el apartado (b) a otras tecnologías de filtración | 40 CFR 141.173(a) y (b) | Leído |
| ICH Q7 4.31: agua potable como mínimo | ICH Q7 (ya verificado en «Agua farmacéutica a fondo») | Leído |
| Escala platino-cobalto: 1,246 g K₂PtCl₆ (= 500 mg Pt) + 1,000 g CoCl₂·6H₂O + 100 mL HCl d 1,19, a 1000 mL; 500 mg Pt/L; patrones 1-70 mg Pt/L; tubos de Nessler de 50 mL mirando de arriba abajo contra superficie blanca; centrifugar si hay partículas; diluir si > 70 y multiplicar; redondeos 1-50 a 1, 51-100 a 5, 101-250 a 10 | BOE-1987, método 2 | Leído |
| 1,246 g de K₂PtCl₆ contienen 0,500 g de Pt | NIST WebBook: K 39,0983; Pt 195,084; Cl₂ 70,906 (Cl 35,453); M = 486,00 g/mol | Recalculado (0,5002 g); se dejó en el archivo de fuentes, fuera del cuerpo, por longitud |
| Diluciones: 20 UNF en 100 mL = 5,0 mL; 4 UNF en 250 mL = 2,5 mL; color 30 × 4 = 120; 18 × 4 = 72 (redondeado a 70) | Cálculo | Recalculado |
| Colorímetros de filtro y espectrofotómetro en el visible | Kuphaldt-OA distingue análisis dispersivo y no dispersivo; espectrofotómetro en «Espectroscopia a fondo» y «Aspecto, color, solubilidad y claridad a fondo» | Leído (afirmación general, sin cifras) |
| Refractómetro opcional y polarímetro en el equipo básico de un laboratorio de control | OMS TRS 957, anexo 1, tabla (no se incluyó en el cuerpo por longitud) | Leído |
| Plantas ficticias R-512, C-515, D-520, T-522, E-521, AT-601, QX-31, especificaciones de [α] e intervalo | Valores de ejemplo declarados | — |
| La fuga de agua del condensador la detecta el ensayo de agua, no el índice de refracción: el tolueno disuelve muy poca agua (centésimas de un tanto por ciento a temperatura ambiente) y con un 0,05 % la mezcla lineal mueve n en unas −0,00008 | Solubilidad: conocimiento general, no comprobado en una fuente descargada; Δn recalculado con 1,333 y 1,496 | Recalculado; solubilidad sin fuente leída (la lección no da cifra) |

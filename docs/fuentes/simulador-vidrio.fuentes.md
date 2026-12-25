# Fuentes del modelo del reactor vitrificado (simulador)

Comprobación hecha el 6 de diciembre de 2026 para dar números creíbles a un reactor vitrificado (*glass-lined*) con camisa
de unos 6300 L. Cada dato se leyó en la página o el PDF original, descargado con `curl` y convertido con `pdftotext -layout`
(los PDF) o pasado a texto (las páginas HTML). Las copias de trabajo quedaron en la carpeta temporal de la sesión, no en el repo.

Estados:

- **Leído en la fuente**: el número está escrito en la página o PDF citado.
- **Recalculado**: cuenta propia hecha a partir de datos leídos (se dice cuál).
- **No aparece**: la página se abrió, pero el dato no está.
- **No se pudo abrir**: el documento no se encontró o pide formulario.

Proceso, producto y equipo del simulador siguen siendo ficticios: estos datos solo sirven para que los órdenes de magnitud sean
reales. En planta manda la placa del equipo y el procedimiento vigente (SOP).

## 1. Reactores vitrificados DIN de 3V Tech (tipos BE y CE)

Fuentes:

- BE: https://3v-tech.com/wp-content/uploads/2023/04/3V-Tech_Glass-Lined-Reactor-%E2%80%93-BE_240315.pdf (6 páginas, tablas en las páginas 2, 4 y 5).
- CE: https://3v-tech.com/wp-content/uploads/2023/04/3V-Tech_Glass-Lined-Reactor-%E2%80%93-CE_240315.pdf (tablas en las páginas 2, 4 y 6).

| Afirmación | Valor | Fuente (URL) | Estado |
|---|---|---|---|
| Norma de dimensiones | DIN 28136; tolerancias DIN 28006 T2; vidrio probado según DIN 28063; soportes DIN 28145 | BE y CE (página 1) | Leído en la fuente |
| Presión de diseño, recipiente y camisa | −1 bar a +6 bar (para recipiente y camisa) | BE y CE (página 1) | Leído en la fuente |
| Temperatura de diseño | −25 °C a +200 °C | BE y CE (página 1) | Leído en la fuente |
| Construcción | Directiva PED 97/23/CE; bridas PN 10 según EN 1092-1; juntas con envolvente de PTFE; bocas vitrificadas con bridas partidas | BE y CE (página 1) | Leído en la fuente |
| BE: ejecución | De una pieza con camisa de calefacción; agitador de palas desmontables «Presslock» | BE (página 1) | Leído en la fuente |
| CE: ejecución | De dos piezas, tapa superior embridada con abrazaderas, con camisa | CE (página 1) | Leído en la fuente |
| BE 4000: volumen total del recipiente | 5425 L | BE, página 2 | Leído en la fuente |
| BE 4000: volumen de camisa | 550 L | BE, página 2 | Leído en la fuente |
| BE 4000: área con camisa | 13,2 m² | BE, página 2 | Leído en la fuente |
| BE 4000: d1 / d2 | 1800 mm / 1900 mm (en el dibujo, d1 es el diámetro del recipiente y d2 el de la camisa; el PDF no lo dice en texto) | BE, página 2 | Leído en la fuente (cota); significado deducido del dibujo |
| BE 4000: peso | 6100 kg | BE, página 2 | Leído en la fuente |
| BE 4000: accionamiento y agitador | GRO-100, par máx. 2800 Nm; turbina d5 = 740 mm, 105 rpm, 7,5 kW | BE, página 2 | Leído en la fuente |
| BE 6300: volumen total del recipiente | 8820 L | BE, página 2 | Leído en la fuente |
| BE 6300: volumen de camisa | 760 L | BE, página 2 | Leído en la fuente |
| BE 6300: área con camisa | 18 m² | BE, página 2 | Leído en la fuente |
| BE 6300: d1 / d2 | 2000 mm / 2100 mm | BE, página 2 | Leído en la fuente |
| BE 6300: altura h7 / h1 | h7 = 5602 mm; h1 = 3050 mm | BE, página 2 | Leído en la fuente |
| BE 6300: peso | 7500 kg | BE, página 2 | Leído en la fuente |
| BE 6300: accionamiento y agitador | GRO-100, par máx. 2800 Nm; turbina d5 = 740 mm, 107 rpm, 11 kW | BE, página 2 | Leído en la fuente |
| BE 6300: bocas del recipiente | N1 DN 500 (boca de hombre por posición; el PDF no da función); N2, N3, N6, N9, N10 DN 150; N5 y N7 DN 250; N21 DN 150; N22 DN 200; N23 DN 100 | BE, página 2 | Leído en la fuente (DN); funciones no aparecen |
| BE 6300: bocas de camisa | N11 DN 80 a 90°; N15 DN 80 a 208°; N16, N17, N18 DN 50 a 208° | BE, página 2 | Leído en la fuente |
| Volumen nominal frente a volumen total | 6300 L nominal frente a 8820 L total (BE) y 7590 L (CE) | BE y CE, página 2 / 4 | Leído en la fuente; el PDF no define «nominal» |
| CE 4000: recipiente / camisa / área | 4930 L / 520 L / 12,1 m² | CE, página 4 | Leído en la fuente |
| CE 4000: d1 / d2 / d4 | 1800 / 1900 / 770 mm (d4, abertura de la tapa) | CE, página 4 | Leído en la fuente |
| CE 4000: agitador | GRO-100, 2800 Nm; d5 = 1100 mm; 105 rpm; 7,5 kW | CE, página 4 | Leído en la fuente |
| CE 6300: recipiente / camisa / área | 7590 L / 695 L / 16,6 m² | CE, página 4 | Leído en la fuente |
| CE 6300: d1 / d2 / d4 | 2000 / 2100 / 770 mm | CE, página 4 | Leído en la fuente |
| CE 6300: peso | 8100 kg | CE, página 4 | Leído en la fuente |
| CE 6300: agitador | GRO-100, 2800 Nm; d5 = 1100 mm; 107 rpm; 11 kW | CE, página 4 | Leído en la fuente |
| CE 6300: bocas de camisa | N11 DN 80 a 90°; N15 DN 80 a 208°; N16, N17, N18 DN 50 a 208° | CE, página 4 | Leído en la fuente |
| Funciones de cada boca (carga, venteo, termopozo, etc.) | — | BE y CE | No aparece (solo DN, radio y ángulo) |
| Relación área/volumen BE 6300 | 18 m² / 6,3 m³ ≈ 2,9 m²/m³ | A partir de BE, página 2 | Recalculado |
| CE: ejecución, releída el 7/12/2026 | «Two pieces execution with clamped top cover with heating jacket»; CE 6300: 7590 L, 695 L, 16,6 m², 8100 kg, d1 2000, d2 2100, d4 770, h7 5607 mm; bocas de la tapa N2, N3, N6, N9, N10 DN 150 a R 800 (60°, 95°, 180°, 265°, 300°), N5 y N7 DN 250 a R 750 (135°, 225°), N1 DN 500 | CE, páginas 1 y 4 | Leído en la fuente |
| Relación área/volumen CE 6300 | 16,6 m² / 6,3 m³ ≈ 2,6 m²/m³ | A partir de CE, página 4 | Recalculado |

Desde el 7/12/2026 el R-501 del simulador usa la ficha **CE 6300** (tapa con corona de abrazaderas, como en las fotos que
eligió Victor). Las filas del BE se quedan como referencia.

## 2. De Dietrich (DDPS en EE. UU. y dedietrich.com)

| Afirmación | Valor | Fuente (URL) | Estado |
|---|---|---|---|
| Gráfica «Maximum Allowable Thermal Shock – 3009 Glass» (lado A: fluido que se mete en la camisa según la T del producto y la pared) | Producto/pared −25 °C: fluido −25 a 120 °C; 0 °C: −25 a 145; 20 °C: −25 a 165; 50 °C: −25 a 180; 80 °C: −25 a 195; 90 a 110 °C: −25 a 200; 120 °C: −20 a 200; 130 °C: −10 a 200; 140 °C: 0 a 200; 150 °C: 10 a 200; 160 °C: 20 a 200; 170 °C: 30 a 200; 180 °C: 40 a 200; 190 °C: 50 a 200; 200 °C: 60 a 200 | https://www.ddpsinc.com/blog/how-to-keep-your-glass-lined-equipment-safe-from-thermal-shock (imagen `thermal shock chart.jpg` de la entrada) | Leído en la fuente (imagen, en °C) |
| Misma gráfica, lado B: producto que se carga según la T de la camisa y la pared | Camisa/pared −25 °C: producto −25 a 125; 0 °C: −25 a 150; 20 °C: −25 a 165; 40 °C: −25 a 180; 60 a 130 °C: −25 a 200; 140 °C: −5 a 200; 150 °C: 5 a 200; 160 °C: 20 a 200; 170 °C: 30 a 200; 180 °C: 45 a 200; 190 °C: 60 a 200; 200 °C: 75 a 200 | Misma entrada | Leído en la fuente (imagen) |
| Ejemplos del texto de la entrada | Pared a 356 °F (180 °C): fluido entre 86 °F y 518 °F (30 a 270 °C). Pared a 302 °F (150 °C): cargar entre 32 °F y 482 °F (0 a 250 °C) | Misma entrada | Leído en la fuente; conversión a °C recalculada. Ojo: los límites altos del texto (270 y 250 °C) no cuadran con la gráfica, que corta en 200 °C (la temperatura de diseño). Para el simulador manda la gráfica |
| Regla general | Cuanto más alta la temperatura de operación, menor la diferencia segura | Misma entrada | Leído en la fuente |
| PDF de la gráfica 3009 en ddpsinc | La entrada remite al «Installation and Maintenance Manual for De Dietrich Glass-Lined Steel Equipment» (eBulletin con formulario) | Misma entrada | No se pudo abrir (descarga con formulario; no hay PDF directo en el mapa del sitio) |
| Regla conservadora de cambios bruscos | Cambios bruscos de temperatura menores que «T260F» (texto tal cual, probablemente ΔT < 260 °F ≈ 144 °C) o usar las gráficas del fabricante; adiciones que superen el límite, por tubo buzo | https://www.ddpsinc.com/en/knowledge/what-are-some-best-practices-for-avoiding-damage-in-glass-lined-equipment | Leído en la fuente (texto con errata; el valor en °C es recalculado) |
| Peor caso de choque térmico | Añadir líquido frío sobre vidrio caliente; reacciones endo o exotérmicas rápidas | Misma página | Leído en la fuente |
| Rango de temperatura de un reactor vitrificado estándar (EE. UU.) | −29 °C (−20 °F) a 260 °C (500 °F); modelos especiales hasta −60 °C | https://www.ddpsinc.com/en/knowledge/what-temperature-range-should-glass-lined-equipment-be-expected-to-serve | Leído en la fuente (rango general de DDPS, no el de los DIN) |
| Reactores DIN AE, BE y CE de De Dietrich | Presión de diseño −1/+6 bar; temperatura de diseño −25/+200 °C; BE de 630 a 40 000 L; AE de 63 a 6300 L; CE de 630 a 40 000 L | https://www.dedietrich.com/en/equipment/process/reaction-agitation/glass-lined-reactors | Leído en la fuente |
| Camisa: salmuera y vapor | «Never use brine alternately with steam or hot water»: muy corrosivo | https://www.ddpsinc.com/en/knowledge/what-kind-of-thermal-fluid-should-you-use-for-your-reactor-jacket | Leído en la fuente |
| Camisa: llenado | Abrir el venteo de la camisa antes de llenarla (si no, bolsas de aire) | https://www.ddpsinc.com/blog/12-critical-do-s-and-don-ts-for-glass-lined-equipment-part-2 | Leído en la fuente |
| Camisa convencional: limitaciones | Ajustar la temperatura del fluido tarda «muchos minutos» en equipos grandes; diferencias entre pared y fondo; puntos calientes o fríos en las entradas | https://www.ddpsinc.com/blog/glass-lined-reactor-jacket-selection | Leído en la fuente |
| Media caña (*half-coil*, HemiCoil) | Límite estándar 450 psig a 500 °F; un 30 a 35 % más cara; permite circuitos separados (vapor en uno, salmuera en otro) | Misma entrada | Leído en la fuente |
| Agitador con poco líquido | No arrancar sin volumen suficiente; si las palas cortan la superficie, bajar la velocidad un 50 % | https://www.ddpsinc.com/blog/12-critical-do-s-and-don-ts-for-glass-lined-equipment-part-2 y https://www.ddpsinc.com/en/knowledge/are-there-any-specific-operating-methods-that-make-equipment-more-susceptible-to-wear-and-tear | Leído en la fuente |
| Electricidad estática (ESD) en vidrio | Se acumula con disolventes orgánicos poco conductores, caída libre de líquidos y polvos y agitación excesiva; daña si supera 500 V por mil (milésima de pulgada) de espesor; daño cerca de las puntas del agitador y la pared opuesta; poros hasta el acero con «aureola»; exige revitrificar. Prevención: agitación mínima y adiciones por tubo buzo bajo el nivel | https://www.ddpsinc.com/en/knowledge/types-of-electrical-failures-in-glass-lined-equipment | Leído en la fuente |
| Prueba de chispa | 6 kV para pruebas en campo, con el cepillo en movimiento | Misma página y parte 2 de «12 Critical Do's and Don'ts» | Leído en la fuente |
| Esmalte conductor de De Dietrich | DD3009 ConductiGlass: fibras de platino en todo el espesor; para disolventes y polvos no conductores | https://www.dedietrich.com/en/equipment/process/filtration-drying/our-enamel-properties | Leído en la fuente |
| Daños mecánicos | No dejar caer objetos de más de 1 lb desde más de 9 in; agua a presión no más de 2000 psi ni a menos de 12 in | https://www.ddpsinc.com/en/knowledge/what-are-some-best-practices-for-avoiding-damage-in-glass-lined-equipment | Leído en la fuente |
| Vidrio borosilicato 3.3 (QVF): propiedades | Dilatación 3,3·10⁻⁶ K⁻¹; conductividad 1,2 W/(m·K) (20 a 200 °C); cp 0,8 kJ/(kg·K) (20 a 100 °C); densidad 2,23 kg/dm³; tracción y flexión admisibles 7 N/mm²; compresión 100 N/mm²; E = 64 kN/mm² | https://www.dedietrich.com/en/borosilicate-glass | Leído en la fuente |
| QVF estándar: condiciones de operación | T máx. de operación 200 °C; diferencias de temperatura ≤ 180 °C; choque térmico máximo admisible 120 °C | https://www.ddpsinc.com/blog/the-care-and-maintenance-of-borosilicate-glass-equipment | Leído en la fuente |
| Esferas de vidrio QVF | Hasta 200 L con manta eléctrica (solo calentar); hasta 500 L con calentadores de inmersión; recipientes encamisados hasta 100 L. SUPRA-Line: esferas hasta 500 L | https://www.dedietrich.com/en/equipment/process/reaction-agitation/glass-reactor y https://www.dedietrich.com/en/equipment/products/qvfr-supra-line | Leído en la fuente |
| Esfera de 200 L: diámetro, presión admisible, vacío, ΔT | — | Mismas páginas | No aparece (estará en el catálogo de componentes, que pide formulario) |
| Vidrio QVF y estática | SUPRA-Line: conexión equipotencial en bridas, recubrimiento disipativo patentado, PTFE disipativo; cita TRGS 727 y CLC/TR 60079-32-1 | https://www.dedietrich.com/en/equipment/process/reaction-agitation/glass-reactor | Leído en la fuente |
| Intercambiadores de serpentín QVF | DN 40 a DN 600; 0,03 a 15 m²; −50 a +200 °C; servicio −1 a +3 bar; ΔT servicio-proceso hasta 180 °C | https://www.dedietrich.com/en/equipment/products/qvfr-coil-type-heat-exchangers | Leído en la fuente |
| Intercambiadores de carcasa y tubos QVF | DN 80 a DN 300; 0,3 a 27 m²; −20 a +150 °C; −1 a +6 bar | https://www.dedietrich.com/en/equipment/products/qvfr-shell-and-tube-heat-exchangers | Leído en la fuente |
| U típicos (De Dietrich) | Reactor vitrificado con vapor 70 BTU/(h·ft²·°F); serpentín de vidrio 50 (agua/vapores orgánicos); carcasa y tubos de vidrio 70 a 100; carcasa y tubos de SiC 160 a 370 | https://www.ddpsinc.com/blog/distillation-overhead-selection-criteria-how-to-size-a-condenser | Leído en la fuente |
| Los mismos U en SI | ≈ 400 W/(m²·K) reactor con vapor; ≈ 280 serpentín de vidrio; ≈ 400 a 570 carcasa y tubos de vidrio; ≈ 910 a 2100 SiC (1 BTU/(h·ft²·°F) = 5,678 W/(m²·K)) | A partir de la fila anterior | Recalculado |
| Dimensionado del condensador | A_cond = A_camisa × 2 × (U_reactor/U_cond); área de serpentín = 1,5 a 3 × área de calefacción del reactor (carcasa y tubos de vidrio 1 a 2; SiC 0,5 a 1); el factor alto para vacío y disolvente de punto de ebullición bajo | Misma entrada | Leído en la fuente |

## 3. Pfaudler

| Afirmación | Valor | Fuente (URL) | Estado |
|---|---|---|---|
| Conductividad del acero frente al vidrio | La del acero es 45 veces la de la capa de vidrio; el vidrio limita el coeficiente global | https://www.gmmpfaudler.com/heat-transfer-in-glass-lined-double-jacketed-and-half-coil-jacketed-reactors | Leído en la fuente |
| Mejora por el sistema de agitación | Hasta un 30 % en el coeficiente de transmisión | Misma página | Leído en la fuente |
| Peso de cada resistencia | Lado camisa ≈ 12 % del coeficiente global; capa de vidrio casi el 50 % | Misma página | Leído en la fuente |
| Ejemplo 55 m³, 80 % lleno, HCl al 20 %, agua de refrigeración (100 m³/h) | K = 416 W/(m²·K) con camisa doble y 447 con media caña; pérdida de carga 0,3 bar (camisa) y 1,1 bar (media caña); la media caña pierde ≈ 30 % de superficie | Misma página | Leído en la fuente |
| Mismo ejemplo con vapor a 160 °C | K = 456 W/(m²·K) camisa doble y 453 media caña | Misma página | Leído en la fuente |
| Coeficientes de película (W/m²K) y conductividad del vidrio en número | — | Misma página | No aparece |
| Diseño de los DIN BE en la web de Pfaudler | Habla de «presiones y temperaturas de diseño fijas», BE de 1600 a 40 000 L (fabricados hasta 80 000 L), pero sin cifras | https://www.gmmpfaudler.com/glass-lined-equipment-1/glass-lined-reactors/products-1/din-reactors | No aparece (los números de diseño se tomaron de 3V Tech y De Dietrich) |
| Vidrio antiestático de Pfaudler (Pharma Conduct, PPC) | Conductividad más de 1000 veces la del vidrio estándar; prueba de chispa hasta 20 kV en inspección final y 7 kV en planta; situaciones de riesgo: cristalización con agitación, disolventes poco conductores o apolares, carga de polvo seco | https://www.gmmpfaudler.com/glass-lined-equipment-1/excellence-in-glass-lining/products/ppc | Leído en la fuente |
| Normas de choque térmico del vidrio | DIN EN ISO 28721-2/3 | https://www.gmmpfaudler.com/glass-lined-equipment-1/excellence-in-glass-lining | Leído en la fuente |

## 4. Vapor saturado y agua

Fuente principal: NIST Chemistry WebBook, agua, propiedades de saturación (IAPWS-95):
https://webbook.nist.gov/cgi/fluid.cgi?Action=Data&Wide=on&ID=C7732185&Type=SatT&Digits=5&PLow=2.01325&PHigh=7.01325&PInc=1&RefState=DEF&TUnit=C&PUnit=bar&DUnit=kg%2Fm3&HUnit=kJ%2Fkg&WUnit=m%2Fs&VisUnit=uPa*s&STUnit=N%2Fm
(se pidió en bar absolutos sumando 1,01325 bar a la presión manométrica).

Contraste: Engineering ToolBox, https://www.engineeringtoolbox.com/saturated-steam-properties-d_457.html (tabla en bar absolutos).

| Afirmación | Valor | Fuente (URL) | Estado |
|---|---|---|---|
| T de saturación a 1 barg (2,013 bar a) | 120,42 °C | NIST (enlace de arriba) | Leído en la fuente |
| A 2 barg (3,013 bar a) | 133,67 °C | NIST | Leído en la fuente |
| A 3 barg (4,013 bar a) | 143,73 °C | NIST | Leído en la fuente |
| A 4 barg (5,013 bar a) | 151,93 °C | NIST | Leído en la fuente |
| A 5 barg (6,013 bar a) | 158,91 °C | NIST | Leído en la fuente |
| A 6 barg (7,013 bar a) | 165,02 °C | NIST | Leído en la fuente |
| Contraste en bar absolutos | 2 bar a: 120,23 °C; 3: 133,54; 4: 143,63; 5: 151,85; 6: 158,84; 7: 164,96 | Engineering ToolBox | Leído en la fuente (cuadra con NIST: la diferencia es el 1,01325 frente a 1 bar) |
| Calor latente a 3 barg | h vapor 2738,2 − h líquido 605,17 = 2133,0 kJ/kg | NIST | Recalculado con datos leídos |
| Calor latente a 4 bar a (contraste) | 2132,95 kJ/kg | Engineering ToolBox | Leído en la fuente |
| cp del agua líquida saturada | 4,184 kJ/(kg·K) a 20 °C; 4,180 a 40 °C; 4,185 a 60 °C; 4,197 a 80 °C; 4,216 a 100 °C | https://webbook.nist.gov/cgi/fluid.cgi?Action=Data&Wide=on&ID=C7732185&Type=SatP&Digits=5&TLow=20&THigh=100&TInc=20&RefState=DEF&TUnit=C&PUnit=bar&DUnit=kg%2Fm3&HUnit=kJ%2Fkg&WUnit=m%2Fs&VisUnit=uPa*s&STUnit=N%2Fm | Leído en la fuente |
| cp del condensado a 3 barg (143,7 °C) | 4,291 kJ/(kg·K) | NIST (tabla de saturación de arriba) | Leído en la fuente |

## 5. Cuentas de coherencia para el modelo (recalculadas)

| Afirmación | Valor | Base | Estado |
|---|---|---|---|
| U·A de un BE 6300 con camisa (CE 6300: 16,6 m² × 400 ≈ 6,6 kW/K) | ≈ 18 m² × 416 a 456 W/(m²·K) ≈ 7,5 a 8,2 kW/K | Área de 3V Tech y K del ejemplo de Pfaudler (que es de un reactor de 55 m³, no de 6,3 m³) | Recalculado; orden de magnitud |
| Mismo con el U de De Dietrich (vapor) | ≈ 18 m² × 400 W/(m²·K) ≈ 7,2 kW/K | Área de 3V Tech y U de DDPS | Recalculado |
| Área de un condensador de serpentín para ese reactor | 1,5 a 3 × 18 m² ≈ 27 a 54 m² (más que el máximo de 15 m² de un serpentín QVF: haría falta carcasa y tubos o varios equipos) | Factor de DDPS y catálogo QVF | Recalculado |

## 6. 2-propanol (IPA)

Fuente principal: NIST Chemistry WebBook, 2-propanol (C67630), fase gas, cambio de fase y fase condensada:
https://webbook.nist.gov/cgi/cbook.cgi?ID=C67630&Mask=4 (cambio de fase) y
https://webbook.nist.gov/cgi/cbook.cgi?ID=C67630&Mask=2 (fase condensada).

| Afirmación | Valor | Fuente (URL) | Estado |
|---|---|---|---|
| Masa molar | 60,0950 g/mol | https://webbook.nist.gov/cgi/cbook.cgi?ID=C67630 | Leído en la fuente |
| Punto de ebullición normal | 355,5 ± 0,4 K (82,4 °C) | NIST, cambio de fase (Mask=4) | Leído en la fuente |
| Ecuación de Antoine | log10(P/bar) = 4,8610 − 1357,427/(T − 75,814), T en K, válida de 329,92 a 362,41 K (Biddiscombe y otros, 1963) | NIST, cambio de fase (Mask=4) | Leído en la fuente |
| Antoine en el punto de ebullición | P(355,5 K) ≈ 1,01 bar | Antoine de arriba | Recalculado (cuadra con 1,01325 bar) |
| Calor de vaporización | 39,85 kJ/mol a 355,4 K (Majer y Svoboda) | NIST, cambio de fase (Mask=4) | Leído en la fuente |
| Calor de vaporización por kilo | 39,85 / 0,060095 ≈ 663 kJ/kg | Datos de arriba | Recalculado |
| cp del líquido | 161,2 J/(mol·K) a 298,15 K; 180,3 J/(mol·K) de media entre 21 y 81 °C (Swietoslawski) | NIST, fase condensada (Mask=2) | Leído en la fuente |
| cp del líquido por kilo (modelo) | 180,3 / 0,060095 ≈ 3,0 kJ/(kg·K) | Datos de arriba | Recalculado (se usa la media de 21 a 81 °C, que es el rango del lote) |
| Densidad del líquido | 0,785 kg/L a 20 °C | https://www.engineeringtoolbox.com/liquids-densities-d_743.html | Leído en la fuente |

No se pudo leer:

- La tabla de propiedades de fluido de NIST (`fluid.cgi`) no incluye el 2-propanol.
- PubChem y Wikipedia respondieron 403 desde el entorno de trabajo, así que no se usaron.
- El azeótropo IPA–agua no se verificó en una fuente leída. El modelo usa Raoult ideal, sin azeótropo (ver
  `docs/simulador-vidrio.md`).

La tabla de vapor saturado del apartado 4 se amplió en el modelo con los puntos intermedios de NIST cada 0,5 bar g, de 0 a
6 bar g (misma consulta, `PInc=0.5`): 0,5 bar g 111,61 °C; 1,5 bar g 127,59; 2,5 bar g 138,99; 3,5 bar g 148,01;
4,5 bar g 155,55; 5,5 bar g 162,06. Estado: leído en la fuente.

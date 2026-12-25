# Fuentes del lote de paracetamol (simulador de planta)

Comprobación del 7 y el 8 de diciembre de 2026 para el lote de paracetamol del simulador de planta (`src/sim/vidrio/`,
propuesta en `docs/plan/simulador-paracetamol.md`, modelo en `docs/simulador-vidrio.md`). Los equipos, la camisa y el
vidrio tienen sus fuentes en `simulador-vidrio.fuentes.md`; el anhídrido acético y lo común con el AAS, en
`simulador-aspirina.fuentes.md`.

Estados:

- **Leído en la fuente**: el número está escrito en la página o el PDF citado, descargado con `curl` y pasado a texto. Las
  copias de trabajo quedaron en la carpeta temporal de la sesión, no en el repo.
- **Recalculado**: cuenta propia con datos leídos (se dice cuál).
- **Buscador**: solo se vio en el resumen de un buscador; no se ha abierto la página.
- **VE**: valor de ejemplo, sin fuente, elegido para que el lote cuadre.

Las cantidades, los límites de la «SOP», los tiempos y los códigos de equipo del lote son ficticios. Proceso didáctico
inspirado en la síntesis publicada del paracetamol. No es un procedimiento de fabricación: en planta manda el
procedimiento vigente (SOP). La empresa de Victor no fabrica paracetamol ni 4-aminofenol.

## 1. Química de la ruta

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Reacción | C₆H₇NO + C₄H₆O₃ → C₈H₉NO₂ + C₂H₄O₂ | Química general | Recalculado: 109,128 + 102,089 = 151,165 + 60,052 g/mol |
| Masas molares | 109,128 (4-aminofenol), 151,165 (paracetamol) g/mol | Pesos atómicos estándar de la IUPAC | Recalculado |
| Rendimiento teórico del lote | 200 kg / 109,128 × 151,165 = 277,0 kg | Cuenta con las masas molares | Recalculado |
| Anhídrido por mol de amina | De 1,0 a 1,2 mol (el ejemplo usa 1,15); el lote usa 206 kg, 2017 mol, 1,1 equivalentes | Patente [US3917695](https://patents.google.com/patent/US3917695A/en), reivindicaciones y ejemplos | Leído en la fuente (el PDF); la cantidad del lote es VE |
| Acetilación con gas inerte; sin carbón, producto rosado | «in an inert atmosphere»; «has a deep pink color» | US3917695 | Leído en la fuente |
| Acetilación entre unos 40 y 85 °C y enfriado a unos 15 °C | Rango de la patente | US3917695 | Leído en la fuente; el lote usa 55–60 °C y 30 °C (VE) |
| Medio acuoso ácido; aguas madres saturadas con un 20–25 % de ácido acético; bisulfito contra la oxidación | | Patente [US4565890](https://patents.google.com/patent/US4565890A/en) | Leído en la fuente. El simulador no modela el bisulfito |
| Los aminofenoles se oxidan con facilidad a quinoniminas coloreadas | | Patente [US4474985](https://patents.google.com/patent/US4474985A/en) | Leído en la fuente |
| La amina se acetila mucho más deprisa de lo que el agua hidroliza el anhídrido | k = 50 s⁻¹ a 55 °C, Ea 50 kJ/mol; hidrólisis, la del AAS (0,5 s⁻¹ por unidad de fracción de agua) | Sin constante publicada leída (pubs.rsc.org no se pudo abrir) | VE. Que la acetilación en agua funciona sí está en las patentes |
| Calor de acetilación | 72 kJ/mol | Ley de Hess con NIST: ΔfH° del 4-aminofenol sólido −190,6 ± 0,9 kJ/mol, del anhídrido líquido −625,0 y del ácido acético líquido −483,52 (leídos); el paracetamol sólido, que NIST no da, −396,8 o −410,4 kJ/mol según dos resúmenes del mismo artículo (buscador). Sale de 65 a 78 kJ/mol | Recalculado con un dato de buscador; se toma un valor intermedio (VE) |

## 2. Datos físicos

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Fusión del paracetamol | 441,2 K (168,1 °C) | [NIST, paracetamol, fases](https://webbook.nist.gov/cgi/cbook.cgi?ID=C103902&Mask=4) | Leído en la fuente |
| Fusión del 4-aminofenol | 459,5 K (186,4 °C); otros autores dan de 457 a 465 K | [NIST, 4-aminofenol, fases](https://webbook.nist.gov/cgi/cbook.cgi?ID=C123308&Mask=4) | Leído en la fuente |
| Solubilidad del paracetamol en agua | 1,4 g/100 mL a 20 °C; fusión 169–170 °C; densidad 1,3 | [ICSC 1330](https://www.ilo.org/dyn/icsc/showcard.display?p_card_id=1330&p_lang=es) | Leído en la fuente |
| Solubilidad a 30 °C | 17,39 g por kg de agua | Granberg y Rasmuson, J. Chem. Eng. Data 44 (1999) 1391 | Buscador |
| Curva de solubilidad del modelo | S = 0,01739 · e^((T − 30)/46) kg/kg: pasa por los dos datos anteriores | Ajuste propio | Recalculado entre 20 y 30 °C; por encima de 30 °C es extrapolación (VE) |
| Solubilidad del 4-aminofenol | Unos 15 g/L a 20 °C (las fuentes vistas van de 6,5 a 16); el modelo sube con e^((T − 20)/25) | Fichas de proveedores | Buscador; la subida con la temperatura es VE |
| Densidad del 4-aminofenol sólido | 1,29 | Fichas de proveedores | Buscador |
| cp de los sólidos | 1200 J/(kg·K) | Sin fuente | VE |

## 3. Seguridad y transporte

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| 4-Aminofenol, clasificación armonizada | Índice **612-128-00-X**, CE 204-616-2, CAS 123-30-8: Muta. 2 H341; Acute Tox. 4 * H332; Acute Tox. 4 * H302; Aquatic Acute 1 H400; Aquatic Chronic 1 H410. GHS08, GHS07 y GHS09, «Atención» (Wng), etiqueta H341, H332, H302 y H410 | Reglamento (CE) 1272/2008, anexo VI, versión consolidada de [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02008R1272-20260701) del 1/7/2026 | Leído en la fuente. **Corrige** la propuesta, que decía 612-127-00-4 (ese índice es el 3-aminofenol) |
| Paracetamol | No está en el anexo VI | El mismo texto | Leído en la fuente |
| Valores límite | Ni el 4-aminofenol ni el paracetamol tienen VLA; el p-aminofenol en orina solo sale como indicador biológico de la anilina | [INSST, Límites de exposición profesional 2026](https://www.insst.es/) | Leído en la fuente |
| Transporte | UN 2512 AMINOFENOLES (o-, m-, p-), clase 6.1, grupo de embalaje III, número de peligro 60 | ADR 2025 publicado en el BOE | Leído en la fuente |

## 4. Calidad

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Ph. Eur. 0049 (paracetamol) | Impureza K (4-aminofenol) ≤ 50 ppm; J ≤ 10 ppm; no especificadas ≤ 0,05 %; total ≤ 0,2 %; pérdida por desecación ≤ 0,5 % | Copia de la monografía (Ph. Eur. 10.0, 04/2018:0049) | Buscador; hay que leer el texto vigente. El simulador usa 50 ppm de 4-aminofenol libre y LOD ≤ 0,5 % como límites de su «SOP» ficticia |
| IPC | 4-aminofenol ≤ 0,5 % de área | Sin fuente | VE |
| Rendimiento mínimo | 85 % | Sin fuente | VE |

## 5. El lote (todo VE salvo lo citado arriba)

- 8 sacos de 25 kg de 4-aminofenol (200 kg) en 800 L de agua purificada, a 50 °C con la camisa de vapor.
- Adición de 206 kg de anhídrido acético (unos 190 L) desde HV-511 a 180 L/h con la camisa de agua a 55 °C: la masa no
  pasa de 60 °C (TAH-501 a 65 °C, TAHH-501 a 72 °C). El paracetamol cristaliza en el agua mientras se forma (cristalización
  reactiva): no hace falta destilar ni antidisolvente, y por eso el lote tiene 16 pasos en vez de 18.
- Mantenimiento de una hora a 55–60 °C, IPC, enfriamiento en rampa a 30 °C y una hora a 30 °C; aislamiento, lavado con
  agua, secado y envasado como el AAS.
- Limpieza con 800 L de agua purificada a reflujo (unos 100 °C).
- Con el operador automático: unos 256 kg por el FN-551 (92 %, 21,8 h) y 258 kg por la C-552 (93 %, 20 h); 0 ppm de
  4-aminofenol libre en el modelo, que no tiene oclusión de impurezas en el cristal.

## 6. Lo que no se pudo verificar

- La constante de velocidad de la acetilación en agua y la de la hidrólisis del anhídrido (VE).
- El calor de formación del paracetamol sólido en la fuente original (solo resúmenes del buscador, con dos valores).
- La solubilidad del paracetamol en agua por encima de 30 °C y en mezclas con ácido acético (la tabla de Grant y otros,
  Int. J. Pharm. 18, 1984, 25–38, no se ha leído).
- El texto vigente de la monografía 0049 de la Ph. Eur.

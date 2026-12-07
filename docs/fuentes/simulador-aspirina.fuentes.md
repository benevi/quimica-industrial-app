# Fuentes del lote de ácido acetilsalicílico (simulador de planta)

Comprobación del 7 de diciembre de 2026 para el lote de AAS del simulador de planta (`src/sim/vidrio/`,
`docs/plan/simulador-aspirina.md`, modelo en `docs/simulador-vidrio.md`). Los equipos, la camisa y el vidrio tienen sus
fuentes en `simulador-vidrio.fuentes.md`.

Estados:

- **Leído en la fuente**: el número está escrito en la página o el PDF citado, descargado con `curl` y pasado a texto. Las
  copias de trabajo quedaron en la carpeta temporal de la sesión, no en el repo.
- **Recalculado**: cuenta propia con datos leídos (se dice cuál).
- **Buscador**: solo se vio en el resumen de un buscador; no se ha abierto la página.
- **VE**: valor de ejemplo, sin fuente, elegido para que el lote cuadre.

Las cantidades, los límites de la «SOP», los tiempos y los códigos de equipo del lote son ficticios. No es un
procedimiento de fabricación: en planta manda el procedimiento vigente (SOP).

## 1. Química de la ruta

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Reacción | C₇H₆O₃ + C₄H₆O₃ → C₉H₈O₄ + C₂H₄O₂ | Química general | Recalculado: 240,21 = 240,21 g/mol |
| Masas molares | 138,12 (ácido salicílico), 102,09 (anhídrido acético), 180,16 (AAS), 60,05 (ácido acético), 18,02 (agua) g/mol | Pesos atómicos estándar de la IUPAC | Recalculado |
| Rendimiento teórico del lote | 220 kg / 138,12 × 180,16 = 287,0 kg | Cuenta con las masas molares | Recalculado |
| Exceso de anhídrido | 195 kg / 102,09 = 1910 mol, 1,2 equivalentes | Patente vista al buscar sobre la producción de aspirina (posiblemente [US3373187A](https://patents.google.com/patent/US3373187A/en)): 40–95 °C y alrededor del 20 % de exceso | Buscador; la cantidad del lote es VE |
| Sin catalizador | La cinética VE ya da la velocidad del lote | [ChemAnalyst](https://www.chemanalyst.com/NewsAndDeals/NewsDetails/inside-the-chemistry-industrial-production-process-of-aspirin-38477) habla de catalizador ácido | Buscador; decisión del modelo |
| Cinéticas | Acetilación k = 1/600 s⁻¹ a 62 °C, Ea 88 kJ/mol; hidrólisis del anhídrido k = 0,5 s⁻¹ a 60 °C por unidad de fracción de agua | Sin fuente | VE |
| Ea de la hidrólisis del anhídrido | 57,8 kJ/mol | Valor publicado visto al buscar | Buscador |

## 2. Calores de reacción (NIST Chemistry WebBook)

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Hidrólisis del anhídrido acético (líquido) | ΔrH° = −58,4 ± 0,4 kJ/mol a 303 K (Conn, Kistiakowsky et al., 1942); Wadsö (1962) da −58,6 ± 0,4 | [NIST, anhídrido acético, reacciones](https://webbook.nist.gov/cgi/cbook.cgi?ID=C108247&Mask=8) | Leído en la fuente |
| Hidrólisis del AAS (sólido) | ΔrH° = −27,2 ± 0,3 kJ/mol (Nelander, 1964) | [NIST, AAS, reacciones](https://webbook.nist.gov/cgi/cbook.cgi?ID=C50782&Mask=8) | Leído en la fuente |
| Calor de acetilación | −58,4 − (−27,2) = −31,2 kJ/mol (ley de Hess) | Con los dos datos anteriores | Recalculado. Es una estimación con los estados de esos datos (anhídrido líquido, AAS sólido), no una medida en el medio del lote |
| Subida adiabática de la adición | 1593 mol × 31,2 kJ = 50 MJ; con unos 3,7 MJ/K de masa y acero, unos 13 K | Cuenta con los datos del modelo | Recalculado |

## 3. Datos físicos del ácido acético y del anhídrido acético (NIST)

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Antoine del ácido acético | log₁₀(P/bar) = 4,68206 − 1642,54/(T/K − 39,764), de 290,26 a 391,01 K (McDonald, Shrader et al., 1959) | [NIST, ácido acético, cambio de fase](https://webbook.nist.gov/cgi/cbook.cgi?ID=C64197&Mask=4) | Leído en la fuente |
| Ebullición del ácido acético | Tboil = 391,2 ± 0,6 K (media de 80 valores); con la ecuación de Antoine, 117,9 °C a 1013 mbar, 64,9 °C a 150 mbar y 77,5 °C a 250 mbar | Misma página | Leído; las temperaturas a vacío, recalculadas |
| Calor de vaporización del ácido acético | 23,7 kJ/mol a 391,1 K (Majer y Svoboda, 1985), es decir 395 kJ/kg | Misma página | Leído; los kJ/kg, recalculados. Hay valores aparentes de unos 40 kJ/mol entre 300 y 360 K: el vapor tiene dímeros, que el modelo no trata |
| cp del ácido acético líquido | 123,1 J/(mol·K) a 298,15 K (Martin y Andon, 1982), es decir 2,05 kJ/(kg·K) | [NIST, ácido acético, fase condensada](https://webbook.nist.gov/cgi/cbook.cgi?ID=C64197&Mask=2) | Leído; los kJ/(kg·K), recalculados |
| cp del anhídrido acético líquido | 168,2 J/(mol·K) a 303,2 K (Phillip, 1939), es decir 1,65 kJ/(kg·K) | [NIST, anhídrido acético, fase condensada](https://webbook.nist.gov/cgi/cbook.cgi?ID=C108247&Mask=2) | Leído; los kJ/(kg·K), recalculados |
| Ebullición del anhídrido acético | Tboil = 412 ± 5 K (media de 10 valores) | [NIST, anhídrido acético, cambio de fase](https://webbook.nist.gov/cgi/cbook.cgi?ID=C108247&Mask=4) | Leído en la fuente |
| El anhídrido casi no se evapora en la destilación | Antoine de NIST (McDonald, Shrader et al., 1959, de 336 a 413 K): unos 0,07 bar a 65 °C, menos de la mitad que el ácido acético; con un 2 % en moles en la masa, menos del 1 % del vapor | Misma página | Recalculado; por eso el modelo lo trata como no volátil |
| Densidades | Ácido acético 1,049 kg/L; anhídrido acético 1,082 kg/L (20 °C) | Fichas de proveedor | Buscador |

## 4. AAS en agua: solubilidad e hidrólisis

| Afirmación | Valor | Fuente | Estado |
|---|---|---|---|
| Solubilidad del AAS en agua | 3 mg/mL a 25 °C y 10 mg/mL a 37 °C | [Sigma-Aldrich, A5376](https://www.sigmaaldrich.com/product/sigma/a5376) | Buscador. El modelo ajusta S_agua = 0,003·e^((T − 25)/9,97) kg/kg a esos dos puntos (recalculado) |
| Solubilidad del AAS en ácido acético y en sus mezclas con agua | S_acético = 0,33·e^((T − 25)/40) kg/kg y mezcla con w^0,6 | No encontrada | VE |
| Hidrólisis del AAS en agua sin tampón | Vida media de unos 153 h a 22,5 °C; más rápida con la temperatura | [PMC8816733](https://pmc.ncbi.nlm.nih.gov/articles/PMC8816733) y un estudio de [DergiPark](https://dergipark.org.tr/en/download/article-file/4705273) | Buscador. Ea 70 kJ/mol es VE |
| La primera agua puede calentar mucho la mezcla | Una práctica de laboratorio avisa de que puede hervir por el anhídrido que sobra | [CCSF](https://fog.ccsf.edu/~pherrman/documents/aspirin.pdf) | Buscador |
| El ácido salicílico es la impureza principal | Impureza C de la monografía 0309 de la Ph. Eur. | [BP 2013](https://www.drugfuture.com/Pharmacopoeia/BP2013/data/6893.html), [Ph. Eur. 7.0](https://www.drugfuture.com/Pharmacopoeia/EP7/DATA/0309E.PDF) | Buscador. **Los límites no coinciden entre ediciones**: el de la hoja (≤ 0,15 %) es de la SOP ficticia (VE) |

## 5. Lo que no se ha encontrado

- El calor de acetilación medido por calorimetría (se usa el recalculado con la ley de Hess).
- La solubilidad del AAS en ácido acético y en sus mezclas con agua.
- A qué temperatura y en cuánto tiempo se degrada el AAS en ácido acético caliente.
- El límite vigente del ácido salicílico libre en la Ph. Eur. (las ediciones vistas en el buscador no coinciden).

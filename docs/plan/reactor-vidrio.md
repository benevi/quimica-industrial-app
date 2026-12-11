# Simulador de planta v3: reactor vitrificado en 3D

Especificación del rediseño pedido por Victor el 6/12/2026: «Hazlo de cero otra vez, no quiero que sea un parche».
Sustituye al R-204 v2 (`docs/plan/reactor-v2.md`), que era de acero inoxidable, con depósitos de cabeza de acero y una
unidad de temperatura (TCU) con glicol. Nada de eso se parece a su planta.

Fuentes de cada número: `docs/fuentes/simulador-vidrio.fuentes.md`. Donde pone **[verificar]**, el número sale de un
fragmento de buscador o de un cálculo propio y no se usa en una lección hasta leerlo en la fuente. **VE** es un valor de
ejemplo elegido para que todo cuadre. Proceso, producto, códigos y límites de la «SOP» del simulador son **ficticios**.
En planta manda el procedimiento vigente (SOP).

**Cambio del 7/12/2026.** El proceso ficticio del apartado 1 (AX-31, B-32, AX-33 en IPA) se sustituyó por un lote de
ácido acetilsalicílico (AAS) con química real, por decisión de Victor: `docs/plan/simulador-aspirina.md`. Los equipos,
la camisa, los 18 pasos y las averías siguen como aquí; cambian los materiales, la postreacción del paso 8 (a 80 °C, sin
reflujo), la destilación del paso 10 (a vacío) y la primera agua del paso 12. El apartado 1 queda como historia; lo
vigente está en el código y en `docs/simulador-vidrio.md`.

## 0. Lo que pidió Victor (y lo que sale de ahí)

| Petición | Consecuencia en el diseño |
|---|---|
| «Reactor vitrificado con camisa» | R-501, acero con vidrio por dentro, unos 6300 L. Choque térmico, estática y cuidado del vidrio son parte del juego. |
| «Dos depósitos de adición de 200 L de vidrio con vacío y nitrógeno» | HV-511 y HV-512, esferas de vidrio graduadas. Se llenan aspirando con vacío y se descargan por gravedad, con la ayuda del N₂ si hace falta. El nivel se lee en la graduación. |
| «Condensador, tubos de vidrio para ver el flujo de los disolventes» | Condensador de vidrio E-521 (haz tubular horizontal, inclinado hacia la salida; cambio pedido por Victor el 7/12/2026) y tramos de vidrio SG-522 (retorno al reactor) y SG-523 (al receptor): se ve si gotea, si corre o si no baja nada. |
| «Válvulas reguladoras como manuales» | Una reguladora de vapor (presión), una de agua y la de dosificación desde HV-511, que el operador mueve en manual o deja en automático. Todo lo demás es manual, de campo. |
| «Servicios directos de agua, vapor, nitrógeno» | La camisa recibe vapor o agua de torre directamente, nunca a la vez. El cambio de uno a otro se hace a mano: cerrar, drenar el condensado, soplar con N₂ y abrir el otro. |
| «Aguas madres, filtro o centrífuga» | Descarga a filtro-secador FN-551 o a centrífuga C-552. Aguas madres a T-541. |
| Frío: «solo agua» | Lo más frío es unos 5–10 K por encima del agua de torre [verificar]. El proceso cristaliza por **antidisolvente** (agua desde HV-512) y enfriando hasta 30 °C. |
| 3D, animado, didáctico, la hoja siempre al lado, solo escritorio | Escena 3D a la izquierda, hoja fija a la derecha y lecturas grandes abajo (apartado 6). En el móvil solo se ve la hoja y un aviso. |
| «No se entiende nada» (el sinóptico P&ID de antes) | Nada de pantallas de símbolos diminutos. Se pulsa sobre el equipo en 3D, y cada paso señala qué tocar y explica por qué. |

## 1. Proceso ficticio (sustituido el 7/12/2026 por el lote de AAS)

### 1.1 Química

> AX-31 (sólido) + B-32 (en disolución) → AX-33 + sal soluble

- **Disolvente:** 2-propanol (IPA). Es un disolvente real, polar y más conductor que el tolueno, así que hay menos riesgo
  de estática en un equipo vitrificado. Hierve a unos 82 °C [verificar en NIST]. Densidad unos 0,785 kg/L [verificar].
- **El producto AX-33:**
  - Es soluble en IPA caliente y poco soluble en mezclas de IPA con agua.
  - Cristaliza al añadir agua a 60–65 °C, con siembra, y al enfriar hasta 30 °C con agua de torre.
- **Valores de ejemplo, todos VE:** masas molares, calor de reacción (exotérmica, se controla dosificando) y solubilidad.
  Tienen que cuadrar con los tiempos del apartado 4.

### 1.2 Secuencia de la hoja (18 pasos)

| # | Paso | Qué hace el operador | Qué se aprende |
|---|---|---|---|
| 1 | Comprobaciones previas | Reactor limpio y seco, sin daños visibles en el vidrio por la mirilla; pinzas de puesta a tierra; servicios disponibles; válvula de fondo cerrada; receptor y T-541 con hueco; etiquetas | Lista de arranque |
| 2 | Inertización | 3 ciclos: vacío con la bomba de anillo líquido hasta ≤ 100 mbar abs (VE) y N₂ hasta presión atmosférica; O₂ < 2 % (SOP ficticia) | Ciclos de vacío y N₂: C = C₀·(P_baja/P_alta)ⁿ |
| 3 | Carga de IPA | Aspirar 2400 L (VE) por vacío desde contenedores PPV (1000 L con jaula, lo que en otras plantas se llama IBC) con la lanza, conectada a tierra; parar al volumen | Carga por vacío, estática, contador |
| 4 | Carga de sólido | Romper el vacío con N₂; abrir la boca de carga con barrido de N₂; cargar AX-31 en sacos con EPI; cerrar y reinertizar | Carga de sólidos, polvo, O₂ al abrir |
| 5 | Agitar y calentar | Agitador a la velocidad de la hoja; vapor a la camisa **por escalones de presión**; disolver a 60 °C | Choque térmico, condensado, Q = U·A·ΔT |
| 6 | Preparar HV-511 | Aspirar por vacío la disolución de B-32 (unos 180 L, VE) desde su contenedor; romper con N₂; leer la graduación | Depósito de adición de vidrio: vacío, N₂ y graduación |
| 7 | Adición dosificada | Dosificar B-32 con la reguladora FV-511 en ≥ 60 min, manteniendo 60–65 °C con agua en la camisa (la reacción da calor); si la temperatura sube, parar la adición | Acumulación de reactivo y control por dosificación |
| 8 | Reflujo | Pasar de agua a vapor (drenar y soplar); llevar a reflujo suave 1 h; ver gotear el condensado en SG-522 | Reflujo, condensador, tubos de vidrio |
| 9 | Control en proceso (IPC) 1 | Muestra con toma muestras cerrada; B-32 ≤ 0,5 % (VE) | Muestreo, esperar al laboratorio |
| 10 | Destilación | Destilar a presión atmosférica a D-524 hasta 1500 L de nivel en el reactor (VE); el destilado corre por SG-523 | Concentrar, balance destilado + resto |
| 11 | Preparar HV-512 | Aspirar agua purificada (unos 190 L × 2 cargas, VE) | Reutilizar un depósito, recargas |
| 12 | Antidisolvente y siembra | A 60–65 °C, añadir agua hasta la turbidez; sembrar por la boca de carga con N₂; madurar 30 min | Zona metaestable y siembra |
| 13 | Cristalización | Cambiar de vapor a agua (drenar, soplar con N₂); añadir el resto del agua; enfriar con agua de torre hasta 30 °C a ≤ 10 °C/h (VE); mantener 1 h | Enfriar solo con agua: límite y lentitud al final |
| 14 | Preparar el aislamiento | Elegir el destino (FN-551 o C-552) e inertizarlo | Igual que el reactor |
| 15 | Descarga | Fondo a FN-551 o a C-552 con agitación; aguas madres a T-541; aclarar el reactor con IPA y agua (VE) desde HV-512 | Suspensión, aguas madres, aclarado |
| 16 | Lavado y secado | Lavar la torta, soplar con N₂ y secar a vacío con agua caliente en la camisa del FN-551 (la torta de C-552 pasa al FN-551 para secar); pérdida por secado (LOD) ≤ 0,5 % (VE) | Filtración, lavado, secado, LOD |
| 17 | Envasado | Descargar el producto seco a bidón con doble bolsa; pesar; etiquetar | Rendimiento, etiquetado |
| 18 | Limpieza y cierre | Lavar el reactor con IPA caliente a reflujo (VE); vaciar; revisar la mirilla; etiqueta «limpio»; incidencias y firma | Limpieza, cierre de la hoja |

Balance esperado de un lote bien hecho: cada componente se guarda por recipiente y la revisión de calidad comprueba que
cuadra con un margen de ±0,5 % (VE). Las cifras exactas se fijan al construir el motor y se escriben en
`docs/simulador-vidrio.md`.

## 2. Equipos (todos ficticios)

| Código | Equipo | Datos del modelo |
|---|---|---|
| R-501 | Reactor vitrificado con camisa, talla 6300 (DIN 28136, serie CE desde el 7/12/2026; antes BE) | Datos de la ficha 3V Tech CE 6300 (leídos): dos piezas con la tapa embridada con abrazaderas, recipiente de 7590 L, camisa 695 L, área encamisada 16,6 m², d1 2000 mm, 8100 kg, turbina de 1100 mm a 107 rpm, 11 kW. Recipiente y camisa: −1/+6 bar, −25/+200 °C (también De Dietrich AE/BE/CE). Se trabaja hasta unos 6300 L. Mirilla con luz, boca de carga DN 500, toma de muestras, válvula de fondo, disco de ruptura. |
| HV-511 | Depósito de adición de vidrio borosilicato 3.3, esfera de 200 L graduada | Vidrio 3.3: 1,2 W/(m·K), máximo 200 °C, choque térmico máximo 120 K (De Dietrich, leído). Vacío total. La presión admisible de la esfera de 200 L **no se pudo verificar** (catálogo tras formulario): el simulador usa un límite de la SOP ficticia de 0,5 bar g (VE) y lo dice. Válvulas: aspiración, vacío, N₂, venteo, fondo y reguladora FV-511. |
| HV-512 | Igual, para agua y aclarados | Sin reguladora: fondo manual. |
| E-521 | Condensador de vidrio con agua de torre | Regla de DDPS (leída): área del condensador 1,5–3 veces el área de calefacción del reactor, es decir 27–54 m², por encima del mayor serpentín QVF (15 m²). Se modela un condensador de haz tubular de vidrio de 25 m² (VE dentro del rango QVF de 0,3–27 m²), U ≈ 400 W/(m²·K) (DDPS, leído: 70–100 BTU/h·ft²·°F). |
| SG-522 / SG-523 | Tramos de tubo de vidrio | Animan el retorno (reflujo) y el destilado. Muestran gotas, chorro o nada según el caudal. |
| D-524 | Receptor de destilado, vidrio, unos 1000 L (VE) | Nivel graduado; vaciado a disolvente recuperado. |
| P-531 | Bomba de vacío de anillo líquido | Vacío final unos 33–50 mbar [verificar]; con el agua de servicio caliente, peor. |
| — | Servicios a la camisa | Vapor de red a 3–4 barg (VE; saturado a 3 barg 143,7 °C, NIST) con reductora PCV-501 (consigna 0,5–3 barg); agua de torre a unos 25 °C (VE); N₂ a 3 barg (VE). Purgador de condensado; drenaje y venteo de camisa. |
| T-541 | Tanque de aguas madres | Nivel. |
| FN-551 | Filtro-secador (Nutsche agitado) | Se reutilizan los métodos de cálculo de `src/sim/reactor/v2/aislamiento.ts`, con agua caliente en la camisa. |
| C-552 | Centrífuga de cesta | Igual, cargas sucesivas. |

**Instrumentos que se leen:**
- TI-501 (masa) y TI-501J (camisa).
- PI-501 (cabeza) y PI-501J (camisa).
- Vacío de P-531.
- O₂ en la cabeza (analizador o muestra, VE).
- Peso o volumen de R-501 por células de carga (VE).
- Graduaciones de HV-511, HV-512 y D-524.
- Contador de carga de IPA.
- Velocidad y consumo del agitador.
- Caudal de agua del condensador (rotámetro).
- Temperatura del agua de salida del condensador.

## 3. Física (motor nuevo en `src/sim/vidrio/`)

Del motor v2 se aprovechan los **métodos** ya probados (no el código tal cual):
- integración por pasos de tiempo con aceleración;
- gas de cabeza con moles de N₂, O₂ y vapor;
- Raoult y Antoine;
- Darcy para la filtración;
- secado por periodo decreciente.

Los parámetros son todos nuevos.

- **Camisa de servicios directos.** La camisa contiene «vapor», «agua», «aire o N₂» o «condensado acumulado».
  - *Con vapor:* la temperatura de la camisa es la de saturación de la presión que deja la PCV, según la tabla de vapor
    [verificar]. Q = U·A_mojada·(T_sat − T_masa). El condensado sale por el purgador.
  - *Con agua:* la temperatura de salida del agua se calcula con el caudal (ε-NTU sencillo, VE).
  - *Cambiar de servicio* exige cerrar, drenar y soplar. Si entra agua con vapor o con la camisa caliente, hay golpe de
    ariete: alarma, y el lote queda en observación de calidad.
- **U global.** Con vapor, unos 400 W/(m²·K) (DDPS, leído: 70 BTU/h·ft²·°F); Pfaudler da 416–456 W/(m²·K) en un ejemplo de 55 m³ y dice que el vidrio es casi la mitad de la resistencia (leído). El modelo usa 400 con vapor y 350 con agua (VE), × 0,3 sin agitar (VE); U·A ≈ 6,6 kW/K con el reactor lleno (16,6 m² del CE 6300).
  - Baja mucho sin agitar.
  - Con agua es menor que con vapor.
- **Choque térmico (lo más didáctico).** Diagrama del vidrio De Dietrich 3009 (leído, limitado a 200 °C): con la pared a
  20 °C el medio de la camisa puede ir de −25 a 165 °C; a 90–110 °C, de −25 a 200; a 140 °C, de 0 a 200; a 170 °C, de 30 a
  200; a 200 °C, de 60 a 200. El simulador interpola esa tabla (las dos caras: camisa y producto que se carga) y compara:
  - la temperatura del medio de la camisa con la de la pared (lado del acero);
  - la temperatura de lo que se carga o del vapor que entra con la de la pared (lado del vidrio).
  - Al acercarse a un límite salta un preaviso. Si se pasa, salta la alarma, se anota como **incidente de choque térmico**
    y el reactor queda «pendiente de inspección del vidrio», que es un hallazgo crítico en la revisión.
  - Lo enseña la regla de subir la presión de vapor por escalones.
- **Estática.** De Dietrich (leído): el vidrio se daña con más de 500 V por mil de espesor, cerca de las puntas del
  agitador; se previene con agitación baja y cargando por tubo buzo bajo el nivel. Pfaudler (leído): riesgo al cristalizar
  agitando, con disolventes poco conductores y al cargar polvo seco. En el simulador: carga sin pinza de tierra, sin tubo
  buzo cubierto o con agitación alta durante la carga de sólido o la cristalización dan aviso y hallazgo mayor. No hay
  explosión simulada.
- **Reacción y dosificación.** Acumulación de B-32 sin reaccionar. Si la dosificación va más rápida que la reacción
  (masa fría), la temperatura se dispara después. Se reutiliza la cinética de Arrhenius del motor v2 con parámetros VE.
- **Ebullición, reflujo y destilación.**
  - El calor que pasa por encima del punto de ebullición evapora disolvente.
  - El condensador lo devuelve (SG-522) o lo manda al receptor (SG-523) según la válvula de reparto.
  - Si falta agua al condensador, el vapor sale por el venteo: alarma de temperatura del agua de salida y pérdida de
    disolvente.
- **Depósitos de vidrio.**
  - El llenado por vacío depende de la diferencia de presión y de la altura de aspiración (VE).
  - La descarga por gravedad se hace con la altura del líquido y la reguladora.
  - Si se presuriza con N₂ por encima de la presión admisible del vidrio, la válvula de seguridad avisa y queda un hallazgo
    crítico.
- **Cristalización por antidisolvente y frío.** La solubilidad depende de la fracción de agua y de la temperatura (VE).
  Hay siembra, crecimiento y nucleación espontánea si se añade el agua demasiado deprisa (cristal fino, filtración lenta).
- **Tiempo real.** Unas 30 h de planta, que se juegan con aceleración (×1 a ×300 y «hasta el próximo evento»). Las pausas
  automáticas llegan en los momentos en que en planta hay que estar mirando.

## 4. Seguridad y control

- **Enclavamientos (VE):**
  - no hay vapor en la camisa sin agitación si la masa está por debajo de la carga mínima;
  - no se abre la boca de carga con vacío o con presión;
  - no se abre la válvula de fondo con la camisa a vapor.
  - Cada enclavamiento explica por qué.
- **Alarmas con prioridad:**
  - temperatura alta y muy alta;
  - presión alta en la cabeza o en la camisa;
  - choque térmico (preaviso y disparo);
  - O₂ alto al cargar;
  - falta de agua al condensador;
  - nivel alto en el receptor y en T-541.
- **Averías (unas 12, una o varias al empezar):**
  - falta de vapor;
  - purgador atascado (la camisa se llena de condensado y calienta mal);
  - agua de torre caliente;
  - bomba de vacío que no llega;
  - fuga de N₂;
  - sonda de temperatura que se congela en un valor;
  - agitador que se para;
  - reguladora FV-511 que se pega;
  - el vidrio de SG-523 empañado;
  - poro en el vitrificado detectado en la inspección;
  - corte de corriente;
  - laboratorio que tarda.
- **Revisión de calidad al final:**
  - hallazgos críticos, mayores y menores;
  - ALCOA+ en la hoja;
  - balance de materia;
  - rendimiento;
  - incidentes de choque térmico y estática.

## 5. Hoja de producción

- 18 pasos, cada uno con sus datos que hay que anotar: hora, valores leídos, firma y verificación de un segundo operador
  donde toque.
- Se anota con el motor en marcha y se comprueba contra lo que pasó de verdad: escribir un valor que no se leyó es un
  hallazgo.
- La hoja vive **siempre visible en la columna derecha**:
  - paso actual con sus instrucciones;
  - casillas de datos;
  - los pasos siguientes plegados.

## 6. Pantalla (solo escritorio, de 1280 px en adelante)

```
┌──────────────────────────────────────────────┬──────────────────────┐
│ Barra: lote, hora de planta, velocidad, pausa│                      │
├──────────────────────────────────────────────┤  Hoja de producción  │
│                                              │  (fija, con su       │
│        Escena 3D (three.js)                  │  propia barra de     │
│   reactor, depósitos de vidrio, condensador, │  desplazamiento)     │
│   tubos de vidrio, servicios, receptor,      │                      │
│   filtro-secador o centrífuga                │  Paso 7 de 18        │
│                                              │  Qué hacer y por qué │
│   [Ficha del equipo pulsado, flotante]       │  Datos que anotar    │
├──────────────────────────────────────────────┤                      │
│ Lecturas grandes: TI, TJ, P, nivel, O₂, alarmas │                   │
└──────────────────────────────────────────────┴──────────────────────┘
```

- **3D:** three.js con @react-three/fiber y drei.
  - Geometría hecha con código (cilindros, esferas, tubos), sin modelos descargados, porque la CSP solo admite 'self'.
  - El vidrio es transparente.
  - El líquido sube y baja; el vórtice gira con el agitador.
  - Hay gotas en los tubos de vidrio, vapor en la camisa y tuberías que se iluminan cuando circula algo.
  - Las válvulas son volantes y palancas que giran.
- **Cámara:** se puede girar y acercar. Cada paso tiene una vista que encuadra lo que hay que tocar (se puede desactivar).
- **Pulsar un equipo** abre su ficha flotante, con sus mandos, sus lecturas y un «para qué sirve» en una frase.
- **Estado de las válvulas, nunca solo por color:**
  - abierta: símbolo hueco con borde azul y la palabra «abierta»;
  - cerrada: relleno rojo y «cerrada».
  - Ámbar solo para avisos.
- **Modo didáctico** (activado por defecto): resalta en 3D el siguiente mando y da una explicación de 2–3 frases.
- **Teclado:** todo mando también es una lista accesible en la ficha. El 3D no es el único camino para usar el simulador
  (accesibilidad AA).
- **Rendimiento:** pocas luces, sin sombras dinámicas caras, y tope de 60 fotogramas por segundo. Si el navegador no tiene
  WebGL, se juega con la ficha de equipos y la hoja, sin 3D.

## 7. Fases de trabajo

1. **Motor** `src/sim/vidrio/` con su operador automático y `npm run check:sim-vidrio`:
   - un lote bien hecho por los dos caminos (FN-551 y C-552);
   - cada error de libro (choque térmico, estática, cambio de servicio sin drenar, adición rápida);
   - cada avería;
   - el balance de materia.
2. **Pantalla 3D y hoja fija**, en `/simulador`.
3. **Retirar el R-204 v2:**
   - su pantalla y sus rutas;
   - los botones «Practicar» y las misiones, que pasan al lote nuevo conservando sus ids;
   - las lecciones que nombran el R-204 como ejemplo se revisan.
4. **Revisión con Victor** con capturas y, con su ok, publicación. Capturas del lote de AAS hechas el 7/12/2026 (`docs/plan/revision-simulador-aas.md`); con su ok, publicado solo en GitHub Pages el mismo día.

# Fuentes de la lección `sap-en-planta`

## Apartados traídos de `erp-y-sap-a-fondo` (6/12/2026)

La lección `erp-y-sap-a-fondo` («ERP y SAP en la planta a fondo») se retiró y estos apartados suyos pasaron a esta lección: «Los estados de la orden de proceso», «Las clases de movimiento, comprobadas», «El recorrido de un lote, documento a documento», «Estados de stock y cuarentena de ICH Q7». Abajo van sus filas tal como estaban; las que tratan apartados que no se trajeron ya no se usan aquí. La tabla original completa, con su explicación de la columna «Comprobación», está en `archivo/erp-y-sap-a-fondo.fuentes.md`.

| Dato o afirmación | Fuente | Cómo se comprobó |
|---|---|---|
| ERP como una aplicación con módulos que comparten una base de datos (analogía de la tienda web) | Explicación didáctica, sin cifra ni norma | No es un dato verificable; es la idea general del concepto |
| PP-PI para fabricación por lotes y recetas en industria química, farmacéutica y alimentaria, con orden de proceso; QM para inspecciones durante la producción y en la entrada desde producción; CO para costes | SAP-QMPROD | Leído en el documento (tabla de componentes) |
| MM-IM es la gestión de inventario de MM y registra entradas de pedidos a proveedores (101 para pedido) | SAP-MT (título «Inventory Management and Physical Inventory (MM-IM)», descripción de la 101) | Leído en el documento |
| Materiales, lotes, receta (por 100 kg: 120/400/30 kg), orden de 200 kg, fecha 18/11/2026, stocks iniciales | EJ | Valores de ejemplo declarados como ficticios en el texto |
| Que el resumen de stock sume el lote caducado como libre (880 kg) | EJ | Se plantea como supuesto («Supongamos»), no como comportamiento de SAP |
| Transacciones: la lección a fondo ya no nombra ninguna (no verificadas una a una en help.sap.com); remite a la lección corta `sap-en-planta` | — | Retiradas del texto |
| Rango de rendimiento y tolerancias de consumo los fija cada empresa en su procedimiento y configuración | Explicación general, sin cifra de SAP | La tolerancia de ±2 % del cálculo se declara ficticia |
| Rutas de aprendizaje gratuitas en SAP Learning | https://learning.sap.com (la misma dirección que usa `src/certs/prep.ts`) | Enlace a la portada; no se afirma qué rutas concretas hay |
| Estado CRTD al crear; sin liberar no se notifica, no se imprimen papeles, no se crea receta de control, no hay movimientos de mercancía; al liberar se levantan | SAP-REL | Leído en el documento |
| Estados REL y PCNF existen en la orden de proceso | SAP-STAT (lista de estados: CRTD, REL, PCNF, TECO…) | Leído en el documento |
| La clase de movimiento controla cantidades, cuentas, campos e impresión | SAP-MT | Leído en el documento |
| 101 entrada para pedido u orden; si no está imputada, se elige tipo de stock (libre, calidad, bloqueado) | SAP-MT | Leído en el documento |
| 122 devolución al proveedor o a producción, distinta de la anulación 102, pide motivo | SAP-MT | Leído en el documento |
| 261 salida para una orden (fabricación, mantenimiento…) | SAP-MT | Leído en el documento |
| 311 traslado de libre entre almacenes | SAP-MT | Leído en el documento |
| 321 de calidad a libre; no para materiales gestionados por QM, cuyo traspaso lo hace la decisión de empleo | SAP-MT | Leído en el documento |
| 343 bloqueado a libre; 349 bloqueado a calidad | SAP-MT | Leído en el documento |
| 551, 553, 555 desguace desde libre, calidad, bloqueado | SAP-MT | Leído en el documento |
| 701 diferencia de inventario en libre, generada automáticamente | SAP-MT | Leído en el documento |
| Anulación = clase + 1 (101 y 102); de ahí 262 para 261 | SAP-MT («The reversal movement type is the movement type + 1») | Leído en el documento; 262 deducido con esa regla |
| Clases propias empiezan por 9, X, Y o Z | SAP-MT (paso 3 de «Activities») | Leído en el documento |
| Escalado: 120 × 2 = 240; 400 × 2 = 800; 30 × 2 = 60; total 1100 kg | cálculo | Recalculado (calc.py) |
| Libre 880 kg, utilizable 700; tras consumo libre 640, utilizable 460 | cálculo | Recalculado |
| T2001A 1700 kg; N3001B 140 kg | cálculo | Recalculado |
| Rendimiento 184 / 200 = 92,0 %; merma 16 kg, 8,0 % (184 kg valor de ejemplo declarado) | cálculo | Recalculado |
| Ventana 235,2 a 244,8 kg con tolerancia ficticia de ±2 % | cálculo | Recalculado |
| Rendimiento teórico y esperado (definiciones) | Q7, glosario «Yield, Theoretical», «Yield, Expected» | Leído en el documento |
| Comparar rendimiento real con esperado e investigar desviaciones en etapas críticas | Q7, 8.14 | Leído en el documento |
| Tolueno sale con aguas madres y en el secadero | Proceso ficticio declarado como tal | Valor de ejemplo declarado (no es afirmación técnica general) |
| Número de lote y sistema que identifique el estado de cada lote | Q7, 7.24 | Leído en el documento |
| Definición de cuarentena | Q7, glosario «Quarantine» | Leído en el documento |
| Recibidos en cuarentena hasta muestrear, examinar o analizar y liberar | Q7, 7.20 | Leído en el documento |
| Nada se libera o usa antes de la evaluación de calidad, salvo sistemas apropiados | Q7, 2.17 | Leído en el documento |
| Rechazados bajo sistema de cuarentena que impida su uso no autorizado | Q7, 7.44 | Leído en el documento |
| Liberar o rechazar todos los API, responsabilidad no delegable de la unidad de calidad | Q7, 2.22 punto 1 | Leído en el documento |
| Stock en calidad con QM solo sale por la decisión de empleo | SAP-GRINSP | Leído en el documento |
| Tipo de inspección 03 durante la producción, 04 entrada desde producción; la decisión de empleo traspasa automáticamente a libre si se libera | SAP-CHEM | Leído en el documento |
| Lista de utilización de lotes: top-down (composición) y bottom-up (uso); usarlos juntos para hallar el componente y luego productos y clientes; muestra lotes de proveedor | SAP-BWU | Leído en el documento |
| Se forma con movimientos de inventario y anulaciones; solo lotes con entrada o salida contabilizada; los elegidos al liberar no aparecen | SAP-BWU | Leído en el documento |
| Anexo 11: ámbito, validar aplicación y cualificar infraestructura | A11, Principle | Leído en el documento |
| Extensión de la validación por evaluación de riesgos documentada | A11, apartado 1 | Leído en el documento |
| Comprobación adicional de datos críticos tecleados | A11, apartado 6; Q7, 5.45 | Leído en el documento |
| Audit trail con motivo | A11, apartado 9 | Leído en el documento |
| Cambios controlados, también de configuración | A11, apartado 10 | Leído en el documento |
| Registrar alta, cambio y baja de autorizaciones | A11, 12.3 | Leído en el documento |
| Sistemas GMP se validan según diversidad, complejidad y criticidad | Q7, 5.40 | Leído en el documento |
| Controles contra cambios no autorizados, registro de cambios con valor anterior, quién y cuándo | Q7, 5.43 | Leído en el documento |
| Correcciones fechadas y firmadas, original legible | Q7, 6.14 | Leído en el documento |
| Ejemplos de sistemas críticos (compra y estado de materiales, datos del registro de lote, decisión de liberación) | PI041, 9.3 | Leído en el documento |
| Mínimo privilegio y separación de funciones | PI041, 9.5 | Leído en el documento |
| GAMP es de ISPE; categorías de GAMP 4 (estándar, configurable, a medida) con su enfoque de validación | PI011, 4.7 y 15.1 (tabla reproducida «with permission» de GAMP 4, apéndice M4) | Leído en el documento |
| Sistemas integrados mezclan categorías; enfoque de riesgo global | PI011, 15.2 | Leído en el documento |
| Existe borrador de revisión del anexo 11 para consulta | A11D (archivo «consultation_guideline») | Leído el documento; no se ha comprobado si ya está adoptado, y el texto no lo afirma |
| Documento de material no se cambia: se anula y se contabiliza de nuevo; cada anulación crea un documento de anulación | SAP-REV | Leído en el documento |
| Anulación con referencia al documento original (número y año) | SAP-CANC | Leído en el documento |
| Errores 1 a 3: cifras de stock (300/160; 900 y 1700; 60000 g = 1000 × 60 kg = 300 × 200 kg; 200 − 0,06 = 199,94 kg frente a 140 kg) | cálculo con datos de EJ | Recalculado |
| Ejemplo de planta: orden 4207713, MP-77, RX-210, SD-420, 331 kg sobre 350 kg = 94,6 % | Valor de ejemplo declarado | 331 / 350 = 0,9457, recalculado |
| Quiz: 120 × 250 / 100 = 300; 188 / 200 = 94 %; 460 kg; 2500 − 1600 = 900 | cálculo | Recalculado |

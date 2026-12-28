import type { Lesson } from "./types";
import { alcoaPlus } from "./nivel20-alcoafondo";
import { part11YAnexo11 } from "./nivel20-normas";
import { auditTrailYFirmaElectronica } from "./nivel20-audit";

export const nivel20: Lesson[] = [
  alcoaPlus,
  part11YAnexo11,
  auditTrailYFirmaElectronica,
  {
    slug: "accesos-copias-y-archivo",
    level: 20,
    order: 4,
    title: "Usuarios, revisión del audit trail y archivo",
    titleEn: "Users, audit trail review and archiving",
    minutes: 18,
    summary: "Quién puede hacer qué en un sistema, cómo se revisa lo que hizo cada usuario y cuánto tiempo se guardan los datos.",
    body: `
### Gestión de usuarios: el ciclo de vida de una cuenta
1. **Alta**: la pide el responsable del área y la aprueba el **dueño del sistema** (*system owner*). Solo después de la formación.
2. **Perfil (rol)**: el usuario recibe un **rol** con los permisos justos para su trabajo (*least privilege*): operador, analista, revisor, QA (garantía de calidad), administrador.
3. **Revisión periódica de accesos**: cada cierto tiempo se comprueba que cada persona sigue necesitando lo que tiene.
4. **Baja**: en cuanto la persona deja el puesto. La cuenta se **desactiva**, no se borra, para que sus registros sigan siendo atribuibles.

### Segregación de funciones (*segregation of duties*)
- Quien introduce un dato no lo aprueba: el analista no aprueba su propio resultado.
- Los **administradores** del sistema (informática) no deberían ser usuarios que generan datos GMP (sujetos a las normas de correcta fabricación), para evitar conflictos de interés.
- Las **cuentas genéricas** ("lab1", "turno_noche") no se usan para acciones GMP: no son atribuibles.

### Contraseñas y sesión
- Personales, con longitud mínima, caducidad o controles equivalentes, y **bloqueo** tras varios intentos fallidos.
- **Cierre de sesión por inactividad** en los terminales.

### Revisar el audit trail
El Anexo 11 (apartado 9) pide que el audit trail se pueda convertir a un formato legible y se **revise periódicamente**. En la práctica, según el riesgo:
- **Antes de aprobar un resultado o liberar un lote**: QA revisa cambios, borrados, reprocesados y anulaciones de ese lote.
- **Periódicamente, a nivel de sistema**: intentos de acceso fallidos, cambios de configuración, cambios de hora, altas de usuarios.

Se busca, por ejemplo: un resultado repetido hasta que "cumple", datos borrados, cambios sin motivo o hechos fuera de turno.

### ¿Cuánto tiempo se guardan los datos?
Para un **API** (principio activo farmacéutico), ICH Q7 (guía del Consejo Internacional de Armonización; apartado 6.13) pide conservar los registros del lote al menos **1 año después de su fecha de caducidad**; si el API tiene **fecha de reanálisis**, al menos **3 años después de que el lote se haya distribuido por completo**. Las empresas suelen fijar plazos más largos.
`,
    plant: `
El MES se cae a las 3:00 en plena carga de disolvente. El supervisor activa el procedimiento de contingencia: hojas en papel preaprobadas con el mismo contenido que los pasos del MES. Sigues anotando pesos, horas e iniciales en papel. Cuando el sistema vuelve, los datos se introducen con referencia a la hoja de contingencia, que se adjunta al lote, y se abre una incidencia informática.
`,
    batchRecord: `
- Si hubo contingencia: hojas en papel adjuntas y referencia en el registro electrónico.
- Informe de **revisión del audit trail** firmado por QA antes de la liberación.
`,
    terms: [
      { es: "Mínimo privilegio", en: "Least privilege", def: "Dar a cada usuario solo los permisos que necesita para su trabajo." },
      { es: "Segregación de funciones", en: "Segregation of duties", def: "Separar tareas incompatibles entre personas distintas, como introducir y aprobar." },
      { es: "Dueño del sistema", en: "System owner", def: "Responsable de la disponibilidad, el soporte y el mantenimiento de un sistema." },
      { es: "Dueño del proceso", en: "Process owner", def: "Responsable del proceso de negocio que usa el sistema y de sus datos." },
      { es: "Objetivo de punto de recuperación", en: "Recovery Point Objective (RPO)", def: "Cantidad máxima de datos que se acepta perder, medida en tiempo." },
      { es: "Objetivo de tiempo de recuperación", en: "Recovery Time Objective (RTO)", def: "Tiempo máximo aceptable para recuperar el sistema." },
      { es: "Archivo", en: "Archive", def: "Conservación a largo plazo de datos que ya no se modifican." },
    ],
    quiz: [
      {
        kind: "choice",
        q: "Un analista deja la empresa. ¿Qué se hace con su cuenta?",
        options: ["Se borra con todos sus datos para proteger su privacidad","Se desactiva: nadie la usa y sus registros siguen siendo atribuibles","Se la queda su sustituto, para seguir con sus análisis abiertos","Se deja activa por si vuelve"],
        answer: 1,
        explain: "Borrarla haría perder la atribución de sus registros; dejarla activa permitiría su uso indebido.",
      },
      {
        kind: "choice",
        q: "Un API con fecha de reanálisis se distribuyó por completo en 2026. ¿Hasta cuándo, como mínimo, se guardan sus registros según ICH Q7?",
        options: ["2027","2029","2031","Para siempre"],
        answer: 1,
        explain: "Al menos 3 años después de la distribución completa del lote: 2026 + 3 = 2029.",
      },
    ],
  },
];

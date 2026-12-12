# Fichas por cobertura — Obras sociales y coberturas (Argentina)

**Versión:** 0.1 · **Fecha de armado:** 2026-12-12 · **Armado por:** Alma (revisión de flujos y accesibilidad para personas mayores)
**Base:** `base-obras-sociales-ar.md` + `cobertura-argentina.md`

> **Regla de oro:** este documento es orientativo. No se inventaron requisitos, teléfonos ni direcciones.
> Todo dato que no se pudo confirmar en fuente oficial está marcado **[VERIFICAR]**.
> **Ningún dato de este archivo fue contrastado online en esta pasada** (sin acceso a web al 2026-12-12).
> Antes de usarlo con una persona real, confirmar en SSS/RNOS o en el sitio oficial de la obra social, y actualizar el campo "Última verificación".

---

## 0. Cómo leer cada ficha

| Campo | Qué significa |
|---|---|
| **Nombre / sigla** | Denominación oficial tal como se conoce. Si dice **[VERIFICAR]**, el nombre exacto no está confirmado. |
| **Alcance** | Nacional / provincial / prepaga / programa. |
| **A quién cubre** | Población alcanzada (titular, familiar, jubilado, etc.). |
| **Trámites** | Los 4 flujos del prototipo: medicamentos · autorización o turno · credencial o afiliación · reintegro o reclamo. |
| **Documentos** | Papeles habituales. **No es una lista cerrada**: cada obra social puede pedir más. |
| **Canales oficiales** | Dónde hacerlo. Sin teléfonos inventados: si no está confirmado, va **[VERIFICAR]**. |
| **Pasos** | Secuencia orientativa, en lenguaje simple. |
| **Para personas mayores** | Ajustes de accesibilidad y acompañamiento. |
| **Última verificación** | Fecha + fuente. Hoy: `2026-12-12 · sin verificación en fuente oficial`. |

**Estados usados:**
- `[CONFIRMADO FUENTE]` = nombre y/o canal confirmados en fuente oficial (ver `verificacion-fuentes.md`, 12/12/2026).
- `[CONFIRMADO BASE]` = el nombre figura en la base del proyecto, sin contraste externo.
- `[VERIFICAR]` = falta confirmar en fuente oficial.

**Registro de verificación:** el relevamiento con fuentes oficiales lo hizo Renzo el 2026-12-12 (`verificacion-fuentes.md`). Acá se cita tal cual, sin agregar datos nuevos. Dato clave: **RNOS pasó a llamarse RNAS** (Registro Nacional de Agentes del Seguro, Res. 232/2024), así que en esta versión se escribe "RNAS (ex RNOS)".

---

## 1. Fichas nacionales / transversales

### 1.1 PAMI — Instituto Nacional de Servicios Sociales para Jubilados y Pensionados

- **Nombre / sigla:** PAMI (INSSJP). `[CONFIRMADO BASE]`
- **Alcance:** Nacional.
- **A quién cubre:** Personas jubiladas y pensionadas del sistema previsional, y sus familiares a cargo en los casos que corresponda; también beneficiarios por convenios. `[VERIFICAR]` el detalle de familiares a cargo.
- **Trámites:**
  - Medicamentos: receta del médico de cabecera, cobertura según vademécum y subsidio/descuento vigente.
  - Autorización o turno: consultas con especialistas, estudios y prácticas.
  - Credencial o afiliación: alta, reposición por pérdida o robo, constancia de afiliación.
  - Reintegro o reclamo: gastos pagados de bolsillo, negativa de cobertura, diferencias de cobro.
- **Documentos habituales:** DNI, credencial (si ya es afiliado), receta u orden médica, comprobantes de pago y número de trámite. `[VERIFICAR]` listado exacto por trámite.
- **Canales oficiales:** sitio web oficial de PAMI, app oficial, agencia de PAMI de la zona y línea telefónica de atención. Números y URLs: **[VERIFICAR]** en el sitio oficial antes de publicarlos.
- **Pasos orientativos:**
  1. Confirmar si ya está afiliado (credencial o constancia).
  2. Si no lo está, iniciar el alta con DNI y documentación previsional.
  3. Para cada trámite, llevar receta u orden médica vigente.
  4. Si hay negativa, pedir el motivo **por escrito** y el número de gestión.
  5. Si no responde en plazo razonable, escalar a SSS como organismo de control.
- **Para personas mayores:** trato de "vos", pasos numerados, letra grande, opción de lectura en voz alta, y sugerencia de ir con un acompañante cuando el trámite es presencial.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 1.2 Obras sociales nacionales (por actividad o sindicato)

- **Nombre / sigla:** varía según actividad. Ejemplos citados en la base: OSECAC (comercio), OSDEPYM (personal de farmacia). `[CONFIRMADO BASE]`
- **Alcance:** Nacional, con padrones por actividad.
- **A quién cubre:** Trabajadores en relación de dependencia, monotributistas que la eligen, jubilados y familiares a cargo, según padrón.
- **Trámites:** los 4 flujos del prototipo, con requisitos propios de cada obra social.
- **Documentos habituales:** DNI, último recibo de sueldo o constancia de aportes, credencial, receta u orden médica.
- **Canales oficiales:** sitio oficial de la obra social + **padrón RNOS de la SSS** para confirmar que la obra social existe, está habilitada y cuál es su número. `[VERIFICAR]` URL del padrón antes de publicarla.
- **Pasos orientativos:**
  1. Identificar la obra social real (la del recibo de sueldo o la elegida en el monotributo).
  2. Confirmarla en el padrón RNOS de la SSS.
  3. Recién después, seguir los pasos del trámite en esa obra social.
- **Regla clave para el bot:** si la persona no sabe cuál es su obra social, **no adivinar**. Pedir el recibo, la credencial o el DNI y verificar en RNOS.
- **Para personas mayores:** explicar que "obra social" y "prepaga" no son lo mismo; muchas personas tienen obra social **y** prepaga derivada.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 1.3 Monotributo — obra social del monotributista

- **Nombre / sigla:** la obra social que la persona **elige** al inscribirse o al cambiar de opción. No es una obra social única. `[CONFIRMADO BASE]`
- **Alcance:** Nacional.
- **A quién cubre:** Monotributistas y, según el caso, su grupo familiar primario. `[VERIFICAR]` requisitos de adherentes.
- **Trámites:** alta y cambio de obra social, credencial, medicamentos, autorizaciones, reintegros.
- **Documentos habituales:** DNI, constancia de monotributo, credencial, receta u orden médica, comprobantes.
- **Canales oficiales:** SSS (padrón de obras sociales y trámite de opción) y sitio de la obra social elegida. `[VERIFICAR]` si el cambio de obra social se gestiona hoy por web de SSS, app o presencial.
- **Pasos orientativos:**
  1. Ver qué obra social tiene asignada hoy.
  2. Si quiere cambiar, verificar la ventana y el procedimiento vigente en SSS.
  3. Confirmar el alta con la obra social antes de ir a una farmacia o pedir un turno.
- **Para personas mayores:** muchas jubilaciones chicas + monotributo se mezclan; confirmar **qué cobertura usa** para cada trámite y no asumir.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 1.4 Prepagas (empresas de medicina prepaga)

- **Nombre / sigla:** varía (OSDE, Swiss Medical, Galeno y otras). `[CONFIRMADO BASE]`
- **Alcance:** Nacional, con redes por zona.
- **A quién cubre:** quien contrata el plan, con o sin derivación de aportes de la obra social.
- **Trámites:** autorizaciones, cartilla y turnos, medicamentos, reintegros y reclamos por aumentos o baja de cobertura.
- **Documentos habituales:** DNI, credencial o contrato, receta, comprobantes de pago.
- **Canales oficiales:** sitio y app de la prepaga + **SSS** para reclamos cuando hay derivación de aportes.
- **Pasos orientativos:**
  1. Ver si el plan tiene **derivación de aportes** de una obra social (eso cambia quién controla).
  2. Para negativas o aumentos, pedir respuesta por escrito y luego reclamar en la prepaga y, si sigue, en SSS.
  3. Guardar número de gestión y comprobantes.
- **Para personas mayores:** los aumentos y las bajas de cartilla son el reclamo más frecuente; ofrecer un resumen en 3 pasos y un recordatorio de fecha de seguimiento.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

---

## 2. Fichas provinciales (una por jurisdicción)

> **Aviso general para todas las fichas provinciales:** los requisitos, la cartilla y los canales cambian con frecuencia y varían dentro de la misma provincia (por localidad y por delegación). En esta pasada **no se verificó ningún dato online**. Todos los campos "Canales oficiales" quedan **[VERIFICAR]** hasta abrir el sitio oficial.
>
> **Campos comunes** que no se repiten en cada ficha:
> - *Documentos habituales:* DNI, credencial, recibo de sueldo o constancia de aportes, receta u orden médica, comprobantes. La obra social puede pedir más.
> - *Trámites:* medicamentos · autorización o turno · credencial o afiliación · reintegro o reclamo.
> - *Pasos orientativos:* (1) confirmar que es afiliado y a cargo de quién; (2) juntar documentos; (3) usar el canal oficial; (4) si niegan, pedir motivo por escrito y número de gestión; (5) escalar a SSS si no hay respuesta.

### 2.1 Buenos Aires — IOMA
- **Nombre / sigla:** IOMA (Instituto de Obra Médico Asistencial). `[CONFIRMADO BASE]`
- **Alcance:** Provincial (PBA). Empleados públicos provinciales, jubilados provinciales y adherentes. `[VERIFICAR]` alcance de adherentes.
- **A quién cubre:** afiliados titulares, familiares a cargo y adherentes voluntarios. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de IOMA, delegaciones y farmacias adheridas. **[VERIFICAR]**
- **Para personas mayores:** IOMA tiene muchas delegaciones; sugerir la más cercana y horario antes de ir.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.2 CABA — sin obra social provincial única
- **Nombre / sigla:** no hay una obra social provincial tipo IOMA. `[CONFIRMADO BASE]` Para empleados de la Ciudad se menciona una obra social propia de la Ciudad. `[VERIFICAR]` nombre y estado actual.
- **Alcance:** Ciudad Autónoma de Buenos Aires.
- **A quién cubre:** según actividad (obra social nacional) o empleo en la Ciudad. `[VERIFICAR]`
- **Canales oficiales:** padrón RNOS de la SSS para saber qué obra social le corresponde. **[VERIFICAR]**
- **Para personas mayores:** es la confusión más común. Explicar: en CABA la cobertura depende del **trabajo o aportes**, no de la provincia.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.3 Catamarca — OSEP Catamarca
- **Nombre / sigla:** OSEP (Obra Social de Empleados Públicos de Catamarca). `[CONFIRMADO BASE]` `[VERIFICAR]` sigla exacta.
- **Alcance:** Provincial. Empleados públicos provinciales y jubilados provinciales. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de OSEP Catamarca, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.4 Chaco — INSSSEP
- **Nombre / sigla:** INSSSEP (Instituto de Seguridad Social, Seguros y Préstamos). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos y jubilados provinciales. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial del INSSSEP, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.5 Chubut — SEROS
- **Nombre / sigla:** SEROS (Servicio de Obras Sociales). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de SEROS, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.6 Córdoba — APROSS
- **Nombre / sigla:** APROSS (Administración Provincial del Seguro de Salud). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de APROSS, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.7 Corrientes — IOSCOR
- **Nombre / sigla:** IOSCOR (Instituto de Obra Social de Corrientes). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos y jubilados provinciales. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de IOSCOR, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.8 Entre Ríos — IOSPER
- **Nombre / sigla:** IOSPER (Instituto de Obra Social de la Provincia de Entre Ríos). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de IOSPER, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.9 Formosa — **[VERIFICAR] nombre oficial**
- **Nombre / sigla:** **corrección a la base:** IOSFA **no** es la obra social de Formosa. IOSFA es el Instituto de Obra Social de las Fuerzas Armadas (nacional). La obra social provincial de Formosa queda **a confirmar**.
- **Alcance:** Provincial, a confirmar.
- **A quién cubre:** empleados públicos y jubilados provinciales, a confirmar.
- **Canales oficiales:** **[VERIFICAR]** en SSS/RNOS y en el sitio del gobierno de Formosa.
- **Para personas mayores:** no dar nombre hasta confirmarlo. Usar la vía segura: "consultá en el padrón de la SSS o en el hospital público más cercano".
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.10 Jujuy — ISJ
- **Nombre / sigla:** ISJ (Instituto de Seguros de Jujuy). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial del ISJ, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.11 La Pampa — **[VERIFICAR] nombre oficial**
- **Nombre / sigla:** **corrección a la base:** DOSEP corresponde a San Luis y SEROS a Chubut; **ninguno es La Pampa**. La obra social provincial de La Pampa queda **a confirmar**.
- **Alcance:** Provincial, a confirmar.
- **Canales oficiales:** **[VERIFICAR]** en SSS/RNOS y en el sitio del gobierno de La Pampa.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.12 La Rioja — APOS
- **Nombre / sigla:** APOS (Administración Provincial de Obra Social). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos y jubilados provinciales. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de APOS, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.13 Mendoza — OSEP Mendoza
- **Nombre / sigla:** OSEP (Obra Social de Empleados Públicos de Mendoza). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de OSEP Mendoza, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.14 Misiones — IPS Misiones
- **Nombre / sigla:** IPS (Instituto de Previsión Social de Misiones). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Afiliados al IPS (empleados públicos y jubilados provinciales). `[VERIFICAR]`
- **Canales oficiales:** sitio oficial del IPS Misiones, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.15 Neuquén — ISSN
- **Nombre / sigla:** ISSN (Instituto de Seguridad Social de Neuquén). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial del ISSN, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.16 Río Negro — IPROSS
- **Nombre / sigla:** IPROSS (Instituto Provincial de Obra Social). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de IPROSS, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.17 Salta — IPS Salta
- **Nombre / sigla:** IPS (Instituto Provincial de Salud de Salta). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial del IPS Salta, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.18 San Juan — **[VERIFICAR] nombre oficial**
- **Nombre / sigla:** la base menciona "Obra Social de la Provincia de San Juan" sin sigla confirmada. `[VERIFICAR]`
- **Alcance:** Provincial. Empleados públicos y jubilados provinciales. `[VERIFICAR]`
- **Canales oficiales:** **[VERIFICAR]** en SSS/RNOS y en el sitio del gobierno de San Juan.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.19 San Luis — DOSEP
- **Nombre / sigla:** DOSEP (Dirección de Obra Social del Estado Provincial). `[CONFIRMADO BASE]` `[VERIFICAR]` denominación exacta.
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de DOSEP, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.20 Santa Cruz — Caja de Servicios Sociales **[VERIFICAR]**
- **Nombre / sigla:** Caja de Servicios Sociales (CSS). `[CONFIRMADO BASE]` `[VERIFICAR]` denominación y sigla.
- **Alcance:** Provincial. Empleados públicos y jubilados provinciales. `[VERIFICAR]`
- **Canales oficiales:** **[VERIFICAR]** en SSS/RNOS y en el sitio del gobierno de Santa Cruz.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.21 Santa Fe — IAPOS
- **Nombre / sigla:** IAPOS (Instituto Autárquico Provincial de Obra Social). `[CONFIRMADO BASE]` `[VERIFICAR]` nombre completo.
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de IAPOS, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.22 Santiago del Estero — **[VERIFICAR] nombre oficial**
- **Nombre / sigla:** **corrección a la base:** IOSPER corresponde a Entre Ríos, **no** a Santiago del Estero. La obra social provincial de Santiago del Estero queda **a confirmar**.
- **Alcance:** Provincial, a confirmar.
- **Canales oficiales:** **[VERIFICAR]** en SSS/RNOS y en el sitio del gobierno de Santiago del Estero.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.23 Tierra del Fuego — OSEF
- **Nombre / sigla:** OSEF (Obra Social del Estado Fueguino). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de OSEF, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.24 Tucumán — Subsidio de Salud **[VERIFICAR]**
- **Nombre / sigla:** la base menciona "Subsidio de Salud". Suele asociarse al sistema provincial de salud (SIPROSA). `[VERIFICAR]` nombre oficial y si cubre a empleados públicos como obra social.
- **Alcance:** Provincial, a confirmar.
- **Canales oficiales:** **[VERIFICAR]** en SSS/RNOS y en el sitio del gobierno de Tucumán.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

---

## 3. Programas especiales / casos especiales

### 3.1 Discapacidad — CUD y coberturas asociadas
- **Nombre:** Certificado Único de Discapacidad (CUD) y las coberturas que se activan con él. `[CONFIRMADO BASE]`
- **Alcance:** Nacional.
- **A quién cubre:** personas con discapacidad, según el certificado vigente.
- **Trámites:** obtención y renovación del CUD; prestaciones, medicación, transporte y acompañante según normativa. `[VERIFICAR]` qué prestaciones cubre cada obra social hoy.
- **Documentos habituales:** DNI, certificado médico, estudios, y el CUD si ya lo tiene.
- **Canales oficiales:** organismo provincial de discapacidad para el CUD; obra social o prepaga para las prestaciones. **[VERIFICAR]** los organismos por provincia.
- **Pasos orientativos:**
  1. Ver si el CUD está vigente (vence).
  2. Si no lo tiene, iniciar el trámite en el organismo provincial de discapacidad.
  3. Con el CUD, pedir las prestaciones por escrito a la obra social.
  4. Si niegan, pedir motivo por escrito y escalar a SSS.
- **Para personas mayores:** este es el trámite que más acompañamiento necesita. Ofrecer checklist imprimible y recordatorio de vencimiento.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 3.2 Medicación de alto costo y tratamientos especiales
- **Nombre:** cobertura de medicamentos de alto costo / tratamientos especiales (según obra social y programa nacional o provincial). `[CONFIRMADO BASE]`
- **Alcance:** Nacional, con programas provinciales complementarios. `[VERIFICAR]`
- **A quién cubre:** personas con tratamientos prolongados o de alto costo indicados por médico.
- **Trámites:** autorización previa, receta especial, renovación periódica, entrega por la obra social o farmacia especializada.
- **Documentos habituales:** historia clínica, receta especial, estudios que justifiquen el tratamiento, DNI y credencial.
- **Canales oficiales:** obra social (área de alta complejidad o auditoría médica) + programas nacionales/provinciales. **[VERIFICAR]**
- **Pasos orientativos:**
  1. Pedir al médico la receta y el resumen de historia clínica.
  2. Presentar la solicitud de autorización en la obra social.
  3. Anotar número de expediente y plazo de respuesta.
  4. Si vence el plazo, reclamar por escrito antes de comprar de bolsillo.
- **Para personas mayores:** advertir que **no** adelanten el pago sin autorización escrita; si lo hacen, guardar todo para reintegro.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 3.3 Emergencias y derivaciones
- **Nombre:** atención de emergencia y derivación. `[CONFIRMADO BASE]`
- **Alcance:** todas las coberturas.
- **Trámites:** urgencia, guardia, derivación a otro centro.
- **Canales oficiales:** **siempre el servicio de emergencia local primero**; la obra social se gestiona después.
- **Regla para el bot:** si hay urgencia médica, **no** hacer preguntas de trámite. Indicar el servicio de emergencia y no demorar.
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

---

## 4. Tabla resumen (para cargar en la app)

| Jurisdicción | Sigla / nombre | Estado |
|---|---|---|
| Nacional | PAMI | nombre confirmado en base · canales [VERIFICAR] |
| Nacional | Obras sociales por actividad (OSECAC, OSDEPYM, etc.) | nombre confirmado en base · padrón [VERIFICAR] |
| Nacional | Monotributo (obra social elegida) | confirmado en base |
| Nacional | Prepagas (OSDE, Swiss Medical, Galeno, etc.) | confirmado en base |
| Buenos Aires | IOMA | confirmado en base |
| CABA | sin obra social provincial única | a confirmar detalle |
| Catamarca | OSEP Catamarca | confirmado en base |
| Chaco | INSSSEP | confirmado en base |
| Chubut | SEROS | confirmado en base |
| Córdoba | APROSS | confirmado en base |
| Corrientes | IOSCOR | confirmado en base |
| Entre Ríos | IOSPER | confirmado en base |
| Formosa | **[VERIFICAR]** | nombre no confirmado |
| Jujuy | ISJ | confirmado en base |
| La Pampa | **[VERIFICAR]** | nombre no confirmado |
| La Rioja | APOS | confirmado en base |
| Mendoza | OSEP Mendoza | confirmado en base |
| Misiones | IPS Misiones | confirmado en base |
| Neuquén | ISSN | confirmado en base |
| Río Negro | IPROSS | confirmado en base |
| Salta | IPS Salta | confirmado en base |
| San Juan | **[VERIFICAR]** | nombre no confirmado |
| San Luis | DOSEP | confirmado en base |
| Santa Cruz | Caja de Servicios Sociales | a confirmar denominación |
| Santa Fe | IAPOS | confirmado en base |
| Santiago del Estero | **[VERIFICAR]** | nombre no confirmado |
| Tierra del Fuego | OSEF | confirmado en base |
| Tucumán | Subsidio de Salud / SIPROSA | a confirmar |

---

## 5. Pendientes de verificación (lista de trabajo)

Ordenados por impacto. Cada ítem se cierra con **fuente + fecha** y se actualiza la ficha.

1. **Formosa:** nombre y sigla de la obra social provincial (descartar IOSFA).
2. **La Pampa:** nombre y sigla (descartar DOSEP y SEROS).
3. **Santiago del Estero:** nombre y sigla (descartar IOSPER).
4. **San Juan:** denominación exacta y sigla.
5. **Santa Cruz:** confirmar "Caja de Servicios Sociales" y su sigla.
6. **Tucumán:** confirmar si "Subsidio de Salud" es la obra social de empleados públicos y su relación con SIPROSA.
7. **CABA:** confirmar si existe obra social propia de la Ciudad y a quién cubre.
8. **PAMI:** confirmar canales oficiales actuales (web, app, línea telefónica) y la lista de documentos por trámite.
9. **RNOS:** confirmar la URL vigente del padrón en la SSS y el canal de reclamo de la SSS.
10. **Todas las provinciales:** confirmar canales (web/teléfono/delegaciones) y si tienen trámite online.
11. **Provinciales:** confirmar si la credencial se tramita online y si hay constancia digital.
12. **CUD:** confirmar organismo por provincia y plazos de renovación.

**Regla para cerrar un ítem:** solo se marca verificado si la fuente es oficial (SSS/RNOS, sitio .gob.ar de la obra social, o boletín oficial). Blogs, foros y notas periodísticas sirven como pista, nunca como fuente.

---

## 6. Correcciones a las bases del proyecto

Detectadas al armar este documento:

| Archivo | Dice | Corrección |
|---|---|---|
| `cobertura-argentina.md` | Formosa: "IOSFA? (verificar)" | IOSFA es de las Fuerzas Armadas (nacional). Formosa queda **[VERIFICAR]**. |
| `cobertura-argentina.md` | La Pampa: "DOSEP / SEROS La Pampa" | DOSEP es San Luis; SEROS es Chubut. La Pampa queda **[VERIFICAR]**. |
| `cobertura-argentina.md` | Santiago del Estero: "IOSPER?" | IOSPER es Entre Ríos. Santiago del Estero queda **[VERIFICAR]**. |
| `cobertura-argentina.md` | San Juan, Santa Cruz, Tucumán: "confirmar" | Se mantienen como **[VERIFICAR]** en este documento. |
| `base-obras-sociales-ar.md` | "IOMA solo provincial BA" dentro de la sección nacional | IOMA va en la sección provincial (Buenos Aires). |
| `base-obras-sociales-ar.md` | "OSDEPYM" como obra social de personal de farmacia | El nombre completo es Obra Social del Personal de Farmacia; confirmar sigla. **[VERIFICAR]** |

---

## 7. Estado de carga en la app (prototipo)

- **Cargado:** `app.js` tiene la tabla resumen en la constante `COBERTURAS` (29 entradas: 5 nacionales + 24 jurisdicciones). El botón "Otra" del paso 1 ahora abre un buscador con filtro por provincia y búsqueda por nombre o sigla, sin necesidad de tipear la sigla.
- **Estados en la app:** `confirmado-en-base` (22) y `a-verificar` (7: CABA, Formosa, La Pampa, San Juan, Santa Cruz, Santiago del Estero y Tucumán). Los resultados marcados se muestran con la etiqueta "Nombre a confirmar en fuente oficial".
- **En el plan:** si la cobertura elegida está `a-verificar`, el paso 5 agrega un paso para confirmar nombre y canal oficial en el padrón RNOS de la SSS, con la fecha de verificación.
- **Pendiente en la app:** enriquecer cada ficha con canales oficiales y documentos propios cuando estén verificados (hoy el checklist es común a todas las coberturas).
- Accesibilidad sugerida: texto grande, lectura en voz alta, pasos numerados y botón "copiar plan" con los pasos y la fecha de seguimiento.
- Nunca pedir claves, CBU ni datos de tarjeta. Si el trámite real lo exige, derivar al canal oficial.

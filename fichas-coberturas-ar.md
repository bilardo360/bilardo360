# Fichas por cobertura — Obras sociales y coberturas (Argentina)

**Versión:** 0.2 · **Fecha de armado:** 2026-12-12 · **Actualización:** 2026-12-13 · **Armado por:** Alma (revisión de flujos y accesibilidad para personas mayores)
**Base:** `base-obras-sociales-ar.md` + `cobertura-argentina.md`

> **Regla de oro:** este documento es orientativo. No se inventaron requisitos, teléfonos ni direcciones.
> Todo dato que no se pudo confirmar en fuente oficial está marcado **[VERIFICAR]**.
> **Contraste online:** el 2026-12-13 se verificaron en sitio oficial 9 casos: PAMI, SSS/RNAS, CABA (ObSBA), Formosa (IASEP), La Pampa (SEMPRE/ISS), San Juan (OSP), Santa Cruz (CSS), Santiago del Estero (IOSEP) y Tucumán (IPSST). Lo que no se pudo contrastar sigue marcado **[VERIFICAR]**.
> Antes de usarlo con una persona real, confirmar en el padrón RNAS (ex RNOS) de la SSS o en el sitio oficial de la obra social, y actualizar el campo "Última verificación".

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
| **Última verificación** | Fecha + fuente. Si dice `sin verificación en fuente oficial`, no se contrastó. |

**Estados usados:**
- `[CONFIRMADO FUENTE]` = nombre y/o canal confirmados en fuente oficial (ver `verificacion-fuentes.md`, 12/12/2026).
- `[CONFIRMADO BASE]` = el nombre figura en la base del proyecto, sin contraste externo.
- `[VERIFICAR]` = falta confirmar en fuente oficial.

**Registro de verificación:** el primer relevamiento con fuentes oficiales lo hizo Renzo el 2026-12-12 (`verificacion-fuentes.md`); el 2026-12-13 Alma contrastó online 9 casos (detalle en cada ficha). Dato clave: **RNOS pasó a llamarse RNAS** (Registro Nacional de Agentes del Seguro), así que en esta versión se escribe "RNAS (ex RNOS)".

---

## 1. Fichas nacionales / transversales

### 1.1 PAMI — Instituto Nacional de Servicios Sociales para Jubilados y Pensionados

- **Nombre / sigla:** PAMI (INSSJP, Instituto Nacional de Servicios Sociales para Jubilados y Pensionados). `[CONFIRMADO FUENTE]`
- **Alcance:** Nacional.
- **A quién cubre:** Personas jubiladas y pensionadas del sistema previsional, y sus familiares a cargo en los casos que corresponda; también beneficiarios por convenios. `[VERIFICAR]` el detalle de familiares a cargo.
- **Trámites:**
  - Medicamentos: receta del médico de cabecera, cobertura según vademécum y subsidio/descuento vigente.
  - Autorización o turno: consultas con especialistas, estudios y prácticas.
  - Credencial o afiliación: alta, reposición por pérdida o robo, constancia de afiliación.
  - Reintegro o reclamo: gastos pagados de bolsillo, negativa de cobertura, diferencias de cobro.
- **Documentos habituales:** DNI, credencial (si ya es afiliado), receta u orden médica, comprobantes de pago y número de trámite. `[VERIFICAR]` listado exacto por trámite.
- **Canales oficiales:** https://www.pami.org.ar · **Mi PAMI** (web y app): credencial, turnos, recetas, órdenes y cartilla · **138 (PAMI Escucha y Responde)**: gratis, 24 h, todo el año · turno para agencia en https://turnos.pami.org.ar · reclamos en https://www.pami.org.ar/reclamos · más de 600 agencias y 38 UGL. `[CONFIRMADO FUENTE]`
- **Pasos orientativos:**
  1. Confirmar si ya está afiliado (credencial o constancia).
  2. Si no lo está, iniciar el alta con DNI y documentación previsional.
  3. Para cada trámite, llevar receta u orden médica vigente.
  4. Si hay negativa, pedir el motivo **por escrito** y el número de gestión.
  5. Si no responde en plazo razonable, escalar a SSS como organismo de control.
- **Para personas mayores:** trato de "vos", pasos numerados, letra grande, opción de lectura en voz alta, y sugerencia de ir con un acompañante cuando el trámite es presencial.
- **Última verificación:** `2026-12-13 · pami.org.ar y pami.org.ar/contacto (sitios oficiales)`

### 1.2 Obras sociales nacionales (por actividad o sindicato)

- **Nombre / sigla:** varía según actividad. Ejemplos citados en la base: OSECAC (comercio), OSDEPYM (personal de farmacia). `[CONFIRMADO BASE]`
- **Alcance:** Nacional, con padrones por actividad.
- **A quién cubre:** Trabajadores en relación de dependencia, monotributistas que la eligen, jubilados y familiares a cargo, según padrón.
- **Trámites:** los 4 flujos del prototipo, con requisitos propios de cada obra social.
- **Documentos habituales:** DNI, último recibo de sueldo o constancia de aportes, credencial, receta u orden médica.
- **Canales oficiales:** sitio oficial de la obra social + **padrón RNAS (ex RNOS)**: buscador de Agentes del Seguro https://publico.sssalud.gob.ar/osgral · listado completo https://www.argentina.gob.ar/sssalud/agentes-del-seguro-rnas · delegaciones por región https://publico.sssalud.gob.ar/agentes-por-region. `[CONFIRMADO FUENTE]`
- **Pasos orientativos:**
  1. Identificar la obra social real (la del recibo de sueldo o la elegida en el monotributo).
  2. Confirmarla en el padrón RNAS (ex RNOS) de la SSS.
  3. Recién después, seguir los pasos del trámite en esa obra social.
- **Regla clave para el bot:** si la persona no sabe cuál es su obra social, **no adivinar**. Pedir el recibo, la credencial o el DNI y verificar en RNOS.
- **Para personas mayores:** explicar que "obra social" y "prepaga" no son lo mismo; muchas personas tienen obra social **y** prepaga derivada.
- **Última verificación:** `2026-12-13 · padrón RNAS en argentina.gob.ar/sssalud (sitio oficial)`

### 1.3 Monotributo — obra social del monotributista

- **Nombre / sigla:** la obra social que la persona **elige** al inscribirse o al cambiar de opción. No es una obra social única. `[CONFIRMADO BASE]`
- **Alcance:** Nacional.
- **A quién cubre:** Monotributistas y, según el caso, su grupo familiar primario. `[VERIFICAR]` requisitos de adherentes.
- **Trámites:** alta y cambio de obra social, credencial, medicamentos, autorizaciones, reintegros.
- **Documentos habituales:** DNI, constancia de monotributo, credencial, receta u orden médica, comprobantes.
- **Canales oficiales:** opción de cambio de obra social en SSS: https://www.argentina.gob.ar/servicio/realizar-opcion-de-cambio-de-obra-social · sitio y app de la obra social elegida. `[CONFIRMADO FUENTE]`
- **Pasos orientativos:**
  1. Ver qué obra social tiene asignada hoy.
  2. Si quiere cambiar, verificar la ventana y el procedimiento vigente en SSS.
  3. Confirmar el alta con la obra social antes de ir a una farmacia o pedir un turno.
- **Para personas mayores:** muchas jubilaciones chicas + monotributo se mezclan; confirmar **qué cobertura usa** para cada trámite y no asumir.
- **Última verificación:** `2026-12-13 · opción de cambio en argentina.gob.ar (sitio oficial)`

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

### 1.5 Superintendencia de Servicios de Salud (SSS) - organismo de control

- **Nombre / sigla:** Superintendencia de Servicios de Salud (SSS), bajo el Ministerio de Salud de la Nación. Fiscaliza obras sociales nacionales y prepagas. `[CONFIRMADO FUENTE]`
- **Alcance:** Nacional. No es una cobertura: es el organismo de control y de reclamo.
- **A quién atiende:** personas con obra social nacional o prepaga, y agentes del seguro.
- **Trámites:** reclamos y denuncias por negativa de cobertura, demoras, cobros indebidos y derivación de aportes; opción de cambio de obra social; consulta de padrones y pagos.
- **Documentos habituales:** DNI, credencial o constancia de afiliación, número de gestión del reclamo previo en la obra social y, si hay negativa, la respuesta por escrito.
- **Canales oficiales:** https://www.argentina.gob.ar/sssalud · 0800-222-72583 (SALUD), de 8 a 16 h · Centro de Atención Virtual 24 h: https://www.argentina.gob.ar/sssalud/centro-de-atencion-virtual · Mitre 434, planta baja, CABA (con turno previo) · opción de cambio: https://www.argentina.gob.ar/servicio/realizar-opcion-de-cambio-de-obra-social. `[CONFIRMADO FUENTE]`
- **Pasos orientativos:**
  1. Reclamar primero en la obra social y pedir el número de gestión.
  2. Si no hay respuesta o es negativa, iniciar el reclamo en la SSS con ese número.
  3. Guardar constancia y fecha de cada reclamo.
- **Para personas mayores:** conviene hacer el reclamo con un acompañante y tener a mano el número de gestión; el 0800 es gratuito y también hay atención virtual.
- **Última verificación:** `2026-12-13 · argentina.gob.ar/sssalud (sitio oficial)`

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

### 2.2 CABA - Obra Social de la Ciudad de Buenos Aires (ObSBA)
- **Nombre / sigla:** ObSBA (Obra Social de la Ciudad de Buenos Aires) para el personal de la Ciudad. Para el resto de las personas la cobertura depende de la obra social nacional o la prepaga, no de la Ciudad. `[CONFIRMADO FUENTE]`
- **Alcance:** Ciudad Autónoma de Buenos Aires.
- **A quién cubre:** personal de la Ciudad de Buenos Aires y su grupo familiar. `[VERIFICAR]` el detalle de familiares.
- **Canales oficiales:** https://www.obsba.org.ar · Av. Rivadavia 6082, Caballito, CABA. `[VERIFICAR]` teléfono exacto: el sitio no respondió el 2026-12-13.
- **Para personas mayores:** es la confusión más común. Explicar: en CABA la cobertura depende del **trabajo o aportes**, no de la provincia.
- **Última verificación:** `2026-12-13 · obsba.org.ar + Boletín Oficial CABA (existencia y nombre)`. Teléfono pendiente.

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

### 2.9 Formosa - IASEP (Instituto de Asistencia Social para el Empleado Público)
- **Nombre / sigla:** IASEP, Instituto de Asistencia Social para el Empleado Público (Ley provincial 1381). **Corrección a la base:** IOSFA es de las Fuerzas Armadas (nacional) y el IPS (Instituto de Pensiones Sociales) es el organismo previsional de Formosa, no la obra social. `[CONFIRMADO FUENTE]`
- **Alcance:** Provincial.
- **A quién cubre:** empleados públicos provinciales, jubilados provinciales y su grupo familiar.
- **Canales oficiales:** https://iasep.gob.ar · Casa Central: Moreno 1170, Formosa · padrón de afiliados, prestadores y vademécum en el sitio · delegaciones en el interior. `[CONFIRMADO FUENTE]`
- **Para personas mayores:** si la persona trabajó en la provincia, la cobertura es IASEP; si es jubilada nacional, PAMI. No mezclar IPS (jubilación) con IASEP (salud).
- **Última verificación:** `2026-12-13 · iasep.gob.ar (sitio oficial) y formosa.gob.ar/ipsociales (para descartar IPS)`

### 2.10 Jujuy — ISJ
- **Nombre / sigla:** ISJ (Instituto de Seguros de Jujuy). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial del ISJ, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.11 La Pampa - SEMPRE (ISS La Pampa)
- **Nombre / sigla:** SEMPRE, Servicio Médico Previsional, dentro del Instituto de Seguridad Social (ISS) de La Pampa. **Corrección a la base:** DOSEP es San Luis y SEROS es Chubut; ninguno es La Pampa. `[CONFIRMADO FUENTE]`
- **Alcance:** Provincial.
- **A quién cubre:** empleados públicos provinciales, jubilados provinciales y adherentes.
- **Canales oficiales:** https://www.isslapampa.gob.ar/sempre-inicio/ · tel. (02954) 383600 · app SEMPRE con credencial digital · delegaciones en el interior. `[CONFIRMADO FUENTE]`
- **Para personas mayores:** la credencial está en la app SEMPRE; si no usa celular, la delegación más cercana hace el trámite. Para atenderse fuera de la provincia hay convenios de reciprocidad.
- **Última verificación:** `2026-12-13 · isslapampa.gob.ar (sitio oficial)`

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

### 2.18 San Juan - Obra Social Provincia (OSP)
- **Nombre / sigla:** Obra Social Provincia (OSP), dependiente del Ministerio de Salud de San Juan. `[CONFIRMADO FUENTE]`
- **Alcance:** Provincial.
- **A quién cubre:** empleados públicos provinciales, jubilados provinciales y adherentes.
- **Canales oficiales:** https://obrasocial.sanjuan.gob.ar · Agustín Gnecco 360 (S), San Juan · tel. (0264) 4304300 · receta electrónica y expedientes con usuario CIDI · delegaciones departamentales. `[CONFIRMADO FUENTE]`
- **Para personas mayores:** para viajar fuera de la provincia hay que pedir la "carta en tránsito"; los medicamentos crónicos van por receta electrónica.
- **Última verificación:** `2026-12-13 · obrasocial.sanjuan.gob.ar (sitio oficial)`

### 2.19 San Luis — DOSEP
- **Nombre / sigla:** DOSEP (Dirección de Obra Social del Estado Provincial). `[CONFIRMADO BASE]` `[VERIFICAR]` denominación exacta.
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de DOSEP, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.20 Santa Cruz - Caja de Servicios Sociales (CSS)
- **Nombre / sigla:** Caja de Servicios Sociales (CSS), obra social de los empleados públicos de los tres poderes (Ley provincial 364/1964). `[CONFIRMADO FUENTE]`
- **Alcance:** Provincial.
- **A quién cubre:** empleados públicos provinciales, jubilados provinciales y adherentes.
- **Canales oficiales:** https://css.gov.ar · reclamos y respuesta rápida: https://sigede.css.gov.ar/rca/ · delegaciones y trámites remotos. `[CONFIRMADO FUENTE]`
- **Para personas mayores:** el DNI sirve como credencial en los prestadores; muchos trámites se hacen desde casa.
- **Última verificación:** `2026-12-13 · css.gov.ar (sitio oficial)`

### 2.21 Santa Fe — IAPOS
- **Nombre / sigla:** IAPOS (Instituto Autárquico Provincial de Obra Social). `[CONFIRMADO BASE]` `[VERIFICAR]` nombre completo.
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de IAPOS, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.22 Santiago del Estero - IOSEP
- **Nombre / sigla:** IOSEP, Instituto de Obra Social del Empleado Provincial. **Corrección a la base:** IOSPER es Entre Ríos, no Santiago del Estero. `[CONFIRMADO FUENTE]`
- **Alcance:** Provincial.
- **A quién cubre:** empleados públicos provinciales, jubilados provinciales y adherentes.
- **Canales oficiales:** https://iosep.gob.ar · 9 de Julio 359/79, Santiago del Estero · tel. (0385) 424-2950. `[CONFIRMADO FUENTE]`
- **Para personas mayores:** hay sistema de expedientes web; si no puede usarlo, atención presencial en 9 de Julio 359.
- **Última verificación:** `2026-12-13 · iosep.gob.ar (sitio oficial)`

### 2.23 Tierra del Fuego — OSEF
- **Nombre / sigla:** OSEF (Obra Social del Estado Fueguino). `[CONFIRMADO BASE]`
- **Alcance:** Provincial. Empleados públicos, jubilados y adherentes. `[VERIFICAR]`
- **Canales oficiales:** sitio oficial de OSEF, delegaciones. **[VERIFICAR]**
- **Última verificación:** `2026-12-12 · sin verificación en fuente oficial`

### 2.24 Tucumán - IPSST (y Subsidio de Salud)
- **Nombre / sigla:** IPSST, Instituto de Previsión y Seguridad Social de Tucumán, es la obra social de los empleados públicos. "Subsidio de Salud" es un programa aparte del Ministerio de Salud provincial. `[CONFIRMADO FUENTE]`
- **Alcance:** Provincial.
- **A quién cubre:** empleados públicos provinciales, jubilados provinciales y adherentes.
- **Canales oficiales:** https://ipsst.gov.ar · 0800-122-4777 (8 a 20 h) · 0800@ipsst.gov.ar · filiales en el interior. `[CONFIRMADO FUENTE]`
- **Para personas mayores:** el número de gestión se pide en Beneficiarios de cualquier filial o al 0800. No confundir IPSST (obra social) con SIPROSA (red de hospitales).
- **Última verificación:** `2026-12-13 · ipsst.gov.ar (sitio oficial)`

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
| Nacional | PAMI | nombre y canales confirmados en fuente (13/12/2026) |
| Nacional | Obras sociales por actividad (OSECAC, OSDEPYM, etc.) | nombre en base · padrón RNAS confirmado |
| Nacional | Monotributo (obra social elegida) | confirmado en base |
| Nacional | Prepagas (OSDE, Swiss Medical, Galeno, etc.) | confirmado en base |
| Buenos Aires | IOMA | confirmado en base |
| CABA | ObSBA (personal de la Ciudad) | confirmado en fuente (13/12/2026) · teléfono pendiente |
| Catamarca | OSEP Catamarca | confirmado en base |
| Chaco | INSSSEP | confirmado en base |
| Chubut | SEROS | confirmado en base |
| Córdoba | APROSS | confirmado en base |
| Corrientes | IOSCOR | confirmado en base |
| Entre Ríos | IOSPER | confirmado en base |
| Formosa | IASEP (Instituto de Asistencia Social para el Empleado Público) | confirmado en fuente (13/12/2026) |
| Jujuy | ISJ | confirmado en base |
| La Pampa | SEMPRE / ISS La Pampa | confirmado en fuente (13/12/2026) |
| La Rioja | APOS | confirmado en base |
| Mendoza | OSEP Mendoza | confirmado en base |
| Misiones | IPS Misiones | confirmado en base |
| Neuquén | ISSN | confirmado en base |
| Río Negro | IPROSS | confirmado en base |
| Salta | IPS Salta | confirmado en base |
| San Juan | Obra Social Provincia (OSP) | confirmado en fuente (13/12/2026) |
| San Luis | DOSEP | confirmado en base |
| Santa Cruz | Caja de Servicios Sociales (CSS) | confirmado en fuente (13/12/2026) |
| Santa Fe | IAPOS | confirmado en base |
| Santiago del Estero | IOSEP (Instituto de Obra Social del Empleado Provincial) | confirmado en fuente (13/12/2026) |
| Tierra del Fuego | OSEF | confirmado en base |
| Tucumán | IPSST (Instituto de Previsión y Seguridad Social) | confirmado en fuente (13/12/2026) |

---

## 5. Pendientes de verificación (lista de trabajo)

Cerrados el 2026-12-13 con fuente oficial (ver ficha de cada uno): Formosa (IASEP), La Pampa (SEMPRE/ISS), San Juan (OSP), Santiago del Estero (IOSEP), Santa Cruz (CSS), Tucumán (IPSST), CABA (ObSBA), canales de PAMI y padrón RNAS de la SSS.

Quedan abiertos:

1. **ObSBA (CABA):** teléfono y canales actuales (el sitio no respondió el 2026-12-13).
2. **SSS:** confirmar el circuito vigente de reclamo (formulario web vs. 0800) y plazos de respuesta.
3. **Provinciales restantes (17):** confirmar canales, teléfono y si tienen trámite online: IOMA, OSEP Catamarca, INSSSEP, SEROS, APROSS, IOSCOR, IOSPER, ISJ, APOS, OSEP Mendoza, IPS Misiones, ISSN, IPROSS, IPS Salta, DOSEP, IAPOS, OSEF.
4. **Todas las coberturas:** requisitos exactos por trámite (medicamentos, autorizaciones, reintegros, credencial) y documentos por tipo de afiliado.
5. **Credencial digital:** confirmar en cada obra social si existe app o credencial virtual (PAMI, SEMPRE, San Juan y Santa Cruz ya la tienen).
6. **CUD:** organismo y plazos de renovación por provincia.
7. **Prepagas:** verificar la entidad en el RNEMP de la SSS antes de derivar.

**Regla para cerrar un ítem:** solo se marca verificado si la fuente es oficial (padrón RNAS/SSS, sitio .gob.ar de la obra social, o boletín oficial), con URL y fecha. Blogs, foros y notas periodísticas sirven como pista, nunca como fuente.

---

## 6. Correcciones a las bases del proyecto

| Archivo | Dice | Corrección |
|---|---|---|
| `cobertura-argentina.md` | Formosa: "IOSFA? (verificar)" | Resuelto 13/12/2026: la obra social provincial es **IASEP** (`iasep.gob.ar`). IOSFA es de las Fuerzas Armadas; IPS Formosa es previsional. |
| `cobertura-argentina.md` | La Pampa: "DOSEP / SEROS La Pampa" | Resuelto 13/12/2026: es **SEMPRE**, dentro del **ISS La Pampa** (`isslapampa.gob.ar`). DOSEP es San Luis; SEROS es Chubut. |
| `cobertura-argentina.md` | Santiago del Estero: "IOSPER?" | Resuelto 13/12/2026: es **IOSEP** (`iosep.gob.ar`). IOSPER es Entre Ríos. |
| `cobertura-argentina.md` | San Juan, Santa Cruz, Tucumán, CABA: "confirmar" | Resuelto 13/12/2026: **OSP** (`obrasocial.sanjuan.gob.ar`), **CSS** (`css.gov.ar`), **IPSST** (`ipsst.gov.ar`), **ObSBA** (`obsba.org.ar`). |
| `base-obras-sociales-ar.md` | "IOMA solo provincial BA" dentro de la sección nacional | IOMA va en la sección provincial (Buenos Aires). |
| `base-obras-sociales-ar.md` | "OSDEPYM" como obra social de personal de farmacia | El nombre completo es Obra Social del Personal de Farmacia; sigla a confirmar. `[VERIFICAR]` |
| Todas las bases | "RNOS" | Desde la Res. 232/2024 el registro se llama **RNAS** (Registro Nacional de Agentes del Seguro). |

---

## 7. Estado de carga en el prototipo

- **Índice del agente:** `scripts/build_index.py` toma estas fichas, arma un índice BM25 en `data/index.json` y lista las no verificadas en `docs/fichas-a-verificar.md`. Última corrida: 2026-12-13, 32 fragmentos.
- **Verificadas en el índice:** PAMI, obras sociales nacionales (padrón RNAS), SSS, IASEP, SEMPRE, OSP, CSS, IOSEP, IPSST y ObSBA llevan URL oficial + `[CONFIRMADO FUENTE]`; el resto queda como orientación "a confirmar en fuente oficial".
- **Buscador por provincia en la interfaz:** el catálogo de 29 coberturas estaba en `app.js` (wizard). Ese frontend fue reemplazado por Bilardo360 (chat, `agent.html` + `agent-ui.js`), así que hoy el buscador **no está en la UI**: la consulta la resuelve el agente por RAG. Portarlo a la nueva interfaz o exponerlo como herramienta del agente queda pendiente de decisión de producto.
- **Pendiente de datos:** canales de las 15 provinciales restantes y requisitos por trámite; hoy el checklist es común a todas las coberturas.
- **Accesibilidad:** letra grande, lectura en voz alta, pasos numerados y botón "copiar plan" con fecha de seguimiento.
- Nunca pedir claves, CBU ni datos de tarjeta. Si el trámite real lo exige, derivar al canal oficial.

# Estado de requisitos ROMILUZ

## 12/12/2026 · Pendiente para más adelante

**Electrodomésticos interactivos en el simulador de baterías.** Ampliar los consumos que ya se pueden seleccionar durante un apagón. Al encender o apagar el aire acondicionado, el horno, la depuradora de la piscina o la lavadora, mostrar cómo cambian la potencia demandada y la autonomía estimada. Queda aplazado sin fecha.

## 09/12/2026 · Web en cinco idiomas

El selector de la cabecera permite recorrer las páginas en español, inglés, alemán, francés y portugués y cambiar a la misma sección en otro idioma. Los cuatro catálogos de traducción se guardan en el repositorio. La revisión de textos legales, técnicos y comerciales en contexto queda pendiente antes del lanzamiento público. Esta entrega sustituye la planificación de idiomas del 24/11.

## 09/12/2026 · Navegación y comparación de facturas

El menú principal reúne Inicio, Servicios, Ahorro y tarifas, Proyectos y Contacto. El acceso privado ocupa su propio botón. Las direcciones de facturas y comercializadoras comparten formulario y listado de 18 marcas. Las páginas de servicios enlazan sus herramientas, equipos y lecturas relacionadas. Se han comprobado las dos direcciones y la cabecera en las 78 páginas exportadas.

## 24/11/2026 · Idiomas de la web pública

**Pendiente para el cierre de contenidos, antes del lanzamiento.** Conservar el español como idioma inicial y traducir la web pública completa al inglés y al alemán cuando estén terminados los textos.

- Incluir navegación, servicios, proyectos, artículos, formularios y sus mensajes, calculadoras, simuladores, ayuda del asistente, avisos legales y metadatos de búsqueda.
- Colocar en la esquina superior derecha de la cabecera un selector con bandera y nombre del idioma en su propia lengua (🇪🇸 Español, 🇬🇧 English, 🇩🇪 Deutsch). Debe poder usarse en móvil y con teclado.
- Al cambiar de idioma, abrir la versión equivalente de la página actual y conservar la elección al navegar. Antes de publicar, revisar las tres versiones y probar un recorrido completo desde un servicio hasta una solicitud en cada idioma.

## 23/11/2026 · Ayuda lateral

El asistente público enlaza la herramienta o servicio del tema elegido. Desde el icono se puede calcular el ahorro solar, simular autonomía, configurar la recarga, comparar la factura, preparar un diagnóstico o consultar instalaciones aisladas. La selección funciona también en la demostración estática y evita enlaces a la página actual. La conversación libre requiere el servidor con OpenAI y privacidad habilitados.

## Seguimiento vigente — auditoría del 22/11/2026

**Proyecto auditado:** web pública de ROMILUZ, repositorio `diegorecorte/romiluzenergia`, rama `nueva-web-romiluz`, base `70f2e25`. ROMILUZ CONTROL es una aplicación independiente: se ha consultado el estado de su recepción, sin modificar su código, base de datos ni registros. Esta entrega contiene auditoría, plan y correcciones seguras de la fase 1; no completa las seis fases ni activa la IA/monitorización.

**Publicación:** no se ha desplegado esta entrega, cambiado DNS ni publicado el dominio. La Site conserva la versión privada 37, accesible solo por su propietario. El dominio actual continúa en su alojamiento anterior. Los cambios se guardan en la rama de desarrollo; no se integran en `main`. No se han ejecutado migraciones de producción ni contratado servicios.

### Arquitectura e inventario comprobados

- Backend Django 5.2.19 / Python 3.12; plantillas HTML y JavaScript sin framework de SPA. SQLite y archivos privados bajo un directorio configurable fuera de las rutas públicas. Autenticación, sesiones, permisos y administración de Django. Docker/Gunicorn/WhiteNoise preparados para alojamiento Python con disco persistente. La actualización de seguridad de esta entrega fija Pillow 13.0.0.
- Demostración: exportación estática en ChatGPT Sites, con noindex y recepción/acceso/IA desactivados. GitHub conserva código, pero no ejecuta el servidor Django. La consulta de Vercel por URL de este repositorio devuelve cero proyectos en la cuenta consultada; esto no descarta otras cuentas/equipos. No se han creado recursos en Vercel.
- Supabase se utiliza para la recepción de solicitudes en CONTROL; la base de la web sigue siendo SQLite. Receptor `romiluz-web-intake` activo, versión 2; API general de CONTROL activa, versión 10, sin cambios. Prueba autenticada no escritora del receptor y conexión a su base: HTTP 200, `ready=true`. No se ha dado de alta ningún cliente para esta auditoría.
- Revisión estática del código propio: 53 archivos Python iniciales, 364 definiciones y 16 archivos JavaScript propios sin errores de sintaxis. Se inventariaron plantillas, modelos, rutas, formularios, migraciones, comandos, configuración, integración, maquetas anteriores y recursos. Las bibliotecas vendorizadas no se han reescrito. Los HTML de la raíz y la maqueta de `nueva-web/` son históricos; la implementación activa es `nueva-web/backend/`. No se han eliminado.
- Exportación de 78 páginas con enlaces/recursos locales comprobados. Comprobación estructural de H1, ALT, nombres de botones e identificadores. Las comprobaciones de estructura y DOM no equivalen a una auditoría WCAG completa ni a una prueba visual real.

### Estado por funcionalidad

Estados usados: **Pendiente**, **En desarrollo**, **Terminado**, **Probado**, **Publicado** y **Bloqueado por credenciales o permisos**. «Probado» indica el alcance expresado en cada fila, no disponibilidad comercial. «Publicado» se reserva al entorno que realmente contiene esa función; la prueba estática y el dominio actual son entornos distintos.

| Funcionalidad | Estado actual y problema | Mejora / siguiente acción | Prioridad | Dificultad | Coste operativo previsto |
|---|---|---|---|---|---|
| Portada, servicios, marcas y catálogo | Publicado en prueba privada; estructura y rutas probadas; comparación visual pendiente | Conservar diseño y navegación; revisar en navegador real | P1 | Media | Alojamiento / tráfico |
| Asistente visual, saludo y WhatsApp | Publicado en prueba privada; DOM probado; IA no activa | Revisar ordenador/tablet/móvil y completar activación | P1 | Baja-media | Bajo, salvo alojamiento |
| Conversación IA real | Bloqueado por credenciales o permisos; adaptador probado con respuestas simuladas; creación de clave rechazada sin motivo detallado | Resolver acceso de OpenAI, alojamiento y privacidad; una prueba real acotada antes de activar | P1 | Media | Variable por uso, sujeto a límites |
| Factura PDF con IA | Bloqueado por credenciales o permisos y antivirus; extracción simulada probada | Añadir límite global específico y control de tamaño/complejidad del documento antes de producción; validar campos con factura autorizada | P1 | Media-alta | Variable por documentos / tokens |
| Contacto y solicitudes privadas | Probado en servidor temporal; recepción no activa en Site estática | SMTP, identidad legal, revisión de privacidad, antivirus y prueba de entrega | P1 | Media | Alojamiento, correo y almacenamiento |
| Recepción de solicitudes en CONTROL | Receptor publicado previamente y conexión no escritora comprobada; solo asistente usa este canal | Reutilizar canal para otras solicitudes cuando corresponda, con consentimiento e idempotencia | P1 | Media | Uso de infraestructura existente |
| Duplicados / conciliación con clientes | Probado el reintento de una misma solicitud; una persona en otra sesión puede crear otro lead | No crear clientes generales automáticamente; detección interna de candidatos y revisión humana, sin revelar coincidencias al visitante | P1 | Media | Bajo / administración |
| Comparador de tarifas | Probado con tarifas de prueba; nombres comerciales expuestos en versión anterior, corregido en esta rama | Resultado público sin compañía; instantánea privada para el personal; cargar fuentes y vigencia reales | P1 | Media | Mantenimiento de tarifas y servidor |
| Informa Energía | Bloqueado por documentación/permisos de integración | Obtener contrato técnico/API o fuente de tarifas autorizada; no automatizar el portal de agentes sin soporte confirmado | P1 | Alta | Por confirmar con proveedor |
| Ahorro fotovoltaico / PVGIS | Publicado en prueba privada; cálculos probados; usa referencias municipales con supuestos | Añadir orientación, cubierta, horarios y validación del dimensionado; no confundir equivalencia anual con diseño horario | P2 | Media | Consultas con caché / mantenimiento |
| Distribución de paneles | Publicado en prueba privada; esquema y límites probados | Mantener carácter preliminar; sombras, estructura y normativa requieren estudio técnico | P2 | Media | Bajo |
| Configurador de recarga | Publicado en prueba privada; fases/potencia/modelos probados; solicitud aún básica | Añadir garaje comunitario/unifamiliar, ubicación, potencia contratada y balanceo dinámico | P1 | Media | Bajo / revisión comercial |
| Batería y backup | Publicado en prueba privada; energía, reserva y sobrecarga probadas | Añadir consumo nocturno y recomendación de capacidad; compatibilidad y arranques requieren validación | P2 | Media | Bajo |
| Financiación | Publicado en prueba privada; cálculo probado; solo estimación parcial | Validar comisiones, seguros, límites y condiciones; no presentar TAE/oferta desconocida | P2 | Baja-media | Mantenimiento comercial |
| Área privada existente | Probado aislamiento de clientes y descargas; sin despliegue persistente | Reutilizar cuentas, instalaciones, actualizaciones y documentos para ROMILUZ Mi Energía | P1 | Media | Servidor / almacenamiento |
| ROMILUZ Mi Energía: monitorización | Pendiente; sin adaptador ni lecturas reales | Autorización por instalación, panel con estados de disponibilidad y series reales; no usar la vivienda simulada como telemetría | P1 | Alta | API, caché, históricos y servidor |
| DeyeCloud | Bloqueado por credenciales, permiso de planta y contrato técnico | Primera integración exclusivamente de lectura, una planta autorizada, unidades y fechas verificadas | P1 | Alta | Cuotas/condiciones por confirmar |
| PWA / acceso desde móvil | Pendiente | Evaluar instalación de la interfaz; no cachear APIs, sesiones, documentos o lecturas privadas en un service worker | P2 | Media | Bajo; privacidad por revisar |
| Garantías, equipos e histórico | Documentos/actualizaciones implementados; no todo estructurado | Equipos instalados, fecha y garantías por instalación; validar datos con personal | P2 | Media | Administración / almacenamiento |
| Averías y fotografías | Probado servidor con validación y archivos privados; Site no recibe | Reutilizar diagnóstico; conexión con CONTROL y seguimiento por cliente pendientes | P1 | Media | Atención técnica / almacenamiento |
| Mantenimiento y revisiones | En desarrollo: fecha de revisión y solicitudes básicas; sin planes ni recordatorios automáticos | Definir planes/precios, estados de incidencias y avisos consentidos; no cobrar ni programar sin validación | P2 | Media-alta | Decisión comercial / atención |
| Afiliación y tienda | Publicado catálogo de prueba; acuerdos/enlaces aprobados administrables y probados; sin ofertas reales precargadas | Confirmar proveedores, dominios, condiciones y comisión; pago/envío en proveedor | P2 | Media | Acuerdos comerciales por confirmar |
| Proyectos y SEO local | Gestión implementada; faltan casos auténticos seleccionados | Publicar trabajos con autorización, fotos reales y datos técnicos; contenidos útiles por zona real de servicio | P1 | Media | Trabajo editorial continuo |
| Reseñas y redes | Enlaces publicados en prueba; importador probado con dobles; sin sincronización real | OAuth Google, enlaces individuales y LinkedIn oficial pendientes | P2 | Media | APIs / mantenimiento |
| Seguridad de archivos y cuentas | Probados CSRF, permisos, aislamiento y validación; servicios reales pendientes | Restauración, retención, limpieza de archivos huérfanos en fallos de escritura y registros operativos antes de lanzar | P1 | Media | Operación y almacenamiento |
| Empaquetado y dependencias | Probado contenedor corregido; exclusión básica de secretos ya existía | Mantener controles y parches; no empaquetar bases/secretos | P0 | Baja | Bajo |
| SEO técnico y rendimiento | En desarrollo; noindex deliberado; imágenes y algunos metadatos mejorados | Datos estructurados tras validar identidad; Search Console, redirecciones e indexación solo al lanzar | P1/P2 | Media | Editorial / medición |

### Hallazgos y correcciones de esta entrega

| ID | Hallazgo verificado antes del cambio | Corrección y evidencia | Estado |
|---|---|---|---|
| A01 | Pillow 12.3.0 aparece en rangos de avisos de OSV con corrección en 13.0.0 | Actualizado a 13.0.0 y probado en entorno aislado y contenedor. Consulta OSV para 13.0.0: sin avisos devueltos en esta fecha; no es garantía frente a futuras vulnerabilidades | Probado |
| A02 | Dockerfile no preparaba el manifiesto de estáticos exigido con DEBUG=0 | `collectstatic` durante construcción, con directorio privado temporal, timeout 120 s y smoke test sin publicar puertos. Ocho rutas y estáticos devuelven 200, usuario no root y secretos/bases excluidos | Probado |
| A03 | La exclusión de secretos ya existía, pero faltaba excluir entornos y dependencias auxiliares | Ampliado `.dockerignore`, manteniendo protección de SQLite y el ejemplo de configuración. **Se corrige el hallazgo inicial erróneo de que no existía exclusión básica** | Probado |
| A04 | Tarifas/comercializadoras se enviaban en la configuración pública, respuesta del comparador y resumen firmado | Tarifas solo en servidor. Mejor resultado público sin marca/enlace/condiciones identificativas; instantánea privada por sesión, caducidad de una hora y máximo ocho. Solo se incorpora a notas internas de una solicitud válida y de la misma sesión | Probado |
| A05 | Límite por IP comprobaba el contador antes de incrementarlo | Incremento y reinicio condicionales atómicos. Pruebas de límite, caducidad e IP real, sin confiar en X-Forwarded-For arbitrario | Probado |
| A06 | La copia rechazaba `nueva-web/`, pero aceptaba otras carpetas dentro del repositorio | Se rechaza todo el checkout como destino. La copia sigue siendo privada y requiere política de conservación/restauración | Probado |
| A07 | GitHub ejecutaba solo dos archivos de pruebas JavaScript | Ahora ejecuta los 35 tests Node, sintaxis de todo el JS propio y construcción/prueba del contenedor, además de Django | Probado localmente; GitHub lo ejecuta en la rama de desarrollo |
| A08 | Logo y vivienda de referencia sumaban 4.369.397 bytes; el inicio referenciaba 5.292.384 bytes de imágenes únicas | WebP sin pérdida, mismos tamaños, transparencia y píxeles; originales conservados. Inicio: 3.968.607 bytes, ahorro 1.323.777 bytes (25,01 %). Es tamaño referenciado, no transferencia efectiva ni puntuación Lighthouse | Probado |
| A09 | 23 páginas usaban la descripción genérica; título del formulario y calculadora de factura repetido | Descripciones específicas en herramientas/contacto y título distinto de calculadora. Quedan 16 genéricas para fase editorial; duplicado residual de acceso privado noindex es un alias de la demostración | Probado |

La construcción inicial en Docker se detuvo por la CA del proxy del entorno. Se ha resuelto aportando el almacén de confianza mediante un secreto opcional de BuildKit, solo durante la instalación; **no** deshabilitando TLS ni incorporando esa CA a la imagen. El build normal sigue usando la confianza del sistema. Se mantienen advertencias Django `security.W005` y `security.W021` (HSTS para subdominios/preload): deben decidirse con el inventario de dominios al lanzar, no activarse a ciegas para eliminar avisos.

### Plan de implementación y dependencias

| Fase / orden | Entrega verificable | Impacto comercial | Dependencias y cierre | Dificultad | Coste operativo |
|---|---|---|---|---|---|
| 1. Auditoría y correcciones | Esta tabla, inventario, parches, CI y prueba de contenedor | Alto: evita lanzar un servidor incompleto y protege datos | Revisión visual real de ordenador/tablet/móvil y CI remoto antes de aprobar publicación | Baja-media | Desarrollo y pruebas; sin servicios nuevos contratados |
| 2. Captación | Servidor persistente, asistente real, formularios, límites globales comunes, observabilidad sin contenido personal y entrega a CONTROL | Alto: solicitudes comerciales atendidas | Alojamiento/volumen, clave OpenAI válida, identidad y privacidad revisadas, SMTP/antivirus, primera prueba autorizada completa | Media-alta | Fijo de alojamiento + variable de IA/correo/archivos; importes pendientes |
| 3. ROMILUZ Mi Energía | Reutilizar área privada, autorización por instalación, equipos/documentos e integración Deye de lectura | Alto: fidelización y soporte | Cuenta/app Deye autorizada, una planta de prueba, contrato de API, región, unidades y frecuencia/cuotas verificadas; prueba con dos clientes y plantas ajenas denegadas | Alta | API/caché/históricos/servidor; condiciones Deye pendientes |
| 4. Herramientas energéticas | Completar entradas y solicitudes de solar, factura, recarga y backup sin reconstruir calculadoras | Alto: estudios mejor preparados | Precios y tarifas verificadas; revisión técnica del dimensionado y costes | Media | Bajo de cálculo; actualización de datos y documentos/IA si se usa |
| 5. Servicios recurrentes | Incidencias privadas, mantenimiento, ampliaciones y avisos consentidos | Medio-alto: recurrencia | Planes/precios aprobados, estados de trabajo y datos reales de instalaciones; sin citas o cobros automáticos | Media-alta | Atención técnica, avisos y conservación de archivos |
| 6. Crecimiento | Casos reales, contenidos locales útiles, metadatos, datos estructurados, afiliación y medición | Alto sostenido | Identidad pública validada, consentimiento para fotos/reseñas, acuerdos con proveedores y aprobación del lanzamiento | Media y continua | Contenido, medición y acuerdos; no se han presupuestado campañas |

**Regla de costes:** no hay precios mensuales inventados ni promesas de ahorro. Antes de contratar alojamiento, ampliar capacidad o activar una API de pago se verificará su precio, cuota y límite operativo. SQLite requiere disco persistente y una política de copias; no se trasladará a un entorno efímero sin resolver persistencia. Una futura migración de base se hará con copia, ensayo de restauración y autorización para producción.

**Deye — investigación inicial:** el [portal oficial](https://developer.deyecloud.com/) anuncia OpenAPI, gestión de aplicaciones y monitorización de consumo de API; [buenas prácticas](https://developer.deyecloud.com/best-practices). Su interfaz depende de JavaScript/autorización: el contrato completo y los permisos de una planta no se han validado en esta sesión. No se han inventado rutas, campos, límites ni credenciales. La primera implementación permitirá solo lectura, con acceso verificado en backend antes de consultar el proveedor, vínculo local usuario–instalación–planta, caché de frecuencia acordada y lecturas con fuente/unidad/hora. Valor no disponible será distinto de cero; histórico, lectura reciente, dato caducado y ausencia de comunicación se distinguirán. Las API de control/escritura quedarán excluidas. No hay aún adaptador ni prueba real con una planta Deye, Huawei o Victron.

**Bloqueos concretos:** OpenAI no tiene clave válida configurada y su conector rechazó las creaciones anteriores sin detalle; no se ha vuelto a intentar en esta auditoría. Faltan alojamiento persistente de la nueva web, cuenta operativa del personal, privacidad/identidad legal revisadas, SMTP y antivirus. Deye requiere credenciales y planta autorizada. Informa Energía necesita integración documentada. Faltan datos comerciales y acuerdos para ofertas, mantenimiento/afiliación, fichas de proyectos auténticos y sincronización Google/redes.

### Verificación y límites de esta fase

- Base anterior: 88 pruebas Django + 35 Node correctas. Después de los cambios: **95 Django + 35 Node correctas**, con siete regresiones nuevas; migraciones coherentes y ninguna migración de esquema añadida.
- Exportación local antes/después: 78 páginas con enlaces/recursos válidos; H1, ALT, nombres de botones, IDs y noindex comprobados. Los tokens y documentos privados no se exportan. Derivados de imagen comparados con los píxeles originales.
- Interacción del asistente repetida con DOM simulado a 1280/768/375 px: saludo, consentimiento, mensajes con servidor simulado, cuatro pasos, WhatsApp autorizado y reinicio correctos. No es una prueba de renderizado real.
- Contenedor construido y probado con `DEBUG=0`, usuario UID 10001, base temporal desechable, secretos ausentes, manifiesto de estáticos y rutas/estáticos 200. No se han abierto puertos ni publicado el contenedor. Helper repetible: `backend/scripts/check_container.py`.
- API limitada de CONTROL: estado activo y prueba `probe` con conexión a base, sin escritura de registros. Las pruebas de alta/duplicado/archivos se ejecutan con dobles o base temporal, no con clientes reales. No se han enviado correos, WhatsApp, facturas a proveedores ni datos de clientes.
- **Pendiente de entorno:** no hay herramienta de navegador/escritorio disponible. No se han obtenido capturas reales, puntuación Lighthouse, mediciones LCP/CLS/INP ni pruebas visuales de dispositivos. Las comprobaciones de DOM anteriores no sustituyen esa revisión. Tampoco se han certificado RGPD/WCAG, entrega SMTP, restauración final de producción, conversación IA real o lecturas Deye.
- Fuentes de seguridad: [OSV](https://osv.dev/vulnerability/GHSA-22hg-r758-rrw9), [Pillow en PyPI](https://pypi.org/project/Pillow/). No se han considerado los avisos alias como vulnerabilidades distintas ni realizado pruebas de explotación.

**Próximo trabajo recomendado:** cerrar el ensayo visual de la fase 1 y escoger alojamiento persistente de pruebas para la fase 2; mantener en paralelo la obtención de acceso oficial de Deye y autorización de una planta para Mi Energía. Publicar en el dominio requerirá autorización expresa. Los cambios importantes seguirán probándose antes de su publicación.

## Historial anterior

Código de servidor y demostración privada estática guardados. «Implementado» indica código comprobado; la recepción de solicitudes, los documentos privados y la IA requieren activar el servidor con sus servicios. La web del dominio actual no se ha sustituido.

| Requisito | Estado |
|---|---|
| Diseño de la web actual | Reconstruido desde estructura, estilos y recursos; pendiente comparación visual |
| Navegación, cinco servicios y URLs independientes | Implementado |
| Autoconsumo, batería/backup, aisladas, electricidad/domótica, recarga y camper/náutica | Contenido inicial y FAQs implementados, editables |
| Contacto dinámico y WhatsApp | Implementado; validación servidor y mensaje preparado |
| Registrar solicitudes y avisar por correo | Implementado; falta SMTP real, política revisada y prueba de entrega |
| Factura PDF/JPG/PNG opcional, privada | Implementado; requiere antivirus real y pruebas en alojamiento |
| Bandeja Nueva/En estudio/Contactado/Cerrada, exportación y eliminación | Implementado en panel privado |
| Gestión de proyectos, varias fotos, publicación/ocultación y orden | Implementado; faltan fichas y fotos seleccionadas por ROMILUZ |
| Filtros, ficha y CTA de proyectos | Implementado |
| Administración de servicios, FAQs, presentación, textos de financiación, carrusel y reseñas | Implementado; algunos textos secundarios de portada/pie siguen en plantillas |
| Blog con categorías, borradores, fecha programada y foto | Implementado; tres guías originales con secciones y enlaces a servicios. Sin editor visual avanzado |
| Tarifas y comparativa manual | Calculadora por periodos y oferta manual; tarifas verificadas administrables, pendientes de cargar |
| Lectura IA de factura y ofertas reales | Adaptador OpenAI implementado y probado con respuestas simuladas; clave, privacidad y antivirus pendientes. Sin ofertas ficticias |
| Condiciones y simulador de financiación | Calculadora orientativa con TIN y siete plazos de la captura aportada; comisiones, TAE, límites y condiciones finales pendientes. Puede sustituirse por una ficha completa verificada |
| Legal y privacidad | Borradores editables; falta titular/NIF/domicilio profesional y revisión |
| Redes sociales oficiales | Instagram y Facebook enlazados desde la referencia; LinkedIn pendiente de URL. Conexión automática de cuentas pendiente |
| Reseñas | Instantánea inicial y panel; importador de API oficial Google implementado y probado con respuestas simuladas. Falta autorización real y actualización en alojamiento |
| Acceso privado, roles y protección de archivos | Implementado con Django; faltan cuenta del propietario y alojamiento |
| Copias de datos y fotos, exportación | Comando privado implementado; pendiente política de conservación y prueba de restauración final |
| SEO, canónicas, sitemap, robots y redirecciones iniciales | Implementado; indexación bloqueada por defecto; falta inventario completo de URLs y Search Console |
| Experiencia de vivienda y energía | Vista fotográfica generada con ejemplo horario editable y modelo 3D opcional. Cálculos simulados, no lecturas reales. Pendiente revisión visual en navegador y datos de una vivienda concreta |
| Tienda de afiliación | Implementada con proveedores/enlaces aprobados; faltan acuerdos reales. Sincronización social pendiente |
| Dominio y publicación | Sin cambios, pendientes de solicitud cuando corresponda |

## Comprobaciones

38 pruebas de servidor, JavaScript válido, migraciones coherentes y recursos estáticos empaquetados. El correo usa un buzón de pruebas; los análisis de facturas se prueban con un escáner simulado o ausente. Ninguna factura de cliente se ha utilizado. No hay cuenta administrativa con contraseña predeterminada. No se ha arrancado un servidor público ni contratado infraestructura.

La siguiente validación debe hacerse en el alojamiento elegido con el propietario: navegación visual y móvil, creación/edición desde panel, factura real de prueba privada, aviso SMTP, backup/restauración y flujo completo antes de DNS.


Actualización del catálogo de marcas (14/11/2026):

- Inicio enlaza cada marca con su catálogo; el menú Servicios también ofrece acceso.
- 16 referencias con imágenes de productos, modelo/gama, capacidad, ficha y botón de consulta. Deye: inversor SG06 y baterías de 16 y 5,12 kWh nominales. Otras marcas muestran sus gamas reales sin atribuir equivalencias ni compatibilidades por asociación.
- Paneles: Jinko Solar, JA Solar, LONGi, Trina Solar, Canadian Solar y Astronergy (añadida por el propietario).
- Catálogo administrable: marca, tipo, orden, visibilidad y fotografía alternativa. Filtros por marca/tipo y consulta del modelo con datos precargados.
- Verificación: 43 pruebas Django correctas, sintaxis JavaScript correcta y 22 páginas de prueba con enlaces/recursos locales comprobados. No hubo revisión visual en navegador: la infraestructura disponible no permite abrirlo.
- La demostración conserva acceso privado y el envío desactivado. No se cambia el dominio de producción.


Selección visual de marcas: los desplegables del catálogo se han sustituido por once tarjetas con logotipo y nombre. Pulsar una marca muestra sus equipos y lleva al bloque de resultados; el acceso «Todas las marcas» permite volver al conjunto. Los tipos también se eligen mediante botones. Inicio usa los mismos logotipos. Comprobados enlaces, archivos locales, filtrado por logotipo/tipo, selección activa, apertura con Ctrl y navegación Atrás; 43 pruebas Django correctas. Sigue pendiente la revisión visual en navegador por falta de esa infraestructura.


15/11/2026 — Vivienda conectada con catálogo y muestra de suministro:

- Nuevo punto «Inversor» y referencias por categoría al pulsar placas, inversor o batería. Cada bloque enlaza a las fichas y al catálogo filtrado. Las referencias comerciales no se usan para dimensionar ni modificar la simulación.
- Dieciséis fichas individuales con imagen y opciones de consulta «Solo suministro» y «Con instalación ROMILUZ». La modalidad se conserva en el formulario sin admitir textos arbitrarios de URL.
- Muestra «Compra online con entrega a domicilio» desactivada: pendiente de decidir modalidad comercial y confirmar acuerdo con proveedor. Sin pagos ni pedidos.
- Verificación: 46 pruebas Django y 14 pruebas JavaScript correctas; 38 páginas estáticas con enlaces y recursos locales comprobados. Revisión visual en navegador pendiente por falta de infraestructura. Se mantiene la prueba privada y el dominio de producción intacto.


15/11/2026 — Financiación con importe y desplegable de plazo:

- TIN 8,95 % y opciones de 60/96/120/144/180/240/300 meses según la captura de ROMILUZ. Cuota automática y equivalencia en años, intereses y total estimado.
- Comparación de los siete plazos, pagos anuales y cuadro de amortización mensual. Última cuota ajustada para cerrar el capital, sin comisiones desconocidas inventadas.
- La captura no documenta comisiones, seguros, otros gastos ni límites: se mantiene una estimación parcial y no se presenta una TAE de oferta. Ninguna conexión al portal Pontio ni solicitudes de crédito.
- 48 pruebas Django y 19 JavaScript correctas; interacción comprobada con DOM simulado y 38 páginas exportadas con enlaces/recursos locales comprobados. Revisión visual en navegador pendiente.


16/11/2026 — Electricidad, domótica y automatización:

- «Instalaciones eléctricas y domótica» en Inicio, menú Servicios y página existente. Se conserva la URL para mantener los enlaces.
- Seis bloques con ejemplos: motores de puertas/persianas, iluminación, piscina/riego, cámaras con detección inteligente según equipo, cerraduras/accesos y WiFi.
- Rutinas ilustrativas, vista de ejemplo en un móvil, cinco preguntas frecuentes nuevas y consultas que precargan la necesidad. No se conectan equipos ni cuentas de terceros.
- Migración de textos predeterminados que conserva campos personalizados; cuerpo y FAQs siguen administrables. Los bloques específicos se editan en el JSON del repositorio.
- 48 pruebas Django y 38 páginas exportadas comprobadas, incluidas las seis consultas y la conservación de ediciones. Revisión visual en navegador pendiente por falta de infraestructura. Se mantienen los permisos privados de la prueba.


16/11/2026 — Animaciones de domótica:

- El móvil ilustrativo controla una vivienda dibujada: puerta corredera, persiana, iluminación exterior, piscina, riego, detección de persona de ejemplo, acceso y WiFi.
- Las tarjetas abren su demostración. Acciones combinables, detección repetible, reinicio y movimiento reducido. Escena visible al usar los controles en móvil.
- Demostraciones locales, identificadas como simulaciones: no hay cámaras conectadas, análisis de imágenes, IA real ni apertura de dispositivos físicos.
- 48 pruebas Django y 23 JavaScript correctas, interacción comprobada con DOM simulado y revisión de dos estados del SVG. Enlaces y recursos locales de 38 páginas exportadas comprobados. Pendiente revisión de la página en navegador real.


16/11/2026 — Vista realista de la demostración de domótica:

- La vivienda dibujada se sustituye por una vista de aspecto fotográfico generada, identificada como ejemplo. Tres imágenes alineadas en WebP, aproximadamente 1 MB en total.
- La puerta de paso abre y cierra su hoja. La persiana y el toldo tienen controles propios para bajar/subir y desplegar/recoger. Continúan la puerta corredera, luces, piscina y riego.
- Cámara y cobertura WiFi se retiran del móvil y de las animaciones; permanece la información de esos servicios. Rutina de noche con luces, persiana y toldo, sin mover las puertas.
- 48 pruebas Django y 23 JavaScript correctas; interacción y capas comprobadas. Revisión visual de las transiciones en navegador real pendiente. No se conectan equipos ni se modifica el dominio de producción.


16/11/2026 — Corrección de dos detalles visuales:

- Puerta de paso y persiana recortan sus propias capas antes de girar o desplazarse; ya no se reutilizan zonas de fachada o foco fuera del marco.
- Ventana con cortinas en una capa fija bajo la persiana, con imagen generada específica. No se cambian toldo, jardín, piscina, riego ni lógica de los controles.
- Comprobados los recortes, la imagen y las referencias locales de las páginas exportadas. Pendiente confirmar las transiciones en navegador real, sin infraestructura disponible para esa revisión.


16/11/2026 — Cámara de ejemplo y correcciones de acceso:

- Cámara pulsable junto a la ventana, giro leve, piloto rojo y aviso de «Detección IA simulada»; control sincronizado en el móvil. Sin IA real ni cámaras conectadas.
- Los dos focos interiores de la entrada se iluminan cuando se activa el control de luces y se ve el acceso abierto.
- Puerta de paso con fondo dedicado sin otra hoja abierta; la máscara de luces excluye las puertas, ventana y toldo para evitar mezclar estados.
- 48 pruebas Django y 24 JavaScript correctas, interacción comprobada con DOM simulado y geometría de máscara verificada. Pendiente revisar transiciones en un navegador real.

16/11/2026 — Ampliación de equipos y aviso de cámara:

- 33 referencias con fotografías de fabricantes y ficha de procedencia por producto. Se añade el logotipo oficial HinaESS y sus baterías PowerGem (5,12 kWh), Plus (14,3 kWh) y Max (16,076 kWh según tabla técnica). Desde el catálogo se enlaza PowerGem para consultas sobre Deye; la lista de marcas compatibles del fabricante no sustituye la comprobación de modelo, firmware y configuración.
- Growatt: HOPE 16.0LM-A1, HOPE 5.0L/LW-B1, AXE LV, SPE 8000–12000 ES, SPF 3000–5000 ES/ES LITE y SPM 2500–6000TL-HU/HU2. Solis: batería modular SolisStorage FlexHome-L, 5–40 kWh en módulos de 5 kWh. Versiones y disponibilidad por confirmar en cada propuesta.
- Victron: Quattro, Inverter Smart, SmartSolar MPPT 100/30 y 100/50, Orion-Tr Smart aislado, Orion XS, Lynx Distributor y ArgoFET. Nuevos filtros de reguladores, cargadores DC-DC y distribución. Los cargadores abren consultas de camper/náutica; las fichas de accesorios no se presentan como batería en la vivienda simulada.
- Pulsar la cámara muestra «Detección humana por IA» y «Ejemplo simulado». No analiza personas ni imágenes reales.
- 52 pruebas Django y 24 pruebas JavaScript correctas. Imágenes verificadas y revisadas en un mosaico local. Revisión visual interactiva en navegador pendiente por falta de la infraestructura de escritorio compatible. Demostración privada; sin cambios en el dominio actual.

18/11/2026 — Panel de montaje habitual confirmado por ROMILUZ:

- El propietario aporta la referencia ENF https://es.enfsolar.com/pv/panel-datasheet/crystalline/58760 como la gama que monta normalmente. Se añade Astronergy ASTRO N5 CHSM72N(DG)/F-BH, 585–605 Wp, con su fotografía de producto y acceso a la ficha aportada. El catálogo queda en 34 referencias, siete de paneles.
- Contrastados modelo, gama, TOPCon de tipo N, construcción bifacial de doble vidrio, eficiencia máxima del 23,4 % y dimensiones 2278 × 1134 × 30 mm con el PDF del fabricante enlazado por ENF: https://cdn.enfsolar.com/z/pp/2025/8/kjwp2osy2se9c0/585605astro-n5-chsm72ndgf-bh-2278x1134x30-en-20250819.pdf (consulta 18/11/2026).
- ENF incluye también columnas antiguas de 560–580 Wp, pero el PDF enlazado corresponde a 585/590/595/600/605 Wp. Se utiliza esta gama sin elegir una potencia concreta no confirmada por el propietario.
- ENF marca la gama como descatalogada. Se atribuye expresamente esa indicación a ENF y se pide confirmar disponibilidad y referencia por propuesta; no se afirma stock ni fabricación vigente.

18/11/2026 — Confirmación de potencia habitual y plataformas de domótica:

- ROMILUZ precisa que normalmente monta 595 Wp y, en ocasiones, 590 Wp. La ficha lo indica expresamente; eficiencia STC del 23,0 % y 22,8 % respectivamente, según el PDF. Se conserva 585–605 Wp como rango de la gama. La migración 0009 actualiza únicamente los campos iniciales sin modificar textos personalizados.
- Domótica: se muestran Tuya Smart y Smart Life como aplicaciones con las que trabaja ROMILUZ, y EZVIZ como marca de cámaras de seguridad confirmada por el propietario. Nuevo bloque explicativo y actualización de la tarjeta de videovigilancia. No se atribuye compatibilidad universal entre las plataformas ni se representa el ejemplo interactivo como su interfaz real.

18/11/2026 — Logotipos de domótica:

- Se sustituyen los iconos genéricos de las tarjetas Tuya Smart, Smart Life y EZVIZ por los iconos oficiales de sus aplicaciones y el logotipo de color de EZVIZ. La tarjeta de cámaras también utiliza el logotipo de EZVIZ.
- Recursos servidos desde la propia web, sin depender de enlaces temporales. Origen y fecha registrados en assets/brands/SOURCES.json. Se mantienen los nombres, el contenido y el funcionamiento de la demostración.
- Comprobación de archivos y exportación con enlaces y recursos locales. Revisión visual de la página en navegador pendiente por falta de la infraestructura compatible.

18/11/2026 — LuxPowerTek SNA 6000 WPV:

- El propietario confirma que ROMILUZ trabaja con LuxPowerTek SNA 6000 WPV de 6 kW. Se añade la marca con su logotipo oficial y una ficha de consulta con imagen de la familia SNA publicada por el fabricante. Aparece en las marcas de inicio y en el catálogo filtrable por logotipo. El catálogo queda en 35 referencias y 13 marcas.
- Datos contrastados con la ficha oficial de la familia SNA 3–6K: 6 kW monofásicos, batería nominal de 48 V y dos MPPT. Referencia: https://luxpowertek.com/off-grid-inverter-sna-3-6k/ y https://luxpowertek.com/wp-content/uploads/2026/10/SNA-3-6K-Datasheet20260729.pdf (consulta 18/11/2026). El nombre comercial exacto WPV lo confirma ROMILUZ.
- Las ediciones oficiales consultadas tienen límites fotovoltaicos distintos; no se atribuyen al modelo WPV valores de entrada FV, grado IP o capacidad de vertido sin verificar su versión concreta. La compatibilidad se confirma por proyecto.

18/11/2026 — Puntos de recarga V2C, ORBIS y Growatt:

- Se interpreta la marca dictada «V12» como V2C por sus modelos Trydan y Trydan Pro, confirmados en las páginas oficiales. Cuatro referencias: Trydan y Trydan Pro, cada uno en 7,4 kW monofásicos y 22 kW trifásicos. Fotos y logotipo oficiales, sin atribuir opciones de protección o accesorios a todas las referencias.
- ORBIS VIARIS se representa con la gama UNI: versiones monofásicas de 7,4 kW y trifásicas de 22 kW documentadas en https://www.orbisitalia.it/viaris-uni-230v/ y https://www.orbisitalia.it/viaris-uni-3x230-400v/. La referencia concreta y configuración se seleccionan por proyecto; no se afirma que ROMILUZ monte todas las variantes. Fuente oficial alternativa porque orbis.es no entregó contenido legible. Logotipo e imagen de ORBIS Italia.
- Growatt: THOR 07AS-S/P/SE/PE, 7 kW monofásicos según ficha oficial (no se redondea a 7,4 kW), y THOR 11/22AS-S/P/SE/PE en 11/22 kW trifásicos. Fichas 202604 y fotografías del fabricante; los sufijos de conexión y accesorios se confirman por versión.
- Nuevo tipo administrable «Punto de recarga», marcas V2C y ORBIS y grupo de marcas de recarga que incluye Growatt sin duplicar su registro. Filtro de catálogo, entrada desde el servicio y enlaces desde el coche de la vivienda interactiva. Consultas con servicio y necesidad de recarga precargados. Los equipos no modifican los cálculos de la simulación.
- Catálogo: 42 referencias, siete de recarga, 15 marcas. Se conserva suministro por consulta y compra online desactivada. Potencia efectiva condicionada por vehículo, suministro e instalación. No se garantizan compatibilidades universales con inversores, baterías o apps.
- Verificación de esta ampliación: 56 pruebas Django y 24 JavaScript correctas, filtrado estático comprobado y 64 páginas exportadas con enlaces y recursos locales válidos. Fotos y logotipos revisados como archivos locales. Revisión visual interactiva en navegador pendiente por falta de infraestructura compatible. Se mantiene la audiencia privada y el dominio actual sin cambios.

18/11/2026 — Baterías Dyness:

- Se incorpora la marca Dyness, confirmada por ROMILUZ, con el logotipo oficial y tres referencias: PowerBrick Plus (16,08 kWh nominales), DL5.0F (5,12 kWh nominales) y PowerBox G3 (10,24 kWh nominales por módulo). Se utiliza kWh para energía almacenada, con las capacidades exactas publicadas por Dyness.
- Modelos, química LFP, capacidad y fotografías comprobados en sus páginas oficiales: https://www.dyness.com/powerbrick-plus-low-voltage-storage-batteries-for-household-use, https://www.dyness.com/dl5-0f-low-voltage-storage-batteries-household-use y https://www.dyness.com/powerbox-g3-low-voltage-residential-battery (consulta 18/11/2026). Compatibilidad, versión y ampliación se confirman por proyecto.
- La marca aparece en inicio y en el selector por logotipo. Fichas con fotos locales y consultas precargadas como batería. Catálogo: 45 referencias y 16 marcas. Se mantiene la prueba privada, sin cambios en el dominio actual.
- Verificación: 12 pruebas de catálogo correctas, 67 páginas exportadas con enlaces y recursos locales válidos, tres fichas y consultas de batería comprobadas. Fotografías y logotipo revisados como archivos locales. Revisión visual de la página en navegador pendiente por falta de infraestructura compatible.

18/11/2026 — Tarjetas de reseñas y prioridades de visibilidad:

- Cada tarjeta de reseña del inicio es un enlace nativo completo, accesible por teclado, con foco visible y apertura en otra pestaña. Se conserva el botón general «Ver reseñas» y se utiliza el enlace editable del perfil de Google.
- Las nueve opiniones de la instantánea no incluyen el enlace individual de Compartir reseña: su fuente era la web actual. Se ha comprobado de nuevo esa web y solo publica un enlace general a Google. Mientras falten los enlaces individuales, las tarjetas abren la ficha de Google y dicen «Ver reseñas en Google»; no se afirma que abran una opinión concreta.
- Nuevo campo administrable «Enlace individual de la reseña en Google», con validación HTTPS y dominios Google. Cuando se informa, la tarjeta abre ese destino y dice «Ver esta reseña en Google». El importador de Business Profile conserva los enlaces individuales introducidos manualmente; la respuesta actual de esa API no aporta un enlace individual verificado. Se han pedido los enlaces de Compartir reseña al propietario.
- Comparación pública de contenido: Holaluz (https://www.holaluz.com/placas-solares/) destaca oferta/simulador y explicaciones; Samara (https://samara.energy/) proceso, opiniones y financiación; SotySolar (https://sotysolar.es/placas-solares) guía extensa de precios, trámites y dudas. Consulta 18/11/2026; no es una auditoría visual ni una medición de posiciones o tráfico.
- Prioridad propuesta para ROMILUZ: publicar tres casos propios con fotos y datos medidos; conectarlos con la vivienda interactiva; preparar contenido útil para Conil y la provincia de Cádiz y preguntas reales de presupuestos; reforzar la ficha de Google y enlazar desde redes. No crear páginas municipales repetidas ni resultados, ahorros o garantías inventados.
- El inicio exportado tiene un H1 y meta noindex,nofollow; no incluye datos estructurados de negocio. La prueba privada debe seguir sin indexarse. Antes de publicar en el dominio: verificar canónicas, sitemap y redirecciones; completar identidad y datos de negocio para marcado adecuado; dar de alta Search Console y medir consultas/solicitudes. Las reseñas propias no justifican prometer estrellas enriquecidas ni el primer puesto en Google.
- La guía oficial de Google prioriza contenido útil, fiabilidad, buena experiencia y promoción: https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=es y https://developers.google.com/search/docs/fundamentals/creating-helpful-content?hl=es. Añadir palabras por cantidad no garantiza posicionamiento.
- La página pública de Google Maps consultada no devolvió los autores ni enlaces individuales de las opiniones; no se generaron enlaces a partir de identificadores supuestos. Se mantiene pendiente recibir los enlaces reales de Compartir reseña.
- Verificación: 60 pruebas Django correctas, migraciones coherentes y 67 páginas exportadas con enlaces y recursos locales válidos. Nueve tarjetas con enlace HTTPS a Google, etiquetas accesibles, destino en otra pestaña y sin enlaces anidados. Noindex y acceso privado conservados. Revisión visual interactiva en navegador pendiente por falta de infraestructura compatible.

18/11/2026 — Contador en monolito y lecturas sobre los recorridos:

- La vivienda ilustrativa incorpora un monolito de acometida con contador junto al árbol de la esquina inferior izquierda. Recurso fotográfico generado para la simulación, con transparencia, conservado como asset WEBP de unos 216 KiB; el original generado permanece en el espacio de trabajo. No representa un contador conectado ni un producto comercial.
- Recorrido azul desde el punto del contador al inversor, con tramos rectos y ángulos de 90°. Se reordenan también los tramos de placas, vivienda y coche para dejar sitio a sus lecturas. Las etiquetas principales quedan con su borde inferior seis píxeles por encima del tramo horizontal correspondiente y alejadas de sus ramales verticales.
- Lecturas calculadas por el modelo: en la hora inicial, 3,71 kW solares, 0,52 kW de vivienda y 2,3 kW de coche. Se conservan actualización por hora, escenarios y parámetros configurables, batería y estados de red. Se mantienen los avisos de datos simulados.
- La conexión azul queda atenuada, estática y sin flecha cuando no hay intercambio. Al importar, la flecha apunta al inversor; al exportar, al contador. Durante el corte se oculta el recorrido de red. Pausa de recorridos y movimiento reducido conservados.
- Nueva hoja energy-layout.css y versiones de recursos para evitar cachés anteriores. En móvil se muestran las lecturas en la propia representación; los botones mantienen sus nombres accesibles y se redistribuyen para dejar sitio a los valores.
- Verificación: 14 pruebas JavaScript de energía correctas y comprobación del renderizador con DOM simulado para valores iniciales, conexión sin intercambio, exportación, inyección cero, importación y corte. Cinco rutas ortogonales y cajas de valores sin solaparse en geometría estática para 320/375/500/750/751/1000/1280 px. Composiciones SVG estáticas revisadas a 1000 y 375 px con los recursos y la fuente del sitio; no son capturas de navegador. 67 páginas exportadas con enlaces/recursos locales válidos. Revisión visual interactiva en navegador pendiente por falta de infraestructura compatible.

18/11/2026 — Ocho funciones de estudio, atención y proveedores:

- Nuevo centro `/herramientas`, enlazado desde inicio y servicios. Accesos por objetivo: ahorrar, respaldo y recarga. Se conservan vivienda interactiva, financiación, catálogo, reseñas y fuentes anteriores.
- Ahorro solar: referencias PVGIS 5.3 comprobadas para Conil, Cádiz, Jerez y Chiclana (sur, 30°, pérdidas 14 %, ubicación urbana aproximada). Comparación mensual con/sin batería, consumo uniforme entre meses, uso directo editable, reserva de batería y eficiencia. Dimensionado por equivalencia anual de paneles Astronergy de 595 Wp. Amortización simple solo al introducir presupuesto solar y, si corresponde, coste de batería; no se inventa inversión ROMILUZ ni se garantiza producción/ahorro. No incluye potencia, cuotas, degradación, mantenimiento o financiación.
- Factura: entrada manual por periodos y comparación contra tarifas administrables con fuente y vigencia; también admite una oferta de precio único introducida expresamente por el usuario. Solo compara bases de impuestos iguales y muestra diferencias cuando el usuario confirma conceptos comparables. Motor de lectura opcional OpenAI con esquema estricto, datos desconocidos nulos, sin guardar factura en la aplicación y sin acciones decididas por el modelo; requiere confirmación de campos antes de comparar. No cambia contratos ni comercializadora.
- Acceso OpenAI: el usuario ha autorizado crear una clave nueva. Sigue pendiente recibir la selección de organización/proyecto del formulario seguro y confirmar el destino local antes de crear/escribir la clave. No se ha creado una clave ni realizado una llamada real de análisis. La función queda apagada por defecto; además de clave/configuración necesita antivirus y política de privacidad revisada para el tratamiento con el proveedor.
- Cubierta: ancho/largo de una o dos superficies iguales, margen, separación y comparación vertical/horizontal. Esquema SVG y potencia calculada con dimensiones de la ficha Astronergy. No comprueba estructura, sombras, pasillos, obstáculos, inclinación de filas o normativa y no es un plano de ejecución.
- Área privada: cuentas Django sin contraseñas predeterminadas, instalaciones asignadas por cliente, fases, fechas, actualizaciones, fotos, facturas, garantías, manuales y próxima revisión. Descarga protegida por propietario/permisos y respuestas privadas sin caché; notas internas de solicitudes no se publican. Referencia opcional a ROMILUZ CONTROL, sin sincronización ni exposición de ese sistema mientras no haya una integración definida.
- Recarga: vehículo y límite AC indicados por el usuario, suministro, potencia disponible, distancia, fotovoltaica y obra especial. Referencias V2C, ORBIS y Growatt existentes, con selección de variante para las gamas. Límite por coche/suministro/cargador y rechazo de combinación monofásica/trifásica incompatible. Presupuesto orientativo solo con precios vigentes publicados para la referencia concreta; obras especiales y familias sin SKU quedan para estudio. No hay precios comerciales preestablecidos sin datos de ROMILUZ.
- Backup: carga inicial, reserva, eficiencia, potencia de inversor y consumos medios seleccionables/editables. Autonomía por energía disponible y potencia; contempla cero carga/consumo y sobrecarga. Distingue uso habitual/nocturno y respaldo; no promete funcionamiento en apagón sin instalación compatible ni verifica arranques.
- Diagnóstico: marca, modelo, error, síntomas y hasta tres fotos privadas para organizar asistencia. Genera solicitud interna, referencia y aviso mínimo por el canal de correo existente cuando esté configurado. Sin diagnóstico técnico automático ni citas confirmadas. Solicitudes/archivos conservan los requisitos existentes de privacidad y escáner.
- Afiliación: proveedores, dominios admitidos, acuerdos, enlaces y vigencia administrables. La compra se realiza en el proveedor; pago, envío y devoluciones se explican. Enlaces con rel sponsored/nofollow. Las fichas de producto muestran ofertas solo si están aprobadas y vigentes. No se han inventado acuerdos ni publicado enlaces de comisión sin confirmar.
- Las calculadoras funcionan en la demostración estática con los mismos modelos matemáticos. El área de clientes se muestra con una demostración sin datos y acceso desactivado; las peticiones, archivos y lectura IA requieren ejecutar el servidor Django configurado, no GitHub Pages ni la exportación estática. No se ha activado indexación, cambiado el dominio ni publicado documentos de clientes.
- Exportador reproducible en `backend/scripts/export_preview.py --output <directorio>`: base temporal limpia, sin clientes/documentos privados, formularios de recepción/acceso desactivados y cálculos locales en la prueba. El código de servidor permanece portable para su futuro alojamiento.

- Referencia de inversión solar administrable (`SolarPricing`): base, panel instalado, batería, IVA, rango de paneles, condiciones y vigencia. Solo se aplica si el visitante lo elige y existe una referencia vigente; también permite introducir su propio presupuesto. Sin precios precargados.
- Verificación de esta entrega: 75 pruebas Django y 31 pruebas JavaScript correctas; migraciones aplicadas y coherentes. Exportación de 78 páginas con enlaces y recursos comprobados. Formularios de cálculo comprobados con DOM simulado; pendiente revisión visual en navegador real por falta de infraestructura compatible.


18/11/2026 — Movimiento al recorrer el inicio:

- Entradas suaves desde izquierda/derecha en servicios, herramientas, vivienda y financiación; aparición escalonada de marcas, ventajas y guías. Cada elemento entra una vez al llegar al área visible; no se vuelve a ocultar al subir.
- Fotografía y texto de portada con desplazamiento leve ligado al scroll. Distancia menor en móvil; el botón de pausa del carrusel también detiene ese desplazamiento. Se conserva el intervalo de veinte segundos.
- Mejora local en CSS/JavaScript, sin API ni envío de datos. Solo en Inicio. El contenido original y los enlaces están presentes en HTML y son visibles sin JavaScript o sin soporte del navegador. Reducción de movimiento e impresión muestran todo sin efecto.
- Foco por teclado revela de inmediato el bloque; saltos de ancla y restauración de historial conservan el acceso al contenido. Scroll pasivo y una actualización por fotograma, con lecturas de geometría agrupadas al iniciar.
- Verificados módulo/sintaxis y comportamiento con DOM simulado (entradas, foco, móvil, pausa, movimiento reducido, ausencia de soporte, anclas y limpieza). Exportadas 78 páginas con enlaces y recursos válidos; efectos limitados al inicio, un H1 y noindex conservados. No hubo comprobación visual en navegador real por falta de infraestructura compatible.


19/11/2026 — Asistente virtual: interfaz, servidor y recepción en CONTROL

- Requisito aportado en «Texto pegado.txt»: saludo discreto + chat al pulsar, menú de servicios, IA real, solicitudes, adjuntos, WhatsApp y CONTROL. Botón y saludo adaptados a la identidad ROMILUZ, cierre por visita, teclado, móvil y movimiento reducido. No aparece en el área privada de clientes.
- Conversación implementada con Responses de OpenAI, conocimiento público leído en cada consulta, consentimiento explícito, JSON estricto y sin herramientas de lectura o escritura privadas. Clave exclusivamente en servidor, límites por IP, turno, conversación y día, redacción de identificadores habituales, retención temporal y limpieza programable. No se ha creado la clave OpenAI ni realizado una conversación real; la autorización para crearla está dada, pero sigue pendiente la selección del formulario seguro y la confirmación de destino.
- Captación por pasos, revisión de resumen, consentimiento de privacidad y autorización independiente a CONTROL. Nombre/teléfono y archivos fuera del modelo. Recepción reutiliza Lead, antivirus y administración; adjuntos protegidos para personal autorizado. Fecha solicitada como preferencia, sin citas ni presupuestos confirmados. WhatsApp con texto revisable y autorización antes de abrirlo.
- Receptor exclusivo `romiluz-web-intake` desplegado en el proyecto Supabase existente de CONTROL. Reutiliza su función real de auditoría/idempotencia, fija la empresa y solo permite altas de clientes potenciales en estado new y referencias a documentos privados. No permite lecturas ni modificaciones generales. Credencial independiente preparada fuera de Git; comprobación real de autenticación, probe sin escritura y rechazo de lectura correctas. Ninguna alta de prueba en la aplicación real.
- Adjuntos conservados en el almacenamiento privado de la web y referenciados en CONTROL; abrirlos requiere iniciar sesión en el panel de la web con permiso, no se exponen públicamente. Solicitudes fallidas pendientes para reintento idempotente mediante comando de mantenimiento.
- La prueba privada muestra el diseño y los pasos, con IA/recepción desactivadas y aviso claro. Para activación real faltan clave de OpenAI, alojamiento persistente de Django, configuración de sesión/HTTPS, cuenta del personal, privacidad revisada y antivirus para archivos. SMTP y tarea de mantenimiento deben configurarse en ese alojamiento. No se ha modificado el dominio actual.
- Verificación: 88 pruebas Django, 35 JavaScript y comprobación del widget con DOM simulado a 1280/375 px (consentimiento, apertura, mensajes con servidor simulado, cuatro pasos, WhatsApp y reinicio). 78 páginas exportadas y enlaces comprobados. Revisión visual en navegador real pendiente porque no está disponible la herramienta de escritorio; tampoco se ha realizado una llamada real a OpenAI.

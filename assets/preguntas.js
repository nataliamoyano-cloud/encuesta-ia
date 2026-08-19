/* =============================================================
   ENCUESTA "USO DE LA IA" - ARCO CONSULTORES
   -------------------------------------------------------------
   ESTE ES EL UNICO ARCHIVO QUE HAY QUE EDITAR PARA CAMBIAR
   TEXTOS, OPCIONES O PREGUNTAS. No hace falta tocar app.js.

   Tipos de pregunta disponibles:
     'texto'    -> respuesta corta (una linea)
     'unica'    -> seleccionar una sola opcion
     'multiple' -> seleccionar varias (usa maximo: N para limitar)

   Propiedades de cada pregunta:
     id          -> nombre de la columna en Google Sheets (no repetir)
     numero      -> lo que se muestra al usuario ("01", "05"...)
     bloque      -> titulo pequeno encima de la pregunta
     texto       -> el enunciado
     ayuda       -> linea gris debajo del enunciado (opcional)
     obligatoria -> true / false
     opciones    -> lista de textos, o {texto, otro:true} para
                    habilitar el campo "Otra: cual?"
     mostrarSi   -> funcion que recibe las respuestas y devuelve
                    true/false. Sirve para preguntas condicionales.
   ============================================================= */

const ACTIVIDADES_SOSTENIBILIDAD = [
  'Buscar y resumir información.',
  'Generar ideas, propuestas o contenidos (textos, presentaciones, imágenes).',
  'Elaborar informes o documentos técnicos.',
  'Analizar y procesar datos.',
  'Automatizar tareas operativas o repetitivas.',
  'Atender clientes o grupos de interés.',
  'Apoyar procesos de selección y gestión del talento humano.',
  'Apoyar la toma de decisiones.',
  { texto: 'Otra', otro: true }
];

/* Respuestas de la P06 que indican que la organización YA usa IA
   (o la está probando) -> se muestra la P07 en presente.
   Cualquier otra respuesta -> se muestra la P07 en condicional. */
const P06_USA_IA = [
  'Sí, con políticas y herramientas aprobadas.',
  'Sí, pero aún no existen lineamientos formales.',
  'Sí, únicamente para algunas áreas o actividades.',
  'Se encuentra en etapa de evaluación o prueba.'
];

const AUTORIZA = 'Autorizo a ARCO Consultores el tratamiento de mis datos personales de acuerdo con su Política de Tratamiento de Datos, con el fin de recibir los resultados del estudio y, de ser el caso, ser contactado(a) comercialmente.';
const NO_AUTORIZA = 'No autorizo.';

/* Si el encuestado NO autoriza el tratamiento de datos, se omiten
   las preguntas 01 a 04 (datos personales) y la encuesta continúa
   de forma anónima. Ponga esta constante en false si prefiere
   pedir los datos de contacto en todos los casos. */
const OMITIR_DATOS_SIN_AUTORIZACION = true;

const pidePersonales = (r) =>
  !OMITIR_DATOS_SIN_AUTORIZACION || r.consentimiento === AUTORIZA;

const PREGUNTAS = [
  {
    id: 'consentimiento',
    numero: '00',
    bloque: 'Autorización de tratamiento de datos',
    texto: '¿Nos autoriza el tratamiento de sus datos personales?',
    ayuda: 'Selección única · obligatoria.',
    tipo: 'unica',
    obligatoria: true,
    opciones: [AUTORIZA, NO_AUTORIZA]
  },
  {
    id: 'nombre',
    numero: '01',
    bloque: 'Sus datos',
    texto: 'Nombre completo',
    tipo: 'texto',
    marcador: 'Ej. Ana Martínez',
    obligatoria: true,
    dependeDe: 'consentimiento',
    mostrarSi: pidePersonales
  },
  {
    id: 'correo',
    numero: '02',
    bloque: 'Sus datos',
    texto: 'Correo electrónico',
    ayuda: 'A este correo le enviaremos los resultados del estudio.',
    tipo: 'texto',
    formato: 'correo',
    marcador: 'nombre@empresa.com',
    obligatoria: true,
    dependeDe: 'consentimiento',
    mostrarSi: pidePersonales
  },
  {
    id: 'empresa',
    numero: '03',
    bloque: 'Sus datos',
    texto: 'Empresa u organización',
    tipo: 'texto',
    marcador: 'Nombre de su organización',
    obligatoria: true,
    dependeDe: 'consentimiento',
    mostrarSi: pidePersonales
  },
  {
    id: 'cargo',
    numero: '04',
    bloque: 'Sus datos',
    texto: 'Cargo',
    tipo: 'texto',
    marcador: 'Ej. Gerente de Sostenibilidad',
    obligatoria: true,
    dependeDe: 'consentimiento',
    mostrarSi: pidePersonales
  },
  {
    id: 'sector',
    numero: '05',
    bloque: 'Su organización',
    texto: '¿A qué sector pertenece su organización?',
    ayuda: 'Selección única.',
    tipo: 'unica',
    obligatoria: true,
    opciones: [
      'Agropecuario y alimentos',
      'Industria y manufactura',
      'Energía, minería o servicios públicos',
      'Comercio y bienes de consumo',
      'Financiero y asegurador',
      'Tecnología y telecomunicaciones',
      'Salud',
      'Educación',
      'Servicios profesionales o consultoría',
      'Sector público',
      { texto: 'Otro', otro: true }
    ]
  },
  {
    id: 'permite_ia',
    numero: '06',
    bloque: 'Uso de la inteligencia artificial',
    texto: '¿Actualmente su organización permite el uso de herramientas de inteligencia artificial en sostenibilidad y otras áreas?',
    ayuda: 'Selección única.',
    tipo: 'unica',
    obligatoria: true,
    opciones: [
      'Sí, con políticas y herramientas aprobadas.',
      'Sí, pero aún no existen lineamientos formales.',
      'Sí, únicamente para algunas áreas o actividades.',
      'Se encuentra en etapa de evaluación o prueba.',
      'No se permite.',
      'No tengo conocimiento.'
    ]
  },
  {
    id: 'actividades_uso_actual',
    numero: '07',
    bloque: 'Uso de la inteligencia artificial',
    texto: '¿En cuáles de las siguientes actividades relacionadas con sostenibilidad utiliza actualmente su organización herramientas de inteligencia artificial?',
    ayuda: 'Seleccione máximo tres opciones.',
    tipo: 'multiple',
    maximo: 3,
    obligatoria: true,
    opciones: ACTIVIDADES_SOSTENIBILIDAD,
    dependeDe: 'permite_ia',
    mostrarSi: (r) => P06_USA_IA.includes(r.permite_ia)
  },
  {
    id: 'actividades_dispuesto',
    numero: '07',
    bloque: 'Uso de la inteligencia artificial',
    texto: 'Si su organización permitiera el uso de inteligencia artificial, ¿en cuáles de las siguientes actividades relacionadas con sostenibilidad estaría dispuesto(a) a utilizarla?',
    ayuda: 'Seleccione máximo tres opciones.',
    tipo: 'multiple',
    maximo: 3,
    obligatoria: true,
    opciones: ACTIVIDADES_SOSTENIBILIDAD,
    dependeDe: 'permite_ia',
    mostrarSi: (r) => !!r.permite_ia && !P06_USA_IA.includes(r.permite_ia)
  },
  {
    id: 'usos_no_permitidos',
    numero: '08',
    bloque: 'Los límites',
    texto: '¿Cuáles usos de la inteligencia artificial no estaría dispuesto(a) a permitir bajo ninguna circunstancia en sostenibilidad?',
    ayuda: 'Seleccione máximo tres opciones.',
    tipo: 'multiple',
    maximo: 3,
    obligatoria: true,
    opciones: [
      'Ingresar datos personales o información confidencial en herramientas no autorizadas.',
      'Elaborar una primera versión de un informe de sostenibilidad a partir de información suministrada por la organización.',
      'Analizar información interna de la organización, aun cuando los datos hayan sido previamente anonimizados.',
      'Identificar y priorizar riesgos, impactos u oportunidades de sostenibilidad.',
      'Proponer conclusiones o recomendaciones a partir del análisis de indicadores y datos de sostenibilidad.',
      'Analizar comentarios, percepciones o información pública de empleados, clientes, comunidades u otros grupos de interés.',
      'Publicar contenidos, textos o piezas gráficas elaboradas con apoyo de IA sin informar explícitamente que se utilizó esta tecnología.',
      'Seleccionar, clasificar o priorizar información que será presentada a la alta dirección para la toma de decisiones.',
      'Permitir que la IA realice automáticamente algunas actividades de sostenibilidad siempre que exista una revisión humana posterior.',
      { texto: 'Otra', otro: true }
    ]
  }
];

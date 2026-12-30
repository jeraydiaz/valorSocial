const B = (h, t) => ({h, t});
const DEMO_DOCS = [
  {name: 'Memoria de actividades 2024-2025 (ejemplo).docx', kind: 'docx', tipo: 'mem', group: '', blocks: [
    B('1. Estudiantes', 'Durante el curso 2024-2025 se matricularon 152.300 estudiantes de grado, que cursaron 4.120.000 créditos ECTS.'),
    B('1. Estudiantes', 'En los másteres universitarios se cursaron 310.000 créditos y la Escuela de Doctorado contó con 1.950 doctorandos.'),
    B('1. Estudiantes', 'Se concedieron becas y ayudas al estudio por importe de 18,4 millones de euros, incluida la exención de matrícula para colectivos vulnerables.'),
    B('2. Red territorial', 'La red de 61 centros asociados permite estudiar a distancia sin cambiar de residencia: el 64 % del estudiantado reside en municipios sin oferta universitaria presencial.'),
    B('2. Red territorial', 'Los centros asociados organizaron 5.200 tutorías presenciales y 61.000 horas de orientación al estudiante.'),
    B('3. Investigación y transferencia', 'Se gestionaron 210 proyectos de investigación con financiación competitiva y 85 contratos de transferencia con empresas y administraciones.'),
    B('3. Investigación y transferencia', 'El repositorio institucional en acceso abierto registró 1,2 millones de descargas de 9.800 documentos.'),
    B('4. Compromiso social', 'UNED Sénior reunió a 21.300 personas mayores en 640.000 horas-participante.'),
    B('4. Compromiso social', 'El programa de estudios en centros penitenciarios tuvo 1.100 internos matriculados en 70 prisiones.'),
    B('4. Compromiso social', 'El voluntariado universitario sumó 31.000 horas en colaboración con entidades sociales.'),
    B('5. Sostenibilidad', 'La instalación fotovoltaica y la mejora de la eficiencia energética redujeron las emisiones en 950 tCO2e respecto a 2019.'),
    B('6. Personal y gestión', 'La plantilla está formada por 1.420 docentes e investigadores y 1.250 profesionales de gestión; el plan de formación del personal sumó 48.000 horas.')]},
  {name: 'Entrevista a estudiante de grado (ejemplo).docx', kind: 'docx', group: 'Estudiantado', blocks: [
    B('', 'Trabajo a jornada completa y vivo en un pueblo a noventa kilómetros de la capital. Sin la enseñanza a distancia no podría estudiar: tendría que mudarme y pagar un piso.'),
    B('', 'Las tutorías en el centro asociado me ayudan mucho a organizarme y el tutor me orienta cuando me atasco.'),
    B('', 'Hice un curso de inglés en el CUID y saqué el B2, que me han pedido en el trabajo. Tuve una beca del Ministerio que cubrió la matrícula del primer año.')]},
  {name: 'Entrevista a empresa colaboradora (ejemplo).docx', kind: 'docx', group: 'Empresas y entidades', blocks: [
    B('', 'Acogemos estudiantes en prácticas cada semestre; la oficina de prácticas nos gestiona el convenio y el seguimiento.'),
    B('', 'Hemos contratado a dos egresados a través de la bolsa de empleo.'),
    B('', 'Lo que más valoramos es el prestigio y la reputación de la institución.')]}
];

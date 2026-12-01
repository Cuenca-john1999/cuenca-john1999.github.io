// Versioned multilingual task ontology; all printable claims are curated evidence.
export const schoolFocus={
  "labels": {
    "es": "Laboratorio educativo y apoyo docente",
    "en": "School science laboratory and teaching support",
    "de": "Schullabor und Unterrichtsunterstützung"
  },
  "skills": [
    "solutions",
    "culture-media-preparation",
    "instrumentation",
    "emergency-equipment",
    "volumetric-measurement",
    "analytical-weighing",
    "microscopy",
    "microscope-care",
    "academic-sops",
    "technical-documentation",
    "pipette-maintenance",
    "ph-measurement"
  ]
};
export const facts={
  "teaching": {
    "es": "Instructor de robótica educativa: docencia STEM, planificación y organización de clases, preparación de materiales didácticos y gestión de recursos (FORM-ED / WASHI).",
    "en": "Educational robotics instructor: STEM teaching, lesson planning, learning materials and resource management (FORM-ED / WASHI).",
    "de": "Dozent für Bildungsrobotik: STEM-Unterricht, Unterrichtsplanung, Unterrichtsmaterialien und Ressourcenverwaltung (FORM-ED / WASHI)."
  },
  "inventory": {
    "es": "Inventario de laboratorio y organización de material durante las prácticas en La Princesa.",
    "en": "Laboratory inventory and material organisation during the La Princesa placement.",
    "de": "Laborinventar und Materialorganisation während des Praktikums bei La Princesa."
  },
  "safety": {
    "es": "Formación de nivel básico en prevención de riesgos laborales (2023).",
    "en": "Basic occupational risk prevention training (2023).",
    "de": "Grundausbildung Arbeitsschutz (2023)."
  },
  "administration": {
    "es": "Experiencia de apoyo administrativo y documental; documentación operativa durante las prácticas en Celignis.",
    "en": "Administrative and documentation support; operational documentation during the Celignis placement.",
    "de": "Verwaltungs- und Dokumentationsunterstützung; Betriebsdokumentation im Celignis-Praktikum."
  },
  "digital": {
    "es": "Microsoft Office y Google Workspace.",
    "en": "Microsoft Office and Google Workspace.",
    "de": "Microsoft Office und Google Workspace."
  },
  "handover": {
    "es": "Formación de los practicantes de relevo durante las prácticas en Celignis.",
    "en": "Handover training for incoming interns during the Celignis placement.",
    "de": "Einarbeitung nachfolgender Praktikanten im Celignis-Praktikum."
  },
  "english": {
    "es": "Inglés B2.",
    "en": "English B2.",
    "de": "Englisch B2."
  },
  "clinicalQualification": {
    "es":"Técnico Superior en Laboratorio Clínico y Biomédico (titulación oficial española de FP).",
    "en":"Técnico Superior en Laboratorio Clínico y Biomédico (official Spanish higher vocational qualification in clinical and biomedical laboratory work).",
    "de":"Técnico Superior en Laboratorio Clínico y Biomédico (offizieller spanischer höherer Berufsabschluss im klinischen und biomedizinischen Laborbereich)."
  },
  "qualification": {
    "es": "Dos titulaciones oficiales españolas de FP en Sanidad y Química.",
    "en": "Two official Spanish vocational qualifications in healthcare and chemistry.",
    "de": "Zwei offizielle spanische Berufsabschlüsse im Gesundheits- und Chemiebereich."
  }
};
// Profession names and fields are separate from method-level requirements.
export const medicalRolePattern=/\b(?:medizinisch(?:e[rnms]?)?\s+(?:r\s+)?technolog\w*|medizinisch technische[rnms]?\s+assistenz|medizinisch technische[rnms]?\s+laboratoriumsassistent\w*|mtla|mtl|medical laboratory (?:technician|technologist|scientist)|clinical laboratory technician|tecnico(?: superior)? en laboratorio clinico(?: y biomedico)?|tecnico de laboratorio clinico)\b/;
export function clinicalContext(text){
 const n=normalize(requirementRows(text).filter(x=>x.priority!=='not-required').map(x=>x.passage).join('\n')),medical=requirementRows(text).some(row=>row.priority!=='not-required'&&medicalRolePattern.test(normalize(row.passage))&&!allowsVocational(row.passage));
 const research=/\b(?:forschungsgruppe|forschung|research (?:group|technician|laboratory)|investigacion|experimentelle immunologie|molekularbiologie|molecular biology|biologia molecular)\b/.test(n);
 // A qualification mentioned in requirements is not the job title.
 const opening=normalize(String(text).split(/\n/).filter(l=>l.trim()).slice(0,5).join(' '));
 const researchRole=/\b(?:tecnico (?:de laboratorio )?(?:de |en )?investigacion|research (?:technician|assistant|scientist)|cientifico (?:senior|de investigacion)|wissenschaftliche assistenz|technische assistenz.{0,80}forschung|biomedizinische forschung)\b/.test(opening);
 const pharmaRole=/\b(?:industria farmaceutica|pharmaceutical (?:industry|laboratory)|pharmazeutische industrie|control de calidad microbiologico|microbiological quality control)\b/.test(opening);
 const alternative=research&&/\b(?:bta|cta)\b/.test(n)&&/\b(?:mta|mtla|mtl)\b/.test(n);
 const nonclinicalRole=(researchRole||pharmaRole)&&!medicalRolePattern.test(normalize(String(text).split(/\n/).find(l=>l.trim())||''));
 const pathology=medical&&!alternative&&!nonclinicalRole&&/\b(?:pathologie|pathology|patologia|histopatholog\w*|histopatolog\w*)\b/.test(n);
 const equivalent=/\b(?:vergleichbar\w* qualifikation|gleichwertig\w* qualifikation|equivalent qualification|comparable qualification|titulacion equivalente|cualificacion comparable)\b/.test(n);
 return {medical:medical&&!alternative&&!nonclinicalRole,pathology,equivalent,researchAlternative:alternative,researchRole:researchRole&&!medicalRolePattern.test(normalize(String(text).split(/\n/).find(l=>l.trim())||'')),pharmaRole:pharmaRole&&!medicalRolePattern.test(normalize(String(text).split(/\n/).find(l=>l.trim())||''))};
}
const rules=[
  [
    "school",
    [
      "Apoyo a la enseñanza de ciencias",
      "Science teaching support",
      "Naturwissenschaftlicher Unterricht"
    ],
    [
      "school|pupils|science department|classroom|teachers and students|educational setting",
      "colegio|centro educativo|alumnado|docentes|ensenanza de ciencias",
      "schule|schullabor|schuler|lehrkrafte|naturwissenschaftlicher unterricht"
    ],
    [],
    "teaching"
  ],
  [
    "experiments",
    [
      "Preparación de experimentos y material",
      "Practical experiment and apparatus preparation",
      "Versuchs- und Gerätevorbereitung"
    ],
    [
      "(prepar\\w*|set(?:ting)? up|assembl\\w*|support\\w*)\\b.{0,65}\\b(practical\\w*|experiment\\w*|apparatus|demonstration\\w*)",
      "(prepar\\w*|mont\\w*|apoy\\w*)\\b.{0,65}\\b(experimento\\w*|practica\\w*|material)",
      "(versuch\\w*|experiment\\w*|praktik\\w*)\\b.{0,45}\\b(vorbereit\\w*|aufbau\\w*|unterstutz\\w*)"
    ],
    [
      "solutions",
      "volumetric-measurement",
      "analytical-weighing",
      "microscopy"
    ],
    null
  ],
  [
    "solutions",
    [
      "Preparar soluciones y reactivos",
      "Making solutions and reagents",
      "Lösungen und Reagenzien herstellen"
    ],
    [
      "(make|mak\\w*|prepar\\w*|mix\\w*|dilut\\w*)\\b.{0,35}\\b(solution\\w*|reagent\\w*)",
      "(prepar\\w*|elabor\\w*|dilu\\w*)\\b.{0,35}\\b(disolucion\\w*|solucion\\w*|reactivo\\w*)",
      "(losung\\w*|reagenz\\w*|reagenzien)\\b.{0,40}\\b(herstell\\w*|ansetz\\w*|vorbereit\\w*)"
    ],
    [
      "solutions",
      "volumetric-measurement",
      "analytical-weighing"
    ],
    null
  ],
  [
    "cultures",
    [
      "Preparación de cultivos y medios (tipo por confirmar)",
      "Culture and media preparation (type to confirm)",
      "Kultur- und Nährmedienvorbereitung (Art prüfen)"
    ],
    [
      "(prepar\\w*|grow\\w*|maintain\\w*)\\b.{0,25}\\b(cultures|culture media|microbial cultures|bacterial cultures)",
      "(prepar\\w*|elabor\\w*)\\b.{0,30}\\b(cultivos|medios de cultivo)",
      "(nahrmedien|mikrobielle kulturen|bakterienkulturen)\\b.{0,40}\\b(herstell\\w*|vorbereit\\w*|ansetz\\w*)"
    ],
    [
      "culture-media-preparation"
    ],
    null
  ],
  [
    "maintenance",
    [
      "Mantenimiento y disponibilidad de equipos",
      "Equipment upkeep and readiness",
      "Gerätepflege und Einsatzbereitschaft"
    ],
    [
      "(maintain\\w*|maintenance|servic\\w*|check\\w*|upkeep|care for)\\b.{0,65}\\b(equipment|apparatus|instruments|resources|devices)",
      "(equipment|apparatus|instruments)\\b.{0,40}\\b(maintenance|servicing|checks|ready|working order)",
      "(manten\\w*|revis\\w*|comprob\\w*)\\b.{0,55}\\b(equipo\\w*|instrument\\w*|material\\w*)",
      "(gerat\\w*|instrument\\w*|apparat\\w*)\\b.{0,50}\\b(wart\\w*|pflege|pruf\\w*|instandhalt\\w*)"
    ],
    [
      "instrumentation",
      "microscope-care",
      "pipette-maintenance"
    ],
    null
  ],
  [
    "stock",
    [
      "Inventario y organización de recursos",
      "Stock, inventory and resource organisation",
      "Bestandsverwaltung und Labororganisation"
    ],
    [
      "stock control|inventory|stocktaking|stock management|laboratory resources|laboratory supplies|manage supplies",
      "inventario|control de existencias|gestion de material\\w*|gestion de recursos",
      "bestands\\w*|inventar\\w*|lagerverwaltung|materialverwaltung|laborbedarf"
    ],
    [
      "technical-documentation"
    ],
    "inventory"
  ],
  [
    "safety",
    [
      "Seguridad de laboratorio y prevención",
      "Laboratory safety and risk prevention",
      "Laborsicherheit und Arbeitsschutz"
    ],
    [
      "health and safety|laboratory safety|safe laboratory|safety regulations|safety standards|chemical safety|risk assessments?",
      "seguridad (?:de laboratorio|quimica)|prevencion de riesgos|evaluacion de riesgos",
      "arbeitsschutz|laborsicherheit|gefahrstoff\\w*|gefahrdungsbeurteilung\\w*"
    ],
    [
      "emergency-equipment",
      "academic-sops",
      "glp-sop"
    ],
    "safety"
  ],
  [
    "documentation",
    [
      "Organización y documentación",
      "Organisation and documentation",
      "Organisation und Dokumentation"
    ],
    [
      "administrative skills|administration|record keeping|recordkeeping|maintain records|documentation|work instructions|departmental resources",
      "documentacion|tareas administrativas|gestion documental|registro\\w*|instrucciones de trabajo",
      "dokumentation|verwaltung|protokollierung|arbeitsanweisungen"
    ],
    [
      "technical-documentation",
      "traceability"
    ],
    "administration"
  ],
  [
    "digital",
    [
      "Herramientas digitales y ofimática",
      "Digital and office tools",
      "Digitale Werkzeuge und Office"
    ],
    [
      "microsoft office|ms office|excel|online platforms|google workspace|digital tools",
      "ofimatica|plataformas digitales|herramientas digitales",
      "burosoftware|digitale plattformen|digitale werkzeuge"
    ],
    [],
    "digital"
  ],
  [
    "team",
    [
      "Trabajo en equipo y formación",
      "Teamwork and knowledge transfer",
      "Teamarbeit und Wissensweitergabe"
    ],
    [
      "teamwork|collaborat\\w*|work\\w* closely|work\\w* as part of a team|training colleagues|staff development",
      "trabajo en equipo|colabor\\w*|formacion de companeros",
      "teamarbeit|zusammenarbeit|einarbeitung"
    ],
    [],
    "handover"
  ],
  [
    "english",
    [
      "Inglés B2",
      "English B2",
      "Englisch B2"
    ],
    [
      "english\\b.{0,55}\\b(?:a[12]|b[12])",
      "(?:ingles|englisch(?:kenntnisse)?)\\b.{0,55}\\b(?:a[12]|b[12])",
      "(?:a[12]|b[12])\\b.{0,20}\\b(?:english|ingles|englisch)"
    ],
    [],
    "english"
  ],
  [
    "qualification",
    [
      "Formación científica de laboratorio",
      "Scientific laboratory qualification",
      "Naturwissenschaftlicher Laborabschluss"
    ],
    [
      "laboratory training|scientific discipline|science degree|laboratory qualification|relevant laboratory experience",
      "formacion de laboratorio|titulacion cientifica|formacion cientifica",
      "laborausbildung|naturwissenschaftliche ausbildung|laborabschluss"
    ],
    [],
    "qualification"
  ]
];
rules.push(...[
  [
    "blood-cells",
    [
      "Procesamiento de sangre y separación celular (tipo por confirmar)",
      "Blood processing and cell separation (type to confirm)",
      "Blutaufarbeitung und Zelltrennung (Art prüfen)"
    ],
    [
      "(isolat\\w*|separat\\w*|purif\\w*)\\b.{0,65}\\b(mononuclear cells|immune cells|lymphocytes|blood cells)",
      "(aisl\\w*|separ\\w*|purif\\w*)\\b.{0,55}\\b(celulas mononucleares|celulas inmunes|linfocitos)",
      "(mononuklear\\w* zellen|immunzellen|lymphozyten)\\b.{0,50}\\b(isolier\\w*|trenn\\w*)"
    ],
    [
      "cd4-cd14",
      "human-samples"
    ],
    null
  ],
  [
    "gene-assays",
    [
      "Preparación de ácidos nucleicos y análisis molecular",
      "Nucleic acid preparation and molecular analysis",
      "Nukleinsäureaufarbeitung und molekulare Analytik"
    ],
    [
      "(extract\\w*|isolat\\w*|purif\\w*)\\b.{0,30}\\b(nucleic acids|rna)|gene expression analysis",
      "(extrac\\w*|aisl\\w*|purif\\w*)\\b.{0,30}\\b(acidos nucleicos|arn)|analisis de expresion genica",
      "(nukleinsaur\\w*|rna)\\b.{0,35}\\b(extrahier\\w*|isolier\\w*|aufarbeit\\w*)|genexpressionsanalyse"
    ],
    [
      "rna-extraction",
      "pcr",
      "electrophoresis"
    ],
    null
  ],
  [
    "blood-films",
    [
      "Preparación y observación de frotis sanguíneos",
      "Blood film preparation and examination",
      "Blutausstrich und mikroskopische Untersuchung"
    ],
    [
      "(prepar\\w*|examin\\w*|stain\\w*)\\b.{0,35}\\b(blood films|blood smears)",
      "(prepar\\w*|examin\\w*|ten\\w*)\\b.{0,35}\\b(frotis sanguineos|frotis de sangre)",
      "blutausstrich\\w*\\b.{0,35}\\b(prapar\\w*|farb\\w*|untersuch\\w*)"
    ],
    [
      "capillary-blood-smear",
      "microscopy",
      "haematology"
    ],
    null
  ],
  [
    "viable-counts",
    [
      "Cuantificación de microorganismos viables",
      "Viable microorganism enumeration",
      "Bestimmung lebensfähiger Keime"
    ],
    [
      "(count\\w*|enumerat\\w*|quantif\\w*|determin\\w*)\\b.{0,55}\\b(viable microorganisms|viable bacteria|bacterial colonies|microbial growth)",
      "(recuent\\w*|cuantific\\w*|determin\\w*)\\b.{0,50}\\b(microorganismos viables|bacterias viables|colonias bacterianas)",
      "(lebensfahig\\w* keime|bakterienkolonien)\\b.{0,35}\\b(zahl\\w*|bestimm\\w*)"
    ],
    [
      "microbial-enumeration"
    ],
    null
  ],
  [
    "instrumental-quant",
    [
      "Mediciones cuantitativas y preparación de patrones",
      "Quantitative measurement and reference standards",
      "Quantitative Messung und Standards"
    ],
    [
      "(prepar\\w*|mak\\w*)\\b.{0,45}\\b(calibration standards|reference standards)|absorbance measurements",
      "(prepar\\w*|elabor\\w*)\\b.{0,40}\\b(patrones de calibracion|soluciones patron)|medidas de absorbancia",
      "(kalibrierstandard\\w*|standardlosung\\w*)\\b.{0,35}\\b(herstell\\w*|vorbereit\\w*)|absorptionsmessung\\w*"
    ],
    [
      "uv-vis-spectrophotometry",
      "solutions",
      "volumetric-measurement"
    ],
    null
  ]
]);
rules.push(...[
  [
    "mammalian-culture",
    [
      "Cultivo de células de mamífero (tipo por confirmar)",
      "Mammalian cell culture (cell type to confirm)",
      "Säugerzellkultur (Zelltyp prüfen)"
    ],
    [
      "mammalian cell cultures?|mammalian cell lines|cultivos? de celulas de mamiferos|saugerzellkultur\\w*|kultur\\w* von saugerzellen"
    ],
    [
      "hacat"
    ],
    null
  ],
  [
    "instrument-upkeep",
    [
      "Mantenimiento y calibración de instrumental (alcance por confirmar)",
      "Instrument maintenance and calibration (scope to confirm)",
      "Gerätewartung und Kalibrierung (Umfang prüfen)"
    ],
    [
      "(maintenance|calibration|servicing)\\b.{0,60}\\b(analytical instruments|laboratory equipment|instruments|equipment)",
      "(calibracion|mantenimiento|reparacion)\\b.{0,55}\\b(equipos|instrumentos|instrumental)",
      "(wartung|kalibrierung|instandhaltung)\\b.{0,65}\\b(analysengerat\\w*|laborgerat\\w*|messgerat\\w*|gerat\\w*)"
    ],
    [
      "instrumentation"
    ],
    null
  ],
  [
    "viable-count-reverse",
    [
      "Recuento de microorganismos viables",
      "Viable microorganism counts",
      "Lebendkeimzahl"
    ],
    [
      "viable microorganism\\w* (?:enumeration|counts?|counting)|viable microbial counts|lebendkeimzahl\\w*|keimzahlbestimmung"
    ],
    [
      "microbial-enumeration"
    ],
    null
  ],
  [
    "teaching-preparation",
    [
      "Preparación de recursos para clases prácticas",
      "Preparation of practical teaching resources",
      "Vorbereitung von Unterrichtsmaterial"
    ],
    [
      "(set out|lay out|arrang\\w*|provid\\w*)\\b.{0,100}\\b(pupils|lessons|classroom)|hands on science|practical lessons",
      "(dispon\\w*|organiz\\w*|prepar\\w*)\\b.{0,65}\\b(clases practicas|material docente|recursos didacticos)",
      "(unterrichtsmaterial\\w*|schulversuch\\w*)\\b.{0,45}\\b(vorbereit\\w*|bereitstell\\w*)"
    ],
    [
      "solutions",
      "volumetric-measurement"
    ],
    "teaching"
  ],
  [
    "stock-replenishment",
    [
      "Reposición y control de material",
      "Replenishment and stock checks",
      "Materialnachschub und Bestandskontrolle"
    ],
    [
      "(supplies|stock|consumables)\\b.{0,40}\\b(replenish\\w*|restock\\w*|up to date)|stock records|keeping stock",
      "reposicion de material|control de material|bestande auffullen"
    ],
    [
      "technical-documentation"
    ],
    "inventory"
  ]
]);
rules.push(
 ["medical-qualification",["Titulación de laboratorio clínico","Clinical laboratory qualification","Berufsabschluss im medizinischen Laborbereich"],["(?:abgeschlossene|abgeschlossener|abgeschlossen|erfolgreich abgeschlossene) ausbildung.{0,100}medizinisch.{0,40}(?:technolog\\w*|assistenz|laboratoriumsassistent\\w*)","(?:qualified|qualification|training|degree).{0,70}(?:medical laboratory|clinical laboratory)|(?:medical laboratory|clinical laboratory).{0,70}(?:qualification|training)","titulacion.{0,60}laboratorio clinico|tecnico superior en laboratorio clinico"],[], "clinicalQualification"],
 ["analytical-methods-general",["Métodos analíticos de laboratorio","Laboratory analytical methods","Analytische Laborverfahren"],["moderne\\w* analyseverfahren|analytische verfahren|analysenmethoden|modern analytical methods|laboratory analytical techniques|metodos analiticos modernos|tecnicas analiticas de laboratorio"],[],null],
 ["analytical-equipment-general",["Manejo de instrumentación de laboratorio","Laboratory instrument operation","Umgang mit Laborgeräten"],["analysegerat\\w*|analysengerat\\w*|laborgerat\\w*|laboratory instruments|analytical equipment|equipos de analisis|instrumentacion de laboratorio"],["instrumentation"],null],
 ["medical-knowledge",["Conocimientos de biomedicina","Biomedical knowledge","Medizinische Grundlagen"],["medizinischer zusammenhange|medizinische zusammenhange|understanding of medical contexts|biomedical knowledge|conocimientos biomedicos|comprension de procesos medicos"],[],null],
 ["team-spirit",["Colaboración y trabajo en equipo","Team collaboration","Teamarbeit"],["teamgeist|team spirit|espiritu de equipo"],[],"handover"]
);
rules.push(
 ["immune-separation",["Aislamiento de células mononucleares y poblaciones inmunitarias","Isolation of mononuclear cells and immune cell populations","Isolierung mononukleärer Zellen und Immunzellpopulationen"],["isolierung mononuklear\\w* zellen|isolier\\w*.{0,45}immunzellpopulation\\w*|isolation of (?:peripheral blood )?mononuclear cells|aislamiento de celulas mononucleares"],["cd4-cd14","human-samples"],null],
 ["adherent-human-culture",["Cultivo adherente humano","Adherent human cell culture","Adhärente humane Zellkultur"],["adharent\\w* human\\w* zelllinien|adherent human cell lines|cultivo de lineas celulares humanas adherentes"],["hacat"],null],
 ["rna-preparation",["Aislamiento y purificación de ARN","RNA isolation and purification","RNA-Isolierung und Aufreinigung"],["isolierung und aufreinigung von rna|rna isolierung und aufreinigung|isolation and purification of rna|aislamiento y purificacion de arn"],["rna-extraction"],null],
 ["cytokine-assay",["Cuantificación inmunológica de citocinas","Immunological cytokine measurement","Immunologische Zytokinbestimmung"],["bestimmung von zytokinen.{0,60}immunolog\\w*|quantif\\w*.{0,45}cytokines.{0,45}immuno\\w*|cuantific\\w*.{0,45}citocinas.{0,45}inmunolog\\w*"],["elisa"],null],
 ["immunostains",["Tinciones inmunológicas","Immunological staining","Immunologische Färbungen"],["immunhistochemisch\\w*.{0,50}fluoreszenzbasiert\\w* farbung\\w*|immunohistochemical and fluorescence based staining|tinciones inmunohistoquimicas e inmunofluorescentes"],["ihc","if"],null],
 ["vocational-research",["Formación de laboratorio","Laboratory qualification","Laborberufsabschluss"],["abgeschlossene berufsausbildung als (?:bta|mta|mtla|cta)|vergleichbare naturwissenschaftliche.{0,45}qualifikation|vocational qualification in biomedical science"],[],"qualification"]
);
rules.push(
 ["gene-expression-general",["Análisis de expresión génica","Gene expression analysis","Analyse der Genexpression"],["analyse der genexpression|untersuchung\\w* der genexpression|gene expression analysis|analisis de la expresion genica"],["rna-extraction","pcr"],null],
 ["buffer-preparation",["Preparación de tampones y reactivos","Buffer and reagent preparation","Puffer- und Reagenzienherstellung"],["herstellung von puffern|puffer\\w* und reagenzien.{0,35}herstell\\w*|preparation of buffers|preparacion de tampones"],["solutions"],null],
 ["laboratory-inventory",["Organización de material de laboratorio","Laboratory inventory organisation","Organisation des Laborinventars"],["laborinventar\\w*|laborbestand\\w*|laboratory inventory|inventario de laboratorio"],[],"inventory"],
 ["handover-specific",["Introducción a procedimientos de laboratorio","Introduction to laboratory procedures","Einweisung in Laborabläufe"],["einweisung neuer mitarbeiter|einweisung.{0,50}laborablauf\\w*|induction of new laboratory staff|training (?:of |for )?(?:incoming|new|replacement) (?:laboratory )?(?:staff|interns|trainees)|handover training|formacion de nuevos trabajadores|formacion de (?:los )?(?:nuevos )?practicantes|formacion de practicantes de relevo|einarbeitung nachfolgender praktikanten"],[],"handover"],
 ["quality-safety-general",["Seguridad y calidad de laboratorio","Laboratory safety and quality","Qualität und Sicherheit im Labor"],["qualitats und sicherheitsstandards im labor|sicherheitsstandards im labor|laboratory safety and quality standards|normas de calidad y seguridad de laboratorio"],["academic-sops"],"safety"],
 ["animal-handling-related",["Manejo de animales de experimentación","Laboratory animal handling","Umgang mit Versuchstieren"],["umgang mit versuchstieren|handling of laboratory animals|manejo de animales de experimentacion"],["animal-procedures","animal-functions"],null]
);
rules.push(["teaching-stem-specific",["Docencia STEM y preparación de clases","STEM teaching and lesson planning","STEM-Unterricht und Unterrichtsplanung"],["docencia stem|ensenanza stem|planificacion de clases|planificacion de cursos|stem teaching|lesson planning|teaching stem|unterrichtsplanung|stem unterricht|mint unterricht"],[],"teaching"]);
// An explicit general practical-training requirement is related to documented
// academic exercises, not a claim of professional microbiology experience.
rules.push(["microbiology-training",["Formación práctica en microbiología","Practical microbiology training","Praktische Ausbildung in Mikrobiologie"],["practical (?:training|coursework) in microbiology","formacion practica en microbiologia","praktische ausbildung in mikrobiologie"],["microbial-enumeration","membrane-filtration","microbial-staining"],null]);
export const cellMediaContext=n=>/\b(?:pases celulares|cell passaging|passagieren|cultivos? celulares? adherentes?|cultivos? de celulas humanas|mammalian cells?|human cell lines?|hacat|criopreservacion celular|cell cryopreservation)\b/.test(n)&&!/\b(?:microbiolog\w*|bacteri\w*|autoclave|autoklav\w*)\b/.test(n);
const alerts=[
  [
    "safeguarding",
    [
      "Protección de menores y requisitos de incorporación",
      "Safeguarding and recruitment requirements",
      "Kinderschutz und Einstellungsvoraussetzungen"
    ],
    [
      "safeguarding|child protection|dbs check|enhanced dbs|welfare of children|proteccion de menores|proteccion infantil|kinderschutz|erweitertes fuhrungszeugnis"
    ]
  ],
  [
    "risk-assessment",
    [
      "Evaluación de riesgos laborales",
      "Occupational risk assessments",
      "Gefährdungsbeurteilung"
    ],
    [
      "risk assessments?|evaluacion de riesgos|evaluaciones de riesgos|gefahrdungsbeurteilung\\w*"
    ]
  ],
  [
    "chemical-waste",
    [
      "Almacenamiento y gestión de residuos químicos",
      "Chemical storage and waste management",
      "Gefahrstofflagerung und Abfallentsorgung"
    ],
    [
      "storage and disposal of chemicals|chemical waste|disposal of chemicals|chemical storage|residuos quimicos|almacenamiento de reactivos|gefahrstofflagerung|chemikalienentsorgung"
    ]
  ]
];

alerts.push(...[
  [
    "degree",
    [
      "Titulación universitaria solicitada",
      "Requested university qualification",
      "Geforderter Hochschulabschluss"
    ],
    [
      "bachelor(?:s| s)? degree|master(?:s| s)? degree|university degree|grado universitario|licenciatura|hochschulabschluss|universitatsabschluss|abgeschlossen(?:es|en|er)? studium"
    ]
  ],
  [
    "validation",
    [
      "Validación de métodos o resultados",
      "Method or result validation",
      "Methoden- oder Ergebnisvalidierung"
    ],
    [
      "technical validation|method validation|validat\\w* analytical methods|validacion tecnica|validacion de metodos|validacion de resultados|technische validierung|methodenvalidierung|validierung analytischer"
    ]
  ]
]);
export function focusRoutes(data){return {...data.routes,school:schoolFocus};}
const locale=v=>({es:v[0],en:v[1],de:v[2]});
export const normalize=s=>String(s).replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function passages(offer){
 const s=String(offer).replace(/&#xA0;|&nbsp;|&#160;/gi,' ').replace(/<[^>]{1,100}>/g,' ').replace(/\\\s*\n/g,'\n');
 return s.split(/[\n;]+|(?<!Ph\.D\.)(?<=[.!?])\s+/i).map(s=>s.trim()).filter(Boolean).flatMap(s=>s.length>1400?s.match(/.{1,1000}(?:\s|$)|.{1,1000}/g)||[s]:[s]);
}

// Modality is a conservative clause-level hint, not a legal or eligibility determination.
// Separate requirements from benefits and instructions, retaining section intent.
const headings=[
 ['benefits',/^(?:we offer|what we offer|our offer|benefits|perks|wir bieten(?: ihnen)?|was wir bieten|unser angebot|vorteile|ofrecemos|que ofrecemos|beneficios|te ofrecemos)$/],
 ['application',/^(?:how to apply|application|apply now|bewerbung|jetzt bewerben|como solicitar|solicitud|como postular)$/],
 ['required',/^(?:required qualifications|required skills|essential criteria|essential requirements|mandatory requirements|minimum qualifications|must have|pflichtanforderungen|zwingende voraussetzungen|muss kriterien|erforderliche qualifikationen|requisitos obligatorios|requisitos imprescindibles|requisitos minimos|your qualifications|das bringen sie mit|que esperamos de ti)$/],
 ['preferred',/^(?:preferred qualifications|preferred skills|preferred|desirable criteria|desirable|nice to have|wunschenswert|von vorteil|wunschqualifikationen|wunschenswerte zusatzqualifikationen|wunschenswerte qualifikationen|requisitos deseables|requisitos valorables|aspectos valorables|se valorara|deseable|valorable)$/],
 ['duty',/^(?:duties|responsibilities|tasks|your tasks|your responsibilities|what you will do|diese aufgaben erwarten sie bei uns|ihre aufgaben|aufgaben|tatigkeiten|funciones|tareas|responsabilidades|tus funciones)$/],
 ['unspecified',/^(?:requirements|qualifications|your profile|what we look for|person specification|wir wunschen uns von ihnen|ihr profil|voraussetzungen|anforderungen|qualifikationen|requisitos|perfil|perfil requerido|que buscamos)$/]
];
const offeredTraining=n=>/\b(?:training (?:is )?provided|training opportunities|training will be provided|training (?:in|on|for) [a-z0-9 ]{1,100} (?:will be |is )?(?:provided|offered)|schulung wird angeboten|weiterbildungsmoglichkeiten|formacion (?:a cargo|ofrecida|incluida)|(?:la empresa )?(?:proporcionara|ofrecera|impartira) formacion)\b/.test(n);
export function allowsVocational(passage){
 const n=normalize(passage);
 return /\b(?:or|oder|o)\s+(?:an? |eine?r? |una? )?(?:vocational (?:laboratory )?(?:qualification|training|diploma)|(?:abgeschlossene[nrms]? )?berufsausbildung|berufsabschluss|formacion profesional|titulacion de fp|fp|tecnico superior en laboratorio clinico y biomedico)\b/.test(n);
}
export function requirementRows(offer){
 let section='unspecified';const result=[];
 for(const raw of passages(String(offer).slice(0,60000))){
  let text=raw,n=normalize(raw);
  const colon=raw.indexOf(':'),header=headings.find(([,pattern])=>pattern.test(n)||colon>=0&&pattern.test(normalize(raw.slice(0,colon))));
  if(header){section=header[0];if(colon<0||!normalize(raw.slice(colon+1)))continue;text=raw.slice(colon+1).trim();n=normalize(text);}
  if(section==='benefits'||section==='application'||/^(?:apply now|starten sie durch|wir freuen uns auf ihre|we look forward to|bewerben sie sich|envia tu|presenta tu candidatura|solicita ahora)\b/.test(n))continue;
  if(/^(?:our (?:research group|laboratory|lab|company) (?:uses|employs|works with)|nuestro (?:grupo de investigacion|laboratorio) (?:utiliza|emplea|trabaja con)|unser(?:e)? (?:forschungsgruppe|labor) (?:nutzt|verwendet|arbeitet mit))\b/.test(n)&&modality(text)==='unspecified')continue;
  if(/^(?:we offer|our company offers|our offer includes|wir bieten|was wir bieten|ofrecemos|te ofrecemos)\b/.test(n)&&modality(text)==='unspecified')continue;
  if(/\b(?:von vorteil|wunschenswert|desirable|preferred|deseable|ventaja)\b/.test(n)&&/\b(?:keine zwingende voraussetzung|not mandatory|not essential|no es obligatorio)\b/.test(n)){
   result.push({passage:text,priority:'preferred'});continue;
  }
  for(const clause of text.split(/\s+(?:but|however|pero|sin embargo|jedoch|aber)\s+/i)){
   const pieces=clause.split(/\s*,\s*|\s+(?:and|und|y)\s+/i).filter(x=>x.trim());
   const distinct=new Set(pieces.map(modality).filter(x=>x!=='unspecified'));
   const anyTraining=pieces.some(x=>offeredTraining(normalize(x)));
   const split=distinct.size>1||anyTraining&&pieces.length>1;
   const grouped=[];let pending=[];
   if(split)for(const piece of pieces){if(modality(piece)==='unspecified'&&!offeredTraining(normalize(piece))){pending.push(piece);continue;}grouped.push([...pending,piece].join(', '));pending=[];}if(pending.length)grouped.push(pending.join(', '));
   for(const part of split?grouped:[clause]){
    const passage=part.trim();if(!passage||offeredTraining(normalize(passage))&&modality(passage)==='unspecified')continue;
    const explicit=modality(passage);result.push({passage,priority:explicit==='unspecified'?section:explicit});
   }
  }
 }
 return result;
}
export function clauses(offer){return requirementRows(offer).map(x=>x.passage);}
export function modality(s){
 const n=normalize(s);
 if(/\b(?:not required|not essential|not necessary|not needed|not a prerequisite|not a requirement|no need for|without [a-z0-9 ]{1,55} experience (?:are )?welcome|no se exige|no hace falta|nicht vorausgesetzt|nicht verlangt|no (?:prior )?experience (?:is )?required|no (?:prior )?(?:laboratory|lab) work (?:is )?required|no (?:clinical|professional) registration (?:is )?required|no (?:prior )?[a-z0-9 ]{1,55} experience (?:is )?required|no se requiere|no es (?:necesario|obligatorio|imprescindible)|nicht erforderlich|nicht notwendig|nicht zwingend erforderlich|keine zwingende voraussetzung|not mandatory|kein(?:e[nrms]?)? .{0,50} erforderlich|kein(?:e[nrms]?)? (?:vorherige[nrms]? |einschlagige[nrms]? )?erfahrung (?:mit|in) .{1,400} erforderlich)\b/.test(n))return 'not-required';
 if(/\b(?:desirable|preferred|ideally|advantageous|nice to have|an advantage|a plus|beneficial|deseable|valorable|se valorara|preferiblemente|ventaja|wunschenswert|von vorteil|idealerweise)\b/.test(n))return 'preferred';
 if(/\b(?:required|essential|mandatory|must|minimum|prerequisite|only candidates|only applicants|nur bewerber|solo candidatos|exclusivamente|obligatori\w*|imprescindible|requisito minimo|minimo|se requiere|se exige|se solicita|requerid\w*|debe\w*|erforderlich|zwingend|voraussetzung|mindestens|al menos)\b/.test(n))return 'required';
 if(/\b(?:you will|responsible for|duties include|tasks include|se encargara|sera responsable|funciones incluyen|aufgaben umfassen|sie werden|verantwortlich fur)\b/.test(n))return 'duty';
 return 'unspecified';
}
const rank={required:4,duty:3,preferred:2,unspecified:1,'not-required':0};
export function strongest(items){return items.slice().sort((a,b)=>rank[b.priority]-rank[a.priority])[0];}
export function interpret(offer){
 const rows=requirementRows(offer),chunks=rows.map(x=>x.passage),hits=[],gaps=[],notRequired=[];
 for(const [id,labels,patterns,skills=[],fact=null] of [...rules,...alerts]){
   const found=rows.filter(({passage:s})=>patterns.some(p=>new RegExp('\\b(?:'+p+')\\b','i').test(normalize(s)))&&!(id==='cultures'&&cellMediaContext(normalize(s)))&&!(id==='cultures'&&/\b(?:mammalian|keratinocyte\w*|human cell\w*|celulas de mamifero|saugerzellen)\b/.test(normalize(s))&&!/\b(?:culture media|microbial|bacterial|medios de cultivo|nahrmedien)\b/.test(normalize(s)))).map(({passage:s,priority})=>({passage:s.slice(0,400),priority}));
   if(!found.length)continue;
   const best=strongest(found),item={id,label:locale(labels),...best,skills,fact};
   if(best.priority==='not-required'){notRequired.push(item);continue;}
   if(alerts.some(a=>a[0]===id)){
     if(id==='degree'&&allowsVocational(best.passage))continue;
     // A general safeguarding policy is not an individual credential requirement.
     if(id==='safeguarding'&&best.priority==='unspecified'&&!/\b(?:dbs check|enhanced dbs|clearance|certificate|certificado|fuhrungszeugnis)\b/.test(normalize(best.passage)))continue;
     gaps.push(item);
   }else hits.push(item);
 }
 for(const row of rows.filter(x=>x.priority!=='not-required'&&allowsVocational(x.passage)&&/\b(?:bachelor|master|degree|hochschulabschluss|studium|phd|ph d|doctorate|doctoral degree|doctorado|doktorgrad|promotion|grado universitario)\b/.test(normalize(x.passage))))if(!hits.some(h=>h.fact==='qualification'&&h.passage===row.passage))hits.push({id:'vocational-alternative',label:locale(['Alternativa de formación profesional','Vocational qualification alternative','Berufsabschluss als Alternative']),passage:row.passage.slice(0,400),priority:row.priority,skills:[],fact:'qualification'});
 const clinical=clinicalContext(offer);
 // The role establishes relevant field context, not an asserted list of requested methods.
 if(clinical.medical){
   const passage=rows.find(x=>x.priority!=='not-required'&&medicalRolePattern.test(normalize(x.passage)))?.passage||'';
   if(!hits.some(h=>h.fact==='clinicalQualification'))hits.push({id:'clinical-profile',label:locale(['Perfil de laboratorio clínico','Clinical laboratory background','Medizinischer Laborhintergrund']),passage:passage.slice(0,400),priority:'unspecified',skills:[],fact:'clinicalQualification'});
   if(clinical.pathology){
     const source=chunks.find(s=>/\b(?:pathologie|pathology|patologia|histopatholog\w*|histopatolog\w*)\b/.test(normalize(s)))||passage;
     hits.push({id:'pathology-context',label:locale(['Competencias afines al área de patología','Skills relevant to pathology','Für die Pathologie relevante Kompetenzen']),passage:source.slice(0,400),priority:'unspecified',skills:['ihc','if','human-samples','microscopy','buccal-cytology','sample-management'],fact:null,fieldContext:true});
   }else{
     hits.push({id:'clinical-context',label:locale(['Competencias afines al laboratorio clínico','Skills relevant to clinical laboratory work','Für das medizinische Labor relevante Kompetenzen']),passage:passage.slice(0,400),priority:'unspecified',skills:['sample-management','human-samples','immunodiagnostics','haematology','biochemistry'],fact:null,fieldContext:true});
   }
 }
 const educationText=normalize(rows.filter(x=>x.priority!=='not-required').map(x=>x.passage).join(' ')).replace(/\bschool of (?:medicine|engineering|health|public health|biological sciences|pharmacy)\b/g,'');
 const school=hits.some(x=>x.id==='school')&&/\b(?:school|pupils|classroom|teachers|science lessons|colegio|centro educativo|alumnado|docentes|schul\w*|lehrkrafte)\b/.test(educationText)&&(hits.some(x=>['experiments','stock','maintenance','safety','teaching-preparation','stock-replenishment','instrument-upkeep'].includes(x.id))||/\b(school science laboratory|school laboratory technician|science technician|schullabor|laboratorio escolar)\b/.test(normalize(offer)));
 return {hits:school?hits:hits.filter(h=>h.id!=='school'),gaps,notRequired,school,clinical,factIds:[...new Set(hits.filter(h=>h.id!=='school'||school).map(h=>h.fact).filter(Boolean))]};
}

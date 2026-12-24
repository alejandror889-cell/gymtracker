/* Datos exactos de entrenamiento, modos tácticos, módulos y fuentes.
   Base semanal: gymtracker_t_ctico_vacaciones.html (58 ejercicios exactos).
   Modos Marcha/Desfile y módulos Kine/Pista: gymtracker_t_ctico_v8_calibraci_n_total (1).tsx.
   Fuentes científicas: Instrucciones para crear GymTracker (celular y reloj).docx. */
(function () {
  window.GT = window.GT || {};

  const WORKOUT_PLAN = [
    {
      id: 'lunes',
      shortName: 'LUN',
      name: 'Lunes',
      title: 'Pierna A + Movilidad Profunda de Cadera',
      duration: '~2h',
      focus: 'Cuádriceps, estabilidad pélvica unilateral y rango articular de cadera.',
      isIntenseDay: true,
      exercises: [
        {
          id: 'lun-1',
          block: 'Cadera',
          blockTitle: 'Bloque Cadera (20 min)',
          name: 'Transiciones 90/90 en el suelo',
          sets: 3,
          target: '8 reps/lado',
          rest: 45,
          note: 'Rotación interna y externa lenta sin levantar glúteos en exceso.',
          repMin: 8,
          repMax: 8,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'lun-2',
          block: 'Cadera',
          blockTitle: 'Bloque Cadera (20 min)',
          name: 'Estiramiento profundo flexores/psoas (zancada baja)',
          sets: 3,
          target: '40s/lado',
          rest: 30,
          note: 'Retroversión pélvica, abre cara anterior sin arquear lumbar.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'lun-3',
          block: 'Cadera',
          blockTitle: 'Bloque Cadera (20 min)',
          name: 'Abducciones / pasos laterales con mini banda',
          sets: 3,
          target: '15 reps/lado',
          rest: 45,
          note: 'Despierta glúteo medio para estabilizar pelvis.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'lun-4',
          block: 'Cadera',
          blockTitle: 'Bloque Cadera (20 min)',
          name: 'Sissy squats asistidas + estocadas controladas',
          sets: 2,
          target: '10 reps',
          rest: 45,
          note: 'Lubrica cadera, rodilla y tobillo en rango completo.',
          repMin: 10,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'lun-5',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Pierna (65 min)',
          name: 'Sentadilla libre o Hack Squat',
          sets: 4,
          target: '6-10 reps',
          rest: 120,
          note: 'RIR 1-2, bajada controlada 2s, torso firme.',
          repMin: 6,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'lun-6',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Pierna (65 min)',
          name: 'Sentadilla Búlgara con mancuernas',
          sets: 4,
          target: '8-10 reps/pierna',
          rest: 90,
          note: 'Clave para estabilidad pélvica unilateral; inicia pierna más rígida.',
          repMin: 8,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'lun-7',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Pierna (65 min)',
          name: 'Prensa de piernas',
          sets: 3,
          target: '10-12 reps',
          rest: 90,
          note: 'Rango profundo sin despegar zona lumbar del respaldo.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'lun-8',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Pierna (65 min)',
          name: 'Extensión de cuádriceps en máquina',
          sets: 3,
          target: '12-15 reps',
          rest: 60,
          note: 'Pausa de 1s arriba, control excéntrico.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'lun-9',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Pierna (65 min)',
          name: 'Superserie: Gemelos de pie + Elevaciones de tibiales',
          sets: 3,
          target: '15-20 reps c/u',
          rest: 60,
          note: 'Blinda canillas contra periostitis.',
          repMin: 15,
          repMax: 20,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'lun-10',
          block: 'Abdomen',
          blockTitle: 'Bloque Abdomen Táctico (15 min)',
          name: 'Crunch en polea alta con carga pesada',
          sets: 3,
          target: '12-15 reps',
          rest: 60,
          note: 'Hipertrofia abdominal con sobrecarga progresiva.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'core'
        },
        {
          id: 'lun-11',
          block: 'Abdomen',
          blockTitle: 'Bloque Abdomen Táctico (15 min)',
          name: 'Abdominales explosivos cronometrados (anclaje pies)',
          sets: 2,
          target: '30s (>32-34 reps)',
          rest: 60,
          note: 'Meta >32-34 reps en 30s usando impulso de brazos.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'core'
        },
        {
          id: 'lun-12',
          block: 'Calma',
          blockTitle: 'Bloque Vuelta a la Calma (10 min)',
          name: 'Estiramiento pasivo cuádriceps, psoas y glúteos',
          sets: 1,
          target: '45s/zona',
          rest: 30,
          note: 'Respiración nasal profunda.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cadera'
        }
      ]
    },
    {
      id: 'martes',
      shortName: 'MAR',
      name: 'Martes',
      title: 'Torso A + Dominadas Escalera + Antebrazo + Escalera Progresiva',
      duration: '~2h 10m',
      focus: 'Tracción rumbo a 24 barras, empuje inclinado, antebrazo izq. y cardio 27m.',
      isIntenseDay: true,
      exercises: [
        {
          id: 'mar-1',
          block: 'Kine',
          blockTitle: 'Bloque Activación Escapular Kine (15 min)',
          name: 'Depresión escapular en barra o polea',
          sets: 3,
          target: '12-15 reps',
          rest: 45,
          note: 'Baja hombros lejos de orejas sin doblar codos.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        },
        {
          id: 'mar-2',
          block: 'Kine',
          blockTitle: 'Bloque Activación Escapular Kine (15 min)',
          name: 'Separación con banda elástica (Band Pull-Aparts)',
          sets: 3,
          target: '15 reps',
          rest: 45,
          note: 'Activa deltoide posterior y romboides.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        },
        {
          id: 'mar-3',
          block: 'Kine',
          blockTitle: 'Bloque Activación Escapular Kine (15 min)',
          name: 'Curl bayesiano ligero en polea',
          sets: 3,
          target: '12-15 reps',
          rest: 45,
          note: 'Codo ligeramente detrás del torso, hombro estable.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'brazo'
        },
        {
          id: 'mar-4',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Torso (60 min)',
          name: 'Dominadas estrictas en escalera inversa',
          sets: 5,
          target: '10-8-6-6-5 reps',
          rest: 120,
          note: 'Acumulación de volumen técnico rumbo a 24 barras.',
          repMin: 5,
          repMax: 10,
          ladderTargets: [10, 8, 6, 6, 5],
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_traccion'
        },
        {
          id: 'mar-5',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Torso (60 min)',
          name: 'Press banca inclinado con mancuernas',
          sets: 4,
          target: '8-10 reps',
          rest: 90,
          note: 'Escápulas retraídas, bajada controlada.',
          repMin: 8,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_empuje'
        },
        {
          id: 'mar-6',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Torso (60 min)',
          name: 'Remo unilateral con mancuerna',
          sets: 4,
          target: '10-12 reps/brazo',
          rest: 75,
          note: 'REGLA LADO DÉBIL: Inicia siempre con brazo izquierdo e iguala reps con derecho.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_traccion'
        },
        {
          id: 'mar-7',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Torso (60 min)',
          name: 'Fondos en paralelas (Dips)',
          sets: 3,
          target: '8-12 reps',
          rest: 90,
          note: 'Empuje corporal completo.',
          repMin: 8,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_empuje'
        },
        {
          id: 'mar-8',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Torso (60 min)',
          name: 'Superserie Brazos: Curl barra Z + Extensión tríceps polea cuerda',
          sets: 3,
          target: '10-12 reps c/u',
          rest: 60,
          note: 'Sin balanceo de torso.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'brazo'
        },
        {
          id: 'mar-9',
          block: 'Antebrazo',
          blockTitle: 'Bloque Rehabilitación Antebrazo Izquierdo A (12 min)',
          name: 'Curl de muñeca unilateral con mancuerna',
          sets: 3,
          target: '12-15 reps',
          rest: 45,
          note: 'Inicia brazo izquierdo, bajada lenta 2s.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'antebrazo'
        },
        {
          id: 'mar-10',
          block: 'Antebrazo',
          blockTitle: 'Bloque Rehabilitación Antebrazo Izquierdo A (12 min)',
          name: 'Curl inverso de muñeca unilateral',
          sets: 3,
          target: '12-15 reps',
          rest: 45,
          note: 'Extensores de antebrazo, inicia izquierda.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'antebrazo'
        },
        {
          id: 'mar-11',
          block: 'Antebrazo',
          blockTitle: 'Bloque Rehabilitación Antebrazo Izquierdo A (12 min)',
          name: 'Cuelgues pasivos en barra (Dead Hangs)',
          sets: 3,
          target: '35-50s',
          rest: 60,
          note: 'Aprieta fuerte con mano izquierda; descomprime columna.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'antebrazo'
        },
        {
          id: 'mar-12',
          block: 'Cardio',
          blockTitle: 'Bloque Cardio Escalera Progresiva (27 min)',
          name: 'Escalera Progresiva en caminadora',
          sets: 1,
          target: '27 min',
          rest: 60,
          note: '5m rápida + 5m inclinación máx SIN agarrarse + 5m casi trote + 10m trote + 2m enfriar.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        }
      ]
    },
    {
      id: 'miercoles',
      shortName: 'MIÉ',
      name: 'Miércoles',
      title: 'HIIT Pesas Rusas + Hombros/Agarre + Zona 2',
      duration: '~1h 50m',
      focus: 'Circuito Kettlebell de 5 rondas, pinch grip y oxidación de grasa Zona 2.',
      isIntenseDay: true,
      exercises: [
        {
          id: 'mie-1',
          block: 'Cadera',
          blockTitle: 'Bloque Apertura de Cadera (15 min)',
          name: 'Transiciones 90/90 + Estiramiento dinámico flexores',
          sets: 3,
          target: '8 reps / 30s',
          rest: 30,
          note: 'Prepara bisagra explosiva sin cargar lumbar.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'mie-2',
          block: 'HIIT',
          blockTitle: 'Bloque Circuito HIIT Pesas Rusas Optimizado (40 min / 4-5 rondas)',
          name: 'Kettlebell Swing (Rondas 1-5)',
          sets: 5,
          target: '15 reps',
          rest: 15,
          note: 'Explosividad de cadera estando fresco; espalda neutra.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'cadera'
        },
        {
          id: 'mie-3',
          block: 'HIIT',
          blockTitle: 'Bloque Circuito HIIT Pesas Rusas Optimizado (40 min / 4-5 rondas)',
          name: 'Thruster unilateral con Kettlebell (sentadilla a press)',
          sets: 5,
          target: '10-12 reps/brazo',
          rest: 15,
          note: 'Inicia brazo izquierdo, iguala reps con derecho.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'mie-4',
          block: 'HIIT',
          blockTitle: 'Bloque Circuito HIIT Pesas Rusas Optimizado (40 min / 4-5 rondas)',
          name: 'Gorilla Row o Remo unilateral con Kettlebell',
          sets: 5,
          target: '10-12 reps/brazo',
          rest: 15,
          note: 'Tracción de espalda añadida para equilibrar empuje.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_traccion'
        },
        {
          id: 'mie-5',
          block: 'HIIT',
          blockTitle: 'Bloque Circuito HIIT Pesas Rusas Optimizado (40 min / 4-5 rondas)',
          name: 'Peso muerto maleta ("caja de munición")',
          sets: 5,
          target: '10-12 reps/lado',
          rest: 15,
          note: 'Inicia brazo izquierdo; abdomen rígido anti-inclinación lateral.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'core'
        },
        {
          id: 'mie-6',
          block: 'HIIT',
          blockTitle: 'Bloque Circuito HIIT Pesas Rusas Optimizado (40 min / 4-5 rondas)',
          name: 'Plancha pasando Kettlebell de lado a lado',
          sets: 5,
          target: '20 reps totales',
          rest: 15,
          note: 'Anti-rotación estricta, cadera inmóvil.',
          repMin: 20,
          repMax: 20,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'core'
        },
        {
          id: 'mie-7',
          block: 'HIIT',
          blockTitle: 'Bloque Circuito HIIT Pesas Rusas Optimizado (40 min / 4-5 rondas)',
          name: 'Rotaciones de core con disco de 10 kg (estilo lucha)',
          sets: 5,
          target: '10 reps/lado',
          rest: 90,
          note: 'Pivota pie trasero para girar desde cadera/torso. Descansa 90s al terminar cada ronda.',
          repMin: 10,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'core'
        },
        {
          id: 'mie-8',
          block: 'Fuerza',
          blockTitle: 'Bloque Accesorios Hombros y Agarre (20 min)',
          name: 'Face Pulls en polea',
          sets: 3,
          target: '15 reps',
          rest: 60,
          note: 'Rotación externa al final del tirón.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'hombro'
        },
        {
          id: 'mie-9',
          block: 'Fuerza',
          blockTitle: 'Bloque Accesorios Hombros y Agarre (20 min)',
          name: 'Elevaciones laterales con mancuerna',
          sets: 3,
          target: '12-15 reps',
          rest: 60,
          note: 'Sube hasta paralelo sin encoger trapecios.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'hombro'
        },
        {
          id: 'mie-10',
          block: 'Antebrazo',
          blockTitle: 'Bloque Accesorios Hombros y Agarre (20 min)',
          name: 'Sostén isométrico de disco 10 kg en pinza (Pinch Grip)',
          sets: 3,
          target: '35-45s/mano',
          rest: 45,
          note: 'Inicia mano izquierda; fuerza pura de dedos y antebrazo.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: true,
          zone: 'antebrazo'
        },
        {
          id: 'mie-11',
          block: 'Cardio',
          blockTitle: 'Bloque Remate Aeróbico Zona 2 (25 min)',
          name: 'Trote suave Zona 2 o caminata inclinada',
          sets: 1,
          target: '25 min',
          rest: 60,
          note: 'Ritmo conversacional para oxidar grasa sin elevar cortisol.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        }
      ]
    },
    {
      id: 'jueves',
      shortName: 'JUE',
      name: 'Jueves',
      title: 'Descanso Activo y Movilidad Articular',
      duration: '~1h',
      focus: 'Bajar cortisol, regenerar SNC y descompresión profunda de cadera y lumbar.',
      isIntenseDay: false,
      exercises: [
        {
          id: 'jue-1',
          block: 'Cardio',
          blockTitle: 'Bloque Cardio Regenerativo Zona 2 (40 min)',
          name: 'Caminata rápida al aire libre o cinta Zona 2',
          sets: 1,
          target: '40 min',
          rest: 60,
          note: 'Baja cortisol y recupera sistema nervioso.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'jue-2',
          block: 'Cadera',
          blockTitle: 'Bloque Movilidad Profunda Cadera y Lumbar (20 min)',
          name: 'Secuencia 90/90 + Couch Stretch + Gato-Camello + Respiración',
          sets: 2,
          target: '10 min',
          rest: 30,
          note: 'Recuperación articular completa.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cadera'
        }
      ]
    },
    {
      id: 'viernes',
      shortName: 'VIE',
      name: 'Viernes',
      title: 'Pierna B (Cadena Posterior) + Abdomen + Paseo Granjero',
      duration: '~2h 10m',
      focus: 'Isquios, glúteos, simulacro 64 abs/min y paseo del granjero pesado.',
      isIntenseDay: true,
      exercises: [
        {
          id: 'vie-1',
          block: 'Cadera',
          blockTitle: 'Bloque Activación Kine Cadera (20 min)',
          name: 'Movilidad 90/90 + Flexores + Activación glúteo medio mini banda',
          sets: 3,
          target: '12-15 reps',
          rest: 45,
          note: 'Calibración pélvica pre-carga.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'vie-2',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Posterior (65 min)',
          name: 'Peso muerto rumano (barra o mancuernas)',
          sets: 4,
          target: '8-10 reps',
          rest: 120,
          note: 'Empuja cadera atrás, tensión constante en isquios.',
          repMin: 8,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'vie-3',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Posterior (65 min)',
          name: 'Hip Thrust con barra',
          sets: 4,
          target: '10-12 reps',
          rest: 90,
          note: 'Pausa de 1s arriba apretando glúteos, mirada al frente.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'vie-4',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Posterior (65 min)',
          name: 'Zancadas caminando con mancuernas',
          sets: 3,
          target: '10-12 pasos/pierna',
          rest: 90,
          note: 'Estabilidad dinámica unilateral de cadera.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'vie-5',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Posterior (65 min)',
          name: 'Curl femoral tumbado o sentado',
          sets: 4,
          target: '10-12 reps',
          rest: 60,
          note: 'Control excéntrico de 2-3s.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'vie-6',
          block: 'Fuerza',
          blockTitle: 'Bloque Fuerza e Hipertrofia Posterior (65 min)',
          name: 'Gemelos sentado o en prensa',
          sets: 4,
          target: '15 reps',
          rest: 60,
          note: 'Pausa abajo para estirar tendón de Aquiles.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'pierna'
        },
        {
          id: 'vie-7',
          block: 'Abdomen',
          blockTitle: 'Bloque Abdomen Mixto Táctico (15 min)',
          name: 'Elevaciones de piernas colgado en barra',
          sets: 3,
          target: '10-12 reps',
          rest: 60,
          note: 'Sin balanceo; refuerza agarre y abdomen bajo.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'core'
        },
        {
          id: 'vie-8',
          block: 'Abdomen',
          blockTitle: 'Bloque Abdomen Mixto Táctico (15 min)',
          name: 'Simulacro 1 min abdominales explosivos + Plancha con carga',
          sets: 3,
          target: '1x60s + 2x45s',
          rest: 60,
          note: 'Ensayo real rumbo a 64 abs/min.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: true,
          zone: 'core'
        },
        {
          id: 'vie-9',
          block: 'Antebrazo',
          blockTitle: 'Bloque Rehabilitación Antebrazo Izquierdo B + Cierre (22 min)',
          name: "Paseo del granjero pesado (Farmer's Walk)",
          sets: 4,
          target: '35-40 metros',
          rest: 60,
          note: 'Aprieta fuerte mancuerna izquierda; pelvis nivelada sin balanceo.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: true,
          zone: 'antebrazo'
        },
        {
          id: 'vie-10',
          block: 'Calma',
          blockTitle: 'Bloque Rehabilitación Antebrazo Izquierdo B + Cierre (22 min)',
          name: 'Estiramiento dirigido isquios, glúteos y flexores',
          sets: 1,
          target: '10 min (45s/grupo)',
          rest: 30,
          note: '45s por grupo muscular.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cadera'
        }
      ]
    },
    {
      id: 'sabado',
      shortName: 'SÁB',
      name: 'Sábado',
      title: 'Torso B (Espalda, Hombros, Énfasis Brazos) + Remate Metabólico',
      duration: '~2h',
      focus: 'Volumen de brazos, espalda con pecho apoyado, antebrazo C y remate cardio.',
      isIntenseDay: true,
      exercises: [
        {
          id: 'sab-1',
          block: 'Kine',
          blockTitle: 'Bloque Activación Escapular Kine (15 min)',
          name: 'Depresión escapular + Banda elástica + Curl bayesiano ligero',
          sets: 3,
          target: '12-15 reps',
          rest: 45,
          note: 'Preparación hombro sano.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        },
        {
          id: 'sab-2',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Jalón al pecho (agarre neutro o prono)',
          sets: 4,
          target: '8-12 reps',
          rest: 90,
          note: 'Tira con codos hacia abajo y atrás.',
          repMin: 8,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_traccion'
        },
        {
          id: 'sab-3',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Remo en máquina con pecho apoyado',
          sets: 4,
          target: '10-12 reps',
          rest: 90,
          note: 'Protege zona lumbar tras el viernes.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_traccion'
        },
        {
          id: 'sab-4',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Press militar sentado con mancuernas',
          sets: 3,
          target: '8-10 reps',
          rest: 90,
          note: 'Abdomen firme, sin arquear espalda.',
          repMin: 8,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'hombro'
        },
        {
          id: 'sab-5',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Elevaciones laterales (polea o mancuerna)',
          sets: 4,
          target: '12-15 reps',
          rest: 60,
          note: 'Tensión continua para amplitud de hombro.',
          repMin: 12,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'hombro'
        },
        {
          id: 'sab-6',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Curl martillo unilateral pesado',
          sets: 4,
          target: '10-12 reps/brazo',
          rest: 60,
          note: 'Inicia brazo izquierdo; ataca bíceps y braquiorradial.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'brazo'
        },
        {
          id: 'sab-7',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Curl inclinado en banco con mancuernas',
          sets: 3,
          target: '10-12 reps',
          rest: 60,
          note: 'Estiramiento completo de bíceps.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'brazo'
        },
        {
          id: 'sab-8',
          block: 'Fuerza',
          blockTitle: 'Bloque Hipertrofia Torso y Énfasis Brazos (65 min)',
          name: 'Press francés o extensión tras nuca en polea',
          sets: 4,
          target: '10-12 reps',
          rest: 60,
          note: 'Volumen completo de tríceps.',
          repMin: 10,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'brazo'
        },
        {
          id: 'sab-9',
          block: 'Antebrazo',
          blockTitle: 'Bloque Rehabilitación Antebrazo Izquierdo C (10 min)',
          name: 'Curl de muñeca unilateral + Extensión de dedos con banda',
          sets: 3,
          target: '15 reps',
          rest: 45,
          note: 'Equilibrio flexor/extensor de antebrazo.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'antebrazo'
        },
        {
          id: 'sab-10',
          block: 'Cardio',
          blockTitle: 'Bloque Remate Cardio / Metabólico (27 min)',
          name: 'Escalera Progresiva 27 min (o 3 rondas ligeras KB Thruster + Plancha + Disco 10kg)',
          sets: 1,
          target: '27 min',
          rest: 60,
          note: 'Sin swings ni peso muerto maleta para cuidar lumbar.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        }
      ]
    },
    {
      id: 'domingo',
      shortName: 'DOM',
      name: 'Domingo',
      title: 'Descanso Total y Recuperación Integral',
      duration: 'Todo el día',
      focus: 'Supercompensación muscular, sueño profundo y balance nutricional.',
      isIntenseDay: false,
      exercises: [
        {
          id: 'dom-1',
          block: 'Calma',
          blockTitle: 'Bloque Recuperación',
          name: 'Sueño profundo 8-9h + Proteína 120-140g + Hidratación + Revisión semanal',
          sets: 1,
          target: 'Todo el día',
          rest: 60,
          note: 'Consolidación de hipertrofia y bajada de grasa abdominal.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'general'
        }
      ]
    }
  ];

  // Modos tácticos tomados literalmente de gymtracker_t_ctico_v8_calibraci_n_total (1).tsx
  const TACTICAL_MODES = {
    marcha: {
      id: 'marcha',
      title: 'Protocolo S.O.S: Marcha 30kg',
      focus: 'Descompresión Espinal y Reparación',
      duration: 'Adaptado S.O.S.',
      exercises: [
        {
          id: 'mar-sos-1',
          block: 'SOS',
          blockTitle: 'Fase 1: Descompresión Lumbar',
          name: 'Colgarse en barra (Dead Hang)',
          sets: 4,
          target: '45 seg',
          rest: 45,
          note: 'Estira la columna comprimida.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'general'
        },
        {
          id: 'mar-sos-2',
          block: 'SOS',
          blockTitle: 'Fase 1: Descompresión Lumbar',
          name: 'Rodillas al pecho acostado',
          sets: 3,
          target: '1 min',
          rest: 30,
          note: 'Relaja la tensión lumbar.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'general'
        },
        {
          id: 'mar-sos-3',
          block: 'SOS',
          blockTitle: 'Fase 2: Tren Superior (Sin carga axial)',
          name: 'Press de Pecho (Máquina o Suelo)',
          sets: 4,
          target: '10 reps',
          rest: 90,
          note: 'Prohibido ejercicios de pie.',
          repMin: 10,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_empuje'
        },
        {
          id: 'mar-sos-4',
          block: 'SOS',
          blockTitle: 'Fase 2: Tren Superior (Sin carga axial)',
          name: 'Remo sentado en polea',
          sets: 4,
          target: '12 reps',
          rest: 90,
          note: 'Apoya el pecho.',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'torso_traccion'
        },
        {
          id: 'mar-sos-5',
          block: 'SOS',
          blockTitle: 'Fase 3: Retorno Venoso',
          name: 'Piernas en alto contra pared',
          sets: 1,
          target: '10 minutos',
          rest: 30,
          note: 'Drena ácido láctico.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'general'
        }
      ]
    },
    desfile: {
      id: 'desfile',
      title: 'Reparación Post-Desfile',
      focus: 'Descarga de Gemelos y Postura',
      duration: 'Adaptado S.O.S.',
      exercises: [
        {
          id: 'des-sos-1',
          block: 'SOS',
          blockTitle: 'Fase 1: Liberación de Tren Inferior',
          name: 'Foam Roller en Gemelos y Fascia Plantar',
          sets: 1,
          target: '5 min por pierna',
          rest: 30,
          note: '',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'pierna'
        },
        {
          id: 'des-sos-2',
          block: 'SOS',
          blockTitle: 'Fase 1: Liberación de Tren Inferior',
          name: 'Estiramiento Isquiotibiales',
          sets: 3,
          target: '1 min',
          rest: 30,
          note: '',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'pierna'
        },
        {
          id: 'des-sos-3',
          block: 'SOS',
          blockTitle: 'Fase 2: Contra-Postura',
          name: 'Face Pulls (Polea a la cara)',
          sets: 4,
          target: '15 reps',
          rest: 60,
          note: 'Relaja trapecios.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'hombro'
        },
        {
          id: 'des-sos-4',
          block: 'SOS',
          blockTitle: 'Fase 2: Contra-Postura',
          name: 'Elevaciones laterales SENTADO',
          sets: 4,
          target: '12 reps',
          rest: 60,
          note: 'Protege espalda baja.',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: true,
          zone: 'hombro'
        }
      ]
    }
  };

  // Módulo Kine tomado literalmente del TSX v8
  const KINE_PROTOCOLS = {
    escapular: {
      blockTitle: 'Pauta Kine: Estabilidad Escapular',
      exercises: [
        {
          id: 'kine-esc-1',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Estabilidad Escapular',
          name: 'Depresión escapular',
          sets: 3,
          target: '12 reps',
          rest: 45,
          note: 'Foco en bajar los hombros.',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        },
        {
          id: 'kine-esc-2',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Estabilidad Escapular',
          name: 'Separación de la banda (Pull apart)',
          sets: 3,
          target: '15 reps',
          rest: 45,
          note: '',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        },
        {
          id: 'kine-esc-3',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Estabilidad Escapular',
          name: 'Pulldown sentado con banda',
          sets: 4,
          target: '20 reps',
          rest: 45,
          note: 'Quitar si produce dolor.',
          repMin: 20,
          repMax: 20,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'torso_traccion'
        },
        {
          id: 'kine-esc-4',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Estabilidad Escapular',
          name: 'Curl bayesiano con banda',
          sets: 4,
          target: '12 reps',
          rest: 45,
          note: '',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'brazo'
        },
        {
          id: 'kine-esc-5',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Estabilidad Escapular',
          name: 'Levantamiento de banco estático',
          sets: 2,
          target: '8 reps',
          rest: 45,
          note: 'Mantenciones de segundos.',
          repMin: 8,
          repMax: 8,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        },
        {
          id: 'kine-esc-6',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Estabilidad Escapular',
          name: 'Rotación alterna de polos',
          sets: 3,
          target: '12 reps',
          rest: 45,
          note: '',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'hombro'
        }
      ]
    },
    cadera: {
      blockTitle: 'Pauta Kine: Movilidad de Cadera',
      exercises: [
        {
          id: 'kine-cad-1',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Movilidad de Cadera',
          name: 'Elevaciones de pierna con mini banda',
          sets: 3,
          target: '12 reps',
          rest: 45,
          note: 'Trabajo enfocado en cadera.',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'kine-cad-2',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Movilidad de Cadera',
          name: 'Flexión de cadera acostado con mini banda',
          sets: 3,
          target: '12 reps',
          rest: 45,
          note: 'Fortalecimiento de cadera.',
          repMin: 12,
          repMax: 12,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'kine-cad-3',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Movilidad de Cadera',
          name: 'Sentadillas Sissy asistida por peso corporal',
          sets: 3,
          target: '10 reps',
          rest: 45,
          note: 'Fuerza y estabilidad.',
          repMin: 10,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'pierna'
        },
        {
          id: 'kine-cad-4',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Movilidad de Cadera',
          name: 'Estocada de rodillas',
          sets: 2,
          target: '10 reps',
          rest: 45,
          note: 'Estiramiento flexor de la cadera.',
          repMin: 10,
          repMax: 10,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        },
        {
          id: 'kine-cad-5',
          block: 'Kine',
          blockTitle: 'Pauta Kine: Movilidad de Cadera',
          name: 'Estiramiento de mariposa',
          sets: 2,
          target: '15 reps',
          rest: 30,
          note: 'Elongaciones de 15 segundos.',
          repMin: 15,
          repMax: 15,
          isTimedOrDistance: false,
          isWeighted: false,
          zone: 'cadera'
        }
      ]
    }
  };

  function getKineProtocolsForDay(dayId, tacticalMode) {
    if (tacticalMode === 'marcha' || tacticalMode === 'desfile') {
      return ['escapular'];
    }
    if (dayId === 'lunes' || dayId === 'miercoles' || dayId === 'viernes') {
      return ['cadera'];
    }
    if (dayId === 'martes' || dayId === 'sabado') {
      return ['escapular'];
    }
    return ['escapular', 'cadera'];
  }

  // Módulo Pista tomado literalmente del TSX v8
  const TRACK_PROTOCOLS = {
    vo2: {
      blockTitle: 'Pista Específica: VO2 Máx y Velocidad',
      isIntense: true,
      exercises: [
        {
          id: 'pista-vo2-1',
          block: 'Pista',
          blockTitle: 'Pista Específica: VO2 Máx y Velocidad',
          name: 'Calentamiento Dinámico',
          sets: 1,
          target: '2 km',
          rest: 60,
          note: 'Trote suave. LUEGO: Rodillas al pecho (Skipping) y Taloneo 30 seg c/u.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-vo2-2',
          block: 'Pista',
          blockTitle: 'Pista Específica: VO2 Máx y Velocidad',
          name: 'Intervalos VO2 Máx (400m)',
          sets: 6,
          target: '400m',
          rest: 90,
          note: 'OBJETIVO: 1:25 - 1:30 min. Descanso: 90 seg.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-vo2-3',
          block: 'Pista',
          blockTitle: 'Pista Específica: VO2 Máx y Velocidad',
          name: 'Potencia Corta',
          sets: 4,
          target: '200m',
          rest: 90,
          note: 'Sprint controlado más rápido que el de prueba.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-vo2-4',
          block: 'Pista',
          blockTitle: 'Pista Específica: VO2 Máx y Velocidad',
          name: 'Recuperación y Elongación Crítica',
          sets: 1,
          target: '800m',
          rest: 45,
          note: 'Caminata. LUEGO: Estirar Gemelos (en escalón), Isquios y Psoas por 45 seg c/u.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        }
      ]
    },
    umbral: {
      blockTitle: 'Pista Umbral: Tolerancia al Lactato',
      isIntense: true,
      exercises: [
        {
          id: 'pista-umb-1',
          block: 'Pista',
          blockTitle: 'Pista Umbral: Tolerancia al Lactato',
          name: 'Calentamiento',
          sets: 1,
          target: '1.5 km',
          rest: 60,
          note: 'Trote ligero + rotación de caderas.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-umb-2',
          block: 'Pista',
          blockTitle: 'Pista Umbral: Tolerancia al Lactato',
          name: 'Tempo Run',
          sets: 1,
          target: '3 a 4 km',
          rest: 60,
          note: 'Ritmo duro y sostenido (4:10 - 4:20 min/km).',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-umb-3',
          block: 'Pista',
          blockTitle: 'Pista Umbral: Tolerancia al Lactato',
          name: 'Recuperación y Elongación Crítica',
          sets: 1,
          target: '1 km',
          rest: 45,
          note: 'Caminata. LUEGO: Elongar Cuádriceps, Glúteos y Tensor de la Fascia Lata 45 seg c/u.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        }
      ]
    },
    zona2: {
      blockTitle: 'Pista Aeróbica: Zona 2',
      isIntense: false,
      exercises: [
        {
          id: 'pista-z2-1',
          block: 'Pista',
          blockTitle: 'Pista Aeróbica: Zona 2',
          name: 'Calentamiento Suave',
          sets: 1,
          target: '5 min',
          rest: 45,
          note: 'Caminata activa antes de trotar.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-z2-2',
          block: 'Pista',
          blockTitle: 'Pista Aeróbica: Zona 2',
          name: 'Fondo Largo y Lento',
          sets: 1,
          target: '45 a 60 min',
          rest: 60,
          note: 'Debes poder hablar. Recupera el músculo y crea fondo.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        },
        {
          id: 'pista-z2-3',
          block: 'Pista',
          blockTitle: 'Pista Aeróbica: Zona 2',
          name: 'Elongación Fascial',
          sets: 1,
          target: '15 min',
          rest: 30,
          note: 'Estiramiento de Fascia Plantar, Gemelos y Sóleo. 1 min por zona. Fundamental para prevenir lesiones de marcha.',
          repMin: null,
          repMax: null,
          isTimedOrDistance: true,
          isWeighted: false,
          zone: 'cardio'
        }
      ]
    }
  };

  function getTrackProtocolForDay(dayId) {
    if (dayId === 'lunes' || dayId === 'martes') return TRACK_PROTOCOLS.vo2;
    if (dayId === 'miercoles' || dayId === 'jueves') return TRACK_PROTOCOLS.umbral;
    return TRACK_PROTOCOLS.zona2;
  }

  // Alternativas seguras sin esa zona: SOLO nombres exactos que ya existen en el HTML o TSX
  const SAFE_ALTERNATIVES_BY_ZONE = {
    cadera: [
      'Press de Pecho (Máquina o Suelo)',
      'Remo sentado en polea',
      'Piernas en alto contra pared'
    ],
    pierna: [
      'Press de Pecho (Máquina o Suelo)',
      'Remo sentado en polea',
      'Piernas en alto contra pared'
    ],
    torso_empuje: [
      'Caminata rápida al aire libre o cinta Zona 2',
      'Transiciones 90/90 en el suelo',
      'Piernas en alto contra pared'
    ],
    torso_traccion: [
      'Caminata rápida al aire libre o cinta Zona 2',
      'Transiciones 90/90 en el suelo',
      'Piernas en alto contra pared'
    ],
    hombro: [
      'Caminata rápida al aire libre o cinta Zona 2',
      'Transiciones 90/90 en el suelo',
      'Piernas en alto contra pared'
    ],
    brazo: [
      'Caminata rápida al aire libre o cinta Zona 2',
      'Transiciones 90/90 en el suelo',
      'Piernas en alto contra pared'
    ],
    antebrazo: [
      'Caminata rápida al aire libre o cinta Zona 2',
      'Transiciones 90/90 en el suelo',
      'Piernas en alto contra pared'
    ],
    core: [
      'Caminata rápida al aire libre o cinta Zona 2',
      'Rodillas al pecho acostado',
      'Piernas en alto contra pared'
    ],
    cardio: [
      'Transiciones 90/90 en el suelo',
      'Rodillas al pecho acostado',
      'Piernas en alto contra pared'
    ],
    general: [
      'Rodillas al pecho acostado',
      'Piernas en alto contra pared',
      'Transiciones 90/90 en el suelo'
    ]
  };

  const BLOCK_META = {
    Cadera: { label: 'Movilidad / Cadera', className: 'blk-cadera' },
    Kine: { label: 'Kine / Escápula', className: 'blk-kine' },
    Fuerza: { label: 'Fuerza / Hipertrofia', className: 'blk-fuerza' },
    Antebrazo: { label: 'Rehab Antebrazo Izq.', className: 'blk-antebrazo' },
    HIIT: { label: 'HIIT Pesas Rusas', className: 'blk-hiit' },
    Cardio: { label: 'Cardio / Zona 2', className: 'blk-cardio' },
    Abdomen: { label: 'Abdomen Táctico', className: 'blk-abdomen' },
    Calma: { label: 'Vuelta a la Calma', className: 'blk-calma' },
    Pista: { label: 'Pista Atlética', className: 'blk-pista' },
    SOS: { label: 'Protocolo S.O.S.', className: 'blk-sos' }
  };

  // Únicas 2 fuentes científicas incluidas en el documento de instrucciones
  const SCIENTIFIC_SOURCES = [
    {
      id: 'acsm-2026',
      title: 'Guía 2026 del American College of Sports Medicine sobre entrenamiento de fuerza en adultos sanos',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/',
      linkLabel: 'texto completo (PMC12965823)',
      points: [
        'Fuerza: cerca del 80 % del máximo, 2 a 3 series por ejercicio.',
        'Músculo: unas 10 series semanales por grupo.',
        'Potencia: 30 a 70 % del máximo, con la subida rápida.'
      ]
    },
    {
      id: 'oms-2020',
      title: 'Directrices 2020 de la OMS',
      url: null,
      linkLabel: null,
      points: [
        '150 a 300 minutos semanales de actividad moderada o 75 a 150 intensa, más fuerza al menos 2 días.'
      ]
    }
  ];

  // Buscar ejercicio por id en todas las fuentes exactas
  function findExerciseById(exId) {
    for (const day of WORKOUT_PLAN) {
      const found = day.exercises.find((e) => e.id === exId);
      if (found) return found;
    }
    for (const modeKey of Object.keys(TACTICAL_MODES)) {
      const found = TACTICAL_MODES[modeKey].exercises.find((e) => e.id === exId);
      if (found) return found;
    }
    for (const kKey of Object.keys(KINE_PROTOCOLS)) {
      const found = KINE_PROTOCOLS[kKey].exercises.find((e) => e.id === exId);
      if (found) return found;
    }
    for (const tKey of Object.keys(TRACK_PROTOCOLS)) {
      const found = TRACK_PROTOCOLS[tKey].exercises.find((e) => e.id === exId);
      if (found) return found;
    }
    return null;
  }

  function getAllKnownExercises() {
    const list = [];
    for (const day of WORKOUT_PLAN) {
      for (const e of day.exercises) list.push(e);
    }
    for (const modeKey of Object.keys(TACTICAL_MODES)) {
      for (const e of TACTICAL_MODES[modeKey].exercises) list.push(e);
    }
    for (const kKey of Object.keys(KINE_PROTOCOLS)) {
      for (const e of KINE_PROTOCOLS[kKey].exercises) list.push(e);
    }
    for (const tKey of Object.keys(TRACK_PROTOCOLS)) {
      for (const e of TRACK_PROTOCOLS[tKey].exercises) list.push(e);
    }
    return list;
  }

  window.GT.DATA = {
    WORKOUT_PLAN,
    TACTICAL_MODES,
    KINE_PROTOCOLS,
    TRACK_PROTOCOLS,
    SAFE_ALTERNATIVES_BY_ZONE,
    BLOCK_META,
    SCIENTIFIC_SOURCES,
    getKineProtocolsForDay,
    getTrackProtocolForDay,
    findExerciseById,
    getAllKnownExercises
  };
})();

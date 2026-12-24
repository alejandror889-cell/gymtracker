/* Guías prácticas de técnica y mapeo a miniclips vectoriales locales para los 88 ejercicios.
   Nota: referencias prácticas generales (sin citas científicas inventadas). */
(function () {
  window.GT = window.GT || {};

  const GUIDES = {
    // ======================== LUNES ========================
    'lun-1': {
      summary: 'Rotación controlada de ambas caderas sentado en el suelo para mejorar movilidad interna y externa.',
      clips: [{ anim: 'hip_90_90', label: 'Transiciones 90/90', muscle: 'Cadera y rotadores', tempo: 'Lento 2–3s' }],
      steps: [
        'Siéntate con una pierna adelante y otra al lado formando ángulos de 90° en ambas rodillas.',
        'Mantén el pecho erguido y gira lentamente las dos rodillas hacia el lado contrario sin apurarte.',
        'Apoya las manos detrás solo si necesitas equilibrio; con el tiempo reduce ese apoyo.'
      ],
      tips: [
        'Haz el cambio suave sintiendo el movimiento desde la cadera, no desde la zona lumbar.',
        'Exhala al bajar las rodillas hacia el nuevo lado.'
      ],
      avoid: [
        'Dejar caer las piernas de golpe con inercia.',
        'Levantar en exceso los glúteos del suelo o encorvar toda la espalda.'
      ]
    },
    'lun-2': {
      summary: 'Estiramiento en zancada baja para soltar la cara anterior de la cadera (psoas y flexores).',
      clips: [{ anim: 'hip_flexor_lunge', label: 'Zancada baja psoas', muscle: 'Flexores de cadera', tempo: 'Mantén 40s/lado' }],
      steps: [
        'Apoya una rodilla en colchoneta y adelanta el otro pie hasta formar cerca de 90° en la rodilla frontal.',
        'Aprieta el glúteo de la pierna trasera y mete ligeramente la pelvis hacia adentro (retroversión).',
        'Avanza apenas unos centímetros hacia adelante manteniendo el torso alto y respira lento.'
      ],
      tips: [
        'Si sientes molestias en la rodilla trasera, pon doble colchoneta o toalla doblada.',
        'Notarás tensión suave al frente de la cadera trasera, no en la espalda baja.'
      ],
      avoid: [
        'Arquear la zona lumbar hacia atrás para “avanzar más”.',
        'Contener la respiración durante el estiramiento.'
      ]
    },
    'lun-3': {
      summary: 'Pasos laterales con mini banda elástica para activar glúteo medio y estabilizar la pelvis.',
      clips: [{ anim: 'band_lateral_walk', label: 'Pasos laterales banda', muscle: 'Glúteo medio', tempo: 'Controlado' }],
      steps: [
        'Coloca la mini banda sobre rodillas o tobillos y flexiona levemente caderas y rodillas.',
        'Da un paso lateral abriendo desde la cadera mientras mantienes el pie de apoyo firme.',
        'Acerca el otro pie solo hasta la mitad para no perder la tensión de la banda.'
      ],
      tips: [
        'Mantén las puntas de los pies mirando al frente y el torso estable sin balancearlo.',
        'Usa la misma cantidad de pasos hacia cada lado.'
      ],
      avoid: [
        'Juntar demasiado los pies perdiendo tensión en la banda.',
        'Dejar que las rodillas se metan hacia adentro.'
      ]
    },
    'lun-4': {
      summary: 'Combinación de sissy squats asistidas y estocadas controladas para lubricar cadera, rodilla y tobillo.',
      clips: [
        { anim: 'sissy_squat_assisted', label: 'Sissy squat asistida', muscle: 'Cuádriceps y rodilla', tempo: 'Bajada 2–3s' },
        { anim: 'lunge_controlled', label: 'Estocada controlada', muscle: 'Cadera y piernas', tempo: 'Lento' }
      ],
      steps: [
        'En sissy squat, sujeta un poste firme, lleva rodillas adelante y reclina el torso en línea recta desde rodillas a hombros.',
        'Baja solo hasta un rango cómodo y sin dolor, y vuelve empujando con los cuádriceps.',
        'En estocadas, da un paso controlado, baja la rodilla trasera cerca del suelo y sube empujando con todo el pie delantero.'
      ],
      tips: [
        'Calienta sin apuro: busca fluidez y rango cómodo, no velocidad.',
        'Mantén el abdomen firme para que el tronco no se quiebre.'
      ],
      avoid: [
        'Forzar la profundidad si aparece pinchazo en rodilla.',
        'Golpear el suelo con la rodilla trasera en la estocada.'
      ]
    },
    'lun-5': {
      summary: 'Sentadilla básica con barra libre o en máquina Hack para fuerza de cuádriceps y pierna.',
      clips: [{ anim: 'squat_barbell', label: 'Sentadilla', muscle: 'Cuádriceps y glúteos', tempo: '2s bajar / subir firme' }],
      steps: [
        'Coloca los pies al ancho de hombros (o ligeramente más) con las puntas apenas hacia afuera.',
        'Inhala, tensa el abdomen y baja en 2 segundos flexionando cadera y rodillas a la vez.',
        'Mantén todo el pie apoyado y sube empujando el suelo con espalda neutra.'
      ],
      tips: [
        'Alinea las rodillas con la dirección de la punta de tus pies en todo momento.',
        'Usa la profundidad máxima que logres sin redondear la zona lumbar.'
      ],
      avoid: [
        'Despegar los talones o colapsar las rodillas hacia adentro.',
        'Dejar caer el peso sin control al final de la bajada.'
      ]
    },
    'lun-6': {
      summary: 'Sentadilla unilateral con pie trasero elevado en banco para fuerza y estabilidad pélvica.',
      clips: [{ anim: 'bulgarian_split', label: 'Sentadilla Búlgara', muscle: 'Cuádriceps, glúteo y pelvis', tempo: 'Controlado 2s' }],
      steps: [
        'Apoya el empeine del pie trasero en un banco y da un paso adelante con la pierna de trabajo.',
        'Empieza por la pierna más rígida; sostén mancuernas a los lados con hombros firmes.',
        'Baja llevando la rodilla trasera hacia el suelo y sube empujando con el pie delantero.'
      ],
      tips: [
        'Inclina muy levemente el torso hacia adelante si buscas estabilidad cómoda en cadera.',
        'Haz las mismas repeticiones efectivas en ambas piernas.'
      ],
      avoid: [
        'Pararse demasiado cerca del banco levantando el talón delantero.',
        'Girar la cadera hacia un lado al subir.'
      ]
    },
    'lun-7': {
      summary: 'Empuje de piernas en prensa inclinada manteniendo la zona lumbar pegada al respaldo.',
      clips: [{ anim: 'leg_press', label: 'Prensa de piernas', muscle: 'Cuádriceps y glúteos', tempo: '2s bajar / empuje' }],
      steps: [
        'Apoya espalda y glúteos firmemente en el respaldo; sitúa los pies al ancho de hombros en la plataforma.',
        'Suelta los seguros y baja la plataforma en forma controlada hasta el rango máximo sin despegar la cadera.',
        'Empuja con toda la planta del pie hasta casi extender, sin trabar de golpe las rodillas.'
      ],
      tips: [
        'Agarra fuerte las asas laterales para fijar la pelvis al asiento.',
        'Respira antes de bajar y exhala al pasar la parte más exigente de la subida.'
      ],
      avoid: [
        'Despegar el sacro/lumbar del respaldo al fondo del recorrido.',
        'Hiperextender o “golpear” las rodillas arriba.'
      ]
    },
    'lun-8': {
      summary: 'Aislamiento de cuádriceps en máquina con pausa breve arriba y bajada lenta.',
      clips: [{ anim: 'leg_extension', label: 'Extensión cuádriceps', muscle: 'Cuádriceps', tempo: '1s pausa arriba' }],
      steps: [
        'Ajusta el respaldo para que tus rodillas queden alineadas con el eje de giro de la máquina.',
        'Coloca el rodillo justo sobre los tobillos y sujeta las asas laterales.',
        'Extiende las rodillas hasta arriba, mantén 1 segundo apretando cuádriceps y baja controlado.'
      ],
      tips: [
        'Mantén los glúteos pegados al asiento durante toda la repetición.',
        'Controla especialmente el descenso para proteger tendones y ganar estímulo.'
      ],
      avoid: [
        'Dar patadas con impulso para mover la carga.',
        'Soltar el peso de golpe al bajar.'
      ]
    },
    'lun-9': {
      summary: 'Superserie para fortalecer pantorrillas y la musculatura anterior de la canilla (tibiales).',
      clips: [
        { anim: 'calf_raise_stand', label: 'Gemelos de pie', muscle: 'Gemelos / sóleo', tempo: 'Pausa abajo y arriba' },
        { anim: 'tibialis_raise', label: 'Elevación de tibiales', muscle: 'Tibial anterior', tempo: 'Subida completa' }
      ],
      steps: [
        'En gemelos de pie, apoya la punta del pie en un escalón, baja estirando bien y sube alto haciendo una breve pausa.',
        'Sin descansar largo, pasa a tibiales: apoya espalda en pared con pies adelantados y levanta las puntas de los pies.',
        'Baja las puntas con control sin dejar que golpeen el suelo.'
      ],
      tips: [
        'Evita rebotar en el punto más bajo de gemelos.',
        'Si los tibiales arden rápido, acerca un poco los pies a la pared para regular la palanca.'
      ],
      avoid: [
        'Acortar el recorrido haciendo repeticiones rápidas a la mitad.',
        'Doblar las rodillas para ayudarte en elevaciones de tibiales.'
      ]
    },
    'lun-10': {
      summary: 'Flexión abdominal con carga en polea alta para sobrecarga progresiva del recto abdominal.',
      clips: [{ anim: 'cable_crunch', label: 'Crunch en polea alta', muscle: 'Abdomen', tempo: 'Controlado 2s' }],
      steps: [
        'Arrodíllate frente a la polea alta con cuerda sostenida a los lados de la cabeza.',
        'Fija la cadera en el lugar (sin sentarte hacia los talones) y exhala curvando la columna.',
        'Acerca las costillas hacia la pelvis, sostén un instante y regresa despacio manteniendo tensión.'
      ],
      tips: [
        'Las manos solo sostienen la cuerda: no tires con los brazos ni con el cuello.',
        'Imagina enrollar tu torso como una alfombra.'
      ],
      avoid: [
        'Bajar empujando la cadera atrás como si fuera una reverencia.',
        'Tirar del cuello hacia adelante con las manos.'
      ]
    },
    'lun-11': {
      summary: 'Abdominales veloces con pies anclados para simular la cadencia explosiva de prueba física.',
      clips: [{ anim: 'explosive_situp', label: 'Abs explosivos 30s', muscle: 'Abdomen y flexores', tempo: 'Máxima cadencia' }],
      steps: [
        'Ancla los pies de forma segura con rodillas flexionadas cerca de 90°.',
        'Arranca rápido usando el impulso de brazos hacia adelante hasta tocar muslos/rodillas con el torso.',
        'Controla apenas el retorno hasta rozar el suelo con escápulas y repite continuo.'
      ],
      tips: [
        'Marca un ritmo constante y exhala corto en cada subida.',
        'Usa el cronómetro de la app en modo 30s para medir tu progreso real.'
      ],
      avoid: [
        'Dejar caer la cabeza sin control hacia el suelo.',
        'Olvidar la técnica si empieza a molestar la zona lumbar.'
      ]
    },
    'lun-12': {
      summary: 'Vuelta a la calma con estiramientos suaves para cuádriceps, psoas y glúteos.',
      clips: [
        { anim: 'stretch_quad_stand', label: 'Cuádriceps', muscle: 'Cuádriceps', tempo: '45s suave' },
        { anim: 'hip_flexor_lunge', label: 'Psoas', muscle: 'Flexores cadera', tempo: '45s suave' },
        { anim: 'stretch_glute', label: 'Glúteos', muscle: 'Glúteos y piriforme', tempo: '45s suave' }
      ],
      steps: [
        'Para cuádriceps, lleva el talón al glúteo de pie manteniendo las rodillas juntas.',
        'Para psoas, apoya una rodilla y adelanta suavemente la cadera con espalda neutra.',
        'Para glúteos, recuéstate y cruza un tobillo sobre la rodilla opuesta acercando el muslo al pecho.'
      ],
      tips: [
        'Respira lento por la nariz para ayudar a bajar las pulsaciones.',
        'Busca tensión agradable (4–5/10), nunca dolor agudo.'
      ],
      avoid: [
        'Rebotar para intentar estirar más rápido.',
        'Arquear la espalda baja en los estiramientos de pierna.'
      ]
    },

    // ======================== MARTES ========================
    'mar-1': {
      summary: 'Activación escapular bajando los hombros lejos de las orejas sin doblar los codos.',
      clips: [{ anim: 'scapular_depression', label: 'Depresión escapular', muscle: 'Trapecio inferior y dorsal', tempo: 'Pausa 1–2s' }],
      steps: [
        'Cuélgate de una barra o agarra una polea alta con brazos completamente extendidos.',
        'Sin flexionar los codos, lleva los hombros hacia abajo y ligeramente hacia atrás.',
        'Mantén 1 segundo sintiendo la parte media de la espalda y sube controlado.'
      ],
      tips: [
        'Piensa en “guardar los hombros en los bolsillos traseros”.',
        'Excelente preparación previa para dominadas.'
      ],
      avoid: [
        'Doblar los codos convirtiéndolo en una dominada parcial.',
        'Encoger el cuello o mirar excesivamente hacia arriba.'
      ]
    },
    'mar-2': {
      summary: 'Separación horizontal con banda elástica para despertar deltoides posteriores y romboides.',
      clips: [{ anim: 'band_pull_apart', label: 'Band Pull-Apart', muscle: 'Deltoide posterior y espalda alta', tempo: 'Pausa 1s atrás' }],
      steps: [
        'Sujeta la banda al frente a la altura del pecho con codos casi extendidos.',
        'Separa las manos abriendo los brazos hasta que la banda se acerque al pecho.',
        'Aprieta suavemente los omóplatos y regresa lento manteniendo tensión.'
      ],
      tips: [
        'Mantén las costillas abajo sin arquear la espalda baja al abrir.',
        'Elige una banda que te permita hacer las 15 reps limpias sin encoger hombros.'
      ],
      avoid: [
        'Subir los hombros hacia las orejas.',
        'Usar impulso de cadera o espalda.'
      ]
    },
    'mar-3': {
      summary: 'Curl de bíceps en polea baja con el codo ligeramente detrás del torso para hombro estable.',
      clips: [{ anim: 'bayesian_curl', label: 'Curl bayesiano', muscle: 'Bíceps (cabeza larga)', tempo: 'Controlado 2s' }],
      steps: [
        'Colócate de espaldas a una polea baja dando un pequeño paso adelante con un pie.',
        'Deja que el brazo quede ligeramente atrás del tronco con hombro firme y pecho abierto.',
        'Flexiona el codo llevando la mano hacia adelante/arriba y regresa estirando con control.'
      ],
      tips: [
        'Mantén el hombro quieto atrás; solo se mueve el antebrazo.',
        'Usa carga ligera como activación previa al torso.'
      ],
      avoid: [
        'Adelantar el hombro o el codo al subir.',
        'Girar el tronco para ayudarte.'
      ]
    },
    'mar-4': {
      summary: 'Dominadas estrictas en escalera inversa buscando técnica limpia rumbo a la meta de 24 barras.',
      clips: [{ anim: 'pullup_strict', label: 'Dominada estricta', muscle: 'Dorsales, bíceps y agarre', tempo: 'Sin balanceo' }],
      steps: [
        'Agarra la barra un poco más ancho que los hombros y parte desde brazos extendidos con hombros activos.',
        'Tira llevando los codos hacia abajo y el pecho hacia la barra hasta pasar el mentón.',
        'Baja en forma controlada hasta extensión completa antes de iniciar la siguiente repetición.'
      ],
      tips: [
        'Aprieta glúteos y abdomen para evitar balancear las piernas.',
        'Respeta los 120s de descanso entre series de escalera.'
      ],
      avoid: [
        'Usar patada o balanceo (kipping) en la escalera estricta.',
        'Acortar la bajada sin estirar los codos.'
      ]
    },
    'mar-5': {
      summary: 'Press de banca inclinado con mancuernas para pectoral superior, hombros y tríceps.',
      clips: [{ anim: 'incline_db_press', label: 'Press inclinado', muscle: 'Pectoral superior y tríceps', tempo: 'Bajada 2s' }],
      steps: [
        'Ajusta el banco a 30°–45° aproximadamente; retrae escápulas y planta firme los pies.',
        'Baja las mancuernas con codos a unos 45° del torso hasta un estiramiento cómodo cerca del pecho.',
        'Empuja hacia arriba y levemente al centro sin chocar las mancuernas.'
      ],
      tips: [
        'Mantén las muñecas neutras directamente sobre los codos.',
        'Apoya siempre la espalda alta y la cabeza en el banco.'
      ],
      avoid: [
        'Abrir los codos en 90° rectos si molesta el hombro.',
        'Rebotar las mancuernas abajo.'
      ]
    },
    'mar-6': {
      summary: 'Remo unilateral con mancuerna iniciando siempre por el brazo izquierdo (lado débil).',
      clips: [{ anim: 'one_arm_db_row', label: 'Remo unilateral', muscle: 'Dorsal y espalda media', tempo: 'Pausa arriba' }],
      steps: [
        'Apoya mano y rodilla contraria en banco plano, manteniendo la espalda neutra y paralela al suelo.',
        'Empieza con el brazo izquierdo: tira llevando el codo hacia la cadera.',
        'Baja despacio estirando la escápula e iguala con el brazo derecho exactamente las mismas reps.'
      ],
      tips: [
        'Imagina tirar desde el codo y no solo con la mano.',
        'No hagas más repeticiones con el derecho que las que lograste con el izquierdo.'
      ],
      avoid: [
        'Rotar todo el tronco como un serrucho para levantar más peso.',
        'Redondear la zona lumbar.'
      ]
    },
    'mar-7': {
      summary: 'Fondos en paralelas para empuje completo de pectoral inferior, tríceps y hombros.',
      clips: [{ anim: 'dips_parallel', label: 'Fondos en paralelas', muscle: 'Pecho, tríceps y hombro', tempo: 'Bajada 2s' }],
      steps: [
        'Súbete con codos extendidos y hombros firmes lejos de las orejas.',
        'Inclina muy levemente el tronco y baja doblando codos hasta un ángulo cómodo (cerca de 90°).',
        'Empuja hacia arriba hasta extender con control.'
      ],
      tips: [
        'Mantén el core apretado para evitar columpiar las piernas.',
        'Baja solo hasta donde el hombro se sienta firme y sin molestia.'
      ],
      avoid: [
        'Dejar caer los hombros hacia adelante/arriba al fondo.',
        'Bajar con rebote brusco.'
      ]
    },
    'mar-8': {
      summary: 'Superserie de brazos combinando flexión de bíceps con barra Z y extensión de tríceps en polea.',
      clips: [
        { anim: 'ez_bar_curl', label: 'Curl barra Z', muscle: 'Bíceps', tempo: 'Sin balanceo' },
        { anim: 'tricep_rope_pushdown', label: 'Extensión polea cuerda', muscle: 'Tríceps', tempo: 'Pausa abajo' }
      ],
      steps: [
        'Curl barra Z: pega los codos a los costados, sube sin mover la espalda y baja en 2 segundos.',
        'Tríceps cuerda: codos fijos junto a las costillas; extiende hacia abajo separando ligeramente la cuerda.',
        'Vuelve arriba controlado sintiendo el tríceps sin encoger los hombros.'
      ],
      tips: [
        'Mantén las muñecas firmes y alineadas durante ambos ejercicios.',
        'Si notas fatiga en el antebrazo izquierdo, prioriza técnica estricta sobre peso.'
      ],
      avoid: [
        'Balancear la cadera para subir la barra Z.',
        'Adelantar y retroceder los codos en la polea.'
      ]
    },
    'mar-9': {
      summary: 'Curl de muñeca unilateral con palma hacia arriba para fortalecer flexores del antebrazo.',
      clips: [{ anim: 'wrist_curl', label: 'Curl de muñeca', muscle: 'Flexores antebrazo izq.', tempo: 'Bajada lenta 2s' }],
      steps: [
        'Apoya el antebrazo sobre un banco o muslo dejando la muñeca libre por fuera con la palma hacia arriba.',
        'Inicia siempre con el brazo izquierdo; deja bajar la mancuerna controlado y flexiona la muñeca arriba.',
        'Desciende lentamente en 2 segundos sin dolor agudo e iguala repeticiones con el derecho.'
      ],
      tips: [
        'Usa una mancuerna liviana y busca recorrido limpio y controlado.',
        'Detente o baja peso si aparece molestia en el tendón.'
      ],
      avoid: [
        'Levantar todo el antebrazo del banco para impulsarte.',
        'Apurar el descenso.'
      ]
    },
    'mar-10': {
      summary: 'Curl inverso de muñeca unilateral (palma hacia abajo) para extensores del antebrazo.',
      clips: [{ anim: 'reverse_wrist_curl', label: 'Curl inverso muñeca', muscle: 'Extensores antebrazo izq.', tempo: 'Lento 2s' }],
      steps: [
        'Apoya el antebrazo con la palma mirando hacia abajo y la muñeca libre en el borde.',
        'Empieza con el brazo izquierdo: eleva el dorso de la mano hacia arriba con control.',
        'Baja despacio en 2 segundos sin tirones y repite las mismas reps con el derecho.'
      ],
      tips: [
        'Los extensores suelen necesitar menos peso que los flexores: es normal.',
        'Mantén los dedos cerrados firme sobre la mancuerna.'
      ],
      avoid: [
        'Usar una carga pesada que te obligue a encoger el codo o el hombro.',
        'Hacer rebotes cortos y rápidos.'
      ]
    },
    'mar-11': {
      summary: 'Cuelgues pasivos en barra para resistencia de agarre (prioridad mano izquierda) y descompresión.',
      clips: [{ anim: 'dead_hang', label: 'Dead Hang', muscle: 'Agarre, antebrazo y columna', tempo: '35–50s continuo' }],
      steps: [
        'Toma la barra con firmeza, aprieta fuerte especialmente con la mano izquierda y deja colgar el cuerpo.',
        'Mantén los pies despegados del suelo (o apoyando puntas si estás progresando).',
        'Respira lento por nariz/boca permitiendo que el torso y la espalda baja se relajen.'
      ],
      tips: [
        'Si se cansan los dedos antes de tiempo, baja controlado sin saltar brusco.',
        'Usa tiza/magnesio si tus manos transpiran demasiado.'
      ],
      avoid: [
        'Dejarte caer de golpe al soltar la barra.',
        'Forzar si hay dolor agudo en hombro o muñeca.'
      ]
    },
    'mar-12': {
      summary: 'Bloque progresivo de 27 minutos en caminadora: rápida, inclinación máxima sin agarrarse, trote y enfriamiento.',
      clips: [{ anim: 'treadmill_incline_stair', label: 'Escalera 27 min', muscle: 'Cardio y piernas', tempo: '5+5+5+10+2 min' }],
      steps: [
        'Min 0–5: caminata rápida. Min 5–10: inclinación máxima SIN sujetarte de los pasamanos.',
        'Min 10–15: paso casi trote. Min 15–25: trote constante cómodo.',
        'Min 25–27: baja velocidad y camina suave para enfriar.'
      ],
      tips: [
        'Usa el preset 27:00 del temporizador inferior para controlar el tiempo total.',
        'Mantén postura erguida y brazada natural durante la inclinación.'
      ],
      avoid: [
        'Agarrarte del tablero o pasamanos en la inclinación máxima.',
        'Bajar de golpe al terminar los 10 min de trote.'
      ]
    },

    // ======================== MIÉRCOLES ========================
    'mie-1': {
      summary: 'Apertura dinámica de cadera para preparar la bisagra explosiva con pesas rusas sin cargar lumbar.',
      clips: [
        { anim: 'hip_90_90', label: 'Transiciones 90/90', muscle: 'Rotadores de cadera', tempo: 'Fluido' },
        { anim: 'hip_flexor_lunge', label: 'Flexores dinámicos', muscle: 'Psoas y cadera', tempo: 'Controlado' }
      ],
      steps: [
        'Alterna transiciones 90/90 sentándote erguido y cambiando suavemente de lado.',
        'Pasa luego a zancada baja entrando y saliendo con pelvis neutra (sin arquear lumbar).'
      ],
      tips: [
        'Busca activar fluidez antes del circuito HIIT, sin fatigarte.',
        'Exhala suavemente en cada apertura.'
      ],
      avoid: [
        'Hacer rebotes bruscos en la zancada.',
        'Redondear la espalda baja durante el giro.'
      ]
    },
    'mie-2': {
      summary: 'Swing con pesa rusa impulsado por bisagra explosiva de cadera y glúteos, no por los brazos.',
      clips: [{ anim: 'kb_swing', label: 'Kettlebell Swing', muscle: 'Glúteos, isquios y cadera', tempo: 'Empuje explosivo' }],
      steps: [
        'Pies un poco más anchos que hombros; manda la cadera hacia atrás con espalda recta y toma la pesa.',
        'Impulsa la cadera hacia adelante apretando glúteos y abdomen hasta que la pesa flote cerca del pecho.',
        'Deja que vuelva entre las piernas esperando hasta el último momento para bisagrar otra vez.'
      ],
      tips: [
        'Arriba tu cuerpo debe verse como una plancha firme de pie.',
        'Exhala corto y fuerte al extender la cadera.'
      ],
      avoid: [
        'Convertirlo en una sentadilla profunda flexionando demasiado las rodillas.',
        'Tirar de la pesa con hombros o arquear atrás al final.'
      ]
    },
    'mie-3': {
      summary: 'Sentadilla frontal a press por encima de la cabeza con una sola pesa rusa (inicia brazo izquierdo).',
      clips: [{ anim: 'kb_thruster', label: 'Thruster unilateral KB', muscle: 'Pierna, core y hombro', tempo: 'Fluido' }],
      steps: [
        'Apoya la pesa en posición de rack (puño junto al pecho, muñeca recta, antebrazo pegado).',
        'Haz una sentadilla controlada manteniendo el codo alto y la espalda firme.',
        'Al subir aprovecha el empuje de piernas para llevar la pesa sobre la cabeza en línea recta.'
      ],
      tips: [
        'Inicia siempre con el brazo izquierdo e iguala repeticiones con el derecho.',
        'Aprieta el abdomen para no inclinarte al lado contrario.'
      ],
      avoid: [
        'Dejar doblada la muñeca hacia atrás en posición de rack.',
        'Arquear la zona lumbar al bloquear arriba.'
      ]
    },
    'mie-4': {
      summary: 'Remo unilateral o Gorilla Row con kettlebell para equilibrar la tracción en el circuito HIIT.',
      clips: [{ anim: 'gorilla_row', label: 'Gorilla Row / Remo KB', muscle: 'Espalda y core', tempo: 'Espalda neutra' }],
      steps: [
        'Pies anchos y bisagra profunda de cadera con espalda completamente neutra.',
        'Agarra la pesa rusa desde abajo/delante y rema llevando el codo pegado hacia la cadera.',
        'Baja con control e iguala repeticiones en ambos brazos.'
      ],
      tips: [
        'Mantén el pecho orgulloso y la mirada al suelo un metro por delante.',
        'El peso corporal se distribuye firme entre ambos pies.'
      ],
      avoid: [
        'Redondear la espalda al fatigarte en las últimas rondas.',
        'Dar tirones girando los hombros.'
      ]
    },
    'mie-5': {
      summary: 'Peso muerto lateral con una sola pesa (“maleta”) para blindar core anti-inclinación y agarre.',
      clips: [{ anim: 'suitcase_deadlift', label: 'Peso muerto maleta', muscle: 'Core lateral, cadera y agarre', tempo: 'Torso recto' }],
      steps: [
        'Coloca la pesa al costado de un pie; inicia sosteniéndola con el brazo izquierdo.',
        'Empuja la cadera atrás, espalda recta y hombros perfectamente nivelados (sin caer de lado).',
        'Sube apretando glúteos y abdomen manteniendo el tronco vertical; iguala lado derecho.'
      ],
      tips: [
        'Imagina que sostienes dos pesas iguales aunque solo cargues una.',
        'Excelente transferencia para cargar equipo sin inclinarte.'
      ],
      avoid: [
        'Dejar que el hombro del lado cargado se hunda.',
        'Doblar la espalda hacia el lado de la pesa.'
      ]
    },
    'mie-6': {
      summary: 'Plancha alta trasladando la pesa rusa de un lado a otro sin mover la cadera.',
      clips: [{ anim: 'plank_kb_pullthrough', label: 'Plancha + paso KB', muscle: 'Core anti-rotación', tempo: 'Cadera inmóvil' }],
      steps: [
        'Adopta posición de plancha alta con manos bajo hombros y pies un poco separados para estabilidad.',
        'Con la mano opuesta, arrastra despacio la pesa por debajo del abdomen hacia el otro lado.',
        'Vuelve a apoyar la mano firme y alterna manteniendo la cadera nivelada.'
      ],
      tips: [
        'Imagina sostener un vaso de agua en tu espalda baja sin derramarlo.',
        'Si cuesta mantener firmeza, separa un poco más los pies.'
      ],
      avoid: [
        'Elevar la cadera demasiado o hundir la zona lumbar.',
        'Girar la pelvis hacia el lado al levantar la mano.'
      ]
    },
    'mie-7': {
      summary: 'Rotaciones explosivas de core con disco de 10 kg girando desde cadera y pie trasero.',
      clips: [{ anim: 'plate_core_rotation', label: 'Rotaciones disco 10 kg', muscle: 'Oblicuos, cadera y core', tempo: 'Pivota pie trasero' }],
      steps: [
        'Sujeta el disco al frente con codos levemente flexionados y base firme.',
        'Gira el torso hacia un lado pivotando el pie contrario sobre la punta (como en lucha).',
        'Frena el movimiento con el abdomen, gira al otro lado y descansa 90s al cerrar cada ronda.'
      ],
      tips: [
        'Mantén el disco cerca de la línea del pecho/hombros sin exagerar el arco lumbar.',
        'El giro nace de la cadera y el torso, no solo de los brazos.'
      ],
      avoid: [
        'Dejar los pies pegados girando y torciendo las rodillas.',
        'Soltar el control en el frenado.'
      ]
    },
    'mie-8': {
      summary: 'Tirón alto con cuerda en polea hacia la cara terminando en rotación externa para salud del hombro.',
      clips: [{ anim: 'face_pull', label: 'Face Pull polea', muscle: 'Deltoide posterior y manguito', tempo: 'Pausa 1s atrás' }],
      steps: [
        'Pon la polea cerca de la altura de la frente y sujeta la cuerda con agarre neutro.',
        'Retrocede para tensar y tira separando las manos hacia los lados de la cara/sienes.',
        'Al final apunta los pulgares hacia atrás apretando espalda alta y regresa controlado.'
      ],
      tips: [
        'Mantén las costillas abajo y el abdomen activo.',
        'Prioriza buena postura y pausa de 1s sobre mover peso.'
      ],
      avoid: [
        'Arquear la espalda baja para tirar más kilos.',
        'Encoger los trapecios hacia las orejas.'
      ]
    },
    'mie-9': {
      summary: 'Elevaciones laterales con mancuerna hasta el paralelo para deltoides lateral.',
      clips: [{ anim: 'lateral_raise', label: 'Elevación lateral', muscle: 'Deltoide lateral', tempo: 'Controlado 2s' }],
      steps: [
        'De pie con tronco firme y mancuernas a los lados, codos muy levemente flexionados.',
        'Sube los brazos abriendo apenas unos 20°–30° hacia el frente hasta llegar al paralelo.',
        'Baja despacio en 2 segundos manteniendo los hombros bajos.'
      ],
      tips: [
        'Piensa en alejar las mancuernas hacia las paredes laterales, no hacia el techo.',
        'Usa peso que te permita frenar sin balanceo.'
      ],
      avoid: [
        'Encoger los hombros o balancear la cadera para impulsar.',
        'Subir las muñecas más altas que los codos.'
      ]
    },
    'mie-10': {
      summary: 'Sostén isométrico de disco de 10 kg en pinza con los dedos para fuerza pura de agarre y antebrazo.',
      clips: [{ anim: 'pinch_grip', label: 'Pinch Grip disco', muscle: 'Dedos y antebrazo izq.', tempo: '35–45s/mano' }],
      steps: [
        'Coloca un disco liso de pie al lado de tu pierna; tómalo desde el borde superior usando pulgar y dedos.',
        'Inicia con la mano izquierda: levántalo del suelo y sostén erguido con hombro firme.',
        'Cuando se acabe el tiempo o falle la pinza, apoya con cuidado y repite con la derecha.'
      ],
      tips: [
        'No aprietes el disco contra el muslo: déjalo colgar libre.',
        'Cuida tus pies colocándote ligeramente al costado del disco.'
      ],
      avoid: [
        'Dejar caer el disco sobre el pie cuando se fatiga la mano.',
        'Inclinar el tronco hacia el lado contrario.'
      ]
    },
    'mie-11': {
      summary: 'Cardio suave Zona 2 a ritmo conversacional para oxidar grasa sin sumar fatiga excesiva.',
      clips: [{ anim: 'zone2_jog_walk', label: 'Zona 2 suave', muscle: 'Cardio aeróbico', tempo: '25 min conversacional' }],
      steps: [
        'Elige trote muy suave o caminata con ligera inclinación.',
        'Mantén un ritmo donde puedas decir frases completas sin jadear.',
        'Sostén continuo los 25 minutos con respiración fluida.'
      ],
      tips: [
        'Si te cuesta hablar, baja el ritmo un poco: en Zona 2 menos intensidad es mejor.',
        'Mantén hombros sueltos y pisada suave.'
      ],
      avoid: [
        'Convertirlo en una carrera rápida de desgaste.',
        'Agarrarte de los pasamanos si vas en cinta inclinada.'
      ]
    },

    // ======================== JUEVES ========================
    'jue-1': {
      summary: 'Caminata rápida o cinta en Zona 2 regenerativa para recuperar sistema nervioso.',
      clips: [{ anim: 'zone2_jog_walk', label: 'Caminata Zona 2', muscle: 'Recuperación aeróbica', tempo: '40 min continuo' }],
      steps: [
        'Camina a paso firme pero cómodo al aire libre o en caminadora.',
        'Mantén respiración nasal cómoda y brazos relajados.',
        'Completa los 40 minutos continuos.'
      ],
      tips: [
        'Excelente día para bajar estrés y rigidez acumulada.',
        'Acompaña con buena hidratación.'
      ],
      avoid: [
        'Apurar hasta terminar fatigado: hoy es día de recuperación.',
        'Encorvar la espalda mirando el celular todo el trayecto.'
      ]
    },
    'jue-2': {
      summary: 'Secuencia completa de descompresión de cadera, flexores y columna lumbar.',
      clips: [
        { anim: 'hip_90_90', label: '90/90', muscle: 'Cadera', tempo: 'Fluido' },
        { anim: 'couch_stretch', label: 'Couch Stretch', muscle: 'Flexores / cuádriceps', tempo: 'Suave' },
        { anim: 'cat_camel', label: 'Gato-Camello', muscle: 'Columna lumbar/torácica', tempo: 'Lento' },
        { anim: 'recovery_breath_cycle', label: 'Respiración', muscle: 'Sistema nervioso', tempo: 'Nasal profunda' }
      ],
      steps: [
        'Empieza con transiciones 90/90 suaves.',
        'Pasa a Couch Stretch apoyando la espinilla trasera contra pared/sofá y manteniendo pelvis neutra.',
        'Haz Gato-Camello en cuatro apoyos arqueando y redondeando despacio la espalda.',
        'Cierra respirando profundo por la nariz con exhalaciones largas.'
      ],
      tips: [
        'Usa cojín bajo la rodilla durante el Couch Stretch.',
        'Muévete dentro de un rango relajado sin forzar.'
      ],
      avoid: [
        'Forzar el Couch Stretch si da calambre fuerte o dolor de rodilla.',
        'Apurar los cambios.'
      ]
    },

    // ======================== VIERNES ========================
    'vie-1': {
      summary: 'Calibración pélvica previa a la carga pesada de cadena posterior.',
      clips: [
        { anim: 'hip_90_90', label: '90/90', muscle: 'Movilidad cadera', tempo: 'Fluido' },
        { anim: 'hip_flexor_lunge', label: 'Flexores', muscle: 'Psoas', tempo: 'Controlado' },
        { anim: 'band_lateral_walk', label: 'Mini banda glúteo', muscle: 'Glúteo medio', tempo: 'Tensión constante' }
      ],
      steps: [
        'Realiza las rotaciones 90/90 erguido.',
        'Abre los flexores con zancada baja apretando el glúteo trasero.',
        'Termina activando glúteo medio con mini banda y pasos cortos controlados.'
      ],
      tips: [
        'Solo activa y lubrica: no llegues fatigado al peso muerto rumano.',
        'Respira constante durante toda la secuencia.'
      ],
      avoid: [
        'Saltarte este bloque antes de cargas de cadena posterior.',
        'Arquear la zona lumbar al abrir flexores.'
      ]
    },
    'vie-2': {
      summary: 'Bisagra de cadera controlada para trabajar isquiotibiales y glúteos manteniendo la columna neutra.',
      clips: [{ anim: 'rdl_barbell', label: 'Peso muerto rumano', muscle: 'Isquios y glúteos', tempo: 'Bajada 2–3s' }],
      steps: [
        'Sostén la barra o mancuernas pegadas a los muslos, pies al ancho de cadera y rodillas ligeramente destrabadas.',
        'Empuja la cadera lentamente hacia atrás mientras la barra roza tus muslos y espinillas.',
        'Cuando notes buen estiramiento en isquios (sin doblar espalda), aprieta glúteos y vuelve arriba.'
      ],
      tips: [
        'Mantén el pecho firme y el mentón ligeramente recogido mirando el suelo delante.',
        'No busques bajar hasta el suelo si pierdes la espalda recta.'
      ],
      avoid: [
        'Alejar la barra del cuerpo.',
        'Redondear la espalda baja o hiperextender atrás arriba.'
      ]
    },
    'vie-3': {
      summary: 'Empuje de cadera con barra apoyando la espalda alta en banco para glúteos y cadena posterior.',
      clips: [{ anim: 'hip_thrust', label: 'Hip Thrust', muscle: 'Glúteos', tempo: 'Pausa 1s arriba' }],
      steps: [
        'Apoya la parte baja de los omóplatos en el banco y pon almohadilla sobre la barra en el pliegue de la cadera.',
        'Flexiona rodillas de modo que arriba las espinillas queden verticales (cerca de 90°).',
        'Empuja con los talones subiendo la cadera hasta quedar alineado, aprieta glúteos 1s y baja controlado.'
      ],
      tips: [
        'Mantén la mirada al frente (no cuelgues la cabeza hacia atrás).',
        'Mete ligeramente las costillas arriba para trabajar glúteo sin cargar lumbar.'
      ],
      avoid: [
        'Hiperextender la espalda baja buscando subir más.',
        'Colocar los pies demasiado lejos (se va a isquios) o muy cerca (se va a cuádriceps).'
      ]
    },
    'vie-4': {
      summary: 'Zancadas caminando con mancuernas para fuerza unilateral y control dinámico de la cadera.',
      clips: [{ anim: 'lunge_controlled', label: 'Zancadas caminando', muscle: 'Cuádriceps, glúteos y pelvis', tempo: 'Paso firme' }],
      steps: [
        'Sostén mancuernas a los lados con hombros firmes y da un paso adelante largo pero cómodo.',
        'Baja controlado hasta que ambas rodillas se acerquen a 90° sin golpear el suelo.',
        'Empuja con el pie delantero para avanzar directamente al siguiente paso.'
      ],
      tips: [
        'Separa un poco los pies a lo ancho (como rieles de tren) para no perder equilibrio.',
        'Mantén la pelvis nivelada sin dejarla caer al lado de la pierna en el aire.'
      ],
      avoid: [
        'Caminar sobre una sola línea estrecha perdiendo estabilidad.',
        'Inclinar el cuello o encorvar el torso al cansarte.'
      ]
    },
    'vie-5': {
      summary: 'Aislamiento de isquiotibiales en máquina tumbada o sentada con fase excéntrica lenta.',
      clips: [{ anim: 'hamstring_curl', label: 'Curl femoral', muscle: 'Isquiotibiales', tempo: 'Excéntrica 2–3s' }],
      steps: [
        'Alinea tus rodillas con el eje de giro de la máquina y ajusta el rodillo sobre los talones.',
        'Flexiona con control acercando el rodillo hacia los glúteos sin despegar la cadera del apoyo.',
        'Baja lentamente en 2 a 3 segundos hasta casi extender.'
      ],
      tips: [
        'Mantén el tronco pegado al banco/respaldo toda la serie.',
        'Evita soltar el peso rápido al final del regreso.'
      ],
      avoid: [
        'Levantar la cadera para trampear las últimas reps.',
        'Acortar el recorrido dejando sin estirar los isquios.'
      ]
    },
    'vie-6': {
      summary: 'Trabajo de pantorrillas sentado o en prensa buscando buena pausa abajo para estirar Aquiles.',
      clips: [{ anim: 'calf_raise_seated', label: 'Gemelos sentado', muscle: 'Sóleo y tendón Aquiles', tempo: 'Pausa abajo' }],
      steps: [
        'Coloca la parte delantera de los pies firme en la plataforma con las almohadillas sobre los muslos.',
        'Baja los talones todo lo que sea cómodo y mantén 1 segundo de pausa estirando.',
        'Empuja alto sobre la punta del pie apretando pantorrillas y vuelve controlado.'
      ],
      tips: [
        'El ejercicio sentado enfatiza especialmente el sóleo (debajo del gemelo).',
        'Haz cada rep lenta para evitar el rebote elástico del tendón.'
      ],
      avoid: [
        'Rebotar rápido arriba y abajo.',
        'Desviar el apoyo solo hacia el borde externo del pie.'
      ]
    },
    'vie-7': {
      summary: 'Elevaciones de piernas colgado sin balanceo para abdomen inferior y resistencia de agarre.',
      clips: [{ anim: 'hanging_leg_raise', label: 'Elevaciones colgado', muscle: 'Abdomen bajo y agarre', tempo: 'Sin balanceo' }],
      steps: [
        'Cuélgate firme de la barra con hombros ligeramente activos y cuerpo quieto.',
        'Exhala elevando las piernas (o rodillas si quieres controlar mejor) enroscando un poco la pelvis arriba.',
        'Baja despacio frenando el balanceo antes de empezar la siguiente rep.'
      ],
      tips: [
        'El objetivo es doblar la pelvis hacia el pecho, no solo mover piernas rectas con impulso.',
        'Refuerza también el agarre de tu mano izquierda.'
      ],
      avoid: [
        'Balancearte como péndulo.',
        'Soltar las piernas de golpe hacia abajo.'
      ]
    },
    'vie-8': {
      summary: 'Simulacro real de prueba de 1 minuto de abdominales explosivos más plancha con carga.',
      clips: [
        { anim: 'explosive_situp', label: 'Simulacro abs 60s', muscle: 'Abdomen explosivo', tempo: '1×60s continuo' },
        { anim: 'plank_weighted', label: 'Plancha con carga', muscle: 'Core estable', tempo: '2×45s recto' }
      ],
      steps: [
        'En el simulacro: cronometra 60s exactos con pies anclados y mantén cadencia continua sin pausas largas.',
        'En plancha con carga: apoya antebrazos bajo los hombros con disco sobre la espalda alta/media.',
        'Aprieta glúteos y abdomen manteniendo una línea recta cabeza–cadera–tobillos.'
      ],
      tips: [
        'Anota tu número real de abdominales en 1 min para ver evolución hacia 64 abs/min.',
        'Pide ayuda o acomoda el disco con cuidado en la plancha.'
      ],
      avoid: [
        'Hundir la zona lumbar en la plancha con carga.',
        'Cortar la respiración durante los 45s.'
      ]
    },
    'vie-9': {
      summary: 'Caminata pesada sosteniendo mancuernas a los lados para agarre, trapecios y pelvis estable.',
      clips: [{ anim: 'farmers_walk', label: 'Paseo del granjero', muscle: 'Antebrazo izq., core y trapecio', tempo: '35–40 m firme' }],
      steps: [
        'Levanta las mancuernas con espalda recta (como un peso muerto) y hombros firmes hacia atrás.',
        'Aprieta muy firme con la mano izquierda y camina pasos cortos y controlados mirando al frente.',
        'Mantén la pelvis nivelada sin inclinarte de lado a lado y deja el peso al suelo con técnica.'
      ],
      tips: [
        'Respira de forma corta y constante manteniendo el abdomen duro.',
        'Cuida dejar espacio libre al caminar para soltar seguro si falla el agarre.'
      ],
      avoid: [
        'Encorvar la espalda o mirar los pies todo el tramo.',
        'Dar zancadas gigantes balanceando las mancuernas.'
      ]
    },
    'vie-10': {
      summary: 'Estiramientos finales suaves para isquios, glúteos y flexores de cadera.',
      clips: [
        { anim: 'stretch_hamstring', label: 'Isquios', muscle: 'Isquiotibiales', tempo: '45s suave' },
        { anim: 'stretch_glute', label: 'Glúteos', muscle: 'Glúteos', tempo: '45s suave' },
        { anim: 'hip_flexor_lunge', label: 'Flexores', muscle: 'Flexores cadera', tempo: '45s suave' }
      ],
      steps: [
        'Isquios: pierna extendida, espalda larga, inclina suavemente desde la cadera hacia el pie.',
        'Glúteos: recostado, cruza tobillo sobre rodilla opuesta y acerca el muslo.',
        'Flexores: zancada baja suave con retroversión pélvica.'
      ],
      tips: [
        'Usa respiración profunda nasal para soltar tensión muscular.',
        'Mantén 45s por lado/zona sin dolor agudo.'
      ],
      avoid: [
        'Redondear la espalda tratando de tocar los dedos del pie.',
        'Hacer rebotes rápidos.'
      ]
    },

    // ======================== SÁBADO ========================
    'sab-1': {
      summary: 'Activación escapular completa previa a torso B y brazos.',
      clips: [
        { anim: 'scapular_depression', label: 'Depresión escapular', muscle: 'Trapecio inferior', tempo: 'Controlado' },
        { anim: 'band_pull_apart', label: 'Banda elástica', muscle: 'Espalda alta', tempo: 'Pausa 1s' },
        { anim: 'bayesian_curl', label: 'Curl bayesiano', muscle: 'Bíceps', tempo: 'Ligero' }
      ],
      steps: [
        'Haz depresión escapular sin doblar codos.',
        'Sigue con separaciones de banda a la altura del pecho.',
        'Termina con curl bayesiano ligero en polea cuidando mantener el hombro atrás.'
      ],
      tips: [
        'Es calentamiento articular: no busques llegar al fallo aquí.',
        'Enfócate en sentir ambos hombros simétricos.'
      ],
      avoid: [
        'Encoger el cuello en los tres movimientos.',
        'Usar cargas pesadas en la activación.'
      ]
    },
    'sab-2': {
      summary: 'Jalón vertical en polea hacia la parte superior del pecho para amplitud de dorsales.',
      clips: [{ anim: 'lat_pulldown', label: 'Jalón al pecho', muscle: 'Dorsales y bíceps', tempo: 'Controlado' }],
      steps: [
        'Ajusta el soporte de muslos para quedar bien fijo y toma el agarre neutro o prono.',
        'Baja los hombros y tira llevando los codos hacia abajo y atrás hasta la parte alta del pecho.',
        'Sube despacio dejando estirar los dorsales sin perder el control del tronco.'
      ],
      tips: [
        'Inclina apenas unos grados la espalda alta atrás; evita tirarte horizontal.',
        'Piensa en llevar los codos a los bolsillos.'
      ],
      avoid: [
        'Tirar de la barra detrás de la nuca.',
        'Balancear el cuerpo entero para mover el peso.'
      ]
    },
    'sab-3': {
      summary: 'Remo en máquina con pecho apoyado para trabajar espalda media protegiendo la zona lumbar.',
      clips: [{ anim: 'chest_supported_row', label: 'Remo pecho apoyado', muscle: 'Espalda media y dorsal', tempo: 'Pausa 1s atrás' }],
      steps: [
        'Ajusta el asiento para que el pecho apoye firme en el cojín y los brazos alcancen cómodo.',
        'Tira llevando los codos atrás, junta omóplatos un instante y mantén el pecho apoyado.',
        'Regresa despacio dejando que los hombros avancen levemente para estirar la espalda.'
      ],
      tips: [
        'Ideal después del día de pierna posterior porque no carga la zona lumbar.',
        'Exhala al tirar y controla todo el retorno.'
      ],
      avoid: [
        'Despegar el pecho del cojín para impulsar la carga.',
        'Encoger los trapecios hacia las orejas.'
      ]
    },
    'sab-4': {
      summary: 'Press militar sentado con mancuernas para deltoides anterior, lateral y tríceps.',
      clips: [{ anim: 'seated_shoulder_press', label: 'Press militar sentado', muscle: 'Hombros y tríceps', tempo: 'Abdomen firme' }],
      steps: [
        'Siéntate con espalda alta apoyada firme, pies plantados y mancuernas a la altura de orejas/hombros.',
        'Adelanta apenas los codos (plano escapular cómodo) y empuja arriba sin chocar las mancuernas.',
        'Baja en forma controlada hasta la altura de los hombros/orejas.'
      ],
      tips: [
        'Aprieta el abdomen para que la espalda baja no se despegue demasiado del respaldo.',
        'Respira controlado sin bloquear la cabeza hacia atrás.'
      ],
      avoid: [
        'Arquear exageradamente la zona lumbar.',
        'Bajar solo la mitad del recorrido.'
      ]
    },
    'sab-5': {
      summary: 'Elevaciones laterales en polea o mancuerna para tensión continua en deltoide lateral.',
      clips: [{ anim: 'lateral_raise', label: 'Elevaciones laterales', muscle: 'Deltoide lateral', tempo: 'Tensión continua' }],
      steps: [
        'Mantén el tronco estable y codos ligeramente flexionados.',
        'Eleva el brazo lateralmente (un poco adelantado del torso) hasta la altura del hombro.',
        'Baja lento en 2s deteniéndote justo antes de perder tensión.'
      ],
      tips: [
        'En polea baja siente mayor resistencia al inicio del movimiento.',
        'No subas el hombro entero: solo eleva el brazo.'
      ],
      avoid: [
        'Impulsarte con las caderas.',
        'Girar demasiado la palma hacia arriba convirtiéndolo en frontal.'
      ]
    },
    'sab-6': {
      summary: 'Curl martillo unilateral pesado (agarre neutro) para bíceps y braquiorradial, iniciando izquierda.',
      clips: [{ anim: 'hammer_curl', label: 'Curl martillo unilateral', muscle: 'Bíceps y braquiorradial', tempo: 'Inicia izquierda' }],
      steps: [
        'De pie, sostén la mancuerna con palma mirando hacia tu cuerpo (pulgar arriba).',
        'Inicia con el brazo izquierdo: sube manteniendo el codo quieto junto al costado.',
        'Baja controlado e iguala repeticiones exactas con el derecho.'
      ],
      tips: [
        'Ayuda a fortalecer la zona del antebrazo y el codo.',
        'Si notas molestia en antebrazo izquierdo, reduce carga antes de perder técnica.'
      ],
      avoid: [
        'Adelantar el codo o girar el torso al subir.',
        'Hacer más repeticiones en el lado derecho.'
      ]
    },
    'sab-7': {
      summary: 'Curl en banco inclinado con mancuernas para trabajar bíceps en máximo estiramiento.',
      clips: [{ anim: 'incline_db_curl', label: 'Curl inclinado', muscle: 'Bíceps (estiramiento)', tempo: 'Bajada lenta' }],
      steps: [
        'Ajusta el banco a unos 45°–60°, apoya espalda y cabeza dejando los brazos colgar detrás del torso.',
        'Flexiona los codos sin adelantarlos mucho, girando suavemente la palma hacia arriba.',
        'Baja lento sintiendo el estiramiento completo sin dolor en hombro.'
      ],
      tips: [
        'Mantén los hombros pegados al respaldo durante toda la serie.',
        'Usa peso moderado: el estiramiento hace el movimiento más exigente.'
      ],
      avoid: [
        'Lanzar los codos hacia adelante en cada repetición.',
        'Despegar la cabeza o la espalda del banco.'
      ]
    },
    'sab-8': {
      summary: 'Press francés o extensión tras nuca en polea para estimular la cabeza larga del tríceps.',
      clips: [{ anim: 'french_press_cable', label: 'Extensión tríceps', muscle: 'Tríceps completo', tempo: 'Codos fijos' }],
      steps: [
        'Sitúa los codos altos (polea sobre la cabeza o tumbado con barra Z) apuntando firme hacia arriba/adelante.',
        'Flexiona solo el codo dejando bajar el antebrazo detrás de la cabeza en rango cómodo.',
        'Extiende por completo sin mover la parte superior del brazo.'
      ],
      tips: [
        'Mantén los costados firmes y el abdomen tenso para no arquear la espalda.',
        'Si la barra molesta los codos, la cuerda en polea suele sentirse más cómoda.'
      ],
      avoid: [
        'Abrir exageradamente los codos hacia los lados.',
        'Bajar rápido rebotando en el tendón del codo.'
      ]
    },
    'sab-9': {
      summary: 'Equilibrio flexor/extensor de antebrazo con curl de muñeca y extensión de dedos con banda.',
      clips: [
        { anim: 'wrist_curl', label: 'Curl de muñeca', muscle: 'Flexores antebrazo', tempo: 'Controlado' },
        { anim: 'finger_extension_band', label: 'Extensión dedos banda', muscle: 'Extensores dedos/antebrazo', tempo: 'Abre lento' }
      ],
      steps: [
        'Realiza el curl de muñeca unilateral apoyando antebrazo e iniciando por izquierda.',
        'Coloca una banda/liga alrededor de los dedos juntos y ábrelos lentamente separando bien cada dedo.',
        'Vuelve a cerrar despacio controlando la resistencia.'
      ],
      tips: [
        'Ideal para compensar todo el trabajo de agarre fuerte de la semana.',
        'Prioriza control y sensación limpia sin fatiga dolorosa.'
      ],
      avoid: [
        'Apurar la extensión de dedos dejando que se cierren de golpe.',
        'Ignorar molestias persistentes en la muñeca.'
      ]
    },
    'sab-10': {
      summary: 'Remate metabólico de 27 minutos (Escalera Progresiva sin swings ni peso muerto maleta para cuidar lumbar).',
      clips: [
        { anim: 'treadmill_incline_stair', label: 'Escalera 27 min', muscle: 'Cardio metabólico', tempo: '27 min' },
        { anim: 'kb_thruster', label: 'Opción KB ligera', muscle: 'Metabólico ligero', tempo: 'Opcional 3 rondas' }
      ],
      steps: [
        'Opción principal: Escalera Progresiva 27 min (5m rápida, 5m inclinación máx sin agarrarte, 5m casi trote, 10m trote, 2m enfriar).',
        'Opción alternativa: 3 rondas ligeras de KB Thruster + Plancha + Disco 10 kg cuidando la espalda baja.'
      ],
      tips: [
        'Tal como indica tu plan: hoy NO hagas swings ni peso muerto maleta.',
        'Escucha tu lumbar tras el día de pierna posterior del viernes.'
      ],
      avoid: [
        'Agarrarte del pasamanos en la parte inclinada.',
        'Agregar movimientos de bisagra pesada si estás cansado.'
      ]
    },

    // ======================== DOMINGO ========================
    'dom-1': {
      summary: 'Día de descanso total para consolidar músculo, bajar grasa y recuperar sistema nervioso.',
      clips: [{ anim: 'recovery_breath_cycle', label: 'Recuperación integral', muscle: 'Descanso y sueño', tempo: 'Todo el día' }],
      steps: [
        'Prioriza 8–9 horas de sueño profundo para supercompensación.',
        'Cuida tu ingesta de proteína (120–140 g) e hidratación a lo largo del día.',
        'Revisa tu semana en el botón “Diario” y archiva la semana si ya terminaste el ciclo.'
      ],
      tips: [
        'Entrenar rompe fibras; descansar y dormir es cuando el cuerpo se fortalece.',
        'Prepara tu ropa y equipo para iniciar el lunes ordenado.'
      ],
      avoid: [
        'Meter sesiones intensas “extra” si no estaban planeadas.',
        'Descuidar el descanso por intentar compensar días.'
      ]
    },

    // ======================== MODO MARCHA (TSX v8) ========================
    'mar-sos-1': {
      summary: 'Cuelgue pasivo en barra para descomprimir la columna luego de marcha con 30 kg.',
      clips: [{ anim: 'dead_hang', label: 'Dead Hang', muscle: 'Columna y dorsales', tempo: '4×45s suave' }],
      steps: [
        'Sujeta la barra con manos cómodas y deja colgar el torso despacio.',
        'Exhala largo permitiendo que la zona lumbar se descomprima sin balancearte.',
        'Baja apoyando los pies primero en vez de saltar.'
      ],
      tips: [
        'Si los antebrazos se cansan mucho, apoya ligeramente las puntas de los pies.',
        'Haz 4 descargas suaves.'
      ],
      avoid: [
        'Saltar bruscamente al soltar la barra.',
        'Agregar peso extra hoy.'
      ]
    },
    'mar-sos-2': {
      summary: 'Rodillas al pecho acostado para relajar y soltar la tensión acumulada en la zona lumbar.',
      clips: [{ anim: 'knee_to_chest', label: 'Rodillas al pecho', muscle: 'Lumbar y glúteos', tempo: '3×1 min' }],
      steps: [
        'Recuéstate boca arriba sobre colchoneta con cabeza apoyada y relajada.',
        'Lleva suavemente ambas rodillas hacia el pecho abrazándolas por detrás de los muslos.',
        'Respira lento dejando que la espalda baja repose contra el suelo.'
      ],
      tips: [
        'Si quieres, balancea muy levemente de lado a lado para masajear lumbar.',
        'Mantén los hombros relajados lejos de las orejas.'
      ],
      avoid: [
        'Levantar la cabeza tensionando el cuello.',
        'Tirar con fuerza si sientes dolor en la ingle.'
      ]
    },
    'mar-sos-3': {
      summary: 'Press de pecho en máquina o suelo evitando cualquier carga axial de pie.',
      clips: [{ anim: 'chest_press_machine', label: 'Press máquina/suelo', muscle: 'Pectoral y tríceps', tempo: '4×10 controlado' }],
      steps: [
        'Apoya la espalda completa contra el respaldo (o contra el suelo en Floor Press).',
        'Empuja hacia adelante con control sin despegar la cadera ni la espalda.',
        'Regresa despacio sintiendo firmeza.'
      ],
      tips: [
        'Modo Marcha prohíbe ejercicios de pie con carga.',
        'Usa una carga moderada sin llegar a fallo forzado.'
      ],
      avoid: [
        'Sustituirlo por ejercicios de pie con barra.',
        'Despegar la zona lumbar.'
      ]
    },
    'mar-sos-4': {
      summary: 'Remo sentado apoyando el pecho para trabajar espalda sin fatigar la espalda baja.',
      clips: [{ anim: 'seated_cable_row', label: 'Remo sentado polea', muscle: 'Espalda media y dorsal', tempo: '4×12 fluido' }],
      steps: [
        'Siéntate con el pecho firme en el apoyo (si tu máquina lo tiene) o espalda muy erguida sin inclinar.',
        'Tira llevando los codos hacia atrás cerca del cuerpo.',
        'Regresa controlado manteniendo postura estable.'
      ],
      tips: [
        'Mantén la respiración fluida y la carga moderada.',
        'Sirve para descongestionar espalda alta tras las correas.'
      ],
      avoid: [
        'Balancear el tronco adelante y atrás para jalar.',
        'Encoger los hombros.'
      ]
    },
    'mar-sos-5': {
      summary: 'Piernas elevadas contra la pared para favorecer retorno venoso y aliviar pesadez en piernas.',
      clips: [{ anim: 'legs_up_wall', label: 'Piernas en alto', muscle: 'Retorno venoso', tempo: '10 min relax' }],
      steps: [
        'Recuéstate boca arriba acercando los glúteos cerca de una pared.',
        'Apoya ambas piernas casi estiradas verticalmente contra la pared.',
        'Descansa los brazos a los lados y respira lento por nariz durante 10 minutos.'
      ],
      tips: [
        'Puedes flexionar apenas las rodillas si sientes mucha tensión atrás del muslo.',
        'Aprovecha de cerrar los ojos y relajar mandíbula y hombros.'
      ],
      avoid: [
        'Forzar la espalda baja si queda muy arqueada (aléjate un poco de la pared).'
      ]
    },

    // ======================== MODO DESFILE (TSX v8) ========================
    'des-sos-1': {
      summary: 'Liberación suave con rodillo en gemelos y fascia plantar tras postura rígida de desfile.',
      clips: [{ anim: 'foam_roller_calf', label: 'Foam Roller gemelos', muscle: 'Gemelos y fascia plantar', tempo: '5 min/pierna' }],
      steps: [
        'Siéntate apoyando una pantorrilla sobre el rodillo y rueda despacio desde el tobillo hasta bajo la rodilla.',
        'Si encuentras un punto tenso, detente unos segundos respirando profundo.',
        'Rueda también suavemente la planta del pie (con pelota o borde suave) si tienes molestia.'
      ],
      tips: [
        'Presión tolerable, nunca dolor agudo o pinchazo.',
        'Rota ligeramente el pie adentro y afuera para cubrir toda la zona.'
      ],
      avoid: [
        'Pasar el rodillo rápido sobre la parte trasera de la rodilla o el tendón de Aquiles con presión excesiva.'
      ]
    },
    'des-sos-2': {
      summary: 'Estiramiento tranquilo de isquiotibiales para soltar tensión posterior de piernas.',
      clips: [{ anim: 'stretch_hamstring', label: 'Estiramiento isquios', muscle: 'Isquiotibiales', tempo: '3×1 min' }],
      steps: [
        'Siéntate o coloca el talón elevado con rodilla extendida y espalda larga.',
        'Inclina despacio el torso desde la cadera hasta sentir tensión suave atrás del muslo.',
        'Respira lento sosteniendo 1 minuto por serie.'
      ],
      tips: [
        'Si redondeas la espalda, baja menos y mantén el pecho alto.',
        'Acompaña con exhalaciones largas.'
      ],
      avoid: [
        'Dar tirones o rebotar.',
        'Forzar detrás de la rodilla.'
      ]
    },
    'des-sos-3': {
      summary: 'Face Pulls para abrir el pecho y relajar trapecios después de postura rígida de desfile.',
      clips: [{ anim: 'face_pull', label: 'Face Pull polea', muscle: 'Hombro posterior', tempo: '4×15 suave' }],
      steps: [
        'Toma la cuerda desde la altura de la cara y tira separando manos hacia las sienes.',
        'Mantén los hombros bajos y pulgares apuntando atrás al final.',
        'Regresa controlado.'
      ],
      tips: [
        'Usa peso liviano buscando calidad postural.',
        'Respira relajado.'
      ],
      avoid: [
        'Arquear la espalda baja.',
        'Tirar con impulso.'
      ]
    },
    'des-sos-4': {
      summary: 'Elevaciones laterales SENTADO para proteger la zona lumbar mientras trabajas hombros.',
      clips: [{ anim: 'lateral_raise_seated', label: 'Laterales sentado', muscle: 'Deltoide lateral', tempo: '4×12 controlado' }],
      steps: [
        'Siéntate con espalda apoyada firme y pies plantados en el suelo.',
        'Sube las mancuernas a los lados hasta el paralelo con codos levemente doblados.',
        'Baja despacio en 2 segundos manteniendo trapecios relajados.'
      ],
      tips: [
        'Estar sentado evita balanceos y descarga la zona lumbar.',
        'Mantén cuello relajado.'
      ],
      avoid: [
        'Encoger los hombros.',
        'Usar mancuernas demasiado pesadas.'
      ]
    },

    // ======================== KINE ESCAPULAR (TSX v8) ========================
    'kine-esc-1': {
      summary: 'Activación escapular enfocada en bajar los hombros lejos de las orejas.',
      clips: [{ anim: 'scapular_depression', label: 'Depresión escapular', muscle: 'Escápulas', tempo: '3×12 lento' }],
      steps: [
        'Con brazos rectos en barra o banda alta, desciende suavemente los hombros.',
        'Sostén 1 segundo sintiendo la activación bajo las axilas/espalda media y relaja controlado.'
      ],
      tips: ['Mantén cuello largo y relajado.', 'No dobles los codos.'],
      avoid: ['Forzar si aparece dolor en hombro.', 'Encoger hacia las orejas.']
    },
    'kine-esc-2': {
      summary: 'Separación con banda elástica para fortalecer estabilizadores escapulares.',
      clips: [{ anim: 'band_pull_apart', label: 'Pull apart banda', muscle: 'Deltoide posterior y romboides', tempo: '3×15' }],
      steps: [
        'Sujeta la banda frente al pecho con brazos extendidos.',
        'Abre horizontalmente juntando suave los omóplatos y regresa despacio.'
      ],
      tips: ['Mantén tensión continua.', 'Costillas abajo sin arquear.'],
      avoid: ['Subir los hombros al cuello.', 'Soltar la banda rápido al volver.']
    },
    'kine-esc-3': {
      summary: 'Jalón sentado con banda elástica (quitar si produce dolor).',
      clips: [{ anim: 'band_pulldown_seated', label: 'Pulldown banda', muscle: 'Dorsal y escápula', tempo: '4×20 suave' }],
      steps: [
        'Siéntate erguido sosteniendo la banda anclada arriba.',
        'Tira llevando codos abajo y cerca del torso hasta la altura del pecho.',
        'Sube despacio sin soltar la postura.'
      ],
      tips: ['Tal como indica la pauta kine: quitar si produce dolor.', 'Usa banda liviana para 20 reps limpias.'],
      avoid: ['Continuar si genera pinchazo en hombro.', 'Arquear espalda baja.']
    },
    'kine-esc-4': {
      summary: 'Curl bayesiano con banda elástica para activación controlada de bíceps y hombro.',
      clips: [{ anim: 'bayesian_curl', label: 'Curl bayesiano banda', muscle: 'Bíceps y hombro anterior', tempo: '4×12' }],
      steps: [
        'Ancla la banda atrás y da un paso al frente dejando el brazo levemente retrasado.',
        'Flexiona el codo con hombro firme y regresa controlado.'
      ],
      tips: ['Evita adelantar el hombro.', 'Prioriza simetría en ambos lados.'],
      avoid: ['Tirón brusco.', 'Usar demasiada tensión.']
    },
    'kine-esc-5': {
      summary: 'Mantenciones estáticas cortas con postura neutra según tu pauta kinesiológica.',
      clips: [{ anim: 'static_bench_lift', label: 'Levantamiento estático', muscle: 'Estabilidad escapular y core', tempo: '2×8 mantenciones' }],
      steps: [
        'Adopta agarre firme en banco o estructura estable con espalda neutra y hombros encajados.',
        'Aplica tensión controlada sosteniendo la mantención unos segundos según tu pauta.',
        'Libera suavemente y respira.'
      ],
      tips: ['Si no estás seguro del punto exacto de tu pauta del Dr. Diego Baeza, confírmalo antes de cargar fuerte.', 'Prioriza respiración y ausencia de dolor.'],
      avoid: ['Contener el aire demasiado rato.', 'Redondear la espalda.']
    },
    'kine-esc-6': {
      summary: 'Rotaciones alternas de hombro con palo o banda para control escapular.',
      clips: [{ anim: 'alternating_pole_rotation', label: 'Rotación alterna polos', muscle: 'Manguito rotador', tempo: '3×12 fluido' }],
      steps: [
        'De pie con postura neutra, realiza rotaciones suaves alternando lado derecho e izquierdo.',
        'Mantén el tronco quieto y los hombros lejos de las orejas durante el giro.'
      ],
      tips: ['Haz el movimiento fluido y sin dolor.', 'Úsalo como control fino del hombro.'],
      avoid: ['Forzar más allá de un rango cómodo.', 'Apurar el movimiento.']
    },

    // ======================== KINE CADERA (TSX v8) ========================
    'kine-cad-1': {
      summary: 'Elevaciones de pierna con mini banda enfocadas en control de cadera.',
      clips: [{ anim: 'hip_raise_band', label: 'Elevación pierna banda', muscle: 'Glúteo medio y cadera', tempo: '3×12' }],
      steps: [
        'Con la mini banda en tobillos o rodillas y torso estable, eleva la pierna de trabajo con control.',
        'Haz una pausa breve sin inclinar la pelvis y regresa despacio.'
      ],
      tips: ['Apóyate con una mano en pared si te ayuda a no balancear.', 'Siente el trabajo en el costado de la cadera.'],
      avoid: ['Inclinar todo el torso hacia el lado contrario.', 'Rebotar rápido.']
    },
    'kine-cad-2': {
      summary: 'Flexión de cadera acostado boca arriba con mini banda para fortalecer flexores.',
      clips: [{ anim: 'hip_flexion_supine_band', label: 'Flexión cadera banda', muscle: 'Flexores de cadera', tempo: '3×12' }],
      steps: [
        'Recuéstate boca arriba con la mini banda rodeando ambos pies o empeines.',
        'Manteniendo la espalda neutra, acerca una rodilla hacia el pecho venciendo la banda.',
        'Extiende despacio controlando la tensión e iguala ambos lados.'
      ],
      tips: ['Mantén el abdomen levemente activo.', 'Rango limpio sin despegar demasiado la pelvis.'],
      avoid: ['Apurar la vuelta dejando que la banda jale de golpe.', 'Arquear la espalda baja.']
    },
    'kine-cad-3': {
      summary: 'Sentadillas Sissy asistidas por peso corporal para fuerza y estabilidad.',
      clips: [{ anim: 'sissy_squat_assisted', label: 'Sissy asistida', muscle: 'Cuádriceps y cadera', tempo: '3×10' }],
      steps: [
        'Sujétate de un soporte firme, lleva rodillas adelante y mantén una línea recta de rodillas a hombros.',
        'Baja solo hasta donde puedas subir fluido sin dolor de rodilla.'
      ],
      tips: ['Empieza con poco rango e incrementa de a poco.', 'Apoya firme ambas puntas de pie.'],
      avoid: ['Quiebre de cadera (sacar glúteos atrás).', 'Forzar si aparece pinchazo articular.']
    },
    'kine-cad-4': {
      summary: 'Estocada de rodillas enfocada en estirar suavemente el flexor de cadera.',
      clips: [{ anim: 'hip_flexor_lunge', label: 'Estocada de rodillas', muscle: 'Flexores cadera', tempo: '2×10' }],
      steps: [
        'Rodilla trasera apoyada en colchoneta, pie delantero plantado firme.',
        'Mete ligeramente la pelvis y avanza suave sintiendo apertura al frente de la cadera trasera.'
      ],
      tips: ['Aprieta suavemente el glúteo del lado que se estira.', 'Mantén pecho erguido.'],
      avoid: ['Arquear la espalda baja.', 'Apurar el regreso.']
    },
    'kine-cad-5': {
      summary: 'Estiramiento de mariposa sentado para aductores y apertura de cadera.',
      clips: [{ anim: 'butterfly_stretch', label: 'Mariposa', muscle: 'Aductores y cadera', tempo: 'Elongaciones 15s' }],
      steps: [
        'Siéntate con espalda erguida, junta las plantas de los pies y acerca los talones a un punto cómodo.',
        'Deja caer suavemente las rodillas hacia los lados manteniendo respiraciones lentas de 15s.'
      ],
      tips: ['Puedes sentarte sobre una toalla doblada si tu espalda tiende a redondearse.', 'No presiones fuerte las rodillas hacia abajo.'],
      avoid: ['Rebotar las piernas tipo “aleteo”.', 'Encorvar toda la columna.']
    },

    // ======================== PISTA ATLÉTICA (TSX v8) ========================
    'pista-vo2-1': {
      summary: 'Calentamiento dinámico de 2 km con trote suave, skipping y taloneo.',
      clips: [{ anim: 'running_skipping', label: 'Calentamiento y skipping', muscle: 'Piernas y pulso', tempo: '2 km + 30s c/u' }],
      steps: [
        'Trote suave 2 km para entrar en temperatura.',
        'Luego realiza 30s de rodillas al pecho (skipping) y 30s de taloneo suave.'
      ],
      tips: ['Mantén pisada reactiva y brazos coordinados.', 'Postura alta.'],
      avoid: ['Salir corriendo rápido desde el primer metro.']
    },
    'pista-vo2-2': {
      summary: 'Seis series rápidas de 400 m (objetivo 1:25–1:30 min) con 90s de descanso.',
      clips: [{ anim: 'interval_sprint_400', label: 'Intervalos 400m', muscle: 'VO2 máx y zancada', tempo: '6×400m / 90s' }],
      steps: [
        'Arranca firme pero controlado buscando ritmo parejo entre 1:25 y 1:30 min por vuelta.',
        'Al cruzar los 400 m, camina/descansa exactamente 90s usando el temporizador.',
        'Repite cuidando mantener la técnica en las últimas repeticiones.'
      ],
      tips: ['Hombros sueltos, braceo en línea recta (sin cruzar manos frente al pecho).', 'Respeta el descanso exacto de 90s.'],
      avoid: ['Quemar la primera vuelta saliendo demasiado rápido.', 'Encoger el cuello o tensar puños.']
    },
    'pista-vo2-3': {
      summary: 'Cuatro repeticiones cortas de 200 m para potencia y velocidad controlada.',
      clips: [{ anim: 'interval_sprint_400', label: 'Potencia 200m', muscle: 'Velocidad y potencia', tempo: '4×200m / 90s' }],
      steps: [
        'Acelera progresivo en los primeros 30–40 m hasta un ritmo más rápido que el de prueba.',
        'Mantén técnica fluida y descansa 90s entre repeticiones.'
      ],
      tips: ['Concéntrate en empujar fuerte contra la pista y mantener cadera alta.', 'Detente si aparece tirón muscular.'],
      avoid: ['Arrancar al 100 % en frío o crispado.']
    },
    'pista-vo2-4': {
      summary: 'Caminata de enfriamiento de 800 m seguida de estiramientos de gemelos, isquios y psoas.',
      clips: [
        { anim: 'zone2_jog_walk', label: 'Caminata 800m', muscle: 'Enfriamiento', tempo: '800m suave' },
        { anim: 'fascial_stretch', label: 'Gemelos escalón', muscle: 'Gemelos', tempo: '45s' },
        { anim: 'stretch_hamstring', label: 'Isquios', muscle: 'Isquiotibiales', tempo: '45s' },
        { anim: 'hip_flexor_lunge', label: 'Psoas', muscle: 'Flexores', tempo: '45s' }
      ],
      steps: [
        'Camina 800 m sin detenerte de golpe para bajar pulsaciones.',
        'Luego estira gemelos (en escalón), isquios y psoas 45s cada uno.'
      ],
      tips: ['Hidrátate apenas termines.', 'Respira nasal profundo.'],
      avoid: ['Sentarte en seco al acabar los sprints.']
    },
    'pista-umb-1': {
      summary: 'Calentamiento suave de 1.5 km más rotación de caderas antes del Tempo Run.',
      clips: [
        { anim: 'zone2_jog_walk', label: 'Trote 1.5 km', muscle: 'Activación aeróbica', tempo: '1.5 km suave' },
        { anim: 'hip_90_90', label: 'Rotación caderas', muscle: 'Cadera', tempo: 'Fluido' }
      ],
      steps: ['Trote ligero 1.5 km.', 'Acompaña con rotaciones suaves de cadera.'],
      tips: ['Llega fresco y suelto al inicio del bloque Tempo.'],
      avoid: ['Acelerar antes de tiempo.']
    },
    'pista-umb-2': {
      summary: 'Carrera continua exigente y pareja (3 a 4 km a ritmo 4:10–4:20 min/km).',
      clips: [{ anim: 'tempo_run', label: 'Tempo Run', muscle: 'Umbral de lactato', tempo: '3–4 km sostenido' }],
      steps: [
        'Encuentra un ritmo exigente pero sostenible (no sprint).',
        'Mantén cadencia constante, ligera inclinación desde tobillos y respiración rítmica.'
      ],
      tips: ['Relaja manos, hombros y mandíbula durante los kilómetros duros.'],
      avoid: ['Ir dando acelerones y frenazos.']
    },
    'pista-umb-3': {
      summary: 'Caminata de 1 km y estiramiento de cuádriceps, glúteos y tensor de fascia lata.',
      clips: [
        { anim: 'zone2_jog_walk', label: 'Caminata 1 km', muscle: 'Enfriamiento', tempo: '1 km' },
        { anim: 'stretch_quad_stand', label: 'Cuádriceps', muscle: 'Cuádriceps', tempo: '45s' },
        { anim: 'stretch_glute', label: 'Glúteos', muscle: 'Glúteos', tempo: '45s' }
      ],
      steps: [
        'Camina 1 km suave para normalizar el pulso.',
        'Estira cuádriceps, glúteos y costado del muslo (TFL) por 45s cada uno.'
      ],
      tips: ['Busca tensión suave y respiración profunda.'],
      avoid: ['Omitir la vuelta a la calma después del Tempo.']
    },
    'pista-z2-1': {
      summary: 'Caminata activa de 5 minutos antes de iniciar el fondo largo.',
      clips: [{ anim: 'zone2_jog_walk', label: 'Caminata activa', muscle: 'Preparación', tempo: '5 min' }],
      steps: ['Camina a paso ligero 5 minutos moviendo brazos de forma natural.'],
      tips: ['Usa estos minutos para sentir cómo están tus piernas y pies.'],
      avoid: ['Saltar directo al trote sin activar.']
    },
    'pista-z2-2': {
      summary: 'Fondo largo y lento de 45 a 60 minutos en Zona 2 (debes poder hablar).',
      clips: [{ anim: 'zone2_jog_walk', label: 'Fondo Zona 2', muscle: 'Base aeróbica', tempo: '45–60 min' }],
      steps: [
        'Mantén trote suave y constante donde puedas hablar frases completas.',
        'Cuida pisada suave y postura erguida durante todo el fondo.'
      ],
      tips: ['Ideal para construir resistencia base y favorecer recuperación.'],
      avoid: ['Aumentar demasiado el ritmo por impaciencia.']
    },
    'pista-z2-3': {
      summary: 'Elongación de fascia plantar, gemelos y sóleo durante 15 minutos para prevenir lesiones de marcha.',
      clips: [{ anim: 'fascial_stretch', label: 'Elongación fascial', muscle: 'Fascia, gemelos y sóleo', tempo: '1 min por zona' }],
      steps: [
        'Estira la planta del pie (dedos suavemente doblados atrás) 1 min por pie.',
        'Estira gemelos con rodilla extendida y sóleo con rodilla levemente flexionada.'
      ],
      tips: ['Fundamental si acumulas muchos pasos o ensayos de marcha.'],
      avoid: ['Forzar dolor agudo en el arco plantar.']
    }
  };

  function getGuide(exId) {
    return GUIDES[exId] || null;
  }

  window.GT.GUIDES = {
    GUIDES,
    getGuide
  };
})();

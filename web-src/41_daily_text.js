/* ===== Daily fortune & Deep K-Saju texts — six languages =====
   rel     : relation of today's (or this month's) stem element to the user's day master
             peer | resource | output | wealth | pressure
   strength: strong (신강) / weak (신약) day master paragraph
   favor   : supportive element (용신 simplified) — how to bring it into the day
   color   : lucky colour per element
   deep    : career & money paragraph per day-master element            */
var DAILY = {
rel: {
  peer: {
    en:{t:"Allies and peers", a:"Today's energy runs in your own element: good for teamwork, negotiations and time with friends. A little rivalry is healthy — share the credit and let others match your pace."},
    de:{t:"Verbündete und Gleichgesinnte", a:"Die heutige Energie läuft in deinem eigenen Element: gut für Teamarbeit, Verhandlungen und Zeit mit Freunden. Ein wenig Rivalität ist gesund — teile die Anerkennung und lass andere dein Tempo mitgehen."},
    fr:{t:"Alliés et pairs", a:"L'énergie du jour est dans votre propre élément : bon pour le travail d'équipe, les négociations et le temps passé avec des amis. Un peu de rivalité est saine — partagez le mérite et laissez les autres suivre votre rythme."},
    nl:{t:"Bondgenoten en gelijken", a:"De energie van vandaag loopt in je eigen element: goed voor teamwork, onderhandelingen en tijd met vrienden. Een beetje rivaliteit is gezond — deel de eer en laat anderen je tempo volgen."},
    es:{t:"Aliados e iguales", a:"La energía de hoy corre en tu propio elemento: bueno para el trabajo en equipo, las negociaciones y el tiempo con amigos. Un poco de rivalidad es sano: comparte el mérito y deja que otros sigan tu ritmo."},
    ko:{t:"동료와 협력", a:"오늘 기운이 내 오행과 같아요. 팀워크, 협상, 친구와의 시간에 좋아요. 작은 경쟁심은 건강해요. 공을 나누고 다른 사람이 내 속도에 맞추게 해 보세요."}
  },
  resource: {
    en:{t:"Support and recovery", a:"A day that feeds you. Rest, study, ask for help or return to a teacher or a routine that steadies you. Say yes to what refills your energy."},
    de:{t:"Unterstützung und Erholung", a:"Ein Tag, der dich nährt. Ruhe dich aus, lerne, bitte um Hilfe oder kehre zu einem Lehrer oder einer Routine zurück, die dich stabilisiert. Sag ja zu dem, was deine Kraft auffüllt."},
    fr:{t:"Soutien et récupération", a:"Un jour qui vous nourrit. Reposez-vous, étudiez, demandez de l'aide ou revenez vers un maître ou une routine qui vous stabilise. Dites oui à ce qui remplit votre énergie."},
    nl:{t:"Steun en herstel", a:"Een dag die je voedt. Rust uit, studeer, vraag om hulp of keer terug naar een leraar of routine die je stabiliseert. Zeg ja tegen wat je energie aanvult."},
    es:{t:"Apoyo y recuperación", a:"Un día que te alimenta. Descansa, estudia, pide ayuda o vuelve a un maestro o a una rutina que te estabilice. Di que sí a lo que recarga tu energía."},
    ko:{t:"지지와 회복", a:"나를 채워 주는 날이에요. 쉬고, 공부하고, 도움을 청하거나 나를 다잡아 주는 스승이나 루틴으로 돌아가세요. 기운을 채워 주는 일에 '네'라고 말해 보세요."}
  },
  output: {
    en:{t:"Expression and output", a:"Your ideas want to leave your head today. Speak, write, show your work or make something — just keep an eye on energy and avoid over-promising."},
    de:{t:"Ausdruck und Ergebnis", a:"Deine Ideen wollen heute aus dem Kopf. Sprich, schreib, zeig deine Arbeit oder mach etwas — behalte nur deine Kraft im Blick und versprich nicht zu viel."},
    fr:{t:"Expression et production", a:"Vos idées veulent sortir aujourd'hui. Parlez, écrivez, montrez votre travail ou créez quelque chose — surveillez juste votre énergie et évitez de trop promettre."},
    nl:{t:"Expressie en output", a:"Je ideeën willen vandaag je hoofd uit. Spreek, schrijf, laat je werk zien of maak iets — houd alleen je energie in de gaten en beloof niet te veel."},
    es:{t:"Expresión y producción", a:"Tus ideas quieren salir de tu cabeza hoy. Habla, escribe, muestra tu trabajo o crea algo, solo vigila tu energía y evita prometer de más."},
    ko:{t:"표현과 산출", a:"아이디어가 머리 밖으로 나가고 싶어 해요. 말하고, 쓰고, 작업을 보여 주거나 무언가를 만드세요. 기운만 살피고 과한 약속은 피하세요."}
  },
  wealth: {
    en:{t:"Practical gains", a:"A grounded day for money and practical results: budgets, invoices, negotiations and clearing small tasks. Choose one concrete thing and finish it."},
    de:{t:"Praktische Gewinne", a:"Ein geerdeter Tag für Geld und praktische Ergebnisse: Budgets, Rechnungen, Verhandlungen und kleine Aufgaben abhaken. Wähle eine konkrete Sache und bring sie zu Ende."},
    fr:{t:"Gains concrets", a:"Une journée ancrée pour l'argent et les résultats pratiques : budgets, factures, négociations et petites tâches à solder. Choisissez une chose concrète et terminez-la."},
    nl:{t:"Praktische winst", a:"Een geaarde dag voor geld en praktische resultaten: budgetten, facturen, onderhandelingen en kleine taken afvinken. Kies één concreet ding en maak het af."},
    es:{t:"Ganancias prácticas", a:"Un día con los pies en la tierra para el dinero y los resultados prácticos: presupuestos, facturas, negociaciones y tareas pequeñas por cerrar. Elige una cosa concreta y termínala."},
    ko:{t:"실질적인 성과", a:"돈과 실무에 발이 잘 붙는 날이에요. 예산, 청구서, 협상, 밀린 작은 일 정리에 좋아요. 구체적인 한 가지를 골라 끝내세요."}
  },
  pressure: {
    en:{t:"Discipline and duty", a:"Rules, deadlines or a person in authority may press on you today. Keep your posture calm, do the required thing first, and let other people's urgency stay theirs."},
    de:{t:"Disziplin und Pflicht", a:"Regeln, Fristen oder eine Autoritätsperson können heute auf dich drücken. Bleib aufrecht und ruhig, erledige zuerst das Geforderte und lass die Eile anderer deren Eile bleiben."},
    fr:{t:"Discipline et devoir", a:"Des règles, des délais ou une personne d'autorité peuvent peser sur vous aujourd'hui. Gardez une posture calme, faites d'abord ce qui est requis et laissez l'urgence des autres leur appartenir."},
    nl:{t:"Discipline en plicht", a:"Regels, deadlines of iemand met gezag kunnen vandaag op je drukken. Houd je houding rustig, doe eerst wat verplicht is en laat de haast van anderen hun eigen haast blijven."},
    es:{t:"Disciplina y deber", a:"Reglas, plazos o una figura de autoridad pueden presionarte hoy. Mantén la calma, haz primero lo que se requiere y deja que la urgencia de los demás siga siendo suya."},
    ko:{t:"규율과 책임", a:"규칙, 마감, 윗사람의 압박이 오늘 다가올 수 있어요. 자세는 차분하게, 해야 할 일을 먼저 하고, 남의 조급함은 남의 것으로 두세요."}
  }
},
mrel: {
  peer: {
    en:{t:"Allies and peers", a:"This month's stem runs in your own element: good for teamwork, partnerships and negotiations. Share credit generously and let allies match your pace."},
    de:{t:"Verbündete und Gleichgesinnte", a:"Der Monatsstamm läuft in deinem eigenen Element: gut für Teamarbeit, Partnerschaften und Verhandlungen. Teile Anerkennung großzügig und lass Verbündete dein Tempo mitgehen."},
    fr:{t:"Alliés et pairs", a:"Le pilier du mois est dans votre propre élément : bon pour le travail d'équipe, les partenariats et les négociations. Partagez le mérite et laissez vos alliés suivre votre rythme."},
    nl:{t:"Bondgenoten en gelijken", a:"De maandstam loopt in je eigen element: goed voor teamwork, samenwerkingen en onderhandelingen. Deel de eer gul en laat bondgenoten je tempo volgen."},
    es:{t:"Aliados e iguales", a:"El pilar del mes corre en tu propio elemento: bueno para el trabajo en equipo, las alianzas y las negociaciones. Comparte el mérito y deja que tus aliados sigan tu ritmo."},
    ko:{t:"동료와 협력", a:"이달의 월간이 내 오행과 같아요. 팀워크, 동업, 협상에 좋은 달이에요. 공을 너그럽게 나누고 동료가 내 속도에 맞추게 해 보세요."}
  },
  resource: {
    en:{t:"Support and recovery", a:"A month that feeds you: rest, study, ask for help, or return to a teacher or routine that steadies you. Say yes to what refills your energy."},
    de:{t:"Unterstützung und Erholung", a:"Ein Monat, der dich nährt: Ruhe dich aus, lerne, bitte um Hilfe oder kehre zu einem Lehrer oder einer Routine zurück, die dich stabilisiert. Sag ja zu dem, was deine Kraft auffüllt."},
    fr:{t:"Soutien et récupération", a:"Un mois qui vous nourrit : reposez-vous, étudiez, demandez de l'aide ou revenez vers un maître ou une routine qui vous stabilise. Dites oui à ce qui remplit votre énergie."},
    nl:{t:"Steun en herstel", a:"Een maand die je voedt: rust uit, studeer, vraag om hulp of keer terug naar een leraar of routine die je stabiliseert. Zeg ja tegen wat je energie aanvult."},
    es:{t:"Apoyo y recuperación", a:"Un mes que te alimenta: descansa, estudia, pide ayuda o vuelve a un maestro o a una rutina que te estabilice. Di que sí a lo que recarga tu energía."},
    ko:{t:"지지와 회복", a:"나를 채워 주는 달이에요. 쉬고, 공부하고, 도움을 청하거나 나를 다잡아 주는 스승이나 루틴으로 돌아가세요. 기운을 채워 주는 일에 '네'라고 말해 보세요."}
  },
  output: {
    en:{t:"Expression and output", a:"Your ideas want to leave your head this month. Speak, write, show your work or make something — keep an eye on energy and avoid over-promising."},
    de:{t:"Ausdruck und Ergebnis", a:"Deine Ideen wollen diesen Monat aus dem Kopf. Sprich, schreib, zeig deine Arbeit oder mach etwas — behalte deine Kraft im Blick und versprich nicht zu viel."},
    fr:{t:"Expression et production", a:"Vos idées veulent sortir ce mois-ci. Parlez, écrivez, montrez votre travail ou créez quelque chose — surveillez votre énergie et évitez de trop promettre."},
    nl:{t:"Expressie en output", a:"Je ideeën willen deze maand je hoofd uit. Spreek, schrijf, laat je werk zien of maak iets — houd je energie in de gaten en beloof niet te veel."},
    es:{t:"Expresión y producción", a:"Tus ideas quieren salir de tu cabeza este mes. Habla, escribe, muestra tu trabajo o crea algo, vigila tu energía y evita prometer de más."},
    ko:{t:"표현과 산출", a:"아이디어가 이 달에 머리 밖으로 나가고 싶어 해요. 말하고, 쓰고, 작업을 보여 주거나 무언가를 만드세요. 기운을 살피고 과한 약속은 피하세요."}
  },
  wealth: {
    en:{t:"Practical gains", a:"A grounded month for money and practical results: budgets, invoices, negotiations and clearing small tasks. Choose one concrete thing and finish it."},
    de:{t:"Praktische Gewinne", a:"Ein geerdeter Monat für Geld und praktische Ergebnisse: Budgets, Rechnungen, Verhandlungen und kleine Aufgaben abhaken. Wähle eine konkrete Sache und bring sie zu Ende."},
    fr:{t:"Gains concrets", a:"Un mois ancré pour l'argent et les résultats pratiques : budgets, factures, négociations et petites tâches à solder. Choisissez une chose concrète et terminez-la."},
    nl:{t:"Praktische winst", a:"Een geaarde maand voor geld en praktische resultaten: budgetten, facturen, onderhandelingen en kleine taken afvinken. Kies één concreet ding en maak het af."},
    es:{t:"Ganancias prácticas", a:"Un mes con los pies en la tierra para el dinero y los resultados prácticos: presupuestos, facturas, negociaciones y tareas pequeñas por cerrar. Elige una cosa concreta y termínala."},
    ko:{t:"실질적인 성과", a:"돈과 실무에 발이 잘 붙는 달이에요. 예산, 청구서, 협상, 밀린 작은 일 정리에 좋아요. 구체적인 한 가지를 골라 끝내세요."}
  },
  pressure: {
    en:{t:"Discipline and duty", a:"Rules, deadlines or authority may press on you this month. Keep your posture calm, do the required thing first, and let other people's urgency stay theirs."},
    de:{t:"Disziplin und Pflicht", a:"Regeln, Fristen oder Autorität können diesen Monat auf dich drücken. Bleib aufrecht und ruhig, erledige zuerst das Geforderte und lass die Eile anderer deren Eile bleiben."},
    fr:{t:"Discipline et devoir", a:"Règles, délais ou autorité peuvent peser sur vous ce mois-ci. Gardez une posture calme, faites d'abord ce qui est requis et laissez l'urgence des autres leur appartenir."},
    nl:{t:"Discipline en plicht", a:"Regels, deadlines of gezag kunnen deze maand op je drukken. Houd je houding rustig, doe eerst wat verplicht is en laat de haast van anderen hun eigen haast blijven."},
    es:{t:"Disciplina y deber", a:"Reglas, plazos o autoridad pueden presionarte este mes. Mantén la calma, haz primero lo que se requiere y deja que la urgencia de los demás siga siendo suya."},
    ko:{t:"규율과 책임", a:"규칙, 마감, 윗사람의 압박이 이 달에 다가올 수 있어요. 자세는 차분하게, 해야 할 일을 먼저 하고, 남의 조급함은 남의 것으로 두세요."}
  }
},
strength: {
  strong: {
    en:"Your day master is strong: the elements that feed it make up half or more of your chart. You can carry a lot, and you recover best by giving energy out — speaking, building, releasing. Be careful not to run so self-sufficiently that you stop listening.",
    de:"Dein Tagesmeister ist stark: Die Elemente, die ihn nähren, machen die Hälfte oder mehr deines Charts aus. Du kannst viel tragen und erholst dich am besten, wenn du Energie abgibst — sprechen, bauen, loslassen. Lauf nicht so selbstgenügsam, dass du aufhörst zuzuhören.",
    fr:"Votre maître du jour est fort : les éléments qui le nourrissent forment la moitié ou plus de votre thème. Vous portez beaucoup, et vous récupérez le mieux en donnant de l'énergie — parler, bâtir, libérer. Ne courez pas si autosuffisant que vous cessez d'écouter.",
    nl:"Je dagmeester is sterk: de elementen die hem voeden maken de helft of meer van je chart uit. Je kunt veel dragen en je herstelt het best door energie te geven — spreken, bouwen, loslaten. Loop niet zo zelfvoorzienend dat je ophoudt te luisteren.",
    es:"Tu amo del día es fuerte: los elementos que lo alimentan son la mitad o más de tu carta. Puedes cargar mucho y te recuperas mejor dando energía: hablar, construir, soltar. No corras tan autosuficiente que dejes de escuchar.",
    ko:"일간이 강해요(신강). 나를 도와주는 오행이 사주 여덟 글자의 절반 이상이에요. 무거운 것을 잘 견디고, 말하고 만들고 내보낼 때 기운이 회복돼요. 혼자 다 해내려다 다른 사람의 말을 놓치지 마세요."
  },
  weak: {
    en:"Your day master is delicate: its element is outnumbered in your chart. You do best with support — rest, learning, allies and a steady routine. Don't mistake gentleness for weakness; pace yourself and borrow strength where you can.",
    de:"Dein Tagesmeister ist zart: Sein Element ist in deinem Chart in der Unterzahl. Am besten geht es dir mit Unterstützung — Ruhe, Lernen, Verbündete und eine feste Routine. Verwechsle Sanftheit nicht mit Schwäche; geh in deinem Tempo und leih dir Kraft, wo du kannst.",
    fr:"Votre maître du jour est délicat : son élément est minoritaire dans votre thème. Vous réussissez mieux avec du soutien — repos, apprentissage, alliés et routine régulière. Ne confondez pas douceur et faiblesse ; allez à votre rythme et empruntez de la force quand vous pouvez.",
    nl:"Je dagmeester is teer: zijn element is in de minderheid in je chart. Je doet het best met steun — rust, leren, bondgenoten en een vaste routine. Verwar zachtheid niet met zwakte; ga in je eigen tempo en leen kracht waar je kunt.",
    es:"Tu amo del día es delicado: su elemento está en minoría en tu carta. Te va mejor con apoyo: descanso, aprendizaje, aliados y una rutina estable. No confundas suavidad con debilidad; ve a tu ritmo y toma fuerza prestada cuando puedas.",
    ko:"일간이 섬세해요(신약). 내 오행이 사주에서 소수예요. 쉼, 배움, 나를 돕는 사람, 꾸준한 루틴 같은 지지가 있을 때 가장 잘 풀려요. 부드러움을 약함으로 착각하지 말고, 내 속도대로 가며 기운을 빌려 오세요."
  }
},
favor: {
  wood: {
    en:"Wood — growth and beginnings. Bring it in with green, plants, reading, planning and morning walks. Start the thing you keep postponing.",
    de:"Holz — Wachstum und Anfänge. Hol es dir mit Grün, Pflanzen, Lesen, Planen und Morgenspaziergängen. Fang das an, was du immer aufschiebst.",
    fr:"Bois — croissance et commencements. Faites-le venir par le vert, les plantes, la lecture, la planification et les marches matinales. Lancez ce que vous repoussez sans cesse.",
    nl:"Hout — groei en begin. Haal het binnen met groen, planten, lezen, plannen en ochtendwandelingen. Begin met wat je steeds uitstelt.",
    es:"Madera — crecimiento y comienzos. Tráela con verde, plantas, lectura, planificación y paseos matutinos. Empieza eso que sigues posponiendo.",
    ko:"목(木) — 성장과 시작. 초록색, 식물, 독서, 계획, 아침 산책으로 보충해요. 계속 미뤄 온 일을 시작해 보세요."
  },
  fire: {
    en:"Fire — visibility and warmth. Bring it in with red, sunlight, conversation and small public steps. Let yourself be seen.",
    de:"Feuer — Sichtbarkeit und Wärme. Hol es dir mit Rot, Sonnenlicht, Gesprächen und kleinen öffentlichen Schritten. Lass dich sehen.",
    fr:"Feu — visibilité et chaleur. Faites-le venir par le rouge, la lumière du soleil, la conversation et de petits pas publics. Laissez-vous voir.",
    nl:"Vuur — zichtbaarheid en warmte. Haal het binnen met rood, zonlicht, gesprek en kleine publieke stappen. Laat jezelf zien.",
    es:"Fuego — visibilidad y calidez. Tráelo con rojo, luz del sol, conversación y pequeños pasos públicos. Déjate ver.",
    ko:"화(火) — 드러남과 온기. 빨간색, 햇빛, 대화, 작은 공개적 행동으로 보충해요. 자신을 보여 주세요."
  },
  earth: {
    en:"Earth — stability and digestion. Bring it in with yellow, cooking, routines, time in nature and steady savings. Turn ideas into settled ground.",
    de:"Erde — Stabilität und Verdauung. Hol es dir mit Gelb, Kochen, Routinen, Zeit in der Natur und stetem Sparen. Verwandle Ideen in festen Boden.",
    fr:"Terre — stabilité et digestion. Faites-la venir par le jaune, la cuisine, les routines, le temps dans la nature et une épargne régulière. Transformez les idées en terrain solide.",
    nl:"Aarde — stabiliteit en vertering. Haal het binnen met geel, koken, routines, tijd in de natuur en gestaag sparen. Zet ideeën om in vaste grond.",
    es:"Tierra — estabilidad y digestión. Tráela con amarillo, cocina, rutinas, tiempo en la naturaleza y ahorro constante. Convierte las ideas en terreno firme.",
    ko:"토(土) — 안정과 소화. 노란색, 요리, 루틴, 자연 속 시간, 꾸준한 저축으로 보충해요. 아이디어를 단단한 땅으로 옮기세요."
  },
  metal: {
    en:"Metal — clarity and boundaries. Bring it in with white, tidying, clear deadlines and saying no. Cut what is no longer useful.",
    de:"Metall — Klarheit und Grenzen. Hol es dir mit Weiß, Aufräumen, klaren Fristen und Nein-Sagen. Schneide ab, was nicht mehr nützt.",
    fr:"Métal — clarté et limites. Faites-le venir par le blanc, le rangement, des échéances claires et le fait de dire non. Coupez ce qui ne sert plus.",
    nl:"Metaal — helderheid en grenzen. Haal het binnen met wit, opruimen, heldere deadlines en nee zeggen. Snijd weg wat niet meer nuttig is.",
    es:"Metal — claridad y límites. Tráelo con blanco, orden, plazos claros y decir que no. Corta lo que ya no sirve.",
    ko:"금(金) — 명료함과 경계. 흰색, 정리, 분명한 마감, 거절하기로 보충해요. 더는 쓸모없는 것은 잘라내세요."
  },
  water: {
    en:"Water — rest and wisdom. Bring it in with blue, sleep, water, journaling and quiet. Allow yourself to pause before answering.",
    de:"Wasser — Ruhe und Weisheit. Hol es dir mit Blau, Schlaf, Wasser, Tagebuchschreiben und Stille. Erlaube dir eine Pause, bevor du antwortest.",
    fr:"Eau — repos et sagesse. Faites-la venir par le bleu, le sommeil, l'eau, le journal et le silence. Accordez-vous une pause avant de répondre.",
    nl:"Water — rust en wijsheid. Haal het binnen met blauw, slaap, water, dagboek schrijven en stilte. Gun jezelf een pauze voordat je antwoordt.",
    es:"Agua — descanso y sabiduría. Tráela con azul, sueño, agua, escribir un diario y silencio. Permítete una pausa antes de responder.",
    ko:"수(水) — 휴식과 지혜. 파란색, 수면, 물, 기록, 고요로 보충해요. 대답하기 전에 잠시 멈추는 것을 허락하세요."
  }
},
color: {
  wood: {en:"Green", de:"Grün", fr:"Vert", nl:"Groen", es:"Verde", ko:"초록"},
  fire: {en:"Red", de:"Rot", fr:"Rouge", nl:"Rood", es:"Rojo", ko:"빨강"},
  earth: {en:"Yellow / ochre", de:"Gelb / Ocker", fr:"Jaune / ocre", nl:"Geel / oker", es:"Amarillo / ocre", ko:"노랑·황토"},
  metal: {en:"White / silver", de:"Weiß / Silber", fr:"Blanc / argent", nl:"Wit / zilver", es:"Blanco / plata", ko:"흰색·은색"},
  water: {en:"Blue / black", de:"Blau / Schwarz", fr:"Bleu / noir", nl:"Blauw / zwart", es:"Azul / negro", ko:"파랑·검정"}
},
deep: {
  wood: {
    en:"You are built to grow things: you are at your best building skills, audiences and long-term projects. Money rewards you most when it comes from patience and reputation — avoid jumping between too many branches. Ask for help with structure and deadlines; that is where your income becomes reliable.",
    de:"Du bist dafür gebaut, Dinge wachsen zu lassen: am besten bist du beim Aufbau von Fähigkeiten, Publikum und langfristigen Projekten. Geld belohnt dich am meisten, wenn es aus Geduld und Ruf kommt — spring nicht zwischen zu vielen Zweigen. Bitte um Hilfe bei Struktur und Fristen; dort wird dein Einkommen verlässlich.",
    fr:"Vous êtes fait pour faire grandir : vous excellez à bâtir des compétences, une audience et des projets de long terme. L'argent vous récompense le plus quand il vient de la patience et de la réputation — évitez de sauter entre trop de branches. Demandez de l'aide pour la structure et les échéances : c'est là que vos revenus deviennent fiables.",
    nl:"Je bent gebouwd om dingen te laten groeien: je excelleert in het opbouwen van vaardigheden, publiek en langetermijnprojecten. Geld beloont je het meest als het uit geduld en reputatie komt — spring niet tussen te veel takken. Vraag hulp bij structuur en deadlines; daar wordt je inkomen betrouwbaar.",
    es:"Estás hecho para hacer crecer cosas: das lo mejor de ti construyendo habilidades, audiencia y proyectos a largo plazo. El dinero te premia más cuando viene de la paciencia y la reputación: evita saltar entre demasiadas ramas. Pide ayuda con la estructura y los plazos; ahí tus ingresos se vuelven fiables.",
    ko:"당신은 무언가를 키우도록 타고났어요. 기술, 독자, 장기 프로젝트를 쌓아 올릴 때 가장 빛나요. 재물은 인내와 평판에서 올 때 가장 잘 따라와요. 너무 많은 가지로 갈아타지 마세요. 구조와 마감에 관한 도움을 청할 때 수입이 안정돼요."
  },
  fire: {
    en:"You are built to be seen: ideas, presentation and connection bring you work. Money arrives fastest when you are visible — teaching, publishing, selling something you genuinely believe in — but it leaks when you chase every spark. Build one routine that protects your attention.",
    de:"Du bist dafür gebaut, gesehen zu werden: Ideen, Präsentation und Verbindung bringen dir Arbeit. Geld kommt am schnellsten, wenn du sichtbar bist — lehren, veröffentlichen, etwas verkaufen, woran du wirklich glaubst — aber es versickert, wenn du jedem Funken nachjagst. Baue eine Routine, die deine Aufmerksamkeit schützt.",
    fr:"Vous êtes fait pour être vu : les idées, la présentation et la connexion vous apportent du travail. L'argent arrive le plus vite quand vous êtes visible — enseigner, publier, vendre ce que vous croyez vraiment — mais il fuit quand vous poursuivez chaque étincelle. Construisez une routine qui protège votre attention.",
    nl:"Je bent gebouwd om gezien te worden: ideeën, presentatie en verbinding brengen je werk. Geld komt het snelst als je zichtbaar bent — lesgeven, publiceren, iets verkopen waar je echt in gelooft — maar het lekt weg als je elke vonk najaagt. Bouw één routine die je aandacht beschermt.",
    es:"Estás hecho para que te vean: las ideas, la presentación y la conexión te traen trabajo. El dinero llega más rápido cuando eres visible —enseñar, publicar, vender algo en lo que crees de verdad—, pero se escapa si persigues cada chispa. Construye una rutina que proteja tu atención.",
    ko:"당신은 드러날 때 빛나도록 타고났어요. 아이디어, 발표, 연결이 일을 가져와요. 보이고 있을 때 돈이 가장 빨리 들어와요. 가르치기, 글 쓰기, 진심으로 믿는 것을 팔기. 다만 모든 불꽃을 쫓으면 돈이 새요. 주의를 지켜 주는 루틴 하나를 만드세요."
  },
  earth: {
    en:"You are built for reliability: people trust you with steady work, operations and long-term responsibility. Wealth grows for you slowly and securely — property, savings, a business that keeps its promises. Guard against over-responsibility: say no before your energy is gone.",
    de:"Du bist für Verlässlichkeit gebaut: Menschen vertrauen dir gleichmäßige Arbeit, Betrieb und langfristige Verantwortung an. Reichtum wächst bei dir langsam und sicher — Eigentum, Ersparnisse, ein Geschäft, das seine Versprechen hält. Hüte dich vor zu viel Verantwortung: sag nein, bevor deine Kraft weg ist.",
    fr:"Vous êtes fait pour la fiabilité : on vous confie le travail régulier, les opérations et la responsabilité longue durée. La richesse pousse chez vous lentement et sûrement — immobilier, épargne, une affaire qui tient parole. Méfiez-vous du trop-plein de responsabilité : dites non avant d'être vidé.",
    nl:"Je bent gebouwd voor betrouwbaarheid: mensen vertrouwen je stabiel werk, operaties en langetermijnverantwoordelijkheid toe. Rijkdom groeit bij jou langzaam en veilig — vastgoed, spaargeld, een bedrijf dat zijn beloften nakomt. Pas op voor te veel verantwoordelijkheid: zeg nee voordat je energie op is.",
    es:"Estás hecho para la fiabilidad: la gente te confía el trabajo constante, las operaciones y la responsabilidad a largo plazo. La riqueza crece en ti despacio y con seguridad: propiedad, ahorros, un negocio que cumple su palabra. Cuídate de la excesiva responsabilidad: di no antes de quedarte sin energía.",
    ko:"당신은 믿음을 주도록 타고났어요. 사람들은 꾸준한 일, 운영, 장기 책임을 당신에게 맡겨요. 재물은 부동산, 저축, 약속을 지키는 사업처럼 천천히 그리고 안전하게 자라요. 과한 책임감을 조심하세요. 기운이 다 빠지기 전에 거절하세요."
  },
  metal: {
    en:"You are built for standards: precision, fairness and craft are your tools. You earn well in roles that reward quality, judgement and clear rules. The risk is perfectionism — finish and ship before it is perfect, and let small wins accumulate.",
    de:"Du bist für Maßstäbe gebaut: Präzision, Fairness und Handwerk sind deine Werkzeuge. Du verdienst gut in Rollen, die Qualität, Urteilskraft und klare Regeln belohnen. Die Gefahr ist Perfektionismus — bring es fertig und raus, bevor es perfekt ist, und lass kleine Erfolge sich sammeln.",
    fr:"Vous êtes fait pour les standards : précision, équité et métier sont vos outils. Vous gagnez bien dans les rôles qui récompensent la qualité, le jugement et des règles claires. Le risque est le perfectionnisme — terminez et livrez avant la perfection, et laissez les petites victoires s'accumuler.",
    nl:"Je bent gebouwd voor maatstaven: precisie, eerlijkheid en vakmanschap zijn je gereedschap. Je verdient goed in rollen die kwaliteit, oordeel en heldere regels belonen. Het risico is perfectionisme — maak af en lever uit voordat het perfect is, en laat kleine successen zich opstapelen.",
    es:"Estás hecho para los estándares: precisión, justicia y oficio son tus herramientas. Ganas bien en roles que premian la calidad, el criterio y las reglas claras. El riesgo es el perfeccionismo: termina y entrega antes de que sea perfecto, y deja que las pequeñas victorias se acumulen.",
    ko:"당신은 기준을 세우도록 타고났어요. 정밀함, 공정함, 장인 정신이 당신의 도구예요. 품질과 판단력, 명확한 규칙을 보상하는 일에서 잘 벌어요. 위험은 완벽주의예요. 완벽해지기 전에 일단 마무리하고 내보내며, 작은 성공을 쌓으세요."
  },
  water: {
    en:"You are built for awareness: you read people and situations faster than they do. Work that needs adaptability, insight and communication suits you. Money comes through networks and information — but rest is non-negotiable, or you drain yourself reading everyone else.",
    de:"Du bist für Gespür gebaut: du liest Menschen und Situationen schneller als sie selbst. Arbeit, die Anpassung, Einsicht und Kommunikation verlangt, passt zu dir. Geld kommt über Netzwerke und Informationen — aber Schlaf ist nicht verhandelbar, sonst leeren dich andere aus.",
    fr:"Vous êtes fait pour la perspicacité : vous lisez les gens et les situations plus vite qu'eux. Le travail qui demande adaptabilité, intuition et communication vous convient. L'argent vient par les réseaux et l'information — mais le repos n'est pas négociable, sinon vous vous videz à lire les autres.",
    nl:"Je bent gebouwd voor gevoel: je leest mensen en situaties sneller dan zij zelf. Werk dat aanpassingsvermogen, inzicht en communicatie vraagt, past bij je. Geld komt via netwerken en informatie — maar rust is ononderhandelbaar, anders put je jezelf uit door iedereen te lezen.",
    es:"Estás hecho para la percepción: lees a las personas y las situaciones más rápido que ellas. El trabajo que pide adaptabilidad, perspicacia y comunicación te va bien. El dinero llega por redes e información, pero el descanso no es negociable, o te vacías leyendo a los demás.",
    ko:"당신은 눈치가 빠르도록 타고났어요. 사람과 상황을 당사자보다 먼저 읽어요. 적응력, 통찰, 소통이 필요한 일이 잘 맞아요. 돈은 인맥과 정보로 들어와요. 다만 휴식은 타협할 수 없어요. 남을 읽다가 자신을 소진하지 마세요."
  }
}
};

// SPDX-License-Identifier: MPL-2.0

import { SCALES, TUNINGS } from './catalog.mjs';

export const discoveryCopy = {
  en: {
    overview: `Tukany is a free interactive fretboard for guitar and bass. Explore ${SCALES.length} scales, modes and arpeggios in your tuning. Hear the notes, follow them on the staff and download PDF charts without an account.`,
    scaleLink: 'Scale chart',
    references: 'Music references',
    tuningLink: 'Tuning chart',
    examplesHeading: 'Try a practice setup',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'How do I play A minor pentatonic on guitar?',
        answer:
          'The notes of A minor pentatonic are A, C, D, E and G. Choose A and Minor pentatonic. On a six-string guitar in standard tuning, select Pattern 1 above the fretboard. Tap frets 5 and 8 on the low E string to hear A and C, then follow the highlighted notes across the strings.',
      },
      {
        id: 'scale-formula',
        question: 'How do I read a scale formula?',
        answer:
          'The numbers refer to degrees of the major scale starting on the same root. The root is 1. A flat (♭) lowers a degree by a half step and a sharp (♯) raises it by a half step. With C as the root, ♭3 is E♭ and ♯4 is F♯.',
      },
      {
        id: 'patterns',
        question: 'Which scale patterns can I practice?',
        answer:
          'On a six-string guitar in standard tuning, try five CAGED positions for major and natural minor, or two notes per string for pentatonic scales. On bass, follow a highlighted route from the root to its octave. Select a pattern to highlight its notes on the staff. The other notes stay visible in gray.',
      },
      {
        id: 'tuning',
        question: 'Can I use my own tuning or a left-handed fretboard?',
        answer:
          'Open Edit instrument to choose a 6- or 7-string guitar or a 4-, 5- or 6-string bass. Select Left-handed and choose a preset or enter each open string’s pitch. If a scale or tuning has no fingering patterns, you can still see the notes across the neck.',
      },
      {
        id: 'backing',
        question: 'How do I practice a scale with a backing track?',
        answer:
          'Under Backing track, open “Song” and choose “1 chord” to try a phrase or “2 chords” to hear it over a change. Press Play and aim for the chord root circled on the fretboard. The bass line is muted by default for bass players. Open “Volume” to adjust drums, bass and chords.',
      },
      {
        id: 'downloads',
        question: 'Which PDF should I download?',
        answer:
          'Under PDF downloads, choose A4 or US Letter. Practice chart puts the current scale and any selected pattern on one page. Transposition guide shows the same scale in all 12 keys. Both work with custom formulas. To compare scales on one root, choose a family or the full catalog.',
      },
      {
        id: 'offline',
        question: 'How can I practice guitar or bass offline?',
        answer:
          'While online, open Offline practice at the bottom of the page and wait for the ready message. Select “Save all backing sounds” to keep the recordings on this device. To create PDFs offline, export a Practice chart online first in each language you plan to use.',
      },
      {
        id: 'share',
        question: 'How do I share an interactive fretboard diagram?',
        answer:
          'Use Copy practice link beside the scale name. Your link opens the same scale, instrument, tuning, pattern and backing settings. The bookmark button saves a favorite on this device.',
      },
    ],
    scaleHeading: 'Guitar and bass scale chart',
    scaleDescription: `Compare notes and formulas for ${SCALES.length} scales, modes and arpeggios on C. Change the root to transpose the chart, then open a guitar or bass diagram.`,
    scaleTip:
      'The minor pentatonic scale uses degrees 1, ♭3, 4, 5 and ♭7. The minor blues scale adds ♭5 between 4 and 5. Choose Guitar or Bass to see where those notes fall on the fretboard.',
    tuningHeading: 'Guitar and bass tuning chart',
    tuningDescription: `Find the open strings and octave numbers for ${TUNINGS.length} guitar and bass tunings, including standard, Drop D, Drop C, DADGAD and open G.`,
    tuningTip:
      'Read the open strings from low to high. Each number gives the octave. On a six-string guitar, Drop D lowers the low E from E2 to D2 and leaves the other five strings in standard tuning.',
    tuningAction: 'Choose a tuning name to open C major in that tuning.',
    stringGroup: '{instrument} · {strings} strings',
  },
  pt: {
    overview: `O Tukany é uma ferramenta gratuita para explorar o braço da guitarra e do baixo. Veja ${SCALES.length} escalas, modos e arpejos na sua afinação. Ouça as notas, acompanhe a partitura e baixe diagramas em PDF sem cadastro.`,
    scaleLink: 'Tabela de escalas',
    references: 'Referências musicais (em inglês)',
    tuningLink: 'Tabela de afinações',
    examplesHeading: 'Experimente uma configuração de prática',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Como tocar a pentatônica de lá menor na guitarra?',
        answer:
          'As notas da pentatônica de lá menor são lá, dó, ré, mi e sol. Escolha A e Pentatônica menor. Na guitarra de seis cordas com afinação padrão, selecione Desenho 1 acima do braço. Toque nas casas 5 e 8 da corda mi grave para ouvir lá e dó. Depois, siga as notas destacadas nas outras cordas.',
      },
      {
        id: 'scale-formula',
        question: 'Como ler a fórmula de uma escala?',
        answer:
          'Os números indicam os graus da escala maior com a mesma tônica. O grau 1 é a tônica. O bemol (♭) abaixa o grau em um semitom e o sustenido (♯) o eleva em um semitom. Com dó (C) como tônica, ♭3 é mi bemol (E♭) e ♯4 é fá sustenido (F♯).',
      },
      {
        id: 'patterns',
        question: 'Quais desenhos de escala posso praticar?',
        answer:
          'Na guitarra de seis cordas com afinação padrão, experimente as cinco posições do sistema CAGED para as escalas maior e menor natural ou toque duas notas por corda nas pentatônicas. No baixo, siga o caminho destacado da tônica até a oitava. Selecione um desenho para destacar as notas na pauta. As outras continuam visíveis em cinza.',
      },
      {
        id: 'tuning',
        question: 'Posso usar uma afinação personalizada ou um diagrama para canhotos?',
        answer:
          'Em Editar instrumento, escolha guitarra de 6 ou 7 cordas ou baixo de 4, 5 ou 6. Selecione Canhoto e escolha uma afinação ou defina a nota de cada corda solta. Se a escala ou afinação não tiver desenhos de digitação, as notas continuam visíveis em todo o braço.',
      },
      {
        id: 'backing',
        question: 'Como praticar uma escala com acompanhamento?',
        answer:
          'Em Acompanhamento, abra “Música” e escolha “1 acorde” para testar uma frase ou “2 acordes” para ouvir como ela soa na troca. Inicie a reprodução e tente tocar a fundamental marcada com um círculo no braço. Para baixistas, a linha de baixo vem silenciada por padrão. Em “Volume”, ajuste a bateria, o baixo e os acordes.',
      },
      {
        id: 'downloads',
        question: 'Qual PDF devo baixar?',
        answer:
          'Em Downloads em PDF, escolha A4 ou Carta (EUA). A Ficha de prática mostra a escala e o desenho selecionado em uma página. O Guia de transposição traz a mesma escala nas 12 tonalidades. Ambos aceitam fórmulas personalizadas. Para comparar escalas com a mesma tônica, escolha uma família ou o catálogo completo.',
      },
      {
        id: 'offline',
        question: 'Como praticar guitarra ou baixo sem internet?',
        answer:
          'Com acesso à internet, abra “Prática offline” no fim da página e aguarde a confirmação. Para guardar o acompanhamento no aparelho, escolha “Salvar todos os sons da banda”. Para gerar PDFs offline, baixe uma “Ficha de prática” em cada idioma que pretende usar antes de se desconectar.',
      },
      {
        id: 'share',
        question: 'Como compartilhar um diagrama interativo?',
        answer:
          'Use Copiar link de prática ao lado do nome da escala. O link abre a mesma escala, o instrumento, a afinação, o desenho e os ajustes do acompanhamento. O botão de marcador salva um favorito neste dispositivo.',
      },
    ],
    scaleHeading: 'Tabela de escalas para guitarra e baixo',
    scaleDescription: `Compare notas e fórmulas de ${SCALES.length} escalas, modos e arpejos em dó (C). Mude a tônica para transpor a tabela e abra o diagrama para guitarra ou baixo.`,
    scaleTip:
      'A pentatônica menor usa os graus 1, ♭3, 4, 5 e ♭7. A escala blues menor acrescenta o ♭5 entre o 4 e o 5. Escolha Guitarra ou Baixo para localizar essas notas no braço.',
    tuningHeading: 'Tabela de afinações para guitarra e baixo',
    tuningDescription: `Veja as notas e oitavas das cordas soltas em ${TUNINGS.length} afinações de guitarra e baixo, incluindo a padrão, Drop D, Drop C, DADGAD e sol aberto.`,
    tuningTip:
      'Leia as cordas soltas da mais grave à mais aguda. O número indica a oitava. Na guitarra de seis cordas, a afinação Drop D baixa o mi grave de E2 para D2 e mantém as outras cinco cordas na afinação padrão.',
    tuningAction: 'Selecione o nome de uma afinação para ver dó maior nessa afinação.',
    stringGroup: '{instrument} · {strings} cordas',
  },
  es: {
    overview: `Tukany es un diapasón interactivo gratuito para guitarra y bajo. Explora ${SCALES.length} escalas, modos y arpegios con tu afinación. Escucha las notas, síguelas en el pentagrama y descarga diagramas en PDF sin registrarte.`,
    scaleLink: 'Tabla de escalas',
    references: 'Referencias musicales (en inglés)',
    tuningLink: 'Tabla de afinaciones',
    examplesHeading: 'Prueba una configuración de práctica',
    questions: [
      {
        id: 'minor-pentatonic',
        question: '¿Cómo se toca la pentatónica de la menor en la guitarra?',
        answer:
          'Las cinco notas de la pentatónica de la menor son la, do, re, mi y sol. Elige A y Pentatónica menor. En una guitarra de seis cuerdas con afinación estándar, selecciona Patrón 1 sobre el diapasón. Pulsa los trastes 5 y 8 de la cuerda de mi grave para oír la y do. Sigue las notas resaltadas en las demás cuerdas.',
      },
      {
        id: 'scale-formula',
        question: '¿Cómo se lee la fórmula de una escala?',
        answer:
          'Los números indican los grados de la escala mayor con la misma tónica. El grado 1 es la tónica. El bemol (♭) baja el grado un semitono y el sostenido (♯) lo sube un semitono. Con do (C) como tónica, ♭3 es mi bemol (E♭) y ♯4 es fa sostenido (F♯).',
      },
      {
        id: 'patterns',
        question: '¿Qué patrones de escalas puedo practicar?',
        answer:
          'En una guitarra de seis cuerdas con afinación estándar, prueba las cinco posiciones del sistema CAGED para las escalas mayor y menor natural o toca dos notas por cuerda en las pentatónicas. En el bajo, sigue el recorrido resaltado desde la tónica hasta la octava. Elige un patrón para destacar sus notas en el pentagrama. Las demás siguen visibles en gris.',
      },
      {
        id: 'tuning',
        question: '¿Puedo usar mi propia afinación o un diagrama para zurdos?',
        answer:
          'En Editar instrumento, elige guitarra de 6 o 7 cuerdas o bajo de 4, 5 o 6. Selecciona Zurdo y elige una afinación o indica la nota de cada cuerda al aire. Si no hay patrones para la escala o la afinación, seguirás viendo las notas en todo el diapasón.',
      },
      {
        id: 'backing',
        question: '¿Cómo practico una escala con acompañamiento?',
        answer:
          'En Acompañamiento, abre «Canción» y elige «1 acorde» para probar una frase o «2 acordes» para oír cómo suena con el cambio. Inicia la reproducción e intenta tocar la fundamental marcada con un círculo en el diapasón. Para los bajistas, la línea de bajo está silenciada por defecto. En «Volumen», ajusta la batería, el bajo y los acordes.',
      },
      {
        id: 'downloads',
        question: '¿Qué PDF me conviene descargar?',
        answer:
          'En Descargas en PDF, elige A4 o Carta (EE. UU.). La Ficha de práctica muestra la escala y el patrón seleccionado en una página. La Guía de transposición muestra la misma escala en las 12 tonalidades. Ambas admiten fórmulas personalizadas. Para comparar escalas con la misma tónica, elige una familia o el catálogo completo.',
      },
      {
        id: 'offline',
        question: '¿Cómo puedo practicar guitarra o bajo sin conexión?',
        answer:
          'Con conexión a internet, abre «Práctica sin conexión» al pie de la página y espera la confirmación. Elige «Guardar todos los sonidos de la banda» para tener el acompañamiento en este dispositivo. Para crear PDF sin conexión, descarga primero una «Ficha de práctica» en línea en cada idioma que vayas a usar.',
      },
      {
        id: 'share',
        question: '¿Cómo comparto un diagrama interactivo?',
        answer:
          'Usa Copiar enlace de práctica junto al nombre de la escala. El enlace abre la misma escala, instrumento, afinación, patrón y ajustes de acompañamiento. El botón de marcador guarda un favorito en este dispositivo.',
      },
    ],
    scaleHeading: 'Tabla de escalas para guitarra y bajo',
    scaleDescription: `Compara notas y fórmulas de ${SCALES.length} escalas, modos y arpegios en do (C). Cambia la tónica para transportar la tabla y abre el diagrama de guitarra o bajo.`,
    scaleTip:
      'La pentatónica menor usa los grados 1, ♭3, 4, 5 y ♭7. La escala de blues menor añade el ♭5 entre el 4 y el 5. Elige Guitarra o Bajo para localizar esas notas en el diapasón.',
    tuningHeading: 'Tabla de afinaciones para guitarra y bajo',
    tuningDescription: `Consulta las notas y octavas de las cuerdas al aire en ${TUNINGS.length} afinaciones de guitarra y bajo, como la estándar, Drop D, Drop C, DADGAD y sol abierto.`,
    tuningTip:
      'Lee las cuerdas al aire de la más grave a la más aguda. El número indica la octava. En una guitarra de seis cuerdas, Drop D baja la cuerda de mi grave de E2 a D2 y mantiene las otras cinco en afinación estándar.',
    tuningAction:
      'Pulsa el nombre de una afinación para ver la escala de do mayor con esa afinación.',
    stringGroup: '{instrument} · {strings} cuerdas',
  },
  it: {
    overview: `Tukany è una tastiera interattiva gratuita per chitarra e basso. Esplora ${SCALES.length} scale, modi e arpeggi con la tua accordatura. Ascolta le note, seguile sul pentagramma e scarica i diagrammi in PDF senza registrarti.`,
    scaleLink: 'Tabella delle scale',
    references: 'Fonti musicali (in inglese)',
    tuningLink: 'Tabella delle accordature',
    examplesHeading: 'Prova una configurazione di studio',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Come si suona la pentatonica di La minore sulla chitarra?',
        answer:
          'Le cinque note della pentatonica di La minore sono La, Do, Re, Mi e Sol. Scegli A e Pentatonica minore. Su una chitarra a sei corde in accordatura standard, seleziona Diteggiatura 1 sopra la tastiera. Tocca i tasti 5 e 8 sulla corda di Mi grave per sentire La e Do. Segui le note evidenziate sulle altre corde.',
      },
      {
        id: 'scale-formula',
        question: 'Come si legge la formula di una scala?',
        answer:
          'I numeri indicano i gradi della scala maggiore con la stessa tonica. Il grado 1 è la tonica. Il bemolle (♭) abbassa il grado di un semitono e il diesis (♯) lo alza di un semitono. Con do (C) come tonica, ♭3 è mi bemolle (E♭) e ♯4 è fa diesis (F♯).',
      },
      {
        id: 'patterns',
        question: 'Quali diteggiature posso esercitare?',
        answer:
          'Su una chitarra a sei corde in accordatura standard, prova le cinque posizioni del sistema CAGED per le scale maggiore e minore naturale oppure suona due note per corda nelle pentatoniche. Sul basso segui il percorso evidenziato dalla tonica fino all’ottava. Scegli una diteggiatura per evidenziarne le note sul pentagramma. Le altre rimangono visibili in grigio.',
      },
      {
        id: 'tuning',
        question: 'Posso usare la mia accordatura o un diagramma per mancini?',
        answer:
          'In Modifica strumento, scegli una chitarra a 6 o 7 corde o un basso a 4, 5 o 6 corde. Seleziona Per mancini e scegli un’accordatura o imposta la nota di ogni corda a vuoto. Se non ci sono diteggiature per la scala o l’accordatura, le note restano visibili su tutta la tastiera.',
      },
      {
        id: 'backing',
        question: 'Come posso esercitarmi su una scala con una base musicale?',
        answer:
          'In Base musicale apri «Brano» e scegli «1 accordo» per provare una frase o «2 accordi» per sentirla al cambio di accordo. Avvia la riproduzione e prova a suonare la fondamentale cerchiata sulla tastiera. Per chi suona il basso, la linea di basso è disattivata di default. In «Volume» regola batteria, basso e accordi.',
      },
      {
        id: 'downloads',
        question: 'Quale PDF mi conviene scaricare?',
        answer:
          'In Scarica i PDF scegli A4 o Lettera USA. La Scheda di studio mostra la scala e la diteggiatura selezionata su una pagina. La Guida alla trasposizione mostra la stessa scala in tutte le 12 tonalità. Entrambe accettano formule personalizzate. Per confrontare scale con la stessa tonica, scegli una famiglia o il catalogo completo.',
      },
      {
        id: 'offline',
        question: 'Come posso esercitarmi con la chitarra o il basso offline?',
        answer:
          'Con una connessione attiva, apri «Esercitati offline» in fondo alla pagina e attendi la conferma. Scegli «Salva tutti i suoni della band» per conservare l’accompagnamento sul dispositivo. Per creare PDF offline, scarica prima una «Scheda di studio» online in ogni lingua che intendi usare.',
      },
      {
        id: 'share',
        question: 'Come posso condividere un diagramma interattivo?',
        answer:
          'Usa Copia il link di studio accanto al nome della scala. Il link riapre la scala, lo strumento, l’accordatura, la diteggiatura e le impostazioni della base. Il segnalibro salva un preferito su questo dispositivo.',
      },
    ],
    scaleHeading: 'Tabella delle scale per chitarra e basso',
    scaleDescription: `Confronta note e formule di ${SCALES.length} scale, modi e arpeggi in Do (C). Cambia la tonica per trasporre la tabella e apri il diagramma per chitarra o basso.`,
    scaleTip:
      'La pentatonica minore usa i gradi 1, ♭3, 4, 5 e ♭7. La scala blues minore aggiunge il ♭5 tra il 4 e il 5. Scegli Chitarra o Basso per trovare queste note sulla tastiera.',
    tuningHeading: 'Tabella delle accordature per chitarra e basso',
    tuningDescription: `Trova le note e le ottave delle corde a vuoto per ${TUNINGS.length} accordature di chitarra e basso, tra cui standard, Drop D, Drop C, DADGAD e Sol aperto.`,
    tuningTip:
      'Leggi le corde a vuoto dalla più grave alla più acuta. Il numero indica l’ottava. Sulla chitarra a sei corde, il Drop D abbassa la corda di Mi grave da E2 a D2 e lascia le altre cinque in accordatura standard.',
    tuningAction:
      'Seleziona il nome di un’accordatura per vedere la scala di Do maggiore con quell’accordatura.',
    stringGroup: '{instrument} · {strings} corde',
  },
  fr: {
    overview: `Tukany propose un manche interactif gratuit pour guitare et basse. Explorez ${SCALES.length} gammes, modes et arpèges dans votre accordage. Écoutez les notes, suivez-les sur la portée et téléchargez des diagrammes PDF sans inscription.`,
    scaleLink: 'Tableau des gammes',
    references: 'Références musicales (en anglais)',
    tuningLink: 'Tableau des accordages',
    examplesHeading: 'Essayez une configuration de jeu',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Comment jouer la pentatonique de la mineur à la guitare ?',
        answer:
          'Les notes de la pentatonique de la mineur sont la, do, ré, mi et sol. Choisissez A et Pentatonique mineure. Sur une guitare à six cordes en accordage standard, sélectionnez Position 1 au-dessus du manche. Touchez les cases 5 et 8 de la corde de mi grave pour entendre la et do. Suivez les notes en couleur sur les autres cordes.',
      },
      {
        id: 'scale-formula',
        question: 'Comment lire la formule d’une gamme ?',
        answer:
          'Les chiffres désignent les degrés de la gamme majeure de même tonique. Le degré 1 est la tonique. Un bémol (♭) abaisse le degré d’un demi-ton et un dièse (♯) le hausse d’un demi-ton. Avec do (C) pour tonique, ♭3 donne mi bémol (E♭) et ♯4 donne fa dièse (F♯).',
      },
      {
        id: 'patterns',
        question: 'Quelles positions de gamme puis-je travailler ?',
        answer:
          'Sur une guitare à six cordes en accordage standard, essayez les cinq positions du système CAGED pour les gammes majeure et mineure naturelle, ou jouez deux notes par corde pour les pentatoniques. À la basse, suivez le tracé en couleur de la tonique à l’octave. Choisissez une position pour mettre ses notes en couleur sur la portée. Les autres restent visibles en gris.',
      },
      {
        id: 'tuning',
        question: 'Puis-je choisir mon accordage ou afficher le manche pour gaucher ?',
        answer:
          'Dans Modifier l’instrument, choisissez une guitare à 6 ou 7 cordes ou une basse à 4, 5 ou 6 cordes. Sélectionnez Gaucher et choisissez un accordage ou réglez chaque corde à vide. Si aucune position ne correspond à la gamme ou à l’accordage, les notes restent visibles sur tout le manche.',
      },
      {
        id: 'backing',
        question: 'Comment travailler une gamme avec un accompagnement ?',
        answer:
          'Dans Accompagnement, ouvrez « Morceau » et choisissez « 1 accord » pour essayer une phrase ou « 2 accords » pour l’entendre sur un changement d’accord. Lancez la lecture et visez la fondamentale entourée sur le manche. Pour les bassistes, la ligne de basse est coupée par défaut. Dans « Volume », réglez la batterie, la basse et les accords.',
      },
      {
        id: 'downloads',
        question: 'Quel PDF télécharger ?',
        answer:
          'Dans Téléchargements PDF, choisissez A4 ou Lettre US. La Fiche de pratique affiche la gamme et la position choisie sur une page. Le Guide de transposition présente la même gamme dans les 12 tonalités. Les deux acceptent les formules personnalisées. Pour comparer des gammes de même tonique, choisissez une famille ou le catalogue complet.',
      },
      {
        id: 'offline',
        question: 'Comment travailler la guitare ou la basse hors ligne ?',
        answer:
          'Une fois en ligne, ouvrez « Pratique hors ligne » en bas de la page et attendez la confirmation. Choisissez « Enregistrer tous les sons du groupe » pour garder l’accompagnement sur cet appareil. Pour créer des PDF hors ligne, téléchargez d’abord une « Fiche de pratique » en ligne dans chaque langue souhaitée.',
      },
      {
        id: 'share',
        question: 'Comment partager un diagramme interactif ?',
        answer:
          'Utilisez Copier le lien de travail à côté du nom de la gamme. Le lien reprend la gamme, l’instrument, l’accordage, la position et les réglages de l’accompagnement. Le signet enregistre un favori sur cet appareil.',
      },
    ],
    scaleHeading: 'Tableau des gammes pour guitare et basse',
    scaleDescription: `Comparez notes et formules de ${SCALES.length} gammes, modes et arpèges en do (C). Changez la tonique pour tout transposer et ouvrez le diagramme pour guitare ou basse.`,
    scaleTip:
      'La pentatonique mineure utilise les degrés 1, ♭3, 4, 5 et ♭7. La gamme blues mineure ajoute le ♭5 entre le 4 et le 5. Choisissez Guitare ou Basse pour repérer ces notes sur le manche.',
    tuningHeading: 'Tableau des accordages pour guitare et basse',
    tuningDescription: `Retrouvez les notes et les octaves des cordes à vide pour ${TUNINGS.length} accordages de guitare et de basse, dont le Drop D, le Drop C, le DADGAD et le sol ouvert.`,
    tuningTip:
      'Lisez les cordes à vide du grave à l’aigu. Le chiffre indique l’octave. Sur une guitare à six cordes, le Drop D abaisse le mi grave de E2 à D2 et laisse les cinq autres cordes en accordage standard.',
    tuningAction:
      'Sélectionnez le nom d’un accordage pour voir la gamme de do majeur dans cet accordage.',
    stringGroup: '{instrument} · {strings} cordes',
  },
  de: {
    overview: `Tukany ist ein kostenloses interaktives Griffbrett für Gitarre und Bass. Entdecke ${SCALES.length} Tonleitern, Modi und Arpeggien in deiner Stimmung. Höre die Töne, lies die Noten mit und lade Griffbilder ohne Anmeldung als PDF herunter.`,
    scaleLink: 'Tonleitertabelle',
    references: 'Musikalische Quellen (auf Englisch)',
    tuningLink: 'Stimmungstabelle',
    examplesHeading: 'Probiere eine Übung aus',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Wie spiele ich die A-Moll-Pentatonik auf der Gitarre?',
        answer:
          'Die A-Moll-Pentatonik besteht aus A, C, D, E und G. Wähle A und Moll-Pentatonik. Wähle bei einer sechssaitigen Gitarre in Standardstimmung Griffmuster 1 über dem Griffbrett. Tippe auf der tiefen E-Saite auf den 5. und 8. Bund, um A und C zu hören. Folge dann den markierten Tönen auf den übrigen Saiten.',
      },
      {
        id: 'scale-formula',
        question: 'Wie lese ich die Stufenformel einer Tonleiter?',
        answer:
          'Die Zahlen beziehen sich auf die Stufen der Durtonleiter mit demselben Grundton. Die 1 steht für den Grundton. Ein ♭ erniedrigt die Stufe um einen Halbton, ein ♯ erhöht sie um einen Halbton. Vom Grundton C aus ist ♭3 ein Es (E♭) und ♯4 ein Fis (F♯).',
      },
      {
        id: 'patterns',
        question: 'Welche Griffmuster kann ich üben?',
        answer:
          'Auf der sechssaitigen Gitarre in Standardstimmung kannst du die fünf CAGED-Positionen für Dur und natürliches Moll üben. Bei der Pentatonik spielst du zwei Töne pro Saite. Auf dem Bass folgst du den markierten Tönen vom Grundton bis zur Oktave. Wähle ein Griffmuster, um seine Töne im Notensystem farbig hervorzuheben. Die übrigen Töne bleiben grau sichtbar.',
      },
      {
        id: 'tuning',
        question:
          'Kann ich eine eigene Stimmung oder ein Griffbrett für Linkshänder wählen?',
        answer:
          'Wähle unter Instrument bearbeiten eine Gitarre mit 6 oder 7 Saiten oder einen Bass mit 4, 5 oder 6 Saiten. Wähle Linkshändig und eine Stimmung oder lege den Ton jeder Leersaite selbst fest. Auch ohne passendes Griffmuster für deine Tonleiter oder Stimmung siehst du alle Töne auf dem Griffbrett.',
      },
      {
        id: 'backing',
        question: 'Wie übe ich eine Tonleiter mit Begleitung?',
        answer:
          'Öffne unter Begleitung das Menü „Song“. Wähle „1 Akkord“, um eine Phrase auszuprobieren, oder „2 Akkorde“, um sie beim Akkordwechsel zu hören. Starte die Wiedergabe und spiele den eingekreisten Akkordgrundton auf dem Griffbrett. Wenn du Bass spielst, ist die Basslinie standardmäßig stummgeschaltet. Unter „Lautstärke“ regelst du Schlagzeug, Bass und Akkorde.',
      },
      {
        id: 'downloads',
        question: 'Welches PDF soll ich herunterladen?',
        answer:
          'Wähle unter PDF-Downloads A4 oder US-Letter. Das Übungsblatt zeigt die Tonleiter und das gewählte Griffmuster auf einer Seite. Die Transpositionshilfe zeigt dieselbe Tonleiter in allen 12 Tonarten. Beide unterstützen eigene Formeln. Um Tonleitern mit demselben Grundton zu vergleichen, wähle eine Familie oder den gesamten Katalog.',
      },
      {
        id: 'offline',
        question: 'Wie kann ich ohne Internet Gitarre oder Bass üben?',
        answer:
          'Öffne mit Internetverbindung „Offline üben“ unten auf der Seite und warte auf die Bestätigung. Mit „Alle Bandklänge speichern“ lädst du die Begleitung auf dein Gerät. Um offline PDFs zu erstellen, lade zuerst online ein Übungsblatt in jeder gewünschten Sprache herunter.',
      },
      {
        id: 'share',
        question: 'Wie teile ich ein interaktives Griffbild?',
        answer:
          'Wähle neben dem Namen der Tonleiter „Übungslink kopieren“. Der Link öffnet dieselbe Tonleiter mit Instrument, Stimmung, Griffmuster und Begleitung. Mit dem Lesezeichen speicherst du einen Favoriten auf diesem Gerät.',
      },
    ],
    scaleHeading: 'Tonleitertabelle für Gitarre und Bass',
    scaleDescription: `Vergleiche Töne und Stufenformeln von ${SCALES.length} Tonleitern, Modi und Arpeggien auf C. Wechsle den Grundton und öffne das Griffbild für Gitarre oder Bass.`,
    scaleTip:
      'Die Moll-Pentatonik besteht aus den Stufen 1, ♭3, 4, 5 und ♭7. Bei der Moll-Blues-Tonleiter kommt zwischen 4 und 5 die ♭5 hinzu. Wähle Gitarre oder Bass, um die Töne auf dem Griffbrett zu sehen.',
    tuningHeading: 'Stimmungen für Gitarre und Bass im Überblick',
    tuningDescription: `Finde Leersaiten und Oktavlagen für ${TUNINGS.length} Stimmungen auf Gitarre und Bass, darunter Standardstimmung, Drop D, Drop C, DADGAD und Open G.`,
    tuningTip:
      'Lies die Leersaiten von tief nach hoch. Die Zahl gibt die Oktave an. Bei Drop D stimmst du auf der sechssaitigen Gitarre die tiefe E-Saite von E2 auf D2 herunter. Die anderen fünf Saiten bleiben in Standardstimmung.',
    tuningAction:
      'Wähle den Namen einer Stimmung, um C-Dur in dieser Stimmung zu öffnen.',
    stringGroup: '{instrument} · {strings} Saiten',
  },
  ja: {
    overview: `Tukanyは、ギターとベースの音を指板上で確かめられる無料のツールです。お使いのチューニングで、全${SCALES.length}種類のスケール、モード、アルペジオを試せます。音を聴きながら五線譜を追ったり、指板図をPDFでダウンロードしたりできます。アカウント登録は不要です。`,
    scaleLink: 'スケール一覧',
    references: '音楽理論の参考資料',
    tuningLink: 'チューニング一覧',
    examplesHeading: '練習用の設定を試す',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'ギターでAマイナーペンタトニックを弾くには？',
        answer:
          'Aマイナーペンタトニックの構成音はA、C、D、E、Gです。ルートを「A」、スケールを「マイナーペンタトニック」に設定します。スタンダードチューニングの6弦ギターで、指板の上にある「パターン 1」を選びます。6弦の5フレットと8フレットをタップしてAとCの音を聴いたら、ほかの弦でも強調表示された音を順に弾いてみましょう。',
      },
      {
        id: 'scale-formula',
        question: 'スケールの度数はどう読めばいいですか？',
        answer:
          '数字は同じルートのメジャースケールを基準にした度数で、1がルートです。♭はその度数の音を半音下げ、♯は半音上げます。例えばルートがCなら、♭3はE♭、♯4はF♯です。',
      },
      {
        id: 'patterns',
        question: 'どんな運指パターンを練習できますか？',
        answer:
          'スタンダードチューニングの6弦ギターでは、メジャーとナチュラルマイナーをCAGEDの5つのポジションで練習できます。ペンタトニックは各弦で2音ずつ弾いてみましょう。ベースでは、ルートから1オクターブ上までの運指をたどれます。パターンを選ぶと、五線譜でもその音が強調され、ほかの音はグレーで残ります。',
      },
      {
        id: 'tuning',
        question: '独自のチューニングや左利き用の指板を使えますか？',
        answer:
          '「楽器の設定」で6弦・7弦ギター、または4弦・5弦・6弦ベースを選べます。左利き用の指板にするには「左利き」を選びます。チューニングはプリセットから選ぶか、各弦の開放音を入力してください。運指パターンがないスケールやチューニングでも、指板全体で音の位置を確認できます。',
      },
      {
        id: 'backing',
        question: 'バッキングトラックに合わせてスケールを練習するには？',
        answer:
          '「バッキングトラック」の「曲全体」を開き、フレーズを試すなら「1コード」、コードチェンジを練習するなら「2コード」を選びます。再生し、指板上で丸く囲まれたコードのルートを狙ってみましょう。楽器が「ベース」の場合、伴奏のベースは初期設定でミュートされます。「音量」でドラム、ベース、コードを個別に調整できます。',
      },
      {
        id: 'downloads',
        question: 'どのPDFをダウンロードすればいいですか？',
        answer:
          '「PDFダウンロード」で用紙サイズをA4または米国レターに設定します。「練習用指板図」では、現在のスケールと選択したパターンを1ページにまとめます。「移調ガイド」では、同じスケールを全12キーで確認できます。どちらも自分で設定した度数の組み合わせに対応しています。同じルートで複数のスケールを比較するには、スケールのグループかカタログ全体を選んでください。',
      },
      {
        id: 'offline',
        question: 'オフラインでギターやベースを練習するには？',
        answer:
          'インターネットに接続した状態でページ下部の「オフライン練習」を開き、準備完了の表示を待ちます。「伴奏用の音源をすべて保存」で端末に音源を保存できます。オフラインでPDFを作成するには、使いたい言語ごとに、あらかじめオンラインで「練習用指板図」をダウンロードしてください。',
      },
      {
        id: 'share',
        question: '音を鳴らせる指板図を共有するには？',
        answer:
          'スケール名の横にある「練習用リンクをコピー」を使います。リンクを開くと、スケール、楽器、チューニング、パターン、伴奏の設定が再現されます。ブックマークボタンを押すと、この端末のお気に入りに保存できます。',
      },
    ],
    scaleHeading: 'ギターとベースのスケール一覧',
    scaleDescription: `Cをルートに、全${SCALES.length}種類のスケール、モード、アルペジオの構成音と度数を比較できます。ルートを変えて一覧全体を移調し、ギターやベースの指板図を開いてみましょう。`,
    scaleTip:
      'マイナーペンタトニックの度数は1、♭3、4、5、♭7です。4と5の間に♭5を加えるとマイナーブルーススケールになります。「ギター」または「ベース」を選ぶと、指板上の音の位置を確認できます。',
    tuningHeading: 'ギターとベースのチューニング一覧',
    tuningDescription: `スタンダード、ドロップD、ドロップC、DADGAD、オープンGなど、ギターとベースの全${TUNINGS.length}種類のチューニングについて、各弦の開放音とオクターブ番号を確認できます。`,
    tuningTip:
      '開放音は低い音から高い音の順に並び、数字はオクターブを表します。6弦ギターのドロップDでは、6弦だけをE2からD2に下げます。ほかの5本はスタンダードチューニングのままです。',
    tuningAction:
      'チューニング名を選ぶと、そのチューニングでCメジャーの指板図が開きます。',
    stringGroup: '{strings}弦{instrument}',
  },
  zh: {
    overview: `Tukany 是一款免费的吉他和贝斯互动指板工具。你可以按自己习惯的调弦方式，探索共 ${SCALES.length} 种音阶、调式和琶音。点按音符试听，对照五线谱练习，还能下载 PDF 指板图，无需注册。`,
    scaleLink: '音阶表',
    references: '音乐参考资料',
    tuningLink: '调弦表',
    examplesHeading: '试用练习设置',
    questions: [
      {
        id: 'minor-pentatonic',
        question: '如何用吉他弹奏 A 小调五声音阶？',
        answer:
          'A 小调五声音阶由 A、C、D、E、G 五个音组成。将主音设为 A，选择“小调五声音阶”。使用标准调弦的六弦吉他时，选中指板上方的“指型 1”。点按低音 E 弦的第 5 品和第 8 品，听听 A 和 C 的音高，再沿着其他弦上高亮的音符继续弹奏。',
      },
      {
        id: 'scale-formula',
        question: '怎么看音阶的音级公式？',
        answer:
          '数字以同主音的大调音阶为参照，1 代表主音。降号（♭）将对应的音降低半音，升号（♯）将其升高半音。例如，主音为 C 时，♭3 是 E♭，♯4 是 F♯。',
      },
      {
        id: 'patterns',
        question: '可以练习哪些音阶指型？',
        answer:
          '使用标准调弦的六弦吉他时，可以用 CAGED 系统的五个把位练习大调和自然小调音阶，也可以用每弦两音的指型练习五声音阶。弹贝斯时，跟着高亮提示，从主音弹到高八度的主音。选定指型后，五线谱也会高亮显示对应的音符，其他音符仍以灰色显示。',
      },
      {
        id: 'tuning',
        question: '可以自定义调弦或使用左手指板吗？',
        answer:
          '打开“乐器设置”，选择六弦或七弦吉他，或四弦、五弦、六弦贝斯。需要左手指板时，选择“左手”。你可以使用预设的调弦方式，也可以逐弦输入空弦音高。即使当前音阶或调弦没有预设指型，也能查看整个指板上的音符。',
      },
      {
        id: 'backing',
        question: '如何跟着伴奏练习音阶？',
        answer:
          '在“伴奏”中打开“整曲”，选择“单和弦”试弹一段乐句，或选择“双和弦”练习跟随和弦变化。播放伴奏，试着用指板上圈出的和弦根音结束乐句。选择“贝斯”作为乐器时，伴奏中的贝斯默认静音。打开“音量”可分别调节鼓、贝斯和和弦的音量。',
      },
      {
        id: 'downloads',
        question: '该下载哪种 PDF？',
        answer:
          '在“下载 PDF”中选择 A4 或美式信纸。“练习指板图”将当前音阶和已选指型放在一页上。“移调指南”展示同一音阶在全部 12 个调上的指板图。两者都支持自定义音阶公式。要比较主音相同的不同音阶，可以选择某一类音阶或整个目录。',
      },
      {
        id: 'offline',
        question: '如何离线练习吉他或贝斯？',
        answer:
          '联网时打开页面底部的“离线练习”，等待提示可以离线使用。选择“保存所有伴奏音色”将音色存到本设备。如需离线生成 PDF，请先在联网时切换到每种要用的语言，分别下载一份“练习指板图”。',
      },
      {
        id: 'share',
        question: '如何分享互动指板图？',
        answer:
          '点按音阶名称旁的“复制练习链接”。打开链接即可还原当前的音阶、乐器、调弦、指型和伴奏设置。点按书签按钮还能将其收藏在本设备上。',
      },
    ],
    scaleHeading: '吉他和贝斯音阶表',
    scaleDescription: `以 C 为主音，比较 ${SCALES.length} 种音阶、调式和琶音的组成音与公式。更改主音即可为整张表移调，再打开吉他或贝斯指板图查看音符位置。`,
    scaleTip:
      '小调五声音阶的音级为 1、♭3、4、5、♭7。在 4 和 5 之间加入 ♭5，就得到了小调布鲁斯音阶。选择“吉他”或“贝斯”即可查看这些音在指板上的位置。',
    tuningHeading: '吉他和贝斯调弦表',
    tuningDescription: `查看 ${TUNINGS.length} 种吉他和贝斯调弦方式的空弦音和八度编号，包括标准调弦、Drop D、Drop C、DADGAD 和开放 G 调弦。`,
    tuningTip:
      '空弦音按音高从低到高排列，数字表示八度。六弦吉他使用 Drop D 调弦时，只需将低音 E 弦从 E2 降到 D2，其他五根弦保持标准调弦。',
    tuningAction: '选择调弦名称，即可打开该调弦下的 C 大调音阶指板图。',
    stringGroup: '{strings} 弦{instrument}',
  },
  ko: {
    overview: `Tukany는 기타와 베이스를 위한 무료 인터랙티브 지판입니다. 내 악기의 튜닝에 맞춰 총 ${SCALES.length}가지 스케일, 모드, 아르페지오를 살펴보세요. 회원 가입 없이 음을 듣고 오선보를 따라가며 연습하거나 지판도를 PDF로 내려받을 수 있습니다.`,
    scaleLink: '스케일 표',
    references: '음악 참고 자료',
    tuningLink: '튜닝 표',
    examplesHeading: '연습 설정 체험하기',
    questions: [
      {
        id: 'minor-pentatonic',
        question: '기타로 A 마이너 펜타토닉 스케일을 어떻게 연주하나요?',
        answer:
          'A 마이너 펜타토닉 스케일의 구성음은 A, C, D, E, G입니다. 으뜸음으로 A를, 스케일로 ‘마이너 펜타토닉’을 선택하세요. 표준 튜닝의 6현 기타에서 지판 위의 ‘패턴 1’을 선택합니다. 낮은 E현의 5프렛과 8프렛을 눌러 A와 C를 들어 보세요. 이어서 다른 줄에 강조된 음을 차례로 연주해 보세요.',
      },
      {
        id: 'scale-formula',
        question: '스케일의 구성음 도수는 어떻게 읽나요?',
        answer:
          '숫자는 으뜸음이 같은 메이저 스케일의 도수를 기준으로 하며, 1은 으뜸음입니다. ♭은 해당 음을 반음 내리고 ♯은 반음 올립니다. 예를 들어 으뜸음이 C라면 ♭3은 E♭, ♯4는 F♯입니다.',
      },
      {
        id: 'patterns',
        question: '어떤 스케일 패턴을 연습할 수 있나요?',
        answer:
          '표준 튜닝의 6현 기타에서는 메이저와 내추럴 마이너 스케일을 CAGED의 다섯 가지 포지션으로 연습할 수 있습니다. 펜타토닉 스케일은 한 줄에 두 음씩 연주해 보세요. 베이스에서는 으뜸음부터 한 옥타브 위까지 강조된 음을 따라가세요. 패턴을 선택하면 오선보에서도 해당 음이 강조되고 나머지 음은 회색으로 표시됩니다.',
      },
      {
        id: 'tuning',
        question: '직접 설정한 튜닝이나 왼손잡이용 지판도 쓸 수 있나요?',
        answer:
          '‘악기 설정’에서 6현 또는 7현 기타나 4현, 5현, 6현 베이스를 선택하세요. 왼손잡이용 지판을 쓰려면 ‘왼손잡이’를 선택합니다. 미리 설정된 튜닝을 고르거나 각 줄의 개방현 음높이를 직접 입력할 수 있습니다. 운지 패턴이 없는 스케일이나 튜닝에서도 지판 전체의 음을 확인할 수 있습니다.',
      },
      {
        id: 'backing',
        question: '반주에 맞춰 스케일을 연습하려면 어떻게 하나요?',
        answer:
          '‘반주’에서 ‘곡 전체’를 여세요. 짧은 프레이즈를 연습하려면 ‘코드 1개’를, 코드 변화에 맞춰 연주하려면 ‘코드 2개’를 선택하세요. 반주를 재생하고 지판에 동그라미로 표시된 코드 근음을 짚어 보세요. 악기가 ‘베이스’이면 반주의 베이스 파트는 기본적으로 음소거됩니다. ‘음량’에서 드럼, 베이스, 코드의 음량을 따로 조절할 수 있습니다.',
      },
      {
        id: 'downloads',
        question: '어떤 PDF를 내려받으면 좋을까요?',
        answer:
          '‘PDF 다운로드’에서 용지 크기를 A4 또는 미국 레터로 설정하세요. ‘연습용 지판도’에는 현재 스케일과 선택한 패턴이 한 페이지에 담깁니다. ‘이조 가이드’에서는 같은 스케일을 12개 조로 볼 수 있습니다. 두 가지 모두 직접 입력한 스케일 공식을 지원합니다. 같은 으뜸음을 기준으로 여러 스케일을 비교하려면 스케일 그룹 하나 또는 전체 목록을 선택하세요.',
      },
      {
        id: 'offline',
        question: '오프라인에서 기타나 베이스를 연습하려면 어떻게 하나요?',
        answer:
          '인터넷에 연결된 상태에서 페이지 하단의 ‘오프라인 연습’을 열고 준비가 끝날 때까지 기다리세요. ‘반주 음원 모두 저장’을 선택하면 이 기기에 음원이 저장됩니다. 오프라인에서 PDF를 만들려면 먼저 온라인에서 사용할 언어별로 ‘연습용 지판도’를 한 번씩 다운로드하세요.',
      },
      {
        id: 'share',
        question: '인터랙티브 지판도를 어떻게 공유하나요?',
        answer:
          '스케일 이름 옆의 ‘연습 링크 복사’를 누르세요. 이 링크를 열면 스케일, 악기, 튜닝, 패턴, 반주 설정이 그대로 적용됩니다. 북마크 버튼을 누르면 이 기기의 즐겨찾기에 저장됩니다.',
      },
    ],
    scaleHeading: '기타와 베이스 스케일 표',
    scaleDescription: `C를 기준으로 ${SCALES.length}가지 스케일, 모드, 아르페지오의 구성음과 공식을 비교해 보세요. 으뜸음을 바꿔 표 전체를 이조한 다음 기타나 베이스 지판도를 열 수 있습니다.`,
    scaleTip:
      '마이너 펜타토닉 스케일의 도수는 1, ♭3, 4, 5, ♭7입니다. 4와 5 사이에 ♭5를 추가하면 마이너 블루스 스케일이 됩니다. ‘기타’ 또는 ‘베이스’를 선택해 지판에서 각 음의 위치를 확인하세요.',
    tuningHeading: '기타와 베이스 튜닝 표',
    tuningDescription: `표준 튜닝, 드롭 D, 드롭 C, DADGAD, 오픈 G를 비롯한 기타와 베이스 튜닝 ${TUNINGS.length}가지의 개방현 음과 옥타브 번호를 확인하세요.`,
    tuningTip:
      '개방현은 낮은 음부터 높은 음 순으로 표시되며 숫자는 옥타브를 나타냅니다. 6현 기타의 드롭 D 튜닝은 낮은 E현을 E2에서 D2로 내리고 나머지 다섯 줄은 표준 튜닝을 유지합니다.',
    tuningAction: '튜닝 이름을 선택하면 해당 튜닝으로 C 메이저 스케일 지판도가 열립니다.',
    stringGroup: '{strings}현 {instrument}',
  },
  id: {
    overview: `Tukany adalah alat gratis untuk menjelajahi fretboard gitar dan bas secara interaktif. Coba ${SCALES.length} pilihan tangga nada, modus, dan arpeggio dengan setelan senar Anda. Dengarkan setiap nada, ikuti not di paranada, dan unduh diagram PDF tanpa perlu membuat akun.`,
    scaleLink: 'Tabel tangga nada',
    references: 'Referensi musik',
    tuningLink: 'Tabel setelan senar',
    examplesHeading: 'Coba pengaturan latihan',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Bagaimana cara memainkan tangga nada pentatonik minor A pada gitar?',
        answer:
          'Tangga nada pentatonik minor A terdiri dari nada A, C, D, E, dan G. Pilih A sebagai nada dasar dan “Pentatonik minor” sebagai tangga nada. Untuk gitar 6 senar dengan setelan standar, pilih “Pola 1” di atas fretboard. Ketuk fret 5 dan 8 pada senar E rendah untuk mendengar A dan C, lalu ikuti nada yang disorot pada senar lainnya.',
      },
      {
        id: 'scale-formula',
        question: 'Bagaimana cara membaca rumus tangga nada?',
        answer:
          'Angka menunjukkan tingkat tangga nada mayor dengan nada dasar yang sama. Angka 1 menandai nada dasar. Tanda mol (♭) menurunkan nada setengah nada, sedangkan kres (♯) menaikkannya setengah nada. Jika nada dasarnya C, ♭3 adalah E♭ dan ♯4 adalah F♯.',
      },
      {
        id: 'patterns',
        question: 'Pola tangga nada apa saja yang bisa saya latih?',
        answer:
          'Pada gitar 6 senar dengan setelan standar, coba lima posisi CAGED untuk tangga nada mayor dan minor alami. Untuk tangga nada pentatonik, mainkan dua nada per senar. Pada bas, ikuti nada yang disorot dari nada dasar hingga satu oktaf di atasnya. Saat Anda memilih pola, not dalam pola itu juga disorot di paranada. Not lainnya tetap terlihat dalam warna abu-abu.',
      },
      {
        id: 'tuning',
        question:
          'Bisakah saya menyetel senar sendiri atau menggunakan fretboard untuk pemain kidal?',
        answer:
          'Buka “Atur instrumen”, lalu pilih gitar dengan 6 atau 7 senar, atau bas dengan 4, 5, atau 6 senar. Pilih “Kidal” jika Anda bermain dengan tangan kiri. Gunakan setelan yang tersedia atau masukkan nada setiap senar terbuka. Meski belum ada pola penjarian untuk tangga nada atau setelan tertentu, Anda tetap dapat melihat posisi nada di seluruh fretboard.',
      },
      {
        id: 'backing',
        question: 'Bagaimana cara berlatih tangga nada dengan iringan?',
        answer:
          'Di bagian “Iringan”, buka “Lagu”. Pilih “1 akor” untuk mencoba sebuah frasa atau “2 akor” untuk mendengarnya saat akor berganti. Putar iringan dan coba mainkan nada dasar akor yang dilingkari di fretboard. Jika Anda memilih Bas, suara bas pengiring dinonaktifkan secara default. Buka “Volume” untuk mengatur drum, bas, dan akor.',
      },
      {
        id: 'downloads',
        question: 'PDF mana yang sebaiknya saya unduh?',
        answer:
          'Di bagian “Unduhan PDF”, pilih ukuran kertas A4 atau Letter AS. “Diagram latihan” memuat tangga nada aktif dan pola yang dipilih dalam satu halaman. “Panduan transposisi” menampilkan tangga nada yang sama dalam 12 nada dasar. Keduanya mendukung rumus buatan Anda sendiri. Untuk membandingkan beberapa tangga nada dengan satu nada dasar, pilih satu kelompok atau seluruh katalog.',
      },
      {
        id: 'offline',
        question: 'Bagaimana cara berlatih gitar atau bas tanpa internet?',
        answer:
          'Saat terhubung ke internet, buka “Latihan luring” di bagian bawah halaman dan tunggu konfirmasi. Pilih “Simpan semua suara pengiring” untuk menyimpannya di perangkat ini. Agar dapat membuat PDF secara luring, unduh dahulu “Diagram latihan” saat daring dalam setiap bahasa yang akan Anda gunakan.',
      },
      {
        id: 'share',
        question: 'Bagaimana cara membagikan diagram fretboard interaktif?',
        answer:
          'Pilih “Salin tautan latihan” di samping nama tangga nada. Saat dibuka, tautan akan menampilkan tangga nada, instrumen, setelan senar, pola, dan pengaturan iringan yang sama. Gunakan tombol markah buku untuk menyimpan diagram ke daftar favorit di perangkat ini.',
      },
    ],
    scaleHeading: 'Tabel tangga nada gitar dan bas',
    scaleDescription: `Bandingkan nada penyusun dan rumus dari ${SCALES.length} pilihan tangga nada, modus, dan arpeggio dalam C. Ubah nada dasar untuk mentransposisi seluruh tabel, lalu buka diagram gitar atau bas.`,
    scaleTip:
      'Tangga nada pentatonik minor menggunakan tingkat 1, ♭3, 4, 5, dan ♭7. Tambahkan ♭5 di antara 4 dan 5 untuk membentuk tangga nada blues minor. Pilih gitar atau bas untuk melihat letak nada tersebut di fretboard.',
    tuningHeading: 'Tabel setelan senar gitar dan bas',
    tuningDescription: `Lihat nada senar terbuka dan nomor oktaf untuk ${TUNINGS.length} setelan gitar dan bas, termasuk setelan standar, Drop D, Drop C, DADGAD, dan Open G.`,
    tuningTip:
      'Baca nada senar terbuka dari yang terendah hingga tertinggi. Angka menunjukkan oktaf. Pada gitar 6 senar, setelan Drop D menurunkan senar E rendah dari E2 ke D2. Lima senar lainnya tetap dalam setelan standar.',
    tuningAction:
      'Pilih nama setelan untuk membuka diagram C mayor dengan setelan tersebut.',
    stringGroup: '{instrument} {strings} senar',
  },
  ru: {
    overview: `Tukany — бесплатный интерактивный гриф для гитары и бас-гитары. Выберите свой строй и изучайте гаммы, лады и арпеджио. В каталоге ${SCALES.length} вариантов. Слушайте звуки, следите за нотами на нотном стане и скачивайте схемы в PDF без регистрации.`,
    scaleLink: 'Таблица гамм',
    references: 'Источники по теории музыки',
    tuningLink: 'Таблица строев',
    examplesHeading: 'Попробуйте готовые настройки для занятий',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Как сыграть минорную пентатонику от ноты ля на гитаре?',
        answer:
          'В минорную пентатонику от ля входят ноты A, C, D, E и G. Выберите тонику A и гамму «Минорная пентатоника». Для шестиструнной гитары в стандартном строе выберите «Позиция 1» над грифом. Нажмите на 5-й и 8-й лады шестой струны, чтобы услышать A и C. Затем сыграйте подсвеченные ноты на остальных струнах.',
      },
      {
        id: 'scale-formula',
        question: 'Как читать формулу гаммы?',
        answer:
          'Цифры обозначают ступени мажорной гаммы с той же тоникой. Первая ступень (1) — тоника. Бемоль (♭) понижает ступень на полтона, а диез (♯) повышает на полтона. Например, от ноты до (C) ступень ♭3 — ми-бемоль (E♭), а ♯4 — фа-диез (F♯).',
      },
      {
        id: 'patterns',
        question: 'Какие позиции гамм можно отрабатывать?',
        answer:
          'На шестиструнной гитаре в стандартном строе попробуйте пять позиций системы CAGED для мажора и натурального минора. Пентатонику играйте по две ноты на струне. На бас-гитаре сыграйте подсвеченные ноты от тоники до той же ноты октавой выше. Когда вы выбираете позицию, её ноты подсвечиваются и на нотном стане. Остальные ноты отображаются серым цветом.',
      },
      {
        id: 'tuning',
        question: 'Можно ли задать свой строй или развернуть гриф для левши?',
        answer:
          'Нажмите «Настроить инструмент» и выберите гитару с 6 или 7 струнами либо бас-гитару с 4, 5 или 6 струнами. Чтобы развернуть гриф, включите режим «Для левшей». Выберите готовый строй или задайте высоту звука каждой открытой струны. Даже если для гаммы или строя нет готовых аппликатур, ноты будут видны на всём грифе.',
      },
      {
        id: 'backing',
        question: 'Как играть гамму под аккомпанемент?',
        answer:
          'В разделе «Аккомпанемент» откройте меню «Вся песня». Выберите «1 аккорд», чтобы разучить фразу, или «2 аккорда», чтобы услышать её при смене аккорда. Включите аккомпанемент и сыграйте основной тон аккорда, отмеченный кружком на грифе. Для басистов партия баса по умолчанию отключена. В меню «Громкость» настройте уровни ударных, баса и аккордов.',
      },
      {
        id: 'downloads',
        question: 'Какой PDF выбрать?',
        answer:
          'В разделе «Скачать PDF» выберите формат бумаги A4 или Letter (США). «Схема для занятий» показывает текущую гамму и выбранную позицию на одной странице. «Справочник по транспозиции» содержит ту же гамму во всех 12 тональностях. Оба варианта поддерживают собственные формулы. Чтобы сравнить гаммы с одной тоникой, выберите группу гамм или весь каталог.',
      },
      {
        id: 'offline',
        question: 'Как заниматься на гитаре или басу без интернета?',
        answer:
          'Пока есть интернет, откройте «Занятия без интернета» внизу страницы и дождитесь сообщения о готовности. Нажмите «Сохранить все звуки аккомпанемента», чтобы загрузить их на устройство. Чтобы позже создавать PDF без интернета, заранее выберите «Схема для занятий» и скачайте файл на каждом нужном языке.',
      },
      {
        id: 'share',
        question: 'Как поделиться интерактивной схемой грифа?',
        answer:
          'Нажмите «Скопировать ссылку на упражнение» рядом с названием гаммы. По ссылке откроется та же гамма с выбранными инструментом, строем, позицией и настройками аккомпанемента. Кнопка с закладкой сохранит схему в избранном на этом устройстве.',
      },
    ],
    scaleHeading: 'Таблица гамм для гитары и бас-гитары',
    scaleDescription: `Сравните ноты и формулы гамм, ладов и арпеджио от ноты C. В таблице ${SCALES.length} вариантов. Смените тонику, чтобы транспонировать всю таблицу, затем откройте схему для гитары или бас-гитары.`,
    scaleTip:
      'Ступени минорной пентатоники — 1, ♭3, 4, 5 и ♭7. Если добавить ♭5 между 4-й и 5-й ступенями, получится минорная блюзовая гамма. Выберите гитару или бас-гитару, чтобы увидеть эти ноты на грифе.',
    tuningHeading: 'Таблица строев для гитары и бас-гитары',
    tuningDescription: `Ноты открытых струн и номера октав для ${TUNINGS.length} строев гитары и бас-гитары, включая стандартный строй, Drop D, Drop C, DADGAD и открытый G.`,
    tuningTip:
      'Ноты открытых струн указаны от самой низкой до самой высокой. Цифра обозначает октаву. Для строя Drop D на шестиструнной гитаре понизьте шестую струну с E2 до D2. Остальные пять струн сохраняют стандартный строй.',
    tuningAction: 'Выберите название строя, чтобы открыть схему до мажора в этом строе.',
    stringGroup: '{instrument} с {strings} струнами',
  },
};

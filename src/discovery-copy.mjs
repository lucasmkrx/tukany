// SPDX-License-Identifier: MPL-2.0

import { SCALES, TUNINGS } from './catalog.mjs';

export const discoveryCopy = {
  en: {
    overview: `Tukany is a free interactive fretboard for guitar and bass. Explore ${SCALES.length} scales, modes and arpeggios in your tuning. Hear the notes, follow them on the staff and download PDF charts without an account.`,
    scaleLink: 'Scale chart',
    references: 'Music references',
    tuningLink: 'Tuning chart',
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'How do I play A minor pentatonic on guitar?',
        answer:
          'The notes of A minor pentatonic are A, C, D, E and G. Choose A and Minor pentatonic. On a six-string guitar in standard tuning, select Pattern 1 above the fretboard. Tap frets 5 and 8 on the low E string to hear A and C, then follow the highlighted notes across the strings.',
      },
      {
        id: 'patterns',
        question: 'Which scale patterns can I practice?',
        answer:
          'On a six-string guitar in standard tuning, try five CAGED positions for major and natural minor, or two notes per string for pentatonic scales. On bass, follow a highlighted route from the root to its octave. Choose Exercise above the staff to see where to start and follow the notes on your practice chart.',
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
          'Under Backing track, choose a style and tempo, then press Play. A ring marks the root of each chord on the fretboard. Try landing on that note as the chord changes. When you select Bass as your instrument, the band leaves the bass line to you.',
      },
      {
        id: 'downloads',
        question: 'Which PDF should I download?',
        answer:
          'Under PDF downloads, choose A4 or US Letter. Practice chart puts the current scale and any selected pattern on one page. Transposition guide shows the same scale in all 12 keys. Both work with custom formulas. To compare scales on one root, choose a family or the full catalog.',
      },
      {
        id: 'share',
        question: 'How do I share an interactive fretboard diagram?',
        answer:
          'After changing the root or tuning, copy the full browser address. Check that it includes the root, for example key=A. The link restores the scale, instrument, tuning and selected pattern on another device.',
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
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Como tocar a pentatônica de lá menor na guitarra?',
        answer:
          'As notas da pentatônica de lá menor são lá, dó, ré, mi e sol. Escolha A e Pentatônica menor. Na guitarra de seis cordas com afinação padrão, selecione Desenho 1 acima do braço. Toque nas casas 5 e 8 da corda mi grave para ouvir lá e dó. Depois, siga as notas destacadas nas outras cordas.',
      },
      {
        id: 'patterns',
        question: 'Quais desenhos de escala posso praticar?',
        answer:
          'Na guitarra de seis cordas com afinação padrão, experimente as cinco posições do sistema CAGED para as escalas maior e menor natural ou toque duas notas por corda nas pentatônicas. No baixo, siga o caminho destacado da tônica até a oitava. Selecione Exercício acima da pauta para ver onde começar e acompanhar as notas da ficha de prática.',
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
          'Em Acompanhamento, escolha o estilo e o andamento e aperte o botão de reprodução. Um círculo marca a fundamental de cada acorde no braço. Tente tocar essa nota na troca de acorde. Se escolher Baixo como instrumento, a banda deixa a linha de baixo por sua conta.',
      },
      {
        id: 'downloads',
        question: 'Qual PDF devo baixar?',
        answer:
          'Em Downloads em PDF, escolha A4 ou Carta (EUA). A Ficha de prática mostra a escala e o desenho selecionado em uma página. O Guia de transposição traz a mesma escala nas 12 tonalidades. Ambos aceitam fórmulas personalizadas. Para comparar escalas com a mesma tônica, escolha uma família ou o catálogo completo.',
      },
      {
        id: 'share',
        question: 'Como compartilhar um diagrama interativo?',
        answer:
          'Altere a tônica ou a afinação e copie o endereço completo do navegador. Procure no link a indicação da tônica, como key=A. O link abre a mesma escala em outro dispositivo, com o instrumento, a afinação e o desenho que você escolheu.',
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
    questions: [
      {
        id: 'minor-pentatonic',
        question: '¿Cómo se toca la pentatónica de la menor en la guitarra?',
        answer:
          'Las cinco notas de la pentatónica de la menor son la, do, re, mi y sol. Elige A y Pentatónica menor. En una guitarra de seis cuerdas con afinación estándar, selecciona Patrón 1 sobre el diapasón. Pulsa los trastes 5 y 8 de la cuerda de mi grave para oír la y do. Sigue las notas resaltadas en las demás cuerdas.',
      },
      {
        id: 'patterns',
        question: '¿Qué patrones de escalas puedo practicar?',
        answer:
          'En una guitarra de seis cuerdas con afinación estándar, prueba las cinco posiciones del sistema CAGED para las escalas mayor y menor natural o toca dos notas por cuerda en las pentatónicas. En el bajo, sigue el recorrido resaltado desde la tónica hasta la octava. Elige Ejercicio encima del pentagrama para ver dónde empezar y seguir las notas de la ficha de práctica.',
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
          'En Acompañamiento, elige el estilo y el tempo y pulsa el botón de reproducción. Un círculo marca la fundamental de cada acorde en el diapasón. Intenta tocar esa nota en cada cambio de acorde. Si eliges Bajo como instrumento, la banda te deja tocar la línea de bajo.',
      },
      {
        id: 'downloads',
        question: '¿Qué PDF me conviene descargar?',
        answer:
          'En Descargas en PDF, elige A4 o Carta (EE. UU.). La Ficha de práctica muestra la escala y el patrón seleccionado en una página. La Guía de transposición muestra la misma escala en las 12 tonalidades. Ambas admiten fórmulas personalizadas. Para comparar escalas con la misma tónica, elige una familia o el catálogo completo.',
      },
      {
        id: 'share',
        question: '¿Cómo comparto un diagrama interactivo?',
        answer:
          'Cambia la tónica o la afinación y copia la dirección completa del navegador. Busca en el enlace la tónica, por ejemplo key=A. El enlace abre la misma escala en otro dispositivo con el instrumento, la afinación y el patrón elegidos.',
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
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Come si suona la pentatonica di La minore sulla chitarra?',
        answer:
          'Le cinque note della pentatonica di La minore sono La, Do, Re, Mi e Sol. Scegli A e Pentatonica minore. Su una chitarra a sei corde in accordatura standard, seleziona Diteggiatura 1 sopra la tastiera. Tocca i tasti 5 e 8 sulla corda di Mi grave per sentire La e Do. Segui le note evidenziate sulle altre corde.',
      },
      {
        id: 'patterns',
        question: 'Quali diteggiature posso esercitare?',
        answer:
          'Su una chitarra a sei corde in accordatura standard, prova le cinque posizioni del sistema CAGED per le scale maggiore e minore naturale oppure suona due note per corda nelle pentatoniche. Sul basso segui il percorso evidenziato dalla tonica fino all’ottava. Scegli Esercizio sopra il pentagramma per vedere da dove iniziare e seguire le note della scheda di studio.',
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
          'In Base musicale scegli lo stile e il tempo, poi avvia la riproduzione. Un cerchio indica la fondamentale di ogni accordo sulla tastiera. Prova a suonare quella nota a ogni cambio di accordo. Se scegli Basso come strumento, sarai tu a suonare la linea di basso.',
      },
      {
        id: 'downloads',
        question: 'Quale PDF mi conviene scaricare?',
        answer:
          'In Scarica i PDF scegli A4 o Lettera USA. La Scheda di studio mostra la scala e la diteggiatura selezionata su una pagina. La Guida alla trasposizione mostra la stessa scala in tutte le 12 tonalità. Entrambe accettano formule personalizzate. Per confrontare scale con la stessa tonica, scegli una famiglia o il catalogo completo.',
      },
      {
        id: 'share',
        question: 'Come posso condividere un diagramma interattivo?',
        answer:
          'Cambia la tonica o l’accordatura e copia l’indirizzo completo dal browser. Cerca nel link la tonica, per esempio key=A. Il link riapre la stessa scala su un altro dispositivo con lo strumento, l’accordatura e la diteggiatura che hai scelto.',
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
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Comment jouer la pentatonique de la mineur à la guitare ?',
        answer:
          'Les notes de la pentatonique de la mineur sont la, do, ré, mi et sol. Choisissez A et Pentatonique mineure. Sur une guitare à six cordes en accordage standard, sélectionnez Position 1 au-dessus du manche. Touchez les cases 5 et 8 de la corde de mi grave pour entendre la et do. Suivez les notes en couleur sur les autres cordes.',
      },
      {
        id: 'patterns',
        question: 'Quelles positions de gamme puis-je travailler ?',
        answer:
          'Sur une guitare à six cordes en accordage standard, essayez les cinq positions du système CAGED pour les gammes majeure et mineure naturelle, ou jouez deux notes par corde pour les pentatoniques. À la basse, suivez le tracé en couleur de la tonique à l’octave. Choisissez Exercice au-dessus de la portée pour repérer le point de départ et suivre les notes de la fiche de pratique.',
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
          'Dans Accompagnement, choisissez le style et le tempo, puis lancez la lecture. Un cercle indique la fondamentale de chaque accord sur le manche. Essayez de jouer cette note à chaque changement d’accord. Si vous choisissez la basse, le groupe vous laisse jouer la ligne de basse.',
      },
      {
        id: 'downloads',
        question: 'Quel PDF télécharger ?',
        answer:
          'Dans Téléchargements PDF, choisissez A4 ou Lettre US. La Fiche de pratique affiche la gamme et la position choisie sur une page. Le Guide de transposition présente la même gamme dans les 12 tonalités. Les deux acceptent les formules personnalisées. Pour comparer des gammes de même tonique, choisissez une famille ou le catalogue complet.',
      },
      {
        id: 'share',
        question: 'Comment partager un diagramme interactif ?',
        answer:
          'Changez la tonique ou l’accordage, puis copiez l’adresse complète du navigateur. Repérez la tonique dans le lien, par exemple key=A. Ce lien permet de retrouver la gamme, l’instrument, l’accordage et la position sur un autre appareil.',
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
    questions: [
      {
        id: 'minor-pentatonic',
        question: 'Wie spiele ich die A-Moll-Pentatonik auf der Gitarre?',
        answer:
          'Die A-Moll-Pentatonik besteht aus A, C, D, E und G. Wähle A und Moll-Pentatonik. Wähle bei einer sechssaitigen Gitarre in Standardstimmung Griffmuster 1 über dem Griffbrett. Tippe auf der tiefen E-Saite auf den 5. und 8. Bund, um A und C zu hören. Folge dann den markierten Tönen auf den übrigen Saiten.',
      },
      {
        id: 'patterns',
        question: 'Welche Griffmuster kann ich üben?',
        answer:
          'Auf der sechssaitigen Gitarre in Standardstimmung kannst du die fünf CAGED-Positionen für Dur und natürliches Moll üben. Bei der Pentatonik spielst du zwei Töne pro Saite. Auf dem Bass folgst du den markierten Tönen vom Grundton bis zur Oktave. Wähle über den Noten „Übung“, um den Startpunkt und die Noten aus deinem Übungsblatt zu sehen.',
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
          'Wähle unter Begleitung den Stil und das Tempo und starte die Wiedergabe. Ein Ring markiert den Grundton jedes Akkords auf dem Griffbrett. Versuche, diesen Ton beim Akkordwechsel zu spielen. Wenn du Bass als Instrument wählst, überlässt dir die Band die Basslinie.',
      },
      {
        id: 'downloads',
        question: 'Welches PDF soll ich herunterladen?',
        answer:
          'Wähle unter PDF-Downloads A4 oder US-Letter. Das Übungsblatt zeigt die Tonleiter und das gewählte Griffmuster auf einer Seite. Die Transpositionshilfe zeigt dieselbe Tonleiter in allen 12 Tonarten. Beide unterstützen eigene Formeln. Um Tonleitern mit demselben Grundton zu vergleichen, wähle eine Familie oder den gesamten Katalog.',
      },
      {
        id: 'share',
        question: 'Wie teile ich ein interaktives Griffbild?',
        answer:
          'Ändere den Grundton oder die Stimmung und kopiere die vollständige Adresse aus dem Browser. Im Link steht der Grundton, zum Beispiel key=A. Der Link öffnet dieselbe Tonleiter mit deinem Instrument, deiner Stimmung und dem gewählten Griffmuster auf einem anderen Gerät.',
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
};

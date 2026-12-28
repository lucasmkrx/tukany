// SPDX-License-Identifier: MPL-2.0

import { SCALES, TUNINGS } from './catalog.mjs';

export const discoveryCopy = {
  en: {
    overview: `Tukany is a free interactive guitar and bass fretboard. Explore ${SCALES.length} scales, modes and arpeggios in your tuning, hear each note and print PDF charts without an account.`,
    scaleLink: 'Scale chart',
    tuningLink: 'Tuning chart',
    questions: [
      {
        question: 'How do I play A minor pentatonic on guitar?',
        answer:
          'The notes of A minor pentatonic are A, C, D, E and G. Choose A and Minor pentatonic. On a six-string guitar in standard tuning, select Pattern 1 above the fretboard. Tap frets 5 and 8 on the low E string to hear A and C, then follow the highlighted notes across the strings.',
      },
      {
        question: 'Which scale patterns can I practice?',
        answer:
          'On a six-string guitar in standard tuning, try five CAGED positions for major and natural minor, or two notes per string for pentatonic scales. On bass, follow a highlighted route from the root to its octave.',
      },
      {
        question: 'Can I use my own tuning or a left-handed fretboard?',
        answer:
          'Open Edit instrument to choose a 6- or 7-string guitar or a 4-, 5- or 6-string bass. Select Left-handed and choose a preset or enter each open string’s pitch. If a scale or tuning has no fingering patterns, you can still see the notes across the neck.',
      },
      {
        question: 'How do I print or share a scale diagram?',
        answer:
          'Under PDF downloads, choose A4 or US Letter and select Practice chart for a single page. To share the interactive diagram, copy the address from your browser after choosing your scale and tuning.',
      },
    ],
    scaleHeading: 'Guitar and bass scale chart',
    scaleDescription: `Compare notes and formulas for ${SCALES.length} scales, modes and arpeggios. Start on C and change the root to transpose the whole chart.`,
    scaleTip:
      'The minor pentatonic scale uses degrees 1, ♭3, 4, 5 and ♭7. The minor blues scale adds ♭5 between 4 and 5. Choose Guitar or Bass to see where those notes fall on the fretboard.',
    tuningHeading: 'Guitar and bass tuning chart',
    tuningDescription: `Find the open strings for ${TUNINGS.length} guitar and bass tunings, including standard, Drop D, Drop C, DADGAD and open G.`,
    tuningTip:
      'Read the open strings from low to high. Each number gives the octave. On a six-string guitar, Drop D lowers the low E from E2 to D2 and leaves the other five strings in standard tuning.',
    tuningAction: 'Choose a tuning name to open C major in that tuning.',
    stringGroup: '{instrument} · {strings} strings',
  },
  pt: {
    overview: `O Tukany é uma ferramenta gratuita para explorar o braço da guitarra e do baixo. Veja ${SCALES.length} escalas, modos e arpejos na sua afinação, ouça cada nota e imprima diagramas em PDF sem precisar de cadastro.`,
    scaleLink: 'Tabela de escalas',
    tuningLink: 'Tabela de afinações',
    questions: [
      {
        question: 'Como tocar a pentatônica de lá menor na guitarra?',
        answer:
          'As notas da pentatônica de lá menor são lá, dó, ré, mi e sol. Escolha A e Pentatônica menor. Na guitarra de seis cordas com afinação padrão, selecione Desenho 1 acima do braço. Toque nas casas 5 e 8 da corda mi grave para ouvir lá e dó. Depois, siga as notas destacadas nas outras cordas.',
      },
      {
        question: 'Quais desenhos de escala posso praticar?',
        answer:
          'Na guitarra de seis cordas com afinação padrão, experimente as cinco posições do sistema CAGED para as escalas maior e menor natural ou toque duas notas por corda nas pentatônicas. No baixo, siga o caminho destacado da tônica até a oitava.',
      },
      {
        question: 'Posso usar uma afinação personalizada ou um diagrama para canhotos?',
        answer:
          'Em Editar instrumento, escolha guitarra de 6 ou 7 cordas ou baixo de 4, 5 ou 6. Selecione Canhoto e escolha uma afinação ou defina a nota de cada corda solta. Se a escala ou afinação não tiver desenhos de digitação, as notas continuam visíveis em todo o braço.',
      },
      {
        question: 'Como imprimir ou compartilhar o diagrama de uma escala?',
        answer:
          'Em Downloads em PDF, escolha A4 ou Carta (EUA) e selecione Ficha de prática para imprimir uma página. Para compartilhar o diagrama interativo, copie o endereço do navegador depois de escolher a escala e a afinação.',
      },
    ],
    scaleHeading: 'Tabela de escalas para guitarra e baixo',
    scaleDescription: `Compare notas e fórmulas de ${SCALES.length} escalas, modos e arpejos. A tabela começa em dó (C). Mude a tônica para transpor todas as linhas.`,
    scaleTip:
      'A pentatônica menor usa os graus 1, ♭3, 4, 5 e ♭7. A escala blues menor acrescenta o ♭5 entre o 4 e o 5. Escolha Guitarra ou Baixo para localizar essas notas no braço.',
    tuningHeading: 'Tabela de afinações para guitarra e baixo',
    tuningDescription: `Confira as cordas soltas de ${TUNINGS.length} afinações para guitarra e baixo, incluindo a padrão, Drop D, Drop C, DADGAD e sol aberto.`,
    tuningTip:
      'Leia as cordas soltas da mais grave à mais aguda. O número indica a oitava. Na guitarra de seis cordas, a afinação Drop D baixa o mi grave de E2 para D2 e mantém as outras cinco cordas na afinação padrão.',
    tuningAction: 'Selecione o nome de uma afinação para ver dó maior nessa afinação.',
    stringGroup: '{instrument} · {strings} cordas',
  },
  es: {
    overview: `Tukany es un diapasón interactivo gratuito para guitarra y bajo. Explora ${SCALES.length} escalas, modos y arpegios con tu afinación, escucha cada nota e imprime diagramas en PDF sin registrarte.`,
    scaleLink: 'Tabla de escalas',
    tuningLink: 'Tabla de afinaciones',
    questions: [
      {
        question: '¿Cómo se toca la pentatónica de la menor en la guitarra?',
        answer:
          'Las cinco notas de la pentatónica de la menor son la, do, re, mi y sol. Elige A y Pentatónica menor. En una guitarra de seis cuerdas con afinación estándar, selecciona Patrón 1 sobre el diapasón. Pulsa los trastes 5 y 8 de la cuerda de mi grave para oír la y do. Sigue las notas resaltadas en las demás cuerdas.',
      },
      {
        question: '¿Qué patrones de escalas puedo practicar?',
        answer:
          'En una guitarra de seis cuerdas con afinación estándar, prueba las cinco posiciones del sistema CAGED para las escalas mayor y menor natural o toca dos notas por cuerda en las pentatónicas. En el bajo, sigue el recorrido resaltado desde la tónica hasta la octava.',
      },
      {
        question: '¿Puedo usar mi propia afinación o un diagrama para zurdos?',
        answer:
          'En Editar instrumento, elige guitarra de 6 o 7 cuerdas o bajo de 4, 5 o 6. Selecciona Zurdo y elige una afinación o indica la nota de cada cuerda al aire. Si no hay patrones para la escala o la afinación, seguirás viendo las notas en todo el diapasón.',
      },
      {
        question: '¿Cómo imprimo o comparto el diagrama de una escala?',
        answer:
          'En Descargas en PDF, elige A4 o Carta (EE. UU.) y selecciona Ficha de práctica para imprimir una página. Para compartir el diagrama interactivo, copia la dirección del navegador después de elegir la escala y la afinación.',
      },
    ],
    scaleHeading: 'Tabla de escalas para guitarra y bajo',
    scaleDescription: `Compara notas y fórmulas de ${SCALES.length} escalas, modos y arpegios. La tabla empieza en do (C). Cambia la tónica para transportar todas las filas.`,
    scaleTip:
      'La pentatónica menor usa los grados 1, ♭3, 4, 5 y ♭7. La escala de blues menor añade el ♭5 entre el 4 y el 5. Elige Guitarra o Bajo para localizar esas notas en el diapasón.',
    tuningHeading: 'Tabla de afinaciones para guitarra y bajo',
    tuningDescription: `Consulta las cuerdas al aire de ${TUNINGS.length} afinaciones para guitarra y bajo, entre ellas la estándar, Drop D, Drop C, DADGAD y sol abierto.`,
    tuningTip:
      'Lee las cuerdas al aire de la más grave a la más aguda. El número indica la octava. En una guitarra de seis cuerdas, Drop D baja la cuerda de mi grave de E2 a D2 y mantiene las otras cinco en afinación estándar.',
    tuningAction:
      'Pulsa el nombre de una afinación para ver la escala de do mayor con esa afinación.',
    stringGroup: '{instrument} · {strings} cuerdas',
  },
  it: {
    overview: `Tukany è una tastiera interattiva gratuita per chitarra e basso. Esplora ${SCALES.length} scale, modi e arpeggi con la tua accordatura, ascolta ogni nota e stampa i diagrammi in PDF senza registrarti.`,
    scaleLink: 'Tabella delle scale',
    tuningLink: 'Tabella delle accordature',
    questions: [
      {
        question: 'Come si suona la pentatonica di La minore sulla chitarra?',
        answer:
          'Le cinque note della pentatonica di La minore sono La, Do, Re, Mi e Sol. Scegli A e Pentatonica minore. Su una chitarra a sei corde in accordatura standard, seleziona Diteggiatura 1 sopra la tastiera. Tocca i tasti 5 e 8 sulla corda di Mi grave per sentire La e Do. Segui le note evidenziate sulle altre corde.',
      },
      {
        question: 'Quali diteggiature posso esercitare?',
        answer:
          'Su una chitarra a sei corde in accordatura standard, prova le cinque posizioni del sistema CAGED per le scale maggiore e minore naturale oppure suona due note per corda nelle pentatoniche. Sul basso segui il percorso evidenziato dalla tonica fino all’ottava.',
      },
      {
        question: 'Posso usare la mia accordatura o un diagramma per mancini?',
        answer:
          'In Modifica strumento, scegli una chitarra a 6 o 7 corde o un basso a 4, 5 o 6 corde. Seleziona Per mancini e scegli un’accordatura o imposta la nota di ogni corda a vuoto. Se non ci sono diteggiature per la scala o l’accordatura, le note restano visibili su tutta la tastiera.',
      },
      {
        question: 'Come posso stampare o condividere il diagramma di una scala?',
        answer:
          'In Scarica i PDF, scegli A4 o Lettera USA e seleziona Scheda di studio per stampare una sola pagina. Per condividere il diagramma interattivo, copia l’indirizzo dal browser dopo aver scelto la scala e l’accordatura.',
      },
    ],
    scaleHeading: 'Tabella delle scale per chitarra e basso',
    scaleDescription: `Confronta note e formule di ${SCALES.length} scale, modi e arpeggi. La tabella parte da Do (C). Cambia la tonica per trasporre tutte le righe.`,
    scaleTip:
      'La pentatonica minore usa i gradi 1, ♭3, 4, 5 e ♭7. La scala blues minore aggiunge il ♭5 tra il 4 e il 5. Scegli Chitarra o Basso per trovare queste note sulla tastiera.',
    tuningHeading: 'Tabella delle accordature per chitarra e basso',
    tuningDescription: `Trova le corde a vuoto di ${TUNINGS.length} accordature per chitarra e basso, tra cui standard, Drop D, Drop C, DADGAD e Sol aperto.`,
    tuningTip:
      'Leggi le corde a vuoto dalla più grave alla più acuta. Il numero indica l’ottava. Sulla chitarra a sei corde, il Drop D abbassa la corda di Mi grave da E2 a D2 e lascia le altre cinque in accordatura standard.',
    tuningAction:
      'Seleziona il nome di un’accordatura per vedere la scala di Do maggiore con quell’accordatura.',
    stringGroup: '{instrument} · {strings} corde',
  },
  fr: {
    overview: `Tukany propose un manche interactif gratuit pour guitare et basse. Explorez ${SCALES.length} gammes, modes et arpèges dans votre accordage, écoutez chaque note et imprimez les diagrammes PDF sans inscription.`,
    scaleLink: 'Tableau des gammes',
    tuningLink: 'Tableau des accordages',
    questions: [
      {
        question: 'Comment jouer la pentatonique de la mineur à la guitare ?',
        answer:
          'Les notes de la pentatonique de la mineur sont la, do, ré, mi et sol. Choisissez A et Pentatonique mineure. Sur une guitare à six cordes en accordage standard, sélectionnez Position 1 au-dessus du manche. Touchez les cases 5 et 8 de la corde de mi grave pour entendre la et do. Suivez les notes en couleur sur les autres cordes.',
      },
      {
        question: 'Quelles positions de gamme puis-je travailler ?',
        answer:
          'Sur une guitare à six cordes en accordage standard, essayez les cinq positions du système CAGED pour les gammes majeure et mineure naturelle, ou jouez deux notes par corde pour les pentatoniques. À la basse, suivez le tracé en couleur de la tonique à l’octave.',
      },
      {
        question: 'Puis-je choisir mon accordage ou afficher le manche pour gaucher ?',
        answer:
          'Dans Modifier l’instrument, choisissez une guitare à 6 ou 7 cordes ou une basse à 4, 5 ou 6 cordes. Sélectionnez Gaucher et choisissez un accordage ou réglez chaque corde à vide. Si aucune position ne correspond à la gamme ou à l’accordage, les notes restent visibles sur tout le manche.',
      },
      {
        question: 'Comment imprimer ou partager un diagramme de gamme ?',
        answer:
          'Dans Téléchargements PDF, choisissez A4 ou Lettre US, puis Fiche de pratique pour imprimer une seule page. Pour partager le diagramme interactif, copiez l’adresse du navigateur après avoir choisi la gamme et l’accordage.',
      },
    ],
    scaleHeading: 'Tableau des gammes pour guitare et basse',
    scaleDescription: `Comparez les notes et les formules de ${SCALES.length} gammes, modes et arpèges. Le tableau commence en do (C). Changez la tonique pour tout transposer.`,
    scaleTip:
      'La pentatonique mineure utilise les degrés 1, ♭3, 4, 5 et ♭7. La gamme blues mineure ajoute le ♭5 entre le 4 et le 5. Choisissez Guitare ou Basse pour repérer ces notes sur le manche.',
    tuningHeading: 'Tableau des accordages pour guitare et basse',
    tuningDescription: `Retrouvez les cordes à vide de ${TUNINGS.length} accordages pour guitare et basse, dont l’accordage standard, le Drop D, le Drop C, le DADGAD et le sol ouvert.`,
    tuningTip:
      'Lisez les cordes à vide du grave à l’aigu. Le chiffre indique l’octave. Sur une guitare à six cordes, le Drop D abaisse le mi grave de E2 à D2 et laisse les cinq autres cordes en accordage standard.',
    tuningAction:
      'Sélectionnez le nom d’un accordage pour voir la gamme de do majeur dans cet accordage.',
    stringGroup: '{instrument} · {strings} cordes',
  },
  de: {
    overview: `Tukany ist ein kostenloses interaktives Griffbrett für Gitarre und Bass. Entdecke ${SCALES.length} Tonleitern, Modi und Arpeggien in deiner Stimmung, höre die Töne und drucke Griffbilder als PDF. Du brauchst kein Konto.`,
    scaleLink: 'Tonleitertabelle',
    tuningLink: 'Stimmungstabelle',
    questions: [
      {
        question: 'Wie spiele ich die A-Moll-Pentatonik auf der Gitarre?',
        answer:
          'Die A-Moll-Pentatonik besteht aus A, C, D, E und G. Wähle A und Moll-Pentatonik. Wähle bei einer sechssaitigen Gitarre in Standardstimmung Griffmuster 1 über dem Griffbrett. Tippe auf der tiefen E-Saite auf den 5. und 8. Bund, um A und C zu hören. Folge dann den markierten Tönen auf den übrigen Saiten.',
      },
      {
        question: 'Welche Griffmuster kann ich üben?',
        answer:
          'Auf der sechssaitigen Gitarre in Standardstimmung kannst du die fünf CAGED-Positionen für Dur und natürliches Moll üben. Bei der Pentatonik spielst du zwei Töne pro Saite. Auf dem Bass folgst du den markierten Tönen vom Grundton bis zur Oktave.',
      },
      {
        question:
          'Kann ich eine eigene Stimmung oder ein Griffbrett für Linkshänder wählen?',
        answer:
          'Wähle unter Instrument bearbeiten eine Gitarre mit 6 oder 7 Saiten oder einen Bass mit 4, 5 oder 6 Saiten. Wähle Linkshändig und eine Stimmung oder lege den Ton jeder Leersaite selbst fest. Auch ohne passendes Griffmuster für deine Tonleiter oder Stimmung siehst du alle Töne auf dem Griffbrett.',
      },
      {
        question: 'Wie kann ich ein Griffbild drucken oder teilen?',
        answer:
          'Wähle unter PDF-Downloads A4 oder US-Letter und dann Übungsblatt für eine einzelne Seite. Um das interaktive Griffbild zu teilen, kopiere die Adresse aus deinem Browser, nachdem du Tonleiter und Stimmung gewählt hast.',
      },
    ],
    scaleHeading: 'Tonleitertabelle für Gitarre und Bass',
    scaleDescription: `Vergleiche Töne und Stufenformeln von ${SCALES.length} Tonleitern, Modi und Arpeggien. Die Tabelle beginnt mit C. Ändere den Grundton, um alle Zeilen zu transponieren.`,
    scaleTip:
      'Die Moll-Pentatonik besteht aus den Stufen 1, ♭3, 4, 5 und ♭7. Bei der Moll-Blues-Tonleiter kommt zwischen 4 und 5 die ♭5 hinzu. Wähle Gitarre oder Bass, um die Töne auf dem Griffbrett zu sehen.',
    tuningHeading: 'Stimmungen für Gitarre und Bass im Überblick',
    tuningDescription: `Finde die Leersaiten für ${TUNINGS.length} Stimmungen auf Gitarre und Bass, darunter Standardstimmung, Drop D, Drop C, DADGAD und Open G.`,
    tuningTip:
      'Lies die Leersaiten von tief nach hoch. Die Zahl gibt die Oktave an. Bei Drop D stimmst du auf der sechssaitigen Gitarre die tiefe E-Saite von E2 auf D2 herunter. Die anderen fünf Saiten bleiben in Standardstimmung.',
    tuningAction:
      'Wähle den Namen einer Stimmung, um C-Dur in dieser Stimmung zu öffnen.',
    stringGroup: '{instrument} · {strings} Saiten',
  },
};

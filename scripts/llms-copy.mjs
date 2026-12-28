// SPDX-License-Identifier: MPL-2.0

import { SCALES, TUNINGS } from '../src/catalog.mjs';

// These instructions describe the public links. Musical content and UI labels
// come from the same localized sources as the HTML pages.
export const assistantCopy = {
  en: {
    summary:
      'Tukany is a free, open-source guitar and bass scale finder by Lucas Marques. Players can hear notes, practice with backing tracks and download PDF charts without an account.',
    coverage: `The explorer covers ${SCALES.length} named scales, modes and arpeggios in all 12 keys. It supports 6- and 7-string guitars, 4-, 5- and 6-string basses, ${TUNINGS.length} tuning presets, custom tunings and either hand.`,
    usage:
      'The reference charts work without JavaScript. The interactive fretboard, audio and PDF generator run in the browser. Share a practice link to reproduce a setup.',
    pages: 'Interactive pages',
    links: 'Practice links',
    keys: 'The diagrams start on C. Replace `key=C` with `key=A`, `key=Bb` or `key=F%23` for A, B flat or F sharp.',
    settings:
      'To combine a tuning and a scale, start with a tuning link. Add `&scale=` followed by the scale ID before `#fretboard`. Use `&hand=left` for a left-handed diagram or `&labels=degrees` for intervals. Replace the fragment with `#pdf-export` to open the PDF options.',
    custom: 'Custom pentatonic formula on A',
  },
  pt: {
    summary:
      'O Tukany é um explorador de escalas para guitarra e baixo, gratuito e de código aberto, criado por Lucas Marques. Ouça as notas, pratique com acompanhamento e baixe diagramas em PDF sem criar uma conta.',
    coverage: `Explore ${SCALES.length} escalas, modos e arpejos nos 12 tons. Use guitarra de 6 ou 7 cordas ou baixo de 4, 5 ou 6 cordas. Escolha entre ${TUNINGS.length} afinações ou crie a sua, para destros ou canhotos.`,
    usage:
      'As tabelas funcionam sem JavaScript. O braço interativo, o áudio e a geração de PDFs funcionam no navegador. Compartilhe o link de prática para abrir a mesma configuração.',
    pages: 'Páginas interativas',
    links: 'Links de prática',
    keys: 'Os diagramas começam em dó. Troque `key=C` por `key=A`, `key=Bb` ou `key=F%23` para escolher lá, si bemol ou fá sustenido.',
    settings:
      'Para combinar uma afinação com uma escala, use o link da afinação. Antes de `#fretboard`, adicione `&scale=` seguido do identificador da escala. Use `&hand=left` para canhotos ou `&labels=degrees` para exibir os graus. Troque o trecho final por `#pdf-export` para abrir as opções de PDF.',
    custom: 'Fórmula pentatônica personalizada em lá',
  },
  es: {
    summary:
      'Tukany es un buscador de escalas para guitarra y bajo, gratuito y de código abierto, creado por Lucas Marques. Escucha las notas, practica con acompañamiento y descarga diagramas en PDF sin registrarte.',
    coverage: `Explora ${SCALES.length} escalas, modos y arpegios en las 12 tonalidades. Elige una guitarra de 6 o 7 cuerdas o un bajo de 4, 5 o 6. Hay ${TUNINGS.length} afinaciones predefinidas, afinación personalizada y diagramas para diestros y zurdos.`,
    usage:
      'Las tablas funcionan sin JavaScript. El diapasón interactivo, el audio y la generación de PDF funcionan en el navegador. Comparte el enlace de práctica para abrir la misma configuración.',
    pages: 'Páginas interactivas',
    links: 'Enlaces de práctica',
    keys: 'Los diagramas parten de do. Para elegir la, si bemol o fa sostenido, sustituye `key=C` por `key=A`, `key=Bb` o `key=F%23`.',
    settings:
      'Para combinar una afinación y una escala, usa el enlace de la afinación. Antes de `#fretboard`, añade `&scale=` seguido del identificador de la escala. Usa `&hand=left` para zurdos o `&labels=degrees` para ver los grados. Sustituye el fragmento final por `#pdf-export` para abrir las opciones de PDF.',
    custom: 'Fórmula pentatónica personalizada en la',
  },
  it: {
    summary:
      'Tukany è uno strumento gratuito e open source di Lucas Marques per trovare le scale su chitarra e basso. Puoi ascoltare le note, esercitarti su una base e scaricare i diagrammi in PDF senza registrarti.',
    coverage: `Esplora ${SCALES.length} scale, modi e arpeggi in tutte le 12 tonalità. Scegli una chitarra a 6 o 7 corde o un basso a 4, 5 o 6 corde. Sono disponibili ${TUNINGS.length} accordature predefinite, accordature personalizzate e diagrammi per destrimani e mancini.`,
    usage:
      'Le tabelle funzionano senza JavaScript. La tastiera interattiva, l’audio e la creazione dei PDF funzionano nel browser. Condividi il link di pratica per aprire la stessa configurazione.',
    pages: 'Pagine interattive',
    links: 'Link per esercitarsi',
    keys: 'I diagrammi partono dal do. Sostituisci `key=C` con `key=A`, `key=Bb` o `key=F%23` per scegliere la, si bemolle o fa diesis.',
    settings:
      'Per combinare un’accordatura e una scala, usa il link dell’accordatura. Prima di `#fretboard` aggiungi `&scale=` seguito dall’identificativo della scala. Usa `&hand=left` per mancini o `&labels=degrees` per vedere i gradi. Sostituisci il frammento finale con `#pdf-export` per aprire le opzioni PDF.',
    custom: 'Formula pentatonica personalizzata in la',
  },
  fr: {
    summary:
      'Tukany est un outil gratuit et libre créé par Lucas Marques pour explorer les gammes à la guitare et à la basse. Écoutez les notes, jouez avec un accompagnement et téléchargez des diagrammes PDF sans inscription.',
    coverage: `Explorez ${SCALES.length} gammes, modes et arpèges dans les 12 tonalités. Choisissez une guitare à 6 ou 7 cordes ou une basse à 4, 5 ou 6 cordes. Les diagrammes pour droitiers et gauchers acceptent ${TUNINGS.length} accordages prédéfinis ou un accordage personnalisé.`,
    usage:
      'Les tableaux fonctionnent sans JavaScript. Le manche interactif, l’audio et la création des PDF fonctionnent dans le navigateur. Partagez le lien d’exercice pour retrouver la même configuration.',
    pages: 'Pages interactives',
    links: 'Liens d’exercice',
    keys: 'Les diagrammes partent de do. Pour choisir la, si bémol ou fa dièse, remplacez `key=C` par `key=A`, `key=Bb` ou `key=F%23`.',
    settings:
      'Pour combiner un accordage et une gamme, partez du lien de l’accordage. Avant `#fretboard`, ajoutez `&scale=` suivi de l’identifiant de la gamme. Utilisez `&hand=left` pour un diagramme pour gauchers ou `&labels=degrees` pour afficher les degrés. Remplacez le fragment final par `#pdf-export` pour ouvrir les options PDF.',
    custom: 'Formule pentatonique personnalisée en la',
  },
  de: {
    summary:
      'Mit Tukany von Lucas Marques findest du Tonleitern für Gitarre und Bass. Die Software ist kostenlos und quelloffen. Du kannst ohne Anmeldung Töne hören, mit Begleitung üben und Griffbilder als PDF herunterladen.',
    coverage: `Entdecke ${SCALES.length} Tonleitern, Modi und Arpeggien in allen 12 Tonarten. Wähle eine Gitarre mit 6 oder 7 Saiten oder einen Bass mit 4, 5 oder 6 Saiten. Nutze ${TUNINGS.length} vorgegebene Stimmungen oder deine eigene. Die Griffbilder eignen sich für Links- und Rechtshänder.`,
    usage:
      'Die Tabellen funktionieren ohne JavaScript. Das interaktive Griffbrett, die Tonwiedergabe und der PDF-Export laufen im Browser. Mit einem Übungslink kannst du dieselben Einstellungen teilen.',
    pages: 'Interaktive Seiten',
    links: 'Übungslinks',
    keys: 'Die Griffbilder beginnen auf C. Ersetze `key=C` durch `key=A`, `key=Bb` oder `key=F%23` für A, B (international B♭) oder Fis.',
    settings:
      'Um eine Stimmung mit einer Tonleiter zu kombinieren, nimm den Link zur Stimmung. Füge vor `#fretboard` den Parameter `&scale=` und die Kennung der Tonleiter ein. Mit `&hand=left` siehst du das Griffbild für Linkshänder, mit `&labels=degrees` die Stufen. Ersetze den letzten Teil durch `#pdf-export`, um die PDF-Optionen zu öffnen.',
    custom: 'Eigene pentatonische Formel auf A',
  },
  ja: {
    summary:
      'Tukanyは、Lucas Marquesが開発した無料のオープンソースのギター・ベース用スケール検索ツールです。登録なしで音を聴いたり、伴奏に合わせて練習したり、指板図をPDFでダウンロードしたりできます。',
    coverage: `全${SCALES.length}種類のスケール、モード、アルペジオを12のキーで確認できます。6弦・7弦ギターと4弦・5弦・6弦ベースに対応しています。${TUNINGS.length}種類のチューニングから選ぶほか、独自の設定や左利き用の表示も使えます。`,
    usage:
      '一覧表はJavaScriptなしで読めます。指板の操作、音の再生、PDFの作成はブラウザで行います。練習用リンクを共有すると、同じ設定で開けます。',
    pages: '操作できるページ',
    links: '練習用リンク',
    keys: '指板図のルートはCです。A、B♭、F♯に変更するには、`key=C`をそれぞれ`key=A`、`key=Bb`、`key=F%23`に置き換えます。',
    settings:
      'チューニングとスケールを組み合わせるには、チューニングのリンクの`#fretboard`の前に`&scale=`とスケールIDを追加します。`&hand=left`で左利き用、`&labels=degrees`で度数表示になります。末尾の`#fretboard`を`#pdf-export`に置き換えると、PDFの設定が開きます。',
    custom: 'Aをルートにしたカスタムのペンタトニックスケール',
  },
  zh: {
    summary:
      'Tukany 是 Lucas Marques 开发的免费开源吉他和贝斯音阶查询工具。无需注册，即可试听音符、跟随伴奏练习和下载 PDF 指板图。',
    coverage: `可在全部 12 个调中查看 ${SCALES.length} 种音阶、调式和琶音。支持 6 弦或 7 弦吉他，以及 4 弦、5 弦或 6 弦贝斯。可选择 ${TUNINGS.length} 种预设调弦或自定义调弦，也可切换左右手指板。`,
    usage:
      '参考表无需 JavaScript 即可阅读。指板交互、音频播放和 PDF 生成均在浏览器内完成。分享练习链接即可让他人打开相同的设置。',
    pages: '交互页面',
    links: '练习链接',
    keys: '指板图默认以 C 为主音。要切换到 A、B♭ 或 F♯，请将 `key=C` 分别改为 `key=A`、`key=Bb` 或 `key=F%23`。',
    settings:
      '要将调弦与音阶组合使用，请在调弦链接的 `#fretboard` 之前加入 `&scale=` 和音阶 ID。添加 `&hand=left` 可切换到左手指板，添加 `&labels=degrees` 可显示音级。将结尾的 `#fretboard` 替换为 `#pdf-export` 即可打开 PDF 选项。',
    custom: '以 A 为主音的自定义五声音阶公式',
  },
  ko: {
    summary:
      'Tukany는 Lucas Marques가 만든 무료 오픈 소스 기타 및 베이스 스케일 검색 도구입니다. 회원 가입 없이 음을 듣고 반주에 맞춰 연습하며 PDF 지판도를 내려받을 수 있습니다.',
    coverage: `12개 조에서 스케일, 모드, 아르페지오 ${SCALES.length}가지를 살펴보세요. 6현과 7현 기타, 4현부터 6현까지의 베이스를 지원합니다. 기본 튜닝 ${TUNINGS.length}가지 또는 사용자 지정 튜닝을 선택하고 왼손잡이와 오른손잡이용 지판을 전환할 수 있습니다.`,
    usage:
      '참고표는 자바스크립트 없이도 읽을 수 있습니다. 지판 조작, 음원 재생, PDF 생성은 브라우저에서 이루어집니다. 연습 링크를 공유하면 같은 설정을 열 수 있습니다.',
    pages: '대화형 페이지',
    links: '연습 링크',
    keys: '지판도는 C를 기준으로 합니다. A, B♭, F♯로 바꾸려면 `key=C`를 각각 `key=A`, `key=Bb`, `key=F%23`으로 바꾸세요.',
    settings:
      '튜닝과 스케일을 조합하려면 튜닝 링크의 `#fretboard` 앞에 `&scale=`과 스케일 ID를 추가하세요. `&hand=left`를 추가하면 왼손잡이용 지판이 표시되고 `&labels=degrees`를 추가하면 도수가 표시됩니다. 맨 끝의 `#fretboard`를 `#pdf-export`로 바꾸면 PDF 옵션이 열립니다.',
    custom: 'A를 기준으로 한 사용자 지정 펜타토닉 공식',
  },
  id: {
    summary:
      'Tukany adalah alat pencari tangga nada gitar dan bas yang gratis dan bersumber terbuka, dibuat oleh Lucas Marques. Dengarkan nada, berlatih dengan iringan, dan unduh diagram PDF tanpa membuat akun.',
    coverage: `Jelajahi ${SCALES.length} tangga nada, modus, dan arpeggio dalam 12 nada dasar. Gunakan gitar 6 atau 7 senar dan bas 4, 5, atau 6 senar. Pilih salah satu dari ${TUNINGS.length} setelan senar atau buat sendiri. Diagram tersedia untuk pemain kidal dan nonkidal.`,
    usage:
      'Tabel referensi dapat dibaca tanpa JavaScript. Fretboard interaktif, pemutaran audio, dan pembuatan PDF berjalan di peramban. Bagikan tautan latihan untuk membuka pengaturan yang sama.',
    pages: 'Halaman interaktif',
    links: 'Tautan latihan',
    keys: 'Nada dasar awal diagram adalah C. Untuk memilih A, B♭, atau F♯, ganti `key=C` dengan `key=A`, `key=Bb`, atau `key=F%23`.',
    settings:
      'Untuk menggabungkan setelan senar dengan tangga nada, buka tautan setelan senar. Sisipkan `&scale=` diikuti ID tangga nada sebelum `#fretboard`. Gunakan `&hand=left` untuk pemain kidal atau `&labels=degrees` untuk menampilkan tingkat. Ganti bagian akhir tautan dengan `#pdf-export` untuk membuka opsi PDF.',
    custom: 'Rumus pentatonik khusus dengan nada dasar A',
  },
  ru: {
    summary:
      'Tukany — бесплатное приложение с открытым исходным кодом для поиска гамм на гитаре и бас-гитаре. Автор — Lucas Marques. Слушайте ноты, играйте под аккомпанемент и скачивайте схемы в PDF без регистрации.',
    coverage: `Изучайте гаммы, лады и арпеджио в 12 тональностях. Доступно ${SCALES.length} вариантов для гитар с 6 или 7 струнами и бас-гитар с 4, 5 или 6 струнами. Выберите один из ${TUNINGS.length} готовых строев или задайте свой. Гриф можно развернуть для левши.`,
    usage:
      'Таблицы можно читать без JavaScript. Интерактивный гриф, воспроизведение звука и создание PDF работают в браузере. Поделитесь ссылкой на упражнение, чтобы открыть те же настройки.',
    pages: 'Интерактивные страницы',
    links: 'Ссылки на упражнения',
    keys: 'Изначально схемы построены от ноты до. Для ля, си-бемоля или фа-диеза замените `key=C` на `key=A`, `key=Bb` или `key=F%23` соответственно.',
    settings:
      'Чтобы совместить строй и гамму, возьмите ссылку на строй. Перед `#fretboard` добавьте `&scale=` и идентификатор гаммы. Параметр `&hand=left` включает гриф для левши, а `&labels=degrees` показывает ступени. Замените в конце ссылки `#fretboard` на `#pdf-export`, чтобы открыть настройки PDF.',
    custom: 'Своя формула пентатоники от ля',
  },
};

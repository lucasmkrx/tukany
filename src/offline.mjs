// SPDX-License-Identifier: MPL-2.0

const labels = {
  en: {
    title: 'Offline practice',
    preparing: 'Saving the explorer for offline use…',
    update: 'Close all Tukany tabs and reopen the app to finish the offline update.',
    ready: 'The fretboard, staff and reference charts are ready offline.',
    unavailable: 'This browser couldn’t save the explorer for offline use.',
    install: 'Install Tukany',
    menu: 'To install, choose Install or Add to Home Screen in your browser’s menu if available.',
    download: 'Save all backing sounds · up to 57 MB',
    cancel: 'Cancel download',
    progress: 'Backing sounds saved',
    complete: 'All backing sounds are available offline.',
    failed:
      'Download interrupted. Check your connection and storage space, then try again.',
    blocked: 'Allow site storage to save the backing sounds.',
    offline: 'Reconnect to download more sounds.',
  },
  pt: {
    title: 'Prática offline',
    preparing: 'Salvando o explorador para uso offline…',
    update:
      'Feche todas as abas do Tukany e abra o app novamente para concluir a atualização offline.',
    ready: 'O braço, a pauta e as tabelas de referência estão disponíveis offline.',
    unavailable: 'Este navegador não conseguiu salvar o explorador para uso offline.',
    install: 'Instalar Tukany',
    menu: 'Para instalar, escolha Instalar ou Adicionar à tela de início no menu do navegador, se disponível.',
    download: 'Salvar todos os sons da banda · até 57 MB',
    cancel: 'Cancelar download',
    progress: 'Sons da banda salvos',
    complete: 'Todos os sons da banda estão disponíveis offline.',
    failed:
      'Download interrompido. Confira a conexão e o espaço disponível e tente novamente.',
    blocked: 'Permita que o site armazene dados para salvar os sons da banda.',
    offline: 'Reconecte-se para baixar mais sons.',
  },
  es: {
    title: 'Práctica sin conexión',
    preparing: 'Guardando el explorador para usarlo sin conexión…',
    update:
      'Cierra todas las pestañas de Tukany y vuelve a abrir la aplicación para terminar la actualización sin conexión.',
    ready:
      'El diapasón, el pentagrama y las tablas de referencia están disponibles sin conexión.',
    unavailable: 'El navegador no pudo guardar el explorador para usarlo sin conexión.',
    install: 'Instalar Tukany',
    menu: 'Para instalar, elige Instalar o Añadir a la pantalla de inicio en el menú de tu navegador si está disponible.',
    download: 'Guardar todos los sonidos de la banda · hasta 57 MB',
    cancel: 'Cancelar descarga',
    progress: 'Sonidos de la banda guardados',
    complete: 'Todos los sonidos de la banda están disponibles sin conexión.',
    failed:
      'Se interrumpió la descarga. Comprueba la conexión y el espacio disponible e inténtalo de nuevo.',
    blocked: 'Permite que el sitio almacene datos para guardar los sonidos de la banda.',
    offline: 'Vuelve a conectarte para descargar más sonidos.',
  },
  it: {
    title: 'Esercitati offline',
    preparing: 'Salvataggio per l’uso offline…',
    update:
      'Chiudi tutte le schede di Tukany e riapri l’app per completare l’aggiornamento offline.',
    ready:
      'La tastiera, il pentagramma e le tabelle di riferimento sono disponibili offline.',
    unavailable: 'Il browser non è riuscito a salvare l’app per l’uso offline.',
    install: 'Installa Tukany',
    menu: 'Per installare, scegli Installa o Aggiungi alla schermata Home dal menu del browser, se disponibile.',
    download: 'Salva tutti i suoni della band · fino a 57 MB',
    cancel: 'Annulla download',
    progress: 'Suoni della band salvati',
    complete: 'Tutti i suoni della band sono disponibili offline.',
    failed:
      'Download interrotto. Verifica la connessione e lo spazio disponibile e riprova.',
    blocked: 'Consenti al sito di memorizzare dati per salvare i suoni della band.',
    offline: 'Riconnettiti per scaricare altri suoni.',
  },
  fr: {
    title: 'Pratique hors ligne',
    preparing: 'Enregistrement de l’application pour une utilisation hors ligne…',
    update:
      'Fermez tous les onglets Tukany et rouvrez l’application pour terminer la mise à jour hors ligne.',
    ready:
      'Le manche, la portée et les tableaux de référence sont disponibles hors ligne.',
    unavailable:
      'Le navigateur n’a pas pu enregistrer l’application pour une utilisation hors ligne.',
    install: 'Installer Tukany',
    menu: 'Pour installer l’application, choisissez Installer ou Ajouter à l’écran d’accueil dans le menu du navigateur si cette option est disponible.',
    download: 'Enregistrer tous les sons du groupe · jusqu’à 57 Mo',
    cancel: 'Annuler le téléchargement',
    progress: 'Sons du groupe enregistrés',
    complete: 'Tous les sons du groupe sont disponibles hors ligne.',
    failed:
      'Téléchargement interrompu. Vérifiez la connexion et l’espace disponible, puis réessayez.',
    blocked:
      'Autorisez le site à stocker des données pour enregistrer les sons du groupe.',
    offline: 'Reconnectez-vous pour télécharger d’autres sons.',
  },
  de: {
    title: 'Offline üben',
    preparing: 'Tukany wird für die Offline-Nutzung gespeichert…',
    update:
      'Schließe alle Tukany-Tabs und öffne die App erneut, um das Offline-Update abzuschließen.',
    ready: 'Griffbrett, Notensystem und Übersichtstabellen sind offline verfügbar.',
    unavailable: 'Der Browser konnte Tukany nicht für die Offline-Nutzung speichern.',
    install: 'Tukany installieren',
    menu: 'Wähle zum Installieren im Browsermenü „Installieren“ oder „Zum Home-Bildschirm“, sofern verfügbar.',
    download: 'Alle Bandklänge speichern · bis zu 57 MB',
    cancel: 'Download abbrechen',
    progress: 'Gespeicherte Bandklänge',
    complete: 'Alle Bandklänge sind offline verfügbar.',
    failed:
      'Download unterbrochen. Prüfe die Verbindung und den freien Speicher und versuche es erneut.',
    blocked: 'Erlaube das Speichern von Websitedaten, um die Bandklänge zu sichern.',
    offline: 'Stelle eine Verbindung her, um weitere Klänge herunterzuladen.',
  },
  ja: {
    title: 'オフライン練習',
    preparing: 'オフラインで使えるように保存しています…',
    update: '更新を完了するには、Tukany のタブをすべて閉じてアプリを開き直してください。',
    ready: '指板、五線譜、一覧表をオフラインで使えます。',
    unavailable: 'このブラウザではオフライン用に保存できませんでした。',
    install: 'Tukany をインストール',
    menu: 'ブラウザのメニューに「インストール」または「ホーム画面に追加」があれば選択してください。',
    download: '伴奏用の音源をすべて保存 · 最大57 MB',
    cancel: 'ダウンロードをキャンセル',
    progress: '保存済みの伴奏用音源',
    complete: 'すべての伴奏用音源をオフラインで使えます。',
    failed:
      'ダウンロードが中断されました。ネット接続と空き容量を確認し、もう一度お試しください。',
    blocked: '伴奏用音源を保存するには、このサイトのデータ保存を許可してください。',
    offline: '音源を追加するにはインターネットに再接続してください。',
  },
  zh: {
    title: '离线练习',
    preparing: '正在保存，以便离线使用…',
    update: '请关闭所有 Tukany 标签页并重新打开应用，完成离线更新。',
    ready: '指板、五线谱和参考表已可离线使用。',
    unavailable: '此浏览器无法保存离线版本。',
    install: '安装 Tukany',
    menu: '如果浏览器菜单中有“安装”或“添加到主屏幕”，请选择相应选项。',
    download: '保存所有伴奏音色 · 最多 57 MB',
    cancel: '取消下载',
    progress: '已保存的伴奏音色',
    complete: '所有伴奏音色均可离线使用。',
    failed: '下载中断。请检查网络连接和可用存储空间后重试。',
    blocked: '请允许此网站存储数据，以便保存伴奏音色。',
    offline: '请重新联网以下载更多音色。',
  },
  ko: {
    title: '오프라인 연습',
    preparing: '오프라인에서 사용할 수 있도록 저장하는 중…',
    update: '오프라인 업데이트를 마치려면 Tukany 탭을 모두 닫고 앱을 다시 여세요.',
    ready: '지판, 오선보, 참고표를 오프라인에서 사용할 수 있습니다.',
    unavailable: '이 브라우저에서 오프라인용으로 저장하지 못했습니다.',
    install: 'Tukany 설치',
    menu: '브라우저 메뉴에서 ‘설치’ 또는 ‘홈 화면에 추가’가 보이면 선택하세요.',
    download: '반주 음원 모두 저장 · 최대 57 MB',
    cancel: '다운로드 취소',
    progress: '저장한 반주 음원',
    complete: '모든 반주 음원을 오프라인에서 사용할 수 있습니다.',
    failed:
      '다운로드가 중단되었습니다. 인터넷 연결과 저장 공간을 확인한 후 다시 시도하세요.',
    blocked: '반주 음원을 저장하려면 사이트 데이터 저장을 허용하세요.',
    offline: '음원을 더 다운로드하려면 인터넷에 다시 연결하세요.',
  },
  id: {
    title: 'Latihan luring',
    preparing: 'Menyimpan penjelajah untuk penggunaan luring…',
    update:
      'Tutup semua tab Tukany dan buka kembali aplikasi untuk menyelesaikan pembaruan luring.',
    ready: 'Fretboard, paranada, dan tabel referensi siap digunakan secara luring.',
    unavailable: 'Peramban ini gagal menyimpan penjelajah untuk penggunaan luring.',
    install: 'Pasang Tukany',
    menu: 'Jika tersedia, pilih Pasang atau Tambahkan ke Layar Utama di menu peramban.',
    download: 'Simpan semua suara pengiring · hingga 57 MB',
    cancel: 'Batalkan unduhan',
    progress: 'Suara pengiring tersimpan',
    complete: 'Semua suara pengiring tersedia secara luring.',
    failed: 'Unduhan terputus. Periksa koneksi dan ruang penyimpanan, lalu coba lagi.',
    blocked: 'Izinkan situs menyimpan data untuk menyimpan suara pengiring.',
    offline: 'Sambungkan lagi ke internet untuk mengunduh suara lainnya.',
  },
  ru: {
    title: 'Занятия без интернета',
    preparing: 'Сохраняем приложение для работы без интернета…',
    update:
      'Закройте все вкладки Tukany и снова откройте приложение, чтобы завершить обновление.',
    ready: 'Гриф, нотный стан и справочные таблицы доступны без интернета.',
    unavailable: 'Браузеру не удалось сохранить приложение для работы без интернета.',
    install: 'Установить Tukany',
    menu: 'Выберите «Установить» или «Добавить на главный экран» в меню браузера, если такой пункт есть.',
    download: 'Сохранить все звуки аккомпанемента · до 57 МБ',
    cancel: 'Отменить загрузку',
    progress: 'Сохранено звуков аккомпанемента',
    complete: 'Все звуки аккомпанемента доступны без интернета.',
    failed:
      'Загрузка прервана. Проверьте подключение и свободное место, затем повторите попытку.',
    blocked: 'Разрешите сайту хранить данные, чтобы сохранить звуки аккомпанемента.',
    offline: 'Подключитесь к интернету, чтобы загрузить другие звуки.',
  },
};

// Register from the deployment root, including when visiting a language subpath.
async function register() {
  const worker = new URL('../service-worker.js', import.meta.url);
  const service = navigator.serviceWorker;
  const registration = navigator.onLine
    ? await service.register(worker, { updateViaCache: 'none' })
    : await service.getRegistration();
  // Registration can resolve with the old worker before the browser checks for
  // updates. A new versioned module without a cache entry needs that check now.
  if (
    navigator.onLine &&
    registration?.active &&
    !registration.installing &&
    !registration.waiting &&
    !(await caches.match(import.meta.url))
  ) {
    await registration.update();
  }
  const target =
    registration?.installing ?? registration?.waiting ?? registration?.active;
  if (!target || target.scriptURL !== worker.href) throw new Error('No service worker');
  // An old worker can serve fresh online HTML before the new release has
  // finished installing. Its offline pages and PDF tools still belong to the old build.
  const state = await new Promise((resolve, reject) => {
    const check = () => {
      if (target.state === 'activated') resolve('ready');
      else if (target.state === 'installed' && registration.active) resolve('update');
      else if (target.state === 'redundant') reject(new Error('Installation failed'));
      else return;
      target.removeEventListener('statechange', check);
    };
    target.addEventListener('statechange', check);
    check();
  });
  if (!(await caches.match(import.meta.url))) throw new Error('Missing offline build');
  return state;
}

export function enableOffline() {
  const root = document.getElementById('offline-tools');
  root.innerHTML = `<details>
    <summary></summary>
    <p id="offline-state" role="status"></p>
    <p id="offline-menu"></p>
    <div class="offline-actions">
      <button type="button" id="offline-install" hidden></button>
      <button type="button" id="offline-download" hidden></button>
      <progress id="offline-progress" hidden></progress>
      <span id="offline-count"></span>
    </div>
    <p id="offline-status" role="status"></p>
  </details>`;
  const details = root.querySelector('details');
  const el = (name) => root.querySelector('#offline-' + name);
  const progress = el('progress');
  const install = el('install');
  const download = el('download');
  let lang = 'en';
  let state = 'preparing';
  let installed =
    matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let nativeInstall = typeof navigator.install === 'function' && window.top === window;
  let prompt, library, controller, error;

  function render() {
    const t = labels[lang];
    root.querySelector('summary').textContent = t.title;
    el('state').textContent = t[state];
    install.textContent = t.install;
    install.hidden = installed || !(nativeInstall || prompt);
    el('menu').textContent = installed || !install.hidden ? '' : t.menu;
    const done = library && library.stored === library.total;
    const offline = !navigator.onLine && !controller;
    download.textContent = controller ? t.cancel : t.download;
    download.hidden = !library || (done && !controller);
    download.disabled = offline;
    progress.setAttribute('aria-label', t.progress);
    progress.hidden = !controller;
    if (library) {
      progress.max = library.total;
      progress.value = library.stored;
      el('count').textContent = done
        ? ''
        : `${t.progress} · ${library.stored} / ${library.total}`;
    }
    el('status').textContent = done ? t.complete : offline ? t.offline : t[error] || '';
  }

  async function prepare() {
    try {
      state = await register();
    } catch {
      state = 'unavailable';
    }
    render();
  }
  if (document.readyState === 'complete') prepare();
  else window.addEventListener('load', prepare, { once: true });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    prompt = event;
    render();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    render();
  });
  install.addEventListener('click', async () => {
    install.disabled = true;
    try {
      if (nativeInstall) {
        await navigator.install();
        installed = true;
      } else {
        installed = (await prompt.prompt()).outcome === 'accepted';
      }
    } catch (error) {
      if (error.name !== 'AbortError') nativeInstall = false;
    } finally {
      prompt = null;
      install.disabled = false;
      render();
    }
  });

  async function checkLibrary() {
    if (!details.open || controller) return;
    try {
      const { libraryStatus } = await import('./backing-band.mjs');
      const status = await libraryStatus();
      if (controller) return;
      library = status;
      error = null;
    } catch {
      library = null;
      error = 'blocked';
    }
    render();
  }
  details.addEventListener('toggle', checkLibrary);
  window.addEventListener('offline', () => {
    controller?.abort();
    render();
  });
  window.addEventListener('online', () => {
    if (state === 'unavailable') prepare();
    checkLibrary();
    render();
  });
  download.addEventListener('click', async () => {
    if (controller) {
      controller.abort();
      return;
    }
    controller = new AbortController();
    const { signal } = controller;
    error = null;
    render();
    const onProgress = (status) => {
      if (signal.aborted) return;
      library = status;
      progress.max = status.total;
      progress.value = status.stored;
      el('count').textContent =
        `${labels[lang].progress} · ${status.stored} / ${status.total}`;
    };
    try {
      const { downloadLibrary } = await import('./backing-band.mjs');
      library = await downloadLibrary({ onProgress, signal });
    } catch {
      if (!signal.aborted) error = 'failed';
    } finally {
      controller = null;
      render();
    }
  });

  return (next) => {
    lang = next;
    render();
  };
}

// SPDX-License-Identifier: MPL-2.0

import { copy } from './i18n.mjs';
import { currentPracticeParams, readPracticeLink } from './practice-link.mjs';
import { selection, rootName } from './music.mjs';
import { scaleName } from './workspace.mjs';
import { explorerPath } from './site.mjs';
import { tuningName } from './locales.mjs';
import { practicePatterns } from './patterns.mjs';

export const practiceCopy = {
  en: {
    copy: 'Copy practice link',
    copied: 'Practice link copied',
    manual: 'Select and copy this practice link',
    favorites: 'Favorites',
    save: 'Save this setup',
    saved: 'Saved on this device',
    remove: 'Remove',
    removed: 'Favorite removed',
    unavailable: 'This browser can’t save favorites. Copy a practice link instead.',
    close: 'Close',
    collapse: 'Collapse',
    expand: 'Expand',
    loading: 'Loading PDF tools…',
  },
  pt: {
    copy: 'Copiar link de prática',
    copied: 'Link de prática copiado',
    manual: 'Selecione e copie o link de prática',
    favorites: 'Favoritos',
    save: 'Salvar esta configuração',
    saved: 'Salvo neste dispositivo',
    remove: 'Remover',
    removed: 'Favorito removido',
    unavailable: 'Este navegador não pode salvar favoritos. Copie o link de prática.',
    close: 'Fechar',
    collapse: 'Recolher',
    expand: 'Expandir',
    loading: 'Carregando ferramentas de PDF…',
  },
  es: {
    copy: 'Copiar enlace de práctica',
    copied: 'Enlace de práctica copiado',
    manual: 'Selecciona y copia el enlace de práctica',
    favorites: 'Favoritos',
    save: 'Guardar esta configuración',
    saved: 'Guardado en este dispositivo',
    remove: 'Eliminar',
    removed: 'Favorito eliminado',
    unavailable:
      'Este navegador no puede guardar favoritos. Copia el enlace de práctica.',
    close: 'Cerrar',
    collapse: 'Contraer',
    expand: 'Expandir',
    loading: 'Cargando herramientas de PDF…',
  },
  fr: {
    copy: 'Copier le lien de travail',
    copied: 'Lien de travail copié',
    manual: 'Sélectionnez et copiez le lien de travail',
    favorites: 'Favoris',
    save: 'Enregistrer ces réglages',
    saved: 'Enregistré sur cet appareil',
    remove: 'Supprimer',
    removed: 'Favori supprimé',
    unavailable:
      'Ce navigateur ne peut pas enregistrer les favoris. Copiez le lien de travail.',
    close: 'Fermer',
    collapse: 'Réduire',
    expand: 'Développer',
    loading: 'Chargement des outils PDF…',
  },
  it: {
    copy: 'Copia il link di studio',
    copied: 'Link di studio copiato',
    manual: 'Seleziona e copia il link di studio',
    favorites: 'Preferiti',
    save: 'Salva queste impostazioni',
    saved: 'Salvato su questo dispositivo',
    remove: 'Rimuovi',
    removed: 'Preferito rimosso',
    unavailable: 'Il browser non può salvare i preferiti. Copia il link di studio.',
    close: 'Chiudi',
    collapse: 'Comprimi',
    expand: 'Espandi',
    loading: 'Caricamento degli strumenti PDF…',
  },
  de: {
    copy: 'Übungslink kopieren',
    copied: 'Übungslink kopiert',
    manual: 'Übungslink auswählen und kopieren',
    favorites: 'Favoriten',
    save: 'Diese Einstellungen speichern',
    saved: 'Auf diesem Gerät gespeichert',
    remove: 'Entfernen',
    removed: 'Favorit entfernt',
    unavailable: 'Dieser Browser kann keine Favoriten speichern. Kopiere den Übungslink.',
    close: 'Schließen',
    collapse: 'Einklappen',
    expand: 'Ausklappen',
    loading: 'PDF-Werkzeuge werden geladen…',
  },
  ja: {
    copy: '練習用リンクをコピー',
    copied: '練習用リンクをコピーしました',
    manual: '練習用リンクを選択してコピーしてください',
    favorites: 'お気に入り',
    save: 'この設定を保存',
    saved: 'この端末に保存しました',
    remove: '削除',
    removed: 'お気に入りから削除しました',
    unavailable:
      'このブラウザではお気に入りを保存できません。練習用リンクをコピーしてください。',
    close: '閉じる',
    collapse: '折りたたむ',
    expand: '展開する',
    loading: 'PDF作成ツールを読み込んでいます…',
  },
  zh: {
    copy: '复制练习链接',
    copied: '已复制练习链接',
    manual: '请选择并复制此练习链接',
    favorites: '收藏夹',
    save: '收藏此设置',
    saved: '已保存到此设备',
    remove: '移除',
    removed: '已从收藏夹移除',
    unavailable: '此浏览器无法保存收藏。请复制练习链接。',
    close: '关闭',
    collapse: '收起',
    expand: '展开',
    loading: '正在加载 PDF 工具…',
  },
  ko: {
    copy: '연습 링크 복사',
    copied: '연습 링크를 복사했습니다',
    manual: '이 연습 링크를 선택하여 복사하세요',
    favorites: '즐겨찾기',
    save: '이 설정 저장',
    saved: '이 기기에 저장했습니다',
    remove: '삭제',
    removed: '즐겨찾기에서 삭제했습니다',
    unavailable:
      '이 브라우저에서는 즐겨찾기를 저장할 수 없습니다. 연습 링크를 복사하세요.',
    close: '닫기',
    collapse: '접기',
    expand: '펼치기',
    loading: 'PDF 도구를 불러오는 중…',
  },
  id: {
    copy: 'Salin tautan latihan',
    copied: 'Tautan latihan disalin',
    manual: 'Pilih dan salin tautan latihan ini',
    favorites: 'Favorit',
    save: 'Simpan pengaturan ini',
    saved: 'Disimpan di perangkat ini',
    remove: 'Hapus',
    removed: 'Dihapus dari favorit',
    unavailable:
      'Peramban ini tidak dapat menyimpan favorit. Salin tautan latihan untuk menyimpannya.',
    close: 'Tutup',
    collapse: 'Ciutkan',
    expand: 'Perluas',
    loading: 'Memuat alat PDF…',
  },
  ru: {
    copy: 'Скопировать ссылку на упражнение',
    copied: 'Ссылка на упражнение скопирована',
    manual: 'Выделите и скопируйте ссылку на упражнение',
    favorites: 'Избранное',
    save: 'Сохранить настройки',
    saved: 'Сохранено на этом устройстве',
    remove: 'Удалить',
    removed: 'Удалено из избранного',
    unavailable:
      'Браузер не поддерживает сохранение избранного. Скопируйте ссылку на упражнение.',
    close: 'Закрыть',
    collapse: 'Свернуть',
    expand: 'Развернуть',
    loading: 'Загрузка инструментов PDF…',
  },
};

const storageKey = 'tukany.favorites.v1';
const el = (name) => document.getElementById(name);
function label(button, text) {
  button.title = text;
  button.setAttribute('aria-label', text);
}

// Store only query parameters. A bookmark can never send the player to another site.
export function practiceLink(root, params) {
  const query = currentPracticeParams(params);
  const { state } = readPracticeLink(query);
  const url = new URL(explorerPath(state.lang), root);
  query.delete('lang');
  url.search = query.toString();
  url.hash = 'fretboard';
  return url.href;
}

function readFavorites() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(items)) {
      const favorites = new Set();
      for (const item of items) {
        if (typeof item !== 'string') continue;
        const query = currentPracticeParams(item);
        if (query.has('key')) favorites.add(query.toString());
      }
      return [...favorites];
    }
  } catch {}
  return [];
}

function describe(element, query, lang) {
  const params = new URLSearchParams(query);
  const { state, range } = readPracticeLink(params);
  const setup = selection(state);
  const t = copy[lang];
  const name = document.createElement('strong');
  const details = document.createElement('span');
  const style = Array.from(el('backing-style').options).find(
    (option) => option.value === params.get('style'),
  );
  const variant = t.backingGrooves[style?.value]?.[Number(params.get('groove')) - 1];
  const pattern =
    range !== 'full' && practicePatterns(state).patterns.find((p) => p.id === range);
  name.textContent = [
    rootName(setup) + ' ' + scaleName(setup.scaleData, lang),
    pattern && t.pattern + ' ' + pattern.number,
  ]
    .filter(Boolean)
    .join(' · ');
  details.textContent = [
    t[state.instrument],
    state.tuning === 'custom' ? state.customTuning : tuningName(setup.tuningData, lang),
    t[state.hand],
    style?.label,
    variant,
    t.backingDynamics[Number(params.get('intensity')) - 1],
    params.has('bpm') && params.get('bpm') + ' BPM',
    Object.hasOwn(t.backingJams, params.get('jam')) && t.backingJams[params.get('jam')],
    !['one', 'two'].includes(params.get('jam')) &&
      params.has('progression') &&
      t.backingProgressionLabel + ' ' + params.get('progression'),
  ]
    .filter(Boolean)
    .join(' · ');
  element.replaceChildren(name, details);
}

export function enablePracticeUI(root, getParams) {
  const dialog = el('favorites'),
    open = el('favorites-open'),
    save = el('favorite-save');
  const list = el('favorites-list'),
    status = el('favorites-status');
  const share = el('copy-practice'),
    fallback = el('manual-link');
  let lang,
    text,
    timer,
    request = 0,
    current;
  const currentQuery = () => getParams().toString();

  function refreshFavorites() {
    const items = readFavorites();
    const saved = items.includes(dialog.open ? current : currentQuery());
    open.classList.toggle('bookmarked', saved);
    if (!dialog.open) return;
    save.textContent = text.save;
    save.hidden = saved;
    el('favorite-current').hidden = saved;
    describe(el('favorite-current'), current, lang);
    list.replaceChildren(
      ...items.map((query, index) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = practiceLink(root, query);
        link.addEventListener('click', () => dialog.close());
        describe(link, query, lang);
        if (query === current) {
          link.setAttribute('aria-current', 'true');
          link.firstElementChild.insertAdjacentText('afterbegin', '✓ ');
        }
        const remove = document.createElement('button');
        remove.className = 'tool-icon';
        label(remove, text.remove + ' · ' + link.firstChild.textContent);
        remove.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
        remove.addEventListener('click', () => {
          if (
            !store(
              readFavorites().filter((value) => value !== query),
              text.removed,
            )
          )
            return;
          (
            list.children[index]?.firstElementChild ??
            list.lastElementChild?.firstElementChild ??
            save
          ).focus();
        });
        item.append(link, remove);
        return item;
      }),
    );
  }
  function store(items, message) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      status.textContent = text.unavailable;
      return false;
    }
    status.textContent = message;
    refreshFavorites();
    return true;
  }
  open.addEventListener('click', () => {
    current = currentQuery();
    status.textContent = '';
    dialog.showModal();
    refreshFavorites();
    (save.hidden ? el('favorites-close') : save).focus();
  });
  el('favorites-close').addEventListener('click', () => dialog.close());
  save.addEventListener('click', () => {
    if (
      store([current, ...readFavorites().filter((item) => item !== current)], text.saved)
    ) {
      list.firstElementChild?.firstElementChild.focus();
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || !event.key) refreshFavorites();
  });
  function clearMessage() {
    ++request;
    clearTimeout(timer);
    el('share-details').hidden = true;
    share.firstElementChild.className = 'fa-solid fa-link';
  }
  share.addEventListener('click', async () => {
    clearMessage();
    const token = request;
    const url = practiceLink(root, getParams());
    try {
      await navigator.clipboard.writeText(url);
      if (token !== request) return;
      share.firstElementChild.className = 'fa-solid fa-check';
      fallback.hidden = true;
      el('share-details').hidden = false;
      el('copy-status').textContent = text.copied;
      timer = setTimeout(clearMessage, 2600);
    } catch {
      if (token !== request) return;
      fallback.value = url;
      fallback.hidden = false;
      el('share-details').hidden = false;
      el('copy-status').textContent = text.manual;
      fallback.focus();
      fallback.select();
    }
  });
  fallback.addEventListener('click', () => fallback.select());
  el('copy-close').addEventListener('click', () => {
    clearMessage();
    share.focus();
  });

  function toggle(button, caption, sections) {
    function render() {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      label(
        button,
        (expanded ? text.collapse : text.expand) + ' · ' + caption.textContent.trim(),
      );
      for (const section of sections) el(section).hidden = !expanded;
      if (button.id === 'scale-collapse') el('collapsed-scale').hidden = expanded;
    }
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      render();
    });
    return render;
  }
  const picker = toggle(el('scale-collapse'), el('scale-heading'), [
    'root-picker',
    'scale-catalog',
  ]);
  const band = toggle(el('backing-collapse'), el('backing-heading'), [
    'backing-options',
    'backing-switches',
    'backing-chart',
  ]);
  return function refresh(language) {
    lang = language;
    text = practiceCopy[lang];
    label(share, text.copy);
    label(open, text.favorites);
    label(el('copy-close'), text.close);
    label(el('favorites-close'), text.close);
    el('favorites-heading').textContent = text.favorites;
    fallback.setAttribute('aria-label', text.manual);
    el('collapsed-scale').textContent = el('fretboard-heading').textContent;
    picker();
    band();
    clearMessage();
    refreshFavorites();
  };
}

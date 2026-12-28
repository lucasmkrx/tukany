// SPDX-License-Identifier: MPL-2.0

import { searchScales } from './explorer-catalog.mjs';

const labels = {
  en: {
    hint: 'Search',
    search: 'Search all scales',
    clear: 'Clear search',
    empty: 'No matches. Try a scale name or formula.',
    results: 'Search results',
  },
  pt: {
    hint: 'Buscar',
    search: 'Buscar escalas',
    clear: 'Limpar busca',
    empty: 'Nenhum resultado. Tente o nome ou a fórmula de uma escala.',
    results: 'Resultados da busca',
  },
  es: {
    hint: 'Buscar',
    search: 'Buscar escalas',
    clear: 'Borrar búsqueda',
    empty: 'Sin resultados. Prueba con el nombre o la fórmula de una escala.',
    results: 'Resultados de búsqueda',
  },
  it: {
    hint: 'Cerca',
    search: 'Cerca scale',
    clear: 'Cancella ricerca',
    empty: 'Nessun risultato. Prova con il nome o la formula di una scala.',
    results: 'Risultati della ricerca',
  },
  fr: {
    hint: 'Chercher',
    search: 'Chercher une gamme',
    clear: 'Effacer la recherche',
    empty: 'Aucun résultat. Essayez le nom ou la formule d’une gamme.',
    results: 'Résultats de recherche',
  },
  de: {
    hint: 'Suchen',
    search: 'Tonleiter suchen',
    clear: 'Suche löschen',
    empty: 'Keine Treffer. Suche nach dem Namen oder der Formel einer Tonleiter.',
    results: 'Suchergebnisse',
  },
  ja: {
    hint: '検索',
    search: 'すべてのスケールを検索',
    clear: '検索をクリア',
    empty: '該当する項目がありません。スケール名か度数で検索してください。',
    results: '検索結果',
  },
  zh: {
    hint: '搜索',
    search: '搜索所有音阶',
    clear: '清空搜索',
    empty: '没有匹配结果。请试试音阶名称或音程公式。',
    results: '搜索结果',
  },
  ko: {
    hint: '검색',
    search: '모든 스케일 검색',
    clear: '검색어 지우기',
    empty: '검색 결과가 없습니다. 스케일 이름이나 구성 공식으로 검색해 보세요.',
    results: '검색 결과',
  },
  id: {
    hint: 'Cari',
    search: 'Cari semua tangga nada',
    clear: 'Hapus pencarian',
    empty: 'Tidak ada hasil. Coba nama atau rumus tangga nada.',
    results: 'Hasil pencarian',
  },
  ru: {
    hint: 'Поиск',
    search: 'Поиск по всем гаммам',
    clear: 'Очистить поиск',
    empty: 'Ничего не найдено. Введите название или формулу гаммы.',
    results: 'Результаты поиска',
  },
};

const byId = (id) => document.getElementById(id);

// Search reuses the family picker’s rendered results, including its roving
// tab stop and keyboard navigation. Browsing never changes the active scale.
export function enableExplorerTools({ getState, chooseScale, refreshPicker }) {
  const family = byId('scale-family');
  const results = byId('scale-results');
  family.closest('.family-control').insertAdjacentHTML(
    'afterbegin',
    `<div class="catalog-search">
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <circle cx="8" cy="8" r="5.5"/><path d="m12 12 5.5 5.5"/>
      </svg>
      <input type="search" id="scale-search" aria-controls="scale-results"
        autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"/>
      <button type="button" id="scale-search-clear" hidden>
        <i class="icon fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </div>`,
  );
  results.insertAdjacentHTML(
    'beforebegin',
    '<p role="status" id="scale-search-status" class="sr-only"></p>',
  );
  const field = byId('scale-search');
  const clear = byId('scale-search-clear');
  const status = byId('scale-search-status');
  const query = () => field.value.trim();
  function searchResults() {
    const { lang } = getState();
    const t = labels[lang];
    field.placeholder = t.hint;
    field.title = t.search;
    field.setAttribute('aria-label', t.search);
    clear.setAttribute('aria-label', t.clear);
    clear.hidden = !field.value;
    const matches = query() ? searchScales(query(), lang) : null;
    results.classList.toggle('filtered-scales', Boolean(matches));
    status.classList.toggle('sr-only', matches?.length !== 0);
    status.textContent = !matches
      ? ''
      : matches.length
        ? `${t.results} · ${matches.length}`
        : t.empty;
    return matches;
  }
  function clearSearch() {
    field.value = '';
    refreshPicker();
    field.focus();
  }
  function chooseResult(id) {
    if (!query()) return false;
    field.value = '';
    chooseScale(id);
    results.querySelector('[aria-pressed="true"]')?.focus();
    return true;
  }
  function escape(event) {
    if (event.key !== 'Escape' || event.isComposing || !field.value) return;
    event.preventDefault();
    clearSearch();
  }
  family.addEventListener(
    'change',
    () => {
      field.value = '';
    },
    { capture: true },
  );
  clear.addEventListener('click', clearSearch);
  field.addEventListener('input', () => {
    refreshPicker();
    results.scrollTop = 0;
  });
  results.addEventListener('keydown', escape);
  field.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') return escape(event);
    if (event.key === 'Enter' && query()) {
      event.preventDefault();
      results.querySelector('[data-scale]')?.click();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const buttons = results.querySelectorAll('[data-scale]');
      const index = event.key === 'ArrowDown' ? 0 : buttons.length - 1;
      buttons[index]?.focus();
    }
  });
  return { searchResults, chooseResult };
}

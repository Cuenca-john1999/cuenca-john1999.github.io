(() => {
    'use strict';
    const section = document.querySelector('[data-market-filters]')?.closest('section');
    if (!section) return;
    const filters = section.querySelector('[data-market-filters]');
    const search = section.querySelector('[data-market-search]');
    const area = section.querySelector('[data-market-area]');
    const level = section.querySelector('[data-market-level]');
    const topic = section.querySelector('[data-market-topic]');
    const route = section.querySelector('[data-market-route]');
    const reset = section.querySelector('[data-market-reset]');
    const count = section.querySelector('[data-market-count]');
    const empty = section.querySelector('[data-market-empty]');
    const selectFilters = new Map([
        ['focus', route], ['area', area], ['topic', topic], ['level', level]
    ]);
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const entries = Array.from(section.querySelectorAll('[data-market-skill]'), node => ({node, text:normalize(node.textContent+' '+node.dataset.level)}));
    search.maxLength = 120;

    function restoreFilters() {
        const params = new URLSearchParams(location.search);
        search.value = (params.get('q') || '').slice(0, search.maxLength);
        for (const [key, select] of selectFilters) {
            const value = params.get(key) || '';
            select.value = Array.from(select.options).some(option => option.value === value) ? value : '';
        }
    }

    function saveFilters() {
        const url = new URL(location.href);
        const values = new Map([['q', search.value], ...Array.from(selectFilters, ([key, select]) => [key, select.value])]);
        for (const [key, value] of values) {
            if (value) url.searchParams.set(key, value);
            else url.searchParams.delete(key);
        }
        // Keep the current locale, unrelated parameters and fragment, without adding history entries while typing.
        if (url.href !== location.href) history.replaceState(history.state, '', url.href);
    }

    function render() {
        const words = normalize(search.value).split(/\s+/).filter(Boolean);
        let visible = 0;
        for (const {node,text} of entries) {
            const match = (!area.value || area.value === node.dataset.area) &&
                (!level.value || level.value === node.dataset.level) &&
                (!topic.value || topic.value === node.dataset.topic) &&
                (!route.value || node.dataset.routes.split(' ').includes(route.value)) &&
                words.every(word => text.includes(word));
            node.hidden = !match;
            if (match) visible++;
        }
        count.textContent = ({en:visible+' of '+entries.length+' skills',es:visible+' de '+entries.length+' competencias',de:visible+' von '+entries.length+' Fachkompetenzen'}[document.documentElement.lang.slice(0,2)] || String(visible));
        empty.hidden = visible !== 0;
    }
    function updateFilters() {
        render();
        saveFilters();
    }
    search.addEventListener('input', updateFilters);
    for (const select of selectFilters.values()) select.addEventListener('change', updateFilters);
    reset.addEventListener('click', () => {
        search.value = '';
        for (const select of selectFilters.values()) select.value = '';
        updateFilters();
        search.focus();
    });
    window.addEventListener('popstate', () => {restoreFilters(); render();});
    restoreFilters();
    filters.hidden=false;
    render();
})();

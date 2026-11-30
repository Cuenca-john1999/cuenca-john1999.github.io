/** Fixed dark appearance for the entire professional portfolio.
 * Retain the public Theme interface for existing callers, without a light mode.
 * Saved legacy preferences and system colour scheme cannot override the design.
 */
const Theme = (() => {
    function applyDark() {
        const root = document.documentElement;
        root.dataset.theme = 'dark';
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
        return 'dark';
    }
    return Object.freeze({ init: applyDark, set: applyDark, toggle: applyDark, get: () => 'dark' });
})();
window.Theme = Theme;
Theme.init();

/**
 * LANGUAGE.JS - Sistema de Internacionalización (i18n)
 * 
 * Módulo responsable de gestionar cambio de idioma.
 * 
 * Características:
 * - Soporta múltiples idiomas (es, en, de)
 * - Cambio de idioma sin recargar la página
 * - Guarda preferencia en localStorage
 * - Detecta idioma del navegador
 * - Permite compartir el idioma mediante ?lang=en|de|es
 * - Traduce elementos del DOM usando data-i18n y atributos accesibles
 * 
 * Interfaz pública:
 * - Language.init() - Inicializar el módulo
 * - Language.set(lang) - Cambiar idioma
 * - Language.get() - Obtener idioma actual
 * - Language.translate(key) - Obtener traducción
 * 
 * Uso en HTML:
 * <h1 data-i18n="hero.title">Título por defecto</h1>
 * 
 * Al cambiar idioma, se actualiza automáticamente el contenido.
 * 
 */

const Language = (() => {
    const STORAGE_KEY = 'portfolio-language';
    const URL_LANGUAGE_PARAM = 'lang';
    const TRANSLATION_VERSION = '20261203-competency-presentation';
    const DEFAULT_LANGUAGE = 'en';
    const AVAILABLE_LANGUAGES = ['en', 'de', 'es'];
    const LOCALIZED_LANGUAGE = document.documentElement.dataset.localizedLanguage?.slice(0, 2).toLowerCase() || null;
    const SITE_ROOT = document.documentElement.dataset.siteRoot || '';
    const LANGUAGE_ROUTE = document.documentElement.dataset.languageRoute || '';
    const CV_BY_LANGUAGE = {
        en: 'assets/documents/reviewed/en/Jhon-M-Cuenca_CV_General-Laboratory_EN.pdf',
        de: 'assets/documents/reviewed/de/Jhon-M-Cuenca_CV_Labor-Allgemein_DE.pdf',
        es: 'assets/documents/reviewed/es/Jhon-M-Cuenca_CV_Perfil-General_ES.pdf'
    };
    const FINAL_PROJECT_BY_LANGUAGE = {
        en: 'assets/documents/bacteriophage-therapy-final-project_EN.pdf',
        de: 'assets/documents/bacteriophage-therapy-final-project_DE.pdf',
        es: 'assets/documents/bacteriophage-therapy-final-project_ES.pdf'
    };
    const DEFENSE_BY_LANGUAGE = {
        en: 'assets/documents/bacteriophage-therapy-defense_EN.pdf',
        de: 'assets/documents/bacteriophage-therapy-defense_DE.pdf',
        es: 'assets/documents/bacteriophage-therapy-defense_ES.pdf'
    };
    const TRANSLATABLE_ATTRIBUTES = {
        i18nAriaLabel: 'aria-label',
        i18nTitle: 'title',
        i18nAlt: 'alt'
    };
    
    let currentLanguage = DEFAULT_LANGUAGE;
    let translations = {};

    function getSiteRootUrl() {
        return new URL(SITE_ROOT || './', window.location.href);
    }

    function resolveSitePath(path) {
        return `${SITE_ROOT}${path}`;
    }

    function getProfileUrl(language) {
        const root = getSiteRootUrl();
        return language === DEFAULT_LANGUAGE ? root : new URL(`${language}/`, root);
    }

    function getWorkbenchUrl(language) {
        const root = getSiteRootUrl();
        return language === DEFAULT_LANGUAGE
            ? new URL('workbench/', root)
            : new URL(`${language}/workbench/`, root);
    }

    /**
     * Comprobar que el idioma existe
     */
    function isSupportedLanguage(language) {
        return AVAILABLE_LANGUAGES.includes(language);
    }

    /**
     * Leer idioma explícito de la URL para enlaces compartibles
     */
    function getUrlLanguage() {
        try {
            const urlLanguage = new URL(window.location.href).searchParams.get(URL_LANGUAGE_PARAM);
            const normalizedLanguage = urlLanguage?.slice(0, 2).toLowerCase();
            return isSupportedLanguage(normalizedLanguage) ? normalizedLanguage : null;
        } catch (error) {
            console.warn('[LANGUAGE] No se pudo leer el idioma de la URL', error);
            return null;
        }
    }

    /**
     * Leer preferencia guardada sin romper navegadores con storage bloqueado
     */
    function getSavedLanguage() {
        try {
            const savedLanguage = window.localStorage.getItem(STORAGE_KEY);
            return isSupportedLanguage(savedLanguage) ? savedLanguage : null;
        } catch (error) {
            console.warn('[LANGUAGE] No se pudo leer localStorage', error);
            return null;
        }
    }
    
    /**
     * Cargar traducciones desde data/translations/*.json
     */
    async function loadTranslations(language = currentLanguage) {
        if (translations[language]) {
            return translations[language];
        }

        try {
            const response = await fetch(resolveSitePath(`data/translations/${language}.json?v=${TRANSLATION_VERSION}`));

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            translations[language] = await response.json();
            console.log(`[LANGUAGE] Traducciones cargadas: ${language}`);
        } catch (error) {
            console.warn(`[LANGUAGE] No se pudieron cargar traducciones para: ${language}`, error);
            return null;
        }

        return translations[language];
    }
    
    /**
     * Obtener idioma del navegador
     */
    function getBrowserLanguage() {
        const browserLanguage = (window.navigator.language || DEFAULT_LANGUAGE).slice(0, 2).toLowerCase();
        return isSupportedLanguage(browserLanguage) ? browserLanguage : DEFAULT_LANGUAGE;
    }

    /**
     * Obtener idioma inicial. La URL explícita tiene prioridad sobre preferencias locales.
     */
    function getInitialLanguage() {
        if (isSupportedLanguage(LOCALIZED_LANGUAGE)) {
            return LOCALIZED_LANGUAGE;
        }

        // The canonical professional profile is the international market.
        // Only auxiliary pages use the stored or browser language.
        if (LANGUAGE_ROUTE === 'profile') return DEFAULT_LANGUAGE;

        const urlLanguage = getUrlLanguage();
        const savedLanguage = getSavedLanguage();
        const documentLanguage = document.documentElement.lang.slice(0, 2).toLowerCase();
        const supportedDocumentLanguage = isSupportedLanguage(documentLanguage) ? documentLanguage : null;
        const hasTranslatableContent = Boolean(document.querySelector('[data-i18n], [data-i18n-html], [data-i18n-aria-label], [data-i18n-title], [data-i18n-alt]'));

        if (hasTranslatableContent) {
            return urlLanguage || savedLanguage || getBrowserLanguage();
        }

        return urlLanguage || supportedDocumentLanguage || savedLanguage || getBrowserLanguage();
    }

    /**
     * Guardar preferencia del usuario
     */
    function saveLanguagePreference(language) {
        try {
            window.localStorage.setItem(STORAGE_KEY, language);
        } catch (error) {
            console.warn('[LANGUAGE] No se pudo guardar localStorage', error);
        }
    }

    /**
     * Mantener el idioma activo en la URL sin recargar ni perder el hash.
     */
    function syncLanguageInUrl(language) {
        if (LANGUAGE_ROUTE === 'profile' || isSupportedLanguage(LOCALIZED_LANGUAGE)) return;

        try {
            const url = new URL(window.location.href);
            url.searchParams.set(URL_LANGUAGE_PARAM, language);
            window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
        } catch (error) {
            console.warn('[LANGUAGE] No se pudo sincronizar el idioma en la URL', error);
        }
    }
    
    /**
     * Traducir elemento del DOM
     */
    function translateElement(element) {
        const textKey = element.dataset.i18n || element.dataset.i18nHtml;

        if (textKey) {
            const value = getTranslationValue(textKey);

            if (value !== null) {
                if (element.dataset.i18nHtml) {
                    element.innerHTML = value;
                } else {
                    element.textContent = value;
                }
            }
        }

        Object.entries(TRANSLATABLE_ATTRIBUTES).forEach(([datasetKey, attributeName]) => {
            const attributeKey = element.dataset[datasetKey];

            if (!attributeKey) {
                return;
            }

            const attributeValue = getTranslationValue(attributeKey);

            if (attributeValue !== null) {
                element.setAttribute(attributeName, attributeValue);
            }
        });
    }

    /**
     * Obtener una traducción disponible por ruta, por ejemplo common.theme
     */
    function getTranslationValue(key) {
        const dictionary = translations[currentLanguage] || {};
        const value = key.split('.').reduce((result, pathPart) => {
            if (result && typeof result === 'object') {
                return result[pathPart];
            }

            return undefined;
        }, dictionary);

        return typeof value === 'string' ? value : null;
    }

    /**
     * Obtener traducción con un fallback explícito para contenido dinámico
     */
    function translateKey(key, fallback = '') {
        return getTranslationValue(key) ?? fallback;
    }
    
    /**
     * Traducir todos los elementos de la página
     */
    function translatePage() {
        document.querySelectorAll('[data-i18n], [data-i18n-html], [data-i18n-aria-label], [data-i18n-title], [data-i18n-alt]').forEach(translateElement);
        console.log(`[LANGUAGE] Traduciendo página a: ${currentLanguage}`);
    }

    /**
     * Sincronizar enlaces de CV con el idioma activo
     */
    function updateCvLinks() {
        const cvPath = CV_BY_LANGUAGE[currentLanguage] || CV_BY_LANGUAGE[DEFAULT_LANGUAGE];

        document.querySelectorAll('[data-cv-link]').forEach((link) => {
            link.setAttribute('href', resolveSitePath(cvPath));
        });
    }

    /**
     * Sincronizar el trabajo final con el idioma activo. El original académico es ES.
     */
    function updateFinalProjectLinks() {
        const projectPath = FINAL_PROJECT_BY_LANGUAGE[currentLanguage] || FINAL_PROJECT_BY_LANGUAGE[DEFAULT_LANGUAGE];

        document.querySelectorAll('[data-final-project-link]').forEach((link) => {
            link.setAttribute('href', resolveSitePath(projectPath));
        });
    }

    /**
     * Sincronizar la presentación de defensa con el idioma activo. El original académico es ES.
     */
    function updateDefenseLinks() {
        const defensePath = DEFENSE_BY_LANGUAGE[currentLanguage] || DEFENSE_BY_LANGUAGE[DEFAULT_LANGUAGE];

        document.querySelectorAll('[data-defense-link]').forEach((link) => {
            link.setAttribute('href', resolveSitePath(defensePath));
        });
    }

    /**
     * Propagar el idioma a todos los enlaces hacia Workbench, incluidos deep links.
     */
    function updateWorkbenchLinks() {
        document.querySelectorAll('a[href^="workbench/"]').forEach((link) => {
            try {
                const currentTarget = new URL(link.getAttribute('href'), window.location.href);
                const target = getWorkbenchUrl(currentLanguage);
                target.hash = currentTarget.hash;
                link.setAttribute('href', `${target.pathname}${target.hash}`);
            } catch (error) {
                console.warn('[LANGUAGE] No se pudo actualizar un enlace de Workbench', error);
            }
        });
    }

    /**
     * Actualizar estado visual y accesible de los controles de idioma
     */
    function updateLanguageControls() {
        document.querySelectorAll('[data-language-set]').forEach((control) => {
            const language = control.dataset.languageSet;
            control.setAttribute('aria-pressed', String(language === currentLanguage));
        });
    }

    /**
     * Inicializar botones de idioma
     */
    function setupLanguageControls() {
        document.querySelectorAll('[data-language-set]').forEach((control) => {
            control.addEventListener('click', () => {
                if (control.getAttribute('aria-disabled') === 'true') {
                    return;
                }

                const language = control.dataset.languageSet;
                if (LANGUAGE_ROUTE === 'profile') {
                    saveLanguagePreference(language);
                    const target = getProfileUrl(language);
                    target.hash = window.location.hash;
                    const current = new URL(window.location.href);
                    if (target.pathname !== current.pathname || current.search) {
                        window.location.assign(`${target.pathname}${target.hash}`);
                        return;
                    }
                }

                this.set(language);
            });
        });

        updateLanguageControls();
    }
    
    return {
        /**
         * Inicializar módulo de lenguaje
         */
        async init() {
            console.log('[LANGUAGE] Módulo inicializado');
            // Preserve existing shared ?lang=es/de profile links by routing to their market.
            if (LANGUAGE_ROUTE === 'profile' && !isSupportedLanguage(LOCALIZED_LANGUAGE)) {
                const legacyLanguage = getUrlLanguage();
                if (legacyLanguage && legacyLanguage !== DEFAULT_LANGUAGE) {
                    const target = getProfileUrl(legacyLanguage);
                    target.hash = window.location.hash;
                    window.location.replace(target.href);
                    return;
                }
            }
            const initialLanguage = getInitialLanguage();
            const initialTranslations = await loadTranslations(initialLanguage);

            if (initialTranslations) {
                currentLanguage = initialLanguage;
                document.documentElement.lang = currentLanguage;
                translatePage();
            } else {
                const fallbackLanguage = document.documentElement.lang.slice(0, 2).toLowerCase();
                currentLanguage = isSupportedLanguage(fallbackLanguage) ? fallbackLanguage : DEFAULT_LANGUAGE;
                document.documentElement.lang = currentLanguage;
            }

            updateCvLinks();
            updateFinalProjectLinks();
            updateDefenseLinks();
            updateWorkbenchLinks();
            syncLanguageInUrl(currentLanguage);
            setupLanguageControls.call(this);
            updateLanguageControls();
        },
        
        /**
         * Cambiar idioma
         */
        async set(language) {
            if (!isSupportedLanguage(language)) {
                console.warn(`[LANGUAGE] Idioma no soportado: ${language}`);
                return;
            }

            const languageTranslations = await loadTranslations(language);

            if (!languageTranslations) {
                updateLanguageControls();
                return;
            }

            currentLanguage = language;
            document.documentElement.lang = currentLanguage;
            translatePage();
            updateCvLinks();
            updateFinalProjectLinks();
            updateDefenseLinks();
            updateWorkbenchLinks();
            saveLanguagePreference(currentLanguage);
            syncLanguageInUrl(currentLanguage);
            updateLanguageControls();
        },
        
        /**
         * Obtener idioma actual
         */
        get() {
            return currentLanguage;
        },
        
        /**
         * Obtener traducción
         */
        translate(key, fallback = '') {
            return translateKey(key, fallback);
        },
        
        /**
         * Obtener idiomas disponibles
         */
        getAvailable() {
            return AVAILABLE_LANGUAGES;
        }
    };
})();

window.Language = Language;

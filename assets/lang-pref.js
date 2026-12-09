// Remembers the visitor's language and, on pages that exist only in English
// (portfolio projects, blog, ...), shows the menu and language selector in that language.
// Without JavaScript these pages simply keep the English menu.
(function () {
    var cfg = window.SITE_I18N;
    if (!cfg) return;
    var KEY = 'site-lang';

    function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
    function lang(code) {
        for (var i = 0; i < cfg.languages.length; i++) if (cfg.languages[i].code === code) return cfg.languages[i];
        return null;
    }

    function apply(code) {
        var l = lang(code), labels = cfg.nav[code];
        if (!l || !labels) return;
        // menu labels
        document.querySelectorAll('[data-nav]').forEach(function (el) {
            if (labels[el.getAttribute('data-nav')]) el.textContent = labels[el.getAttribute('data-nav')];
        });
        // menu links: translated page if it exists, otherwise the English one
        document.querySelectorAll('a[data-page]').forEach(function (el) {
            var page = el.getAttribute('data-page');
            var list = cfg.translated[code] || [];
            var prefix = (code !== 'en' && list.indexOf(page) !== -1) ? '/' + code : '';
            el.setAttribute('href', cfg.baseurl + prefix + '/' + page + '.html');
        });
        // language selector
        document.querySelectorAll('a[hreflang]').forEach(function (el) {
            var on = el.getAttribute('hreflang') === code;
            el.classList.toggle('active', on);
            if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
        });
        document.querySelectorAll('details.lang-dropdown').forEach(function (d) {
            var img = d.querySelector('summary .lang-flag'), name = d.querySelector('.lang-current');
            if (img) img.setAttribute('src', cfg.baseurl + l.flag);
            if (name) name.textContent = l.name;
        });
    }

    // 1. Visiting a translated page remembers its language.
    if (cfg.pageLang !== 'en') set(cfg.pageLang);

    // 2. Choosing a language remembers it; on English-only pages the page stays and only the menu changes.
    document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[hreflang]') : null;
        if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        var code = a.getAttribute('hreflang');
        set(code);
        if (cfg.adaptive) {
            e.preventDefault();
            apply(code);
            document.querySelectorAll('details.lang-dropdown[open]').forEach(function (d) { d.removeAttribute('open'); });
            var toggle = document.getElementById('mobile-menu-toggle');
            if (toggle) toggle.checked = false;
        }
    });

    // 3. English-only pages use the remembered language.
    if (cfg.adaptive) {
        var saved = get();
        if (saved && saved !== 'en') apply(saved);
    }
})();

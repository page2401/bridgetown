(function () {
  var ESCAPED_DOLLAR_TOKEN = '\uE000';
  var lastMermaidDark = null;
  var searchDocsPromise = null;

  function isDarkTheme() {
    var root = document.documentElement;
    return (
      root.getAttribute('data-theme') === 'dark' ||
      root.classList.contains('dark')
    );
  }

  function buildToc() {
    var prose = document.getElementById('bt-prose');
    var list = document.getElementById('bt-toc-list');
    var aside = document.getElementById('bt-toc-aside');
    if (!prose || !list || !aside) return;

    var headings = prose.querySelectorAll('h2[id], h3[id]');
    if (!headings.length) {
      aside.style.display = 'none';
      return;
    }

    headings.forEach(function (h) {
      var li = document.createElement('li');
      if (h.tagName.toLowerCase() === 'h3') {
        li.className = 'toc-h3';
      }
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent || '';
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  function replaceInTextNodes(root, fromPattern, replacement) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest('code, pre, script, style, textarea, .katex')) {
        continue;
      }
      if (node.nodeValue && fromPattern.test(node.nodeValue)) {
        fromPattern.lastIndex = 0;
        node.nodeValue = node.nodeValue.replace(fromPattern, replacement);
      }
    }
  }

  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    var prose = document.getElementById('bt-prose') || document.body;

    replaceInTextNodes(prose, /\\\$/g, ESCAPED_DOLLAR_TOKEN);

    window.renderMathInElement(prose, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false }
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
      throwOnError: false
    });

    replaceInTextNodes(prose, /\uE000/g, '$');
  }

  function prepareMermaidContainers() {
    var codeBlocks = document.querySelectorAll(
      'pre > code.language-mermaid, div.language-mermaid pre > code'
    );
    codeBlocks.forEach(function (codeEl) {
      var wrapperTarget = codeEl.closest('div.language-mermaid') || codeEl.closest('pre');
      if (!wrapperTarget || wrapperTarget.dataset.mermaidPrepared === '1') return;
      var src = (codeEl.textContent || '').trim();
      if (!src) return;
      var container = document.createElement('div');
      container.className = 'bt-mermaid-wrap';
      container.setAttribute('data-mermaid-src', src);
      wrapperTarget.replaceWith(container);
    });
  }

  async function renderMermaid(force) {
    if (!window.mermaid) return;
    prepareMermaidContainers();
    var containers = document.querySelectorAll('.bt-mermaid-wrap[data-mermaid-src]');
    if (!containers.length) return;

    var dark = isDarkTheme();
    if (!force && lastMermaidDark === dark && containers[0].querySelector('svg')) {
      return;
    }
    lastMermaidDark = dark;

    window.mermaid.initialize({
      startOnLoad: false,
      theme: dark ? 'dark' : 'default',
      securityLevel: 'loose'
    });

    for (var i = 0; i < containers.length; i++) {
      var wrap = containers[i];
      var src = wrap.getAttribute('data-mermaid-src');
      if (!src) continue;
      try {
        var id = 'bt-mermaid-' + Date.now() + '-' + i;
        var out = await window.mermaid.render(id, src);
        wrap.innerHTML = out.svg;
      } catch (err) {
        console.error('Mermaid render error:', err);
      }
    }
  }

  function loadSearchDocs() {
    if (!searchDocsPromise) {
      var url =
        document.documentElement.getAttribute('data-search-index') ||
        'search_index.json';
      searchDocsPromise = fetch(url)
        .then(function (r) {
          return r.ok ? r.json() : { docs: [] };
        })
        .then(function (payload) {
          return Array.isArray(payload.docs) ? payload.docs : [];
        })
        .catch(function () {
          return [];
        });
    }
    return searchDocsPromise;
  }

  function initSearch() {
    var input = document.getElementById('bt-search-input');
    var dropdown = document.getElementById('bt-search-dropdown');
    var box = document.getElementById('bt-search-box');
    if (!input || !dropdown || !box) return;

    function renderResults(query, docs) {
      var q = query.trim().toLowerCase();
      dropdown.innerHTML = '';
      if (!q) {
        dropdown.hidden = true;
        return;
      }
      var terms = q.split(/\s+/).filter(Boolean);
      var matches = docs
        .map(function (doc) {
          var title = (doc.title || '').toLowerCase();
          var text = (doc.text || '').toLowerCase();
          var score = 0;
          for (var i = 0; i < terms.length; i++) {
            var t = terms[i];
            var inTitle = title.indexOf(t) !== -1;
            var inText = text.indexOf(t) !== -1;
            if (!inTitle && !inText) return null;
            score += inTitle ? 10 : 0;
            score += inText ? 3 : 0;
          }
          var firstIdx = text.indexOf(terms[0]);
          var rawText = doc.text || doc.description || '';
          var snippet = '';
          if (firstIdx !== -1) {
            var start = Math.max(0, firstIdx - 24);
            snippet =
              (start > 0 ? '…' : '') +
              rawText.slice(start, start + 88) +
              (start + 88 < rawText.length ? '…' : '');
          } else {
            snippet = rawText.slice(0, 88);
          }
          return { doc: doc, score: score, snippet: snippet };
        })
        .filter(Boolean)
        .sort(function (a, b) {
          return b.score - a.score;
        })
        .slice(0, 7);

      if (!matches.length) {
        var empty = document.createElement('div');
        empty.className = 'search-empty';
        empty.textContent = '未找到匹配 "' + query.trim() + '" 的章节';
        dropdown.appendChild(empty);
      } else {
        matches.forEach(function (m) {
          var a = document.createElement('a');
          a.className = 'search-item';
          a.href = m.doc.url || m.doc.location;
          var t = document.createElement('div');
          t.className = 'search-item-title';
          t.textContent = m.doc.title;
          var s = document.createElement('div');
          s.className = 'search-item-snippet';
          s.textContent = m.snippet;
          a.appendChild(t);
          a.appendChild(s);
          dropdown.appendChild(a);
        });
      }
      dropdown.hidden = false;
    }

    input.addEventListener('focus', function () {
      void loadSearchDocs();
      if (input.value.trim()) {
        loadSearchDocs().then(function (docs) {
          renderResults(input.value, docs);
        });
      }
    });

    input.addEventListener('input', function () {
      var val = input.value;
      if (!val.trim()) {
        dropdown.hidden = true;
        return;
      }
      loadSearchDocs().then(function (docs) {
        renderResults(val, docs);
      });
    });

    document.addEventListener('keydown', function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        input.focus();
      } else if (ev.key === 'Escape') {
        dropdown.hidden = true;
      }
    });

    document.addEventListener('click', function (ev) {
      if (!box.contains(ev.target)) {
        dropdown.hidden = true;
      }
    });
  }

  function init() {
    buildToc();
    renderMath();
    void renderMermaid(true);
    initSearch();

    var btn = document.getElementById('bt-theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var nextDark = !isDarkTheme();
        document.documentElement.classList.toggle('dark', nextDark);
        document.documentElement.setAttribute('data-theme', nextDark ? 'dark' : 'light');
        try {
          localStorage.setItem('bridgetown-benchmark-theme', nextDark ? 'dark' : 'light');
        } catch (_) {}
        void renderMermaid(true);
      });
    }

    var lastAttr = document.documentElement.getAttribute('data-theme');
    new MutationObserver(function () {
      var cur = document.documentElement.getAttribute('data-theme');
      if (cur && cur !== lastAttr) {
        lastAttr = cur;
        document.documentElement.classList.toggle('dark', cur === 'dark');
        void renderMermaid(true);
      }
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

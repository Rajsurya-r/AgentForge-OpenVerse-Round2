(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AgentForge = root.AgentForge || {};
    root.AgentForge.Highlighter = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightLine(line, mode) {
    let s = esc(line);
    if (mode === 'comment') {
      return '<span class="tok-com">' + s + '</span>';
    }
    if (mode === 'js') {
      // Comments first
      const cIdx = s.indexOf('//');
      if (cIdx !== -1 && s.slice(0, cIdx).indexOf('http:') === -1 && s.slice(0, cIdx).indexOf('https:') === -1) {
        return highlightLine(line.slice(0, line.indexOf('//')), 'js') + '<span class="tok-com">' + esc(line.slice(line.indexOf('//'))) + '</span>';
      }
      s = s.replace(/(&quot;[^&]*&quot;|&#39;[^']*&#39;|'[^']*')/g, '<span class="tok-str">$1</span>');
      s = s.replace(/\b(function|var|let|const|return|if|else|for|while|new|try|catch|true|false|null|typeof)\b/g, '<span class="tok-kw">$1</span>');
      s = s.replace(/\b(document|window|Math|JSON|localStorage|Object|Array|Number|String|Date|Blob|URL)\b/g, '<span class="tok-fn">$1</span>');
      return s;
    }
    if (mode === 'css') {
      s = s.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tok-com">$1</span>');
      s = s.replace(/([a-zA-Z-]+)(?=\s*:)/g, '<span class="tok-prop">$1</span>');
      s = s.replace(/(#[0-9a-fA-F]{3,8}\b)/g, '<span class="tok-num">$1</span>');
      return s;
    }
    // HTML mode
    s = s.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-com">$1</span>');
    s = s.replace(/(&lt;\/?[a-zA-Z0-9!-]+)([\s\S]*?)(\/?&gt;)/g, function (_, open, attrs, close) {
      const coloredAttrs = attrs.replace(/([a-zA-Z-:]+)(=)(&quot;[^&]*&quot;|'[^']*')/g, '<span class="tok-attr">$1</span>$2<span class="tok-str">$3</span>');
      return '<span class="tok-tag">' + open + '</span>' + coloredAttrs + '<span class="tok-tag">' + close + '</span>';
    });
    return s;
  }

  function highlight(code) {
    const lines = String(code || '').split('\n');
    let mode = 'html';
    const htmlRows = [];
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const lower = raw.toLowerCase();
      if (lower.includes('<style')) {
        htmlRows.push('<span class="code-ln">' + (i + 1) + '</span>' + highlightLine(raw, 'html'));
        if (!lower.includes('</style>')) mode = 'css';
        continue;
      }
      if (lower.includes('</style>')) {
        mode = 'html';
        htmlRows.push('<span class="code-ln">' + (i + 1) + '</span>' + highlightLine(raw, 'html'));
        continue;
      }
      if (lower.includes('<script') && !lower.includes('src=')) {
        htmlRows.push('<span class="code-ln">' + (i + 1) + '</span>' + highlightLine(raw, 'html'));
        if (!lower.includes('</script>')) mode = 'js';
        continue;
      }
      if (lower.includes('</script>')) {
        mode = 'html';
        htmlRows.push('<span class="code-ln">' + (i + 1) + '</span>' + highlightLine(raw, 'html'));
        continue;
      }
      htmlRows.push('<span class="code-ln">' + (i + 1) + '</span>' + highlightLine(raw, mode));
    }
    return htmlRows.join('\n');
  }

  return { highlight };
});

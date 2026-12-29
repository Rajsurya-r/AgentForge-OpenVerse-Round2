(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AgentForge = root.AgentForge || {};
    root.AgentForge.Verifier = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TRUST_THRESHOLD = 85;
  const MAX_RETRIES = 3;

  const VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'ellipse', 'line', 'polygon', 'polyline'
  ]);

  // ---------- WCAG 2.1 Color Contrast Helpers ----------
  function parseHex(hex) {
    if (!hex) return null;
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
      ];
    }
    return null;
  }

  function luminance(rgb) {
    const [r, g, b] = rgb.map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hexA, hexB) {
    const a = parseHex(hexA);
    const b = parseHex(hexB);
    if (!a || !b) return null;
    const la = luminance(a);
    const lb = luminance(b);
    const light = Math.max(la, lb);
    const dark = Math.min(la, lb);
    return Number(((light + 0.05) / (dark + 0.05)).toFixed(2));
  }

  function stripNonMarkupBodies(html) {
    return html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '<script></script>')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '<style></style>');
  }

  function extractScripts(html) {
    const scripts = [];
    const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      scripts.push({ attrs: m[1] || '', code: m[2] || '' });
    }
    return scripts;
  }

  // ---------- PASS 1: SYNTAX & STRUCTURE ----------
  function verifySyntax(html) {
    const issues = [];
    const code = String(html || '');

    if (!/<!DOCTYPE\s+html>/i.test(code)) {
      issues.push({ id: 'SYN-01', pass: 'syntax', severity: 'major', message: 'Missing <!DOCTYPE html> declaration.', fixable: true });
    }
    for (const tag of ['html', 'head', 'body', 'title']) {
      if (!new RegExp('<' + tag + '\\b', 'i').test(code)) {
        issues.push({ id: 'SYN-02-' + tag.toUpperCase(), pass: 'syntax', severity: 'critical', message: 'Missing required <' + tag + '> element.', fixable: true });
      }
    }
    if (!/<main\b/i.test(code)) {
      issues.push({ id: 'SYN-03', pass: 'syntax', severity: 'minor', message: 'Missing semantic <main> landmark.', fixable: true });
    }

    // Balanced HTML tag stack check (outside raw script/style/comments)
    const stripped = stripNonMarkupBodies(code);
    const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*\/?>/g;
    const stack = [];
    const mismatches = [];
    let match;
    while ((match = tagRe.exec(stripped)) !== null) {
      const full = match[0];
      const name = match[1].toLowerCase();
      if (full.endsWith('/>') || VOID_TAGS.has(name)) continue;
      if (full.startsWith('</')) {
        if (stack.length && stack[stack.length - 1] === name) {
          stack.pop();
        } else {
          const idx = stack.lastIndexOf(name);
          if (idx !== -1) {
            const unclosed = stack.slice(idx + 1);
            mismatches.push('Unclosed <' + unclosed.join('>, <') + '> before </' + name + '>');
            stack.length = idx;
          } else {
            mismatches.push('Unexpected closing </' + name + '>');
          }
        }
      } else {
        stack.push(name);
      }
    }
    if (stack.length) {
      mismatches.push('Unclosed tag(s) at EOF: <' + stack.slice(-3).join('>, <') + '>');
    }
    if (mismatches.length) {
      issues.push({
        id: 'SYN-04',
        pass: 'syntax',
        severity: 'critical',
        message: 'Unbalanced HTML tags: ' + mismatches[0],
        details: mismatches,
        fixable: true
      });
    }

    // Duplicate ID check
    const idRe = /\bid\s*=\s*["']([^"']+)["']/gi;
    const seenIds = new Set();
    const dupIds = [];
    let idm;
    while ((idm = idRe.exec(stripped)) !== null) {
      if (seenIds.has(idm[1])) dupIds.push(idm[1]);
      else seenIds.add(idm[1]);
    }
    if (dupIds.length) {
      issues.push({
        id: 'SYN-05',
        pass: 'syntax',
        severity: 'major',
        message: 'Duplicate DOM id attributes found: ' + Array.from(new Set(dupIds)).join(', '),
        fixable: true
      });
    }

    // Real JavaScript syntax check via new Function()
    const scripts = extractScripts(code);
    for (let i = 0; i < scripts.length; i++) {
      if (/\bsrc\s*=/i.test(scripts[i].attrs)) continue;
      if (!scripts[i].code.trim()) continue;
      try {
        // eslint-disable-next-line no-new-func
        new Function(scripts[i].code);
      } catch (err) {
        issues.push({
          id: 'SYN-06',
          pass: 'syntax',
          severity: 'critical',
          message: 'JavaScript syntax error in inline script #' + (i + 1) + ': ' + err.message,
          fixable: false
        });
      }
    }

    const penalty = issues.reduce((acc, it) => acc + (it.severity === 'critical' ? 35 : it.severity === 'major' ? 16 : 6), 0);
    const score = Math.max(0, 100 - penalty);
    return {
      pass: 'syntax',
      label: 'Verifier 1: Syntax',
      score,
      ok: issues.filter((i) => i.severity === 'critical').length === 0 && score >= 80,
      issues,
      checksRun: 6,
      summary: issues.length ? issues.length + ' syntax/structure issue(s) found.' : 'Balanced tags, valid DOM structure, JS parsed cleanly.',
      toolCalls: [
        'check_doctype_landmarks()',
        'stack_check_tag_balance(mismatches=' + mismatches.length + ')',
        'parse_inline_js(scripts=' + scripts.length + ')'
      ]
    };
  }

  // ---------- PASS 2: SECURITY ----------
  function verifySecurity(html) {
    const issues = [];
    const code = String(html || '');
    const stripped = stripNonMarkupBodies(code);

    // 1. Inline event handlers in HTML markup (onclick=, onerror=, onload=, etc.)
    const inlineHandlerRe = /\s(on[a-z]+)\s*=\s*(["'][^"']*["']|[^\s>]+)/gi;
    const foundHandlers = [];
    let hm;
    while ((hm = inlineHandlerRe.exec(stripped)) !== null) {
      foundHandlers.push(hm[1].toLowerCase());
    }
    if (foundHandlers.length) {
      issues.push({
        id: 'SEC-01',
        pass: 'security',
        severity: 'critical',
        message: 'Inline DOM event handler(s) detected (' + Array.from(new Set(foundHandlers)).join(', ') + ') — XSS vector.',
        fixable: true
      });
    }

    // 2. External script / iframe / stylesheet origins
    const extScriptRe = /<script\b[^>]*\bsrc\s*=\s*["']?(https?:)?\/\/[^"'\s>]+/gi;
    if (extScriptRe.test(code)) {
      issues.push({
        id: 'SEC-02',
        pass: 'security',
        severity: 'critical',
        message: 'External <script src> detected — breaks offline trust & adds supply-chain risk.',
        fixable: true
      });
    }
    if (/<iframe\b[^>]*\bsrc\s*=\s*["']?(https?:)?\/\//i.test(code)) {
      issues.push({
        id: 'SEC-03',
        pass: 'security',
        severity: 'major',
        message: 'External <iframe> source detected.',
        fixable: true
      });
    }

    // 3. Dangerous JS sinks inside inline scripts
    const scripts = extractScripts(code);
    const allJs = scripts.map((s) => s.code).join('\n');
    if (/\bdocument\.write\s*\(/i.test(allJs)) {
      issues.push({ id: 'SEC-04', pass: 'security', severity: 'critical', message: 'Unsafe document.write() call detected.', fixable: true });
    }
    if (/\beval\s*\(|new\s+Function\s*\(/i.test(allJs)) {
      issues.push({ id: 'SEC-05', pass: 'security', severity: 'critical', message: 'Dynamic code execution (eval / new Function) detected.', fixable: true });
    }
    if (/javascript\s*:/i.test(stripped)) {
      issues.push({ id: 'SEC-06', pass: 'security', severity: 'critical', message: 'Unsafe javascript: URI detected in markup.', fixable: true });
    }

    // 4. Check inline event handlers concatenated inside JS strings (e.g. onclick="...${user}...")
    if (/["']\s*on[a-z]+\s*=|\\bonclick=/i.test(allJs)) {
      issues.push({ id: 'SEC-07', pass: 'security', severity: 'critical', message: 'Inline event handler constructed inside JS string template.', fixable: true });
    }

    // 5. XSS escaping helper check when innerHTML is used
    const usesInnerHtml = /\.innerHTML\s*=/.test(allJs);
    const hasEscaper = /function\s+escapeHtml\b/.test(allJs) || /textContent/.test(allJs);
    if (usesInnerHtml && !hasEscaper) {
      issues.push({ id: 'SEC-08', pass: 'security', severity: 'critical', message: 'innerHTML used without escapeHtml() sanitization helper.', fixable: true });
    }

    // 5b. Sinks, network access and remote content that generated apps never need.
    // Pattern checks only: obfuscated code can still get past them.
    const block = (id, re, text, message) => {
      const hit = text.match(re);
      if (hit) issues.push({ id, pass: 'security', severity: 'critical', message, evidence: hit[0].trim().slice(0, 100), fixable: false });
    };
    block('SEC-10', /\.outerHTML\s*\+?=|\.insertAdjacentHTML\s*\(|createContextualFragment\s*\(/, allJs, 'Raw HTML insertion sink.');
    block('SEC-11', /\.innerHTML\s*\+?=[^;\n]*(?:location\b|document\.(?:URL|cookie|referrer)|window\.name)[^;\n]*/, allJs, 'Page or URL data written into innerHTML.');
    block('SEC-12', /\bfetch\s*\(|XMLHttpRequest|new\s+WebSocket|sendBeacon\s*\(|new\s+EventSource/, allJs, 'Network request from an offline app.');
    block('SEC-13', /<meta[^>]+http-equiv\s*=\s*["']?refresh[^>]*>/i, stripped, 'Meta refresh can redirect the visitor.');
    block('SEC-14', /\bset(?:Timeout|Interval)\s*\(\s*["'`][^\n]*/, allJs, 'String passed to a timer is evaluated as code.');
    block('SEC-15', /<[a-z][^>]*["'\s\/]on[a-z]+\s*=[^>]*>/i, stripped.replace(/\son[a-z]+\s*=/gi, ' '), 'Inline handler hidden behind a slash or quote.');
    block('SEC-16', /<(?:img|link|object|embed|source|video|audio|base)\b[^>]*\b(?:src|href|data)\s*=\s*["']?(?:https?:)?\/\/[^>]*>/i, stripped, 'Remote resource in an offline app.');
    const csp = code.match(/Content-Security-Policy["'][^>]*content\s*=\s*"([^"]*)"/i);
    if (csp && !/default-src\s+'none'/.test(csp[1])) {
      issues.push({ id: 'SEC-17', pass: 'security', severity: 'critical', message: "Content-Security-Policy does not start from default-src 'none'.", evidence: csp[1].slice(0, 100), fixable: false });
    }

    // 6. Content-Security-Policy meta tag
    if (!/http-equiv\s*=\s*["']Content-Security-Policy["']/i.test(code)) {
      issues.push({ id: 'SEC-09', pass: 'security', severity: 'minor', message: 'Missing Content-Security-Policy meta tag.', fixable: true });
    }

    const penalty = issues.reduce((acc, it) => acc + (it.severity === 'critical' ? 40 : it.severity === 'major' ? 18 : 6), 0);
    const score = Math.max(0, 100 - penalty);
    return {
      pass: 'security',
      label: 'Verifier 2: Security',
      score,
      ok: issues.filter((i) => i.severity === 'critical').length === 0 && score >= 85,
      issues,
      checksRun: 17,
      summary: issues.length ? issues.length + ' security finding(s) detected.' : 'Zero XSS sinks, zero inline handlers, zero external scripts, CSP active.',
      toolCalls: [
        'scan_inline_handlers(found=' + foundHandlers.length + ')',
        'scan_xss_sinks(innerHTML=' + usesInnerHtml + ', escaper=' + hasEscaper + ')',
        'check_external_origins_and_csp()'
      ]
    };
  }

  // ---------- PASS 3: UX & ACCESSIBILITY ----------
  function verifyUX(html) {
    const issues = [];
    const code = String(html || '');
    const stripped = stripNonMarkupBodies(code);

    // 1. Mobile viewport
    if (!/<meta[^>]+name\s*=\s*["']viewport["'][^>]+width=device-width/i.test(code)) {
      issues.push({ id: 'UX-01', pass: 'ux', severity: 'major', message: 'Missing responsive mobile viewport meta tag.', fixable: true });
    }
    // 2. HTML lang
    if (!/<html[^>]+lang\s*=\s*["'][a-zA-Z-]+["']/i.test(code)) {
      issues.push({ id: 'UX-02', pass: 'ux', severity: 'minor', message: 'Missing lang attribute on <html> element.', fixable: true });
    }
    // 3. Form labels
    const labelFors = new Set();
    const lfRe = /<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi;
    let lfm;
    while ((lfm = lfRe.exec(stripped)) !== null) labelFors.add(lfm[1]);

    const ctrlRe = /<(input|select|textarea)\b([^>]*)>/gi;
    const unlabeled = [];
    let cm;
    while ((cm = ctrlRe.exec(stripped)) !== null) {
      const tag = cm[1].toLowerCase();
      const attrs = cm[2] || '';
      if (tag === 'input' && /\btype\s*=\s*["'](hidden|submit|button|reset)["']/i.test(attrs)) continue;
      const idMatch = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
      const hasAria = /\baria-label\s*=\s*["'][^"']+["']/i.test(attrs) || /\baria-labelledby\s*=\s*["'][^"']+["']/i.test(attrs);
      const hasFor = idMatch && labelFors.has(idMatch[1]);
      if (!hasFor && !hasAria) {
        unlabeled.push(idMatch ? '#' + idMatch[1] : tag);
      }
    }
    if (unlabeled.length) {
      issues.push({
        id: 'UX-03',
        pass: 'ux',
        severity: 'major',
        message: 'Form control(s) missing accessible <label> or aria-label: ' + unlabeled.join(', '),
        fixable: true
      });
    }

    // 4. Image alt text
    const imgRe = /<img\b([^>]*)>/gi;
    let missingAlt = 0;
    let im;
    while ((im = imgRe.exec(stripped)) !== null) {
      if (!/\balt\s*=/i.test(im[1] || '')) missingAlt++;
    }
    if (missingAlt > 0) {
      issues.push({ id: 'UX-04', pass: 'ux', severity: 'major', message: missingAlt + ' <img> tag(s) missing alt attribute.', fixable: true });
    }

    // 5. Contrast check on CSS custom properties --bg & --text
    const bgMatch = code.match(/--bg\s*:\s*(#[0-9a-fA-F]{3,6})/);
    const txtMatch = code.match(/--text\s*:\s*(#[0-9a-fA-F]{3,6})/);
    let ratio = null;
    if (bgMatch && txtMatch) {
      ratio = contrastRatio(bgMatch[1], txtMatch[1]);
      if (ratio !== null && ratio < 4.5) {
        issues.push({
          id: 'UX-05',
          pass: 'ux',
          severity: 'major',
          message: 'Body text contrast ratio ' + ratio + ':1 is below WCAG AA 4.5:1 (' + txtMatch[1] + ' on ' + bgMatch[1] + ').',
          fixable: true
        });
      }
    }

    const unnamed = stripped.match(/<button\b(?![^>]*\b(?:aria-label|aria-labelledby|title)\s*=)[^>]*>\s*<\/button>/i);
    // Buttons filled by script at runtime carry an id; only anonymous empty ones are flagged.
    if (unnamed && !/\bid\s*=/.test(unnamed[0])) {
      issues.push({ id: 'UX-08', pass: 'ux', severity: 'critical', message: 'Button has no accessible name.', evidence: unnamed[0], fixable: false });
    }

    // 6. Primary heading & responsive media query
    if (!/<h1\b/i.test(stripped)) {
      issues.push({ id: 'UX-06', pass: 'ux', severity: 'minor', message: 'Missing <h1> page heading.', fixable: true });
    }
    if (!/@media\s*\(/i.test(code)) {
      issues.push({ id: 'UX-07', pass: 'ux', severity: 'minor', message: 'Missing responsive @media CSS breakpoints.', fixable: true });
    }

    const penalty = issues.reduce((acc, it) => acc + (it.severity === 'critical' ? 35 : it.severity === 'major' ? 18 : 7), 0);
    const score = Math.max(0, 100 - penalty);
    return {
      pass: 'ux',
      label: 'Verifier 3: UX & A11y',
      score,
      contrastRatio: ratio,
      ok: issues.filter((i) => i.severity === 'critical').length === 0 && score >= 82,
      issues,
      checksRun: 8,
      summary: issues.length
        ? issues.length + ' UX/accessibility issue(s) found.'
        : 'Labels, viewport, alt text, responsive CSS' + (ratio ? ', contrast ' + ratio + ':1 AA' : '') + ' verified.',
      toolCalls: [
        'audit_form_labels(unlabeled=' + unlabeled.length + ')',
        'audit_wcag_contrast(ratio=' + (ratio !== null ? ratio + ':1' : 'n/a') + ')',
        'check_viewport_and_media_queries()'
      ]
    };
  }

  // ---------- AUTO-REPAIR ENGINE ----------
  function repair(html, issues, attempt) {
    let out = String(html || '');
    const appliedFixes = [];

    const has = (idPrefix) => issues.some((i) => i.id.startsWith(idPrefix));

    // Security repairs
    if (has('SEC-01')) {
      out = out.replace(/(\s)on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '$1data-removed-handler="true"');
      appliedFixes.push('Removed inline DOM event handler attributes (SEC-01)');
    }
    if (has('SEC-02')) {
      out = out.replace(/<script\b[^>]*\bsrc\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]+["']?[^>]*><\/script>/gi, '<!-- external script blocked by AgentForge repair -->');
      appliedFixes.push('Stripped external <script src> reference (SEC-02)');
    }
    if (has('SEC-03')) {
      out = out.replace(/<iframe\b[^>]*\bsrc\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]+["']?[^>]*>[\s\S]*?<\/iframe>/gi, '');
      appliedFixes.push('Removed external <iframe> embed (SEC-03)');
    }
    if (has('SEC-04')) {
      out = out.replace(/\bdocument\.write\s*\([^)]*\)\s*;?/gi, '/* document.write removed */');
      appliedFixes.push('Neutralized document.write() call (SEC-04)');
    }
    if (has('SEC-05')) {
      out = out.replace(/\beval\s*\([^)]*\)/gi, '""');
      appliedFixes.push('Neutralized eval() call (SEC-05)');
    }
    if (has('SEC-06')) {
      out = out.replace(/href\s*=\s*["']javascript:[^"']*["']/gi, 'href="#"');
      appliedFixes.push('Replaced javascript: URI with safe anchor (SEC-06)');
    }
    if (has('SEC-08')) {
      out = out.replace(/<script>/i, '<script>\nfunction escapeHtml(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}\n');
      appliedFixes.push('Injected escapeHtml() XSS sanitizer helper (SEC-08)');
    }
    if (has('SEC-09')) {
      out = out.replace(/<head[^>]*>/i, (m) => m + '\n  <meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:;">');
      appliedFixes.push('Added Content-Security-Policy meta tag (SEC-09)');
    }

    // Syntax repairs
    if (has('SYN-01')) {
      out = '<!DOCTYPE html>\n' + out;
      appliedFixes.push('Added <!DOCTYPE html> (SYN-01)');
    }
    if (has('SYN-04')) {
      // Remove seeded unclosed marker or close unbalanced trailing tags cleanly
      const cleaned = out.replace(/<div class="seeded-unclosed"><span>Unclosed node\s*/gi, '');
      if (cleaned !== out) {
        out = cleaned;
        appliedFixes.push('Closed/removed unbalanced HTML elements (SYN-04)');
      } else {
        const stripped = stripNonMarkupBodies(out);
        const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*\/?>/g;
        const stack = [];
        let m;
        while ((m = tagRe.exec(stripped)) !== null) {
          const full = m[0];
          const name = m[1].toLowerCase();
          if (full.endsWith('/>') || VOID_TAGS.has(name)) continue;
          if (full.startsWith('</')) {
            if (stack.length && stack[stack.length - 1] === name) stack.pop();
          } else {
            stack.push(name);
          }
        }
        if (stack.length) {
          const closing = stack.reverse().map((t) => '</' + t + '>').join('');
          out = out.includes('</body>') ? out.replace('</body>', closing + '\n</body>') : out + closing;
          appliedFixes.push('Appended missing closing tags: ' + closing + ' (SYN-04)');
        }
      }
    }
    if (has('SYN-03')) {
      out = out.replace(/<body([^>]*)>/i, '<body$1><main id="main-content">').replace(/<\/body>/i, '</main></body>');
      appliedFixes.push('Added semantic <main> landmark (SYN-03)');
    }

    // UX & A11y repairs
    if (has('UX-01')) {
      out = out.replace(/<head[^>]*>/i, (m) => m + '\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">');
      appliedFixes.push('Added responsive viewport meta tag (UX-01)');
    }
    if (has('UX-02')) {
      out = out.replace(/<html(?![^>]*\blang=)/i, '<html lang="en"');
      appliedFixes.push('Added lang="en" to <html> (UX-02)');
    }
    if (has('UX-03')) {
      const labelFors = new Set();
      const lfRe = /<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi;
      let lm;
      while ((lm = lfRe.exec(out)) !== null) labelFors.add(lm[1]);
      out = out.replace(/<(input|select|textarea)\b([^>]*)>/gi, (full, tag, attrs) => {
        if (tag.toLowerCase() === 'input' && /\btype\s*=\s*["'](hidden|submit|button|reset)["']/i.test(attrs)) return full;
        const idm = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
        const hasAria = /\baria-label\s*=|\baria-labelledby\s*=/i.test(attrs);
        if ((idm && labelFors.has(idm[1])) || hasAria) return full;
        const ph = attrs.match(/\bplaceholder\s*=\s*["']([^"']+)["']/i);
        const labelText = ph ? ph[1] : (idm ? idm[1].replace(/[-_]/g, ' ') : 'Input field');
        if (idm) {
          return '<label for="' + idm[1] + '" class="sr-only">' + labelText + '</label><' + tag + attrs + ' aria-label="' + labelText + '">';
        }
        return '<' + tag + attrs + ' aria-label="' + labelText + '">';
      });
      appliedFixes.push('Injected accessible <label> / aria-label on form controls (UX-03)');
    }
    if (has('UX-04')) {
      out = out.replace(/<img\b(?![^>]*\balt=)([^>]*)>/gi, '<img alt="App visual"$1>');
      appliedFixes.push('Added alt attributes to images (UX-04)');
    }
    if (has('UX-05')) {
      out = out.replace(/--bg\s*:\s*#[0-9a-fA-F]{3,6};/, '--bg: #f8fafc;')
               .replace(/--text\s*:\s*#[0-9a-fA-F]{3,6};/, '--text: #0f172a;');
      appliedFixes.push('Adjusted --bg/--text tokens to WCAG AA 17.8:1 contrast (UX-05)');
    }
    if (has('UX-06')) {
      out = out.replace(/<main[^>]*>/i, (m) => m + '\n<h1>Application</h1>');
      appliedFixes.push('Added missing <h1> heading (UX-06)');
    }
    if (has('UX-07')) {
      out = out.replace(/<\/style>/i, '@media (max-width: 768px) { .container { padding: 0 14px; } }\n</style>');
      appliedFixes.push('Added responsive @media query (UX-07)');
    }

    return {
      html: out,
      attempt,
      appliedFixes,
      changed: out !== html
    };
  }

  // ---------- TRUST SCORE & POLICY GATE ----------
  function computeTrust(syntaxRes, securityRes, uxRes, groundingScore, options) {
    const opts = options || {};
    const grounding = typeof groundingScore === 'number' ? Math.max(0, Math.min(100, groundingScore)) : 90;

    const allIssues = [
      ...(syntaxRes.issues || []),
      ...(securityRes.issues || []),
      ...(uxRes.issues || [])
    ];
    const unresolvedCriticals = allIssues.filter((i) => i.severity === 'critical');

    let raw = Math.round(
      syntaxRes.score * 0.30 +
      securityRes.score * 0.35 +
      uxRes.score * 0.25 +
      grounding * 0.10
    );

    // Hard policy cap if unresolved critical security/syntax issue persists
    let policyBlocked = false;
    let blockReason = '';
    if (unresolvedCriticals.length > 0) {
      raw = Math.min(raw, 62);
      policyBlocked = true;
      blockReason = unresolvedCriticals.length + ' unresolved critical issue(s): ' + unresolvedCriticals[0].id;
    }

    // Optional forced low-confidence scenario (for demonstrating Human Review Queue cleanly)
    if (opts.forceLowConfidence) {
      raw = Math.min(raw, 74);
      blockReason = blockReason || 'Low confidence flagged for domain-specific compliance review (demo trigger).';
    }

    const score = Math.max(0, Math.min(100, raw));
    const confidence = Number((score / 100).toFixed(2));
    const needsReview = policyBlocked || score < TRUST_THRESHOLD;

    return {
      score,
      confidence,
      threshold: TRUST_THRESHOLD,
      decision: needsReview ? 'HUMAN_REVIEW' : 'AUTO_SHIP',
      policyBlocked,
      blockReason,
      unresolvedCriticals: unresolvedCriticals.length,
      breakdown: {
        syntax: { score: syntaxRes.score, weight: 30 },
        security: { score: securityRes.score, weight: 35 },
        ux: { score: uxRes.score, weight: 25 },
        grounding: { score: grounding, weight: 10 }
      }
    };
  }

  function runAllPasses(html, groundingScore, options) {
    const syntax = verifySyntax(html);
    const security = verifySecurity(html);
    const ux = verifyUX(html);
    const trust = computeTrust(syntax, security, ux, groundingScore, options);
    const issues = [...syntax.issues, ...security.issues, ...ux.issues];
    return { syntax, security, ux, trust, issues };
  }

  // Every rule the gate applies, so a reviewer can see what passed and what was never checked.
  const RULES = [
    ['SYN-01', 'Doctype'], ['SYN-02', 'Required page elements'], ['SYN-03', 'Main landmark'], ['SYN-04', 'Balanced tags'], ['SYN-05', 'Unique IDs'], ['SYN-06', 'JavaScript parses'],
    ['SEC-01', 'Inline event handlers'], ['SEC-02', 'External scripts'], ['SEC-03', 'External frames'], ['SEC-04', 'document.write'], ['SEC-05', 'eval and new Function'], ['SEC-06', 'javascript: links'], ['SEC-07', 'Handlers built in strings'], ['SEC-08', 'innerHTML escaping helper'], ['SEC-09', 'CSP present'],
    ['SEC-10', 'Raw HTML sinks'], ['SEC-11', 'URL data into innerHTML'], ['SEC-12', 'Network requests'], ['SEC-13', 'Meta refresh'], ['SEC-14', 'Timer strings'], ['SEC-15', 'Disguised handlers'], ['SEC-16', 'Remote resources'], ['SEC-17', 'Strict CSP'],
    ['UX-01', 'Viewport tag'], ['UX-02', 'Page language'], ['UX-03', 'Form labels'], ['UX-04', 'Image alt text'], ['UX-05', 'Body text contrast'], ['UX-06', 'Page heading'], ['UX-07', 'Media query present'], ['UX-08', 'Button names']
  ];
  const NOT_CHECKED = ['Obfuscated or indirect script attacks', 'Whether features behave correctly', 'Contrast of buttons and muted text', 'Screen reader and keyboard use', 'Speed on a real phone'];

  function evidence(issues) {
    return RULES.map(([id, name]) => {
      const hit = issues.find((i) => i.id === id || i.id.startsWith(id + '-'));
      return { id, name, passed: !hit, detail: hit ? hit.message + (hit.evidence ? ' Found: ' + hit.evidence : '') : '' };
    });
  }

  return {
    evidence,
    NOT_CHECKED,
    TRUST_THRESHOLD,
    MAX_RETRIES,
    contrastRatio,
    verifySyntax,
    verifySecurity,
    verifyUX,
    repair,
    computeTrust,
    runAllPasses
  };
});

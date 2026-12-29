(function (root) {
  'use strict';

  const TYPE_META = {
    domain: { label: 'Domain', fill: '#312e81', stroke: '#818cf8', activeFill: '#4f46e5', activeStroke: '#c7d2fe' },
    component: { label: 'Component', fill: '#083344', stroke: '#22d3ee', activeFill: '#0e7490', activeStroke: '#a5f3fc' },
    pattern: { label: 'Pattern', fill: '#3b0764', stroke: '#c084fc', activeFill: '#7e22ce', activeStroke: '#f3e8ff' },
    guardrail: { label: 'Guardrail', fill: '#064e3b', stroke: '#34d399', activeFill: '#059669', activeStroke: '#a7f3d0' }
  };

  function el(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) node.setAttribute(k, String(attrs[k]));
    }
    return node;
  }

  function createGraphViz(container, inspectorEl) {
    const KG = root.AgentForge.KnowledgeGraph;
    const nodeMap = {};
    for (const n of KG.NODES) nodeMap[n.id] = n;

    const svg = el('svg', {
      viewBox: '0 0 960 600',
      class: 'kg-svg',
      role: 'group',
      'aria-label': 'Interactive Knowledge Graph showing domain, component, pattern, and guardrail nodes'
    });

    const defs = el('defs');
    const glow = el('filter', { id: 'kg-glow', x: '-40%', y: '-40%', width: '180%', height: '180%' });
    glow.appendChild(el('feGaussianBlur', { stdDeviation: '4', result: 'blur' }));
    const merge = el('feMerge');
    merge.appendChild(el('feMergeNode', { in: 'blur' }));
    merge.appendChild(el('feMergeNode', { in: 'SourceGraphic' }));
    glow.appendChild(merge);
    defs.appendChild(glow);
    svg.appendChild(defs);

    // Subtle column lane headers
    const lanes = [
      { x: 110, text: 'DOMAINS' },
      { x: 300, text: 'CORE COMPONENTS' },
      { x: 495, text: 'INTERACTION' },
      { x: 675, text: 'PATTERNS' },
      { x: 845, text: 'GUARDRAILS' }
    ];
    for (const l of lanes) {
      const txt = el('text', {
        x: l.x,
        y: 28,
        'text-anchor': 'middle',
        class: 'kg-lane-label'
      });
      txt.textContent = l.text;
      svg.appendChild(txt);
    }

    const edgeLayer = el('g', { class: 'kg-edges' });
    const nodeLayer = el('g', { class: 'kg-nodes' });
    svg.appendChild(edgeLayer);
    svg.appendChild(nodeLayer);

    const edgeEls = {};
    for (const edge of KG.EDGES) {
      const a = nodeMap[edge.from];
      const b = nodeMap[edge.to];
      if (!a || !b) continue;
      const dx = (b.x - a.x) * 0.45;
      const d = 'M ' + a.x + ' ' + a.y + ' C ' + (a.x + dx) + ' ' + a.y + ', ' + (b.x - dx) + ' ' + b.y + ', ' + b.x + ' ' + b.y;
      const path = el('path', { d, class: 'kg-edge', 'data-edge': edge.from + '->' + edge.to });
      const title = el('title');
      title.textContent = a.label + ' —[' + edge.rel + ']→ ' + b.label;
      path.appendChild(title);
      edgeLayer.appendChild(path);
      edgeEls[edge.from + '->' + edge.to] = path;
    }

    const nodeEls = {};
    let currentRetrieval = null;
    let selectedId = null;

    function updateInspector(node) {
      if (!inspectorEl || !node) return;
      const meta = TYPE_META[node.type] || TYPE_META.component;
      const hit = currentRetrieval && currentRetrieval.retrievedNodes.find((r) => r.id === node.id);
      const hopText = hit ? ('Retrieved · Hop ' + hit.hop + ' · Score ' + hit.score) : 'Not active in current query';
      const reason = hit ? hit.reason : 'Run a prompt to see whether GraphRAG retrieves this node.';
      inspectorEl.innerHTML =
        '<div class="kg-insp-head">' +
          '<span class="kg-insp-dot" style="background:' + meta.stroke + ';"></span>' +
          '<strong>' + escapeHtml(node.label) + '</strong>' +
          '<span class="chip-mini">' + meta.label + '</span>' +
          '<span class="chip-mini ' + (hit ? 'chip-active' : '') + '">' + escapeHtml(hopText) + '</span>' +
        '</div>' +
        '<p class="kg-insp-desc">' + escapeHtml(node.desc) + ' <em>(' + escapeHtml(reason) + ')</em></p>';
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    for (const node of KG.NODES) {
      const meta = TYPE_META[node.type] || TYPE_META.component;
      const g = el('g', {
        class: 'kg-node',
        transform: 'translate(' + node.x + ',' + node.y + ')',
        tabindex: '0',
        role: 'button',
        'aria-label': node.label + ' (' + meta.label + ')',
        'data-node': node.id
      });
      const pulse = el('rect', {
        x: -71, y: -20, width: 142, height: 40, rx: 12,
        class: 'kg-node-pulse',
        stroke: meta.activeStroke
      });
      const rect = el('rect', {
        x: -68, y: -17, width: 136, height: 34, rx: 10,
        fill: meta.fill,
        stroke: meta.stroke,
        'stroke-width': 1.5,
        class: 'kg-node-rect'
      });
      const label = el('text', {
        x: 0, y: 4,
        'text-anchor': 'middle',
        class: 'kg-node-text'
      });
      label.textContent = node.label;
      g.appendChild(pulse);
      g.appendChild(rect);
      g.appendChild(label);

      const activate = () => {
        selectedId = node.id;
        Object.keys(nodeEls).forEach((id) => nodeEls[id].classList.toggle('is-selected', id === selectedId));
        updateInspector(node);
      };
      g.addEventListener('click', activate);
      g.addEventListener('mouseenter', () => updateInspector(node));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
      });

      nodeLayer.appendChild(g);
      nodeEls[node.id] = g;
    }

    container.innerHTML = '';
    container.appendChild(svg);

    function reset() {
      currentRetrieval = null;
      Object.keys(nodeEls).forEach((id) => {
        const g = nodeEls[id];
        g.classList.remove('is-active', 'is-dim', 'is-selected');
        const meta = TYPE_META[nodeMap[id].type];
        const r = g.querySelector('.kg-node-rect');
        r.setAttribute('fill', meta.fill);
        r.setAttribute('stroke', meta.stroke);
        r.removeAttribute('filter');
      });
      Object.keys(edgeEls).forEach((k) => edgeEls[k].classList.remove('is-active', 'is-dim'));
      if (inspectorEl) {
        inspectorEl.innerHTML = '<p class="kg-insp-desc">Click or hover any node to inspect its role in GraphRAG retrieval. Run a prompt to watch retrieved nodes and dependency edges light up.</p>';
      }
    }

    let animTimers = [];
    function clearTimers() {
      while (animTimers.length) clearTimeout(animTimers.pop());
    }

    function highlightRetrieval(retrieval, animated) {
      clearTimers();
      reset();
      currentRetrieval = retrieval;
      if (!retrieval) return;

      const activeIds = new Set(retrieval.retrievedIds);
      const activeEdgeKeys = new Set(retrieval.activeEdges.map((e) => e.from + '->' + e.to));

      // Dim non-active elements
      Object.keys(nodeEls).forEach((id) => {
        if (!activeIds.has(id)) nodeEls[id].classList.add('is-dim');
      });
      Object.keys(edgeEls).forEach((k) => {
        if (!activeEdgeKeys.has(k)) edgeEls[k].classList.add('is-dim');
      });

      const activateNode = (id) => {
        const g = nodeEls[id];
        const n = nodeMap[id];
        if (!g || !n) return;
        const meta = TYPE_META[n.type];
        g.classList.remove('is-dim');
        g.classList.add('is-active');
        const r = g.querySelector('.kg-node-rect');
        r.setAttribute('fill', meta.activeFill);
        r.setAttribute('stroke', meta.activeStroke);
        r.setAttribute('filter', 'url(#kg-glow)');
      };

      const activateEdge = (key) => {
        const p = edgeEls[key];
        if (!p) return;
        p.classList.remove('is-dim');
        p.classList.add('is-active');
      };

      if (!animated) {
        retrieval.retrievedIds.forEach(activateNode);
        retrieval.activeEdges.forEach((e) => activateEdge(e.from + '->' + e.to));
        if (retrieval.retrievedNodes[0]) updateInspector(nodeMap[retrieval.retrievedNodes[0].id]);
        return;
      }

      // Animated wave by BFS hop
      const hops = [0, 1, 2];
      hops.forEach((hop) => {
        const t = setTimeout(() => {
          retrieval.retrievedNodes
            .filter((rn) => rn.hop === hop)
            .forEach((rn) => activateNode(rn.id));
          retrieval.activeEdges
            .filter((e) => {
              const target = retrieval.retrievedNodes.find((rn) => rn.id === e.to);
              return target && target.hop === hop;
            })
            .forEach((e) => activateEdge(e.from + '->' + e.to));
          if (hop === 0 && retrieval.retrievedNodes[0]) {
            updateInspector(nodeMap[retrieval.retrievedNodes[0].id]);
          }
          if (hop === 2) {
            retrieval.activeEdges.forEach((e) => activateEdge(e.from + '->' + e.to));
          }
        }, hop * 280);
        animTimers.push(t);
      });
    }

    reset();

    return {
      highlightRetrieval,
      reset
    };
  }

  root.AgentForge = root.AgentForge || {};
  root.AgentForge.GraphViz = { createGraphViz };
})(typeof self !== 'undefined' ? self : this);

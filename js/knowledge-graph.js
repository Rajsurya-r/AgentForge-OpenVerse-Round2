(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AgentForge = root.AgentForge || {};
    root.AgentForge.KnowledgeGraph = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const NODES = [
    // Domain nodes
    { id: 'dom-bakery', label: 'Bakery Storefront', type: 'domain', x: 110, y: 80, keywords: ['bakery', 'cake', 'bread', 'pastry', 'cookie', 'cupcake', 'dessert', 'bakehouse', 'artisan'], desc: 'Local bakery storefront pattern with menu categories and live order cart.' },
    { id: 'dom-clinic', label: 'Clinic Booking', type: 'domain', x: 110, y: 175, keywords: ['clinic', 'doctor', 'hospital', 'appointment', 'booking', 'medical', 'health', 'patient', 'dental', 'therapy'], desc: 'Healthcare clinic scheduling workflow with doctors, slots, and appointment ledger.' },
    { id: 'dom-portfolio', label: 'Portfolio Showcase', type: 'domain', x: 110, y: 270, keywords: ['portfolio', 'developer', 'designer', 'resume', 'cv', 'projects', 'freelancer', 'showcase', 'personal'], desc: 'Personal portfolio showcasing filterable work, skills, timeline, and contact.' },
    { id: 'dom-expense', label: 'Expense Tracker', type: 'domain', x: 110, y: 365, keywords: ['expense', 'budget', 'finance', 'money', 'tracker', 'spending', 'income', 'ledger', 'accounting', 'wallet'], desc: 'Personal finance dashboard with transactions, budget gauge, and category chart.' },
    { id: 'dom-commerce', label: 'Shop / Menu Catalog', type: 'domain', x: 110, y: 455, keywords: ['shop', 'store', 'ecommerce', 'grocery', 'cafe', 'restaurant', 'coffee', 'food', 'menu', 'product', 'order'], desc: 'Catalog and cart pattern adaptable to cafes, groceries, and retail shops.' },
    { id: 'dom-workspace', label: 'Utility / Portal', type: 'domain', x: 110, y: 540, keywords: ['task', 'todo', 'fitness', 'gym', 'event', 'travel', 'itinerary', 'invoice', 'calculator', 'library', 'study', 'planner'], desc: 'Modular dashboard pattern for planners, events, fitness, invoices, and portals.' },

    // Component nodes
    { id: 'cmp-hero', label: 'Responsive Hero', type: 'component', x: 300, y: 65, keywords: ['hero', 'banner', 'header', 'landing', 'intro'], desc: 'High-contrast hero banner with primary CTA and KPI highlights.' },
    { id: 'cmp-nav', label: 'Accessible Navbar', type: 'component', x: 300, y: 135, keywords: ['nav', 'navbar', 'menu', 'header', 'navigation'], desc: 'Sticky keyboard-accessible navigation with semantic landmarks.' },
    { id: 'cmp-catalog', label: 'Filterable Grid', type: 'component', x: 300, y: 215, keywords: ['menu', 'catalog', 'grid', 'gallery', 'projects', 'portfolio', 'shop', 'product', 'books', 'classes', 'filter'], desc: 'Category-filtered responsive card grid with live search.' },
    { id: 'cmp-cart', label: 'Order Cart Drawer', type: 'component', x: 300, y: 295, keywords: ['cart', 'order', 'checkout', 'basket', 'buy', 'bakery', 'grocery', 'cafe', 'restaurant'], desc: 'Stateful shopping cart with quantity controls, subtotal, and tax.' },
    { id: 'cmp-booking', label: 'Slot Scheduler', type: 'component', x: 300, y: 370, keywords: ['booking', 'appointment', 'schedule', 'slot', 'date', 'time', 'clinic', 'doctor', 'event', 'rsvp', 'class', 'itinerary'], desc: 'Date and time-slot selector with conflict-free appointment creation.' },
    { id: 'cmp-crud', label: 'Stateful List CRUD', type: 'component', x: 300, y: 445, keywords: ['list', 'add', 'delete', 'task', 'todo', 'expense', 'transaction', 'log', 'tracker', 'itinerary', 'library', 'study', 'crud'], desc: 'Interactive create/toggle/delete item ledger with filtering.' },
    { id: 'cmp-chart', label: 'Inline SVG Chart', type: 'component', x: 300, y: 520, keywords: ['chart', 'graph', 'analytics', 'budget', 'expense', 'finance', 'stats', 'dashboard', 'progress', 'spending'], desc: 'Zero-dependency inline SVG bar/donut visualization updated live.' },

    // Interactive form & helper component nodes
    { id: 'cmp-form', label: 'Validated Form', type: 'component', x: 495, y: 115, keywords: ['form', 'order', 'contact', 'booking', 'signup', 'submit', 'rsvp', 'register', 'invoice', 'email'], desc: 'Client-side validated form with accessible error feedback.' },
    { id: 'cmp-calc', label: 'Live Calculator', type: 'component', x: 495, y: 205, keywords: ['calculator', 'invoice', 'total', 'tax', 'budget', 'estimate', 'price', 'bmi', 'fee'], desc: 'Real-time numeric calculator with line-item subtotals and CSV export.' },
    { id: 'cmp-modal', label: 'Detail Modal', type: 'component', x: 495, y: 295, keywords: ['modal', 'detail', 'preview', 'portfolio', 'project', 'receipt', 'confirm', 'dialog'], desc: 'Focus-friendly dialog modal with Escape key dismiss.' },
    { id: 'cmp-search', label: 'Search & Filter Bar', type: 'component', x: 495, y: 385, keywords: ['search', 'filter', 'find', 'catalog', 'library', 'menu', 'expense', 'tracker', 'projects'], desc: 'Instant client-side filtering across text and category tags.' },
    { id: 'cmp-kpi', label: 'KPI Summary Strip', type: 'component', x: 495, y: 475, keywords: ['stats', 'kpi', 'metric', 'summary', 'dashboard', 'balance', 'income', 'total', 'tracker', 'count'], desc: 'Live calculated metric cards updated on every state mutation.' },
    { id: 'cmp-csv', label: 'CSV Export / Print', type: 'component', x: 495, y: 550, keywords: ['export', 'csv', 'download', 'invoice', 'expense', 'report', 'save'], desc: 'Offline Blob CSV download helper with formula-injection neutralization.' },

    // Pattern nodes
    { id: 'pat-state', label: 'LocalStorage State', type: 'pattern', x: 675, y: 120, keywords: ['save', 'persist', 'offline', 'cart', 'expense', 'task', 'booking', 'tracker', 'itinerary'], desc: 'Safe try/catch localStorage persistence with seed fallback data.' },
    { id: 'pat-theme', label: 'Palette Token System', type: 'pattern', x: 675, y: 235, keywords: ['color', 'colour', 'theme', 'dark', 'light', 'warm', 'modern', 'minimal', 'design', 'style'], desc: 'CSS custom properties enforcing cohesive domain colors and radii.' },
    { id: 'pat-responsive', label: 'Mobile-First Grid', type: 'pattern', x: 675, y: 350, keywords: ['mobile', 'responsive', 'tablet', 'desktop', 'layout', 'grid'], desc: 'Fluid CSS Grid + media breakpoints targeting 360px–1440px.' },
    { id: 'pat-events', label: 'Delegated Events', type: 'pattern', x: 675, y: 465, keywords: ['button', 'click', 'interactive', 'add', 'delete', 'toggle', 'event'], desc: 'Unobtrusive addEventListener delegation — zero inline handlers.' },

    // Guardrail nodes (always linked via SECURED_BY / VERIFIED_BY)
    { id: 'grd-xss', label: 'XSS Escape Guard', type: 'guardrail', x: 845, y: 145, keywords: ['security', 'xss', 'safe', 'escape', 'sanitize', 'form', 'input', 'user'], desc: 'Strict textContent/escapeHtml rendering and CSP meta header.' },
    { id: 'grd-a11y', label: 'WCAG AA A11y Guard', type: 'guardrail', x: 845, y: 300, keywords: ['accessibility', 'a11y', 'label', 'contrast', 'alt', 'keyboard', 'aria', 'ux'], desc: 'Explicit form labels, >=4.5:1 contrast, alt text, focus-visible.' },
    { id: 'grd-offline', label: 'Zero-CDN Offline', type: 'guardrail', x: 845, y: 455, keywords: ['offline', 'local', 'no-api', 'self-contained', 'security', 'script'], desc: 'No external scripts, trackers, fonts, or API keys required.' }
  ];

  const EDGES = [
    // Domains -> Components
    { from: 'dom-bakery', to: 'cmp-hero', rel: 'USES' },
    { from: 'dom-bakery', to: 'cmp-nav', rel: 'USES' },
    { from: 'dom-bakery', to: 'cmp-catalog', rel: 'USES' },
    { from: 'dom-bakery', to: 'cmp-cart', rel: 'REQUIRES' },
    { from: 'dom-bakery', to: 'cmp-form', rel: 'REQUIRES' },

    { from: 'dom-clinic', to: 'cmp-hero', rel: 'USES' },
    { from: 'dom-clinic', to: 'cmp-nav', rel: 'USES' },
    { from: 'dom-clinic', to: 'cmp-booking', rel: 'REQUIRES' },
    { from: 'dom-clinic', to: 'cmp-crud', rel: 'USES' },
    { from: 'dom-clinic', to: 'cmp-form', rel: 'REQUIRES' },

    { from: 'dom-portfolio', to: 'cmp-hero', rel: 'USES' },
    { from: 'dom-portfolio', to: 'cmp-nav', rel: 'USES' },
    { from: 'dom-portfolio', to: 'cmp-catalog', rel: 'REQUIRES' },
    { from: 'dom-portfolio', to: 'cmp-modal', rel: 'USES' },
    { from: 'dom-portfolio', to: 'cmp-form', rel: 'USES' },

    { from: 'dom-expense', to: 'cmp-nav', rel: 'USES' },
    { from: 'dom-expense', to: 'cmp-kpi', rel: 'REQUIRES' },
    { from: 'dom-expense', to: 'cmp-crud', rel: 'REQUIRES' },
    { from: 'dom-expense', to: 'cmp-chart', rel: 'REQUIRES' },
    { from: 'dom-expense', to: 'cmp-csv', rel: 'USES' },

    { from: 'dom-commerce', to: 'cmp-hero', rel: 'USES' },
    { from: 'dom-commerce', to: 'cmp-catalog', rel: 'REQUIRES' },
    { from: 'dom-commerce', to: 'cmp-cart', rel: 'REQUIRES' },
    { from: 'dom-commerce', to: 'cmp-search', rel: 'USES' },

    { from: 'dom-workspace', to: 'cmp-kpi', rel: 'USES' },
    { from: 'dom-workspace', to: 'cmp-crud', rel: 'REQUIRES' },
    { from: 'dom-workspace', to: 'cmp-search', rel: 'USES' },
    { from: 'dom-workspace', to: 'cmp-calc', rel: 'USES' },
    { from: 'dom-workspace', to: 'cmp-booking', rel: 'USES' },

    // Components -> Components / Patterns
    { from: 'cmp-catalog', to: 'cmp-search', rel: 'COMPOSES' },
    { from: 'cmp-cart', to: 'cmp-form', rel: 'DEPENDS_ON' },
    { from: 'cmp-cart', to: 'cmp-modal', rel: 'TRIGGERS' },
    { from: 'cmp-booking', to: 'cmp-form', rel: 'DEPENDS_ON' },
    { from: 'cmp-crud', to: 'cmp-search', rel: 'COMPOSES' },
    { from: 'cmp-crud', to: 'pat-state', rel: 'PERSISTS_IN' },
    { from: 'cmp-crud', to: 'pat-events', rel: 'USES' },
    { from: 'cmp-cart', to: 'pat-state', rel: 'PERSISTS_IN' },
    { from: 'cmp-booking', to: 'pat-state', rel: 'PERSISTS_IN' },
    { from: 'cmp-chart', to: 'cmp-kpi', rel: 'PAIRS_WITH' },
    { from: 'cmp-calc', to: 'cmp-csv', rel: 'EXPORTS_VIA' },
    { from: 'cmp-hero', to: 'pat-theme', rel: 'STYLED_BY' },
    { from: 'cmp-nav', to: 'pat-responsive', rel: 'ADAPTS_WITH' },
    { from: 'cmp-catalog', to: 'pat-responsive', rel: 'ADAPTS_WITH' },
    { from: 'cmp-modal', to: 'pat-events', rel: 'USES' },

    // Patterns -> Guardrails
    { from: 'cmp-form', to: 'grd-xss', rel: 'SECURED_BY' },
    { from: 'cmp-crud', to: 'grd-xss', rel: 'SECURED_BY' },
    { from: 'pat-events', to: 'grd-xss', rel: 'ENFORCES' },
    { from: 'cmp-form', to: 'grd-a11y', rel: 'VERIFIED_BY' },
    { from: 'pat-theme', to: 'grd-a11y', rel: 'VERIFIED_BY' },
    { from: 'pat-responsive', to: 'grd-a11y', rel: 'VERIFIED_BY' },
    { from: 'cmp-chart', to: 'grd-offline', rel: 'ENFORCES' },
    { from: 'pat-state', to: 'grd-offline', rel: 'ENFORCES' },
    { from: 'cmp-csv', to: 'grd-xss', rel: 'SECURED_BY' }
  ];

  const DOMAIN_NODE_MAP = {
    bakery: 'dom-bakery',
    clinic: 'dom-clinic',
    portfolio: 'dom-portfolio',
    expense: 'dom-expense',
    cafe: 'dom-commerce',
    restaurant: 'dom-commerce',
    grocery: 'dom-commerce',
    ecommerce: 'dom-commerce',
    fitness: 'dom-workspace',
    events: 'dom-workspace',
    tasks: 'dom-workspace',
    travel: 'dom-workspace',
    invoice: 'dom-workspace',
    library: 'dom-workspace',
    custom: 'dom-workspace'
  };

  function getNodeMap() {
    const map = {};
    for (const n of NODES) map[n.id] = n;
    return map;
  }

  /**
   * GraphRAG-style retrieval:
   * 1. Seed domain + keyword matches with weighted scores.
   * 2. Traverse 2 hops across directed edges to pull structural dependencies & guardrails.
   * 3. Return ordered retrieved node IDs, traversed edges, hop breakdown, and rationales.
   */
  function retrieve(plan) {
    const nodeMap = getNodeMap();
    const rawTokens = ((plan && plan.rawPrompt) || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const featureTokens = (plan && Array.isArray(plan.features) ? plan.features : []).map((f) => String(f).toLowerCase());
    const tokens = new Set([...rawTokens, ...featureTokens]);

    const scores = {};
    const reasons = {};

    const primaryDomainNode = DOMAIN_NODE_MAP[(plan && plan.appType) || 'custom'] || 'dom-workspace';
    scores[primaryDomainNode] = 10;
    reasons[primaryDomainNode] = 'Matched primary domain "' + ((plan && plan.appType) || 'custom') + '"';

    // Score direct keyword overlap
    for (const node of NODES) {
      let hit = 0;
      const matched = [];
      for (const kw of node.keywords) {
        if (tokens.has(kw) || (plan && plan.rawPrompt && plan.rawPrompt.toLowerCase().includes(kw))) {
          hit += node.type === 'domain' ? 4 : node.type === 'component' ? 3 : 2;
          matched.push(kw);
        }
      }
      if (hit > 0) {
        scores[node.id] = (scores[node.id] || 0) + hit;
        if (!reasons[node.id]) {
          reasons[node.id] = 'Keyword match: ' + matched.slice(0, 3).join(', ');
        }
      }
    }

    // Explicit feature mapping for high precision
    const featureNodeBoost = {
      menu: 'cmp-catalog',
      cart: 'cmp-cart',
      orderForm: 'cmp-form',
      booking: 'cmp-booking',
      schedule: 'cmp-booking',
      portfolioGrid: 'cmp-catalog',
      projectModal: 'cmp-modal',
      contactForm: 'cmp-form',
      expenseLog: 'cmp-crud',
      budgetChart: 'cmp-chart',
      calculator: 'cmp-calc',
      taskList: 'cmp-crud',
      searchFilter: 'cmp-search',
      metrics: 'cmp-kpi',
      csvExport: 'cmp-csv',
      localStorage: 'pat-state'
    };
    for (const feat of (plan && plan.features) || []) {
      const target = featureNodeBoost[feat];
      if (target) {
        scores[target] = (scores[target] || 0) + 5;
        reasons[target] = reasons[target] || ('Required by feature "' + feat + '"');
      }
    }

    // Hop 0: seed set
    const seedIds = Object.keys(scores).sort((a, b) => scores[b] - scores[a]).slice(0, 7);
    const retrievedSet = new Set(seedIds);
    const hopOf = {};
    for (const id of seedIds) hopOf[id] = 0;

    // 2-hop directed BFS traversal
    const activeEdges = [];
    const seenEdgeKey = new Set();

    for (let hop = 1; hop <= 2; hop++) {
      const frontier = Array.from(retrievedSet).filter((id) => hopOf[id] === hop - 1);
      for (const src of frontier) {
        for (const edge of EDGES) {
          if (edge.from === src) {
            const key = edge.from + '->' + edge.to;
            if (!seenEdgeKey.has(key)) {
              seenEdgeKey.add(key);
              activeEdges.push(edge);
            }
            if (!retrievedSet.has(edge.to)) {
              retrievedSet.add(edge.to);
              hopOf[edge.to] = hop;
              scores[edge.to] = Math.max(1, (scores[src] || 4) - hop * 1.5);
              reasons[edge.to] = hop + '-hop ' + edge.rel + ' from ' + (nodeMap[src] ? nodeMap[src].label : src);
            }
          }
        }
      }
    }

    // Always enforce the 3 guardrail nodes for trust-aware generation
    for (const gid of ['grd-xss', 'grd-a11y', 'grd-offline']) {
      if (!retrievedSet.has(gid)) {
        retrievedSet.add(gid);
        hopOf[gid] = 2;
        scores[gid] = 3;
        reasons[gid] = 'Trust Policy invariant guardrail';
      }
    }

    // Include edges connecting any two retrieved nodes
    for (const edge of EDGES) {
      if (retrievedSet.has(edge.from) && retrievedSet.has(edge.to)) {
        const key = edge.from + '->' + edge.to;
        if (!seenEdgeKey.has(key)) {
          seenEdgeKey.add(key);
          activeEdges.push(edge);
        }
      }
    }

    const retrievedNodes = Array.from(retrievedSet)
      .map((id) => ({
        id,
        label: nodeMap[id].label,
        type: nodeMap[id].type,
        hop: hopOf[id],
        score: Number((scores[id] || 1).toFixed(1)),
        reason: reasons[id] || 'Structural dependency'
      }))
      .sort((a, b) => a.hop - b.hop || b.score - a.score);

    const groundingScore = Math.min(
      100,
      Math.round(
        (retrievedNodes.filter((n) => n.type === 'component').length / 5) * 45 +
        (retrievedNodes.filter((n) => n.type === 'guardrail').length / 3) * 35 +
        (retrievedNodes.filter((n) => n.type === 'pattern').length / 3) * 20
      )
    );

    return {
      totalNodes: NODES.length,
      totalEdges: EDGES.length,
      retrievedIds: retrievedNodes.map((n) => n.id),
      retrievedNodes,
      activeEdges,
      groundingScore,
      toolCalls: [
        'kg_tokenize(prompt_terms=' + tokens.size + ')',
        'kg_seed_match(primary="' + primaryDomainNode + '", seeds=' + seedIds.length + ')',
        'kg_bfs_traverse(max_hops=2, nodes=' + retrievedNodes.length + ', edges=' + activeEdges.length + ')'
      ]
    };
  }

  return {
    NODES,
    EDGES,
    DOMAIN_NODE_MAP,
    retrieve
  };
});

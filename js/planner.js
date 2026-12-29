(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AgentForge = root.AgentForge || {};
    root.AgentForge.Planner = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PALETTES = {
    amber: {
      name: 'Warm Artisan Amber',
      bg: '#fffaf3',
      surface: '#ffffff',
      surfaceAlt: '#fdf2e3',
      text: '#23170d',
      muted: '#614933',
      accent: '#b45309',
      accentHover: '#92400e',
      accentSoft: '#fef3c7',
      btnText: '#ffffff',
      border: '#e7d5bc',
      dark: false
    },
    teal: {
      name: 'Clinical Teal',
      bg: '#f2faf9',
      surface: '#ffffff',
      surfaceAlt: '#e4f4f1',
      text: '#0f2626',
      muted: '#3b5958',
      accent: '#0f766e',
      accentHover: '#115e59',
      accentSoft: '#ccfbf1',
      btnText: '#ffffff',
      border: '#c5e2dd',
      dark: false
    },
    indigo: {
      name: 'Studio Indigo',
      bg: '#0c1220',
      surface: '#141d31',
      surfaceAlt: '#1b2640',
      text: '#f1f5f9',
      muted: '#94a3b8',
      accent: '#4f46e5',
      accentHover: '#4338ca',
      accentSoft: '#1e244d',
      btnText: '#ffffff',
      border: '#273452',
      dark: true
    },
    emerald: {
      name: 'Ledger Emerald',
      bg: '#f3f8f5',
      surface: '#ffffff',
      surfaceAlt: '#e6f2ec',
      text: '#10241b',
      muted: '#3f5a4d',
      accent: '#047857',
      accentHover: '#065f46',
      accentSoft: '#d1fae5',
      btnText: '#ffffff',
      border: '#c6dfd2',
      dark: false
    },
    rose: {
      name: 'Berry Rose',
      bg: '#fdf4f6',
      surface: '#ffffff',
      surfaceAlt: '#f9e6eb',
      text: '#281018',
      muted: '#613c47',
      accent: '#be123c',
      accentHover: '#9f1239',
      accentSoft: '#ffe4e6',
      btnText: '#ffffff',
      border: '#ecd0d8',
      dark: false
    },
    blue: {
      name: 'Ocean Blue',
      bg: '#f2f6fc',
      surface: '#ffffff',
      surfaceAlt: '#e4ecf8',
      text: '#102033',
      muted: '#41556c',
      accent: '#1d4ed8',
      accentHover: '#1e40af',
      accentSoft: '#dbeafe',
      btnText: '#ffffff',
      border: '#c7d6ea',
      dark: false
    },
    violet: {
      name: 'Electric Violet',
      bg: '#100d1e',
      surface: '#1a1530',
      surfaceAlt: '#241e42',
      text: '#f5f3ff',
      muted: '#b5add4',
      accent: '#7c3aed',
      accentHover: '#6d28d9',
      accentSoft: '#2d2154',
      btnText: '#ffffff',
      border: '#342b5c',
      dark: true
    },
    slate: {
      name: 'Minimal Slate',
      bg: '#f8fafc',
      surface: '#ffffff',
      surfaceAlt: '#eef2f6',
      text: '#0f172a',
      muted: '#475569',
      accent: '#334155',
      accentHover: '#1e293b',
      accentSoft: '#e2e8f0',
      btnText: '#ffffff',
      border: '#cbd5e1',
      dark: false
    }
  };

  const DOMAIN_RULES = [
    { type: 'bakery', label: 'Artisan Bakery Storefront', defaultPalette: 'amber', defaultBrand: 'Golden Crust Bakery', keywords: ['bakery', 'bakehouse', 'cake', 'bread', 'pastry', 'pastries', 'croissant', 'cupcake', 'sourdough', 'cookie', 'dessert', 'patisserie'] },
    { type: 'clinic', label: 'Clinic Appointment Portal', defaultPalette: 'teal', defaultBrand: 'CarePulse Clinic', keywords: ['clinic', 'doctor', 'hospital', 'appointment', 'dental', 'dentist', 'medical', 'health', 'patient', 'therapy', 'healthcare', 'pediatric'] },
    { type: 'portfolio', label: 'Creative Portfolio Site', defaultPalette: 'indigo', defaultBrand: 'Aarav Menon Studio', keywords: ['portfolio', 'developer', 'designer', 'freelancer', 'showcase', 'resume', 'cv', 'personal site', 'projects', 'engineer'] },
    { type: 'expense', label: 'Expense & Budget Tracker', defaultPalette: 'emerald', defaultBrand: 'LedgerFlow', keywords: ['expense', 'budget', 'finance', 'money', 'spending', 'income', 'ledger', 'wallet', 'cashflow', 'savings'] },
    { type: 'cafe', label: 'Specialty Cafe & Menu', defaultPalette: 'amber', defaultBrand: 'Roast & Bloom Cafe', keywords: ['cafe', 'coffee', 'espresso', 'tea', 'bistro', 'barista', 'latte'] },
    { type: 'restaurant', label: 'Restaurant Ordering App', defaultPalette: 'rose', defaultBrand: 'Spice Route Kitchen', keywords: ['restaurant', 'diner', 'tiffin', 'biryani', 'pizza', 'burger', 'kitchen', 'table booking', 'dining', 'food'] },
    { type: 'grocery', label: 'Local Grocery Store', defaultPalette: 'emerald', defaultBrand: 'FreshBasket Market', keywords: ['grocery', 'supermarket', 'organic', 'produce', 'vegetables', 'fruits', 'store', 'kirana', 'market'] },
    { type: 'fitness', label: 'Fitness & Class Studio', defaultPalette: 'violet', defaultBrand: 'PulseFit Studio', keywords: ['fitness', 'gym', 'yoga', 'workout', 'trainer', 'pilates', 'crossfit', 'wellness', 'studio'] },
    { type: 'events', label: 'Event Hub & RSVP App', defaultPalette: 'violet', defaultBrand: 'CampusPulse Events', keywords: ['event', 'conference', 'hackathon', 'meetup', 'rsvp', 'festival', 'concert', 'workshop', 'seminar', 'tech event'] },
    { type: 'tasks', label: 'Study & Task Planner', defaultPalette: 'blue', defaultBrand: 'FocusBoard Planner', keywords: ['task', 'todo', 'to-do', 'study', 'planner', 'kanban', 'checklist', 'homework', 'revision', 'productivity'] },
    { type: 'travel', label: 'Travel Itinerary Builder', defaultPalette: 'blue', defaultBrand: 'WanderPlan Studio', keywords: ['travel', 'trip', 'itinerary', 'tour', 'vacation', 'flight', 'hotel', 'destination', 'explore'] },
    { type: 'invoice', label: 'Invoice & Fee Calculator', defaultPalette: 'slate', defaultBrand: 'BillCraft Studio', keywords: ['invoice', 'billing', 'calculator', 'gst', 'estimate', 'quote', 'receipt', 'freelance bill'] },
    { type: 'library', label: 'Community Library Portal', defaultPalette: 'blue', defaultBrand: 'PageTurn Library', keywords: ['library', 'bookstore', 'book store', 'book shop', 'book', 'books', 'catalog', 'borrow', 'reading', 'author', 'archive'] }
  ];

  const COLOR_KEYWORDS = [
    { key: 'amber', words: ['warm', 'amber', 'orange', 'gold', 'golden', 'bakery', 'honey', 'caramel', 'brown', 'cream', 'cozy'] },
    { key: 'teal', words: ['teal', 'mint', 'aqua', 'turquoise', 'calm', 'medical', 'clean'] },
    { key: 'emerald', words: ['green', 'emerald', 'fresh', 'organic', 'nature', 'forest', 'leaf', 'money'] },
    { key: 'rose', words: ['rose', 'red', 'pink', 'berry', 'crimson', 'coral', 'strawberry', 'floral'] },
    { key: 'blue', words: ['blue', 'ocean', 'sky', 'navy', 'cobalt', 'azure', 'corporate'] },
    { key: 'violet', words: ['purple', 'violet', 'lavender', 'neon', 'cyber', 'futuristic', 'magenta'] },
    { key: 'indigo', words: ['indigo', 'dark', 'midnight', 'sleek', 'modern', 'obsidian'] },
    { key: 'slate', words: ['minimal', 'monochrome', 'gray', 'grey', 'slate', 'black and white', 'simple'] }
  ];

  const FEATURE_KEYWORDS = [
    { id: 'menu', label: 'Menu / Catalog', words: ['menu', 'catalog', 'items', 'products', 'dishes', 'cakes', 'books', 'services', 'classes'] },
    { id: 'cart', label: 'Order Cart', words: ['cart', 'order', 'checkout', 'basket', 'buy', 'shop', 'add to cart', 'purchase'] },
    { id: 'orderForm', label: 'Order Form', words: ['order form', 'order', 'checkout', 'delivery', 'pickup'] },
    { id: 'booking', label: 'Booking & Slots', words: ['book', 'booking', 'appointment', 'slot', 'reserve', 'reservation', 'schedule', 'rsvp'] },
    { id: 'portfolioGrid', label: 'Project Showcase', words: ['project', 'projects', 'showcase', 'gallery', 'work', 'case study', 'portfolio'] },
    { id: 'projectModal', label: 'Detail Modal', words: ['modal', 'detail', 'details', 'preview', 'popup', 'dialog', 'case study'] },
    { id: 'contactForm', label: 'Contact Form', words: ['contact', 'message', 'inquiry', 'email', 'reach out', 'feedback'] },
    { id: 'expenseLog', label: 'Transaction Log', words: ['expense', 'transaction', 'income', 'spend', 'spending', 'ledger', 'log', 'budget', 'entry'] },
    { id: 'budgetChart', label: 'Category Chart', words: ['chart', 'graph', 'breakdown', 'visual', 'analytics', 'budget', 'category', 'dashboard', 'report'] },
    { id: 'calculator', label: 'Live Calculator', words: ['calculator', 'calculate', 'invoice', 'tax', 'gst', 'estimate', 'subtotal', 'fee'] },
    { id: 'taskList', label: 'Add / Delete List', words: ['task', 'todo', 'to-do', 'list', 'add', 'delete', 'checklist', 'itinerary', 'planner', 'borrow', 'track'] },
    { id: 'searchFilter', label: 'Search & Filter', words: ['search', 'filter', 'find', 'category', 'categories', 'sort', 'tag'] },
    { id: 'metrics', label: 'KPI Summary', words: ['stats', 'summary', 'metric', 'kpi', 'total', 'balance', 'dashboard', 'count'] },
    { id: 'csvExport', label: 'CSV Export', words: ['export', 'csv', 'download', 'report', 'sheet', 'print'] },
    { id: 'reviews', label: 'Reviews & Ratings', words: ['review', 'reviews', 'testimonial', 'rating', 'stars'] },
    { id: 'localStorage', label: 'Offline Persistence', words: ['save', 'persist', 'remember', 'offline', 'local', 'tracker', 'cart', 'booking', 'task', 'expense'] }
  ];

  const DOMAIN_DEFAULT_FEATURES = {
    bakery: ['menu', 'cart', 'orderForm', 'searchFilter', 'reviews', 'localStorage'],
    clinic: ['booking', 'searchFilter', 'metrics', 'contactForm', 'localStorage'],
    portfolio: ['portfolioGrid', 'projectModal', 'searchFilter', 'contactForm', 'metrics'],
    expense: ['expenseLog', 'budgetChart', 'metrics', 'searchFilter', 'csvExport', 'localStorage'],
    cafe: ['menu', 'cart', 'orderForm', 'searchFilter', 'localStorage'],
    restaurant: ['menu', 'cart', 'orderForm', 'searchFilter', 'reviews', 'localStorage'],
    grocery: ['menu', 'cart', 'orderForm', 'searchFilter', 'localStorage'],
    fitness: ['menu', 'booking', 'searchFilter', 'metrics', 'localStorage'],
    events: ['menu', 'booking', 'searchFilter', 'metrics', 'contactForm', 'localStorage'],
    tasks: ['taskList', 'searchFilter', 'metrics', 'localStorage'],
    travel: ['taskList', 'budgetChart', 'metrics', 'searchFilter', 'localStorage'],
    invoice: ['calculator', 'csvExport', 'metrics', 'localStorage'],
    library: ['menu', 'taskList', 'searchFilter', 'metrics', 'localStorage']
  };

  // Words that end a business name: "Anbu Bakery with order form" -> "Anbu Bakery".
  const NAME_STOP = /\s+(?:with|and|that|which|where|having|featuring|including|using|in|for|to|has|needs?)\b[\s\S]*$/i;
  // "for College Students" describes an audience, not a business.
  const NOT_A_NAME = /^(?:my|our|a|an|the|small|local|personal|modern|simple|dark|light|online|college|school|students?|kids|everyone|people|customers|users|beginners)\b/i;

  function cleanName(raw) {
    let name = String(raw || '')
      .split(/[,;:!?()\n]|(?<!\b(?:Dr|Mr|Mrs|Ms|St))\./)[0]
      .replace(NAME_STOP, '')
      .trim()
      .slice(0, 32)
      .trim();
    // "sweet crumbs" -> "Sweet Crumbs"; names that already use capitals are kept as typed.
    if (name && name === name.toLowerCase()) {
      name = name.replace(/(^|\s)(\p{L})/gu, (m, gap, ch) => gap + ch.toUpperCase());
    }
    return name;
  }

  function detectBrandName(prompt, fallback) {
    const text = prompt.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
    const NAME_CHARS = "[\\p{L}\\p{M}\\p{N} &+.'-]";
    const quoted =
      text.match(new RegExp('"(' + NAME_CHARS + '{2,32})"', 'u')) ||
      text.match(new RegExp("(?<![\\p{L}\\p{N}])'(" + NAME_CHARS + "{2,32}?)'(?![\\p{L}\\p{N}])", 'u'));
    if (quoted) return quoted[1].trim();

    const called = text.match(/\b(?:called|named|brand(?:\s+name)?(?:\s+is)?)\s+([\p{L}\p{N}][^"<>]*)/iu);
    if (called) {
      const name = cleanName(called[1]);
      if (name.length >= 2) return name;
    }

    const forShop = text.match(/\b[Ff]or\s+(?:(?:my|our|a|an)\s+)?(\p{Lu}[^"<>]*)/u);
    if (forShop) {
      const name = cleanName(forShop[1]);
      if (name.length >= 2 && !NOT_A_NAME.test(name)) return name;
    }
    return fallback;
  }

  // Whole-word match (plural allowed), so "tea" no longer matches inside "steam".
  function hasWord(text, word) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    return new RegExp('(?<![a-z0-9])' + escaped + '(?:s|es)?(?![a-z0-9])', 'i').test(text);
  }

  function sanitizePrompt(raw) {
    return String(raw || '').trim().replace(/\s+/g, ' ').slice(0, 600);
  }

  function detectDomain(lower) {
    let best = { rule: null, score: 0 };
    for (const rule of DOMAIN_RULES) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (hasWord(lower, kw)) {
          score += kw.includes(' ') ? 5 : 3;
        }
      }
      if (score > best.score) {
        best = { rule, score };
      }
    }
    if (!best.rule) {
      return {
        type: 'tasks',
        detectedFromKeyword: false,
        label: 'Interactive Web App',
        defaultPalette: 'indigo',
        defaultBrand: 'ForgeApp Workspace'
      };
    }
    return {
      type: best.rule.type,
      detectedFromKeyword: true,
      label: best.rule.label,
      defaultPalette: best.rule.defaultPalette,
      defaultBrand: best.rule.defaultBrand
    };
  }

  function detectPalette(lower, defaultKey) {
    for (const entry of COLOR_KEYWORDS) {
      for (const w of entry.words) {
        const re = new RegExp('\\b' + w.replace(/\s+/g, '\\s+') + '\\b', 'i');
        if (re.test(lower)) {
          return { key: entry.key, explicitlyRequested: true, ...PALETTES[entry.key] };
        }
      }
    }
    const key = PALETTES[defaultKey] ? defaultKey : 'indigo';
    return { key, explicitlyRequested: false, ...PALETTES[key] };
  }

  function detectFeatures(lower, appType) {
    const found = new Set(DOMAIN_DEFAULT_FEATURES[appType] || ['taskList', 'searchFilter', 'metrics', 'localStorage']);
    const explicitlyMatched = [];
    for (const feat of FEATURE_KEYWORDS) {
      for (const w of feat.words) {
        if (hasWord(lower, w)) {
          found.add(feat.id);
          explicitlyMatched.push(feat.id);
          break;
        }
      }
    }
    return {
      features: Array.from(found),
      explicitlyMatched: Array.from(new Set(explicitlyMatched))
    };
  }

  function buildDataModel(appType) {
    const models = {
      bakery: ['Product {id, name, category, price, badge}', 'CartItem {productId, qty}', 'Order {id, customer, phone, deliveryType, date, items, total}'],
      clinic: ['Doctor {id, name, specialty, room, fee}', 'Slot {time, available}', 'Appointment {id, doctorId, patient, phone, date, slot, status}'],
      portfolio: ['Project {id, title, category, stack, impact, summary}', 'Skill {name, level}', 'Inquiry {id, name, email, message, createdAt}'],
      expense: ['Transaction {id, type, title, category, amount, date}', 'Budget {monthlyLimit, spent, balance}'],
      cafe: ['MenuItem {id, name, category, price, tag}', 'CartItem {itemId, qty}', 'Order {id, tableOrName, note, total}'],
      restaurant: ['Dish {id, name, category, price, veg}', 'CartItem {dishId, qty}', 'Order {id, customer, mode, total}'],
      grocery: ['Product {id, name, category, unit, price}', 'CartItem {productId, qty}', 'Order {id, address, slot, total}'],
      fitness: ['ClassItem {id, name, coach, category, spots, duration}', 'Booking {id, member, classId, date, status}'],
      events: ['Session {id, title, track, speaker, time, seats}', 'RSVP {id, attendee, email, sessionId}'],
      tasks: ['Task {id, title, category, priority, due, done}'],
      travel: ['Stop {id, day, place, category, cost, booked}'],
      invoice: ['LineItem {id, description, qty, rate}', 'Invoice {number, client, taxPct, subtotal, total}'],
      library: ['Book {id, title, author, genre, available, borrowedBy}']
    };
    return models[appType] || models.tasks;
  }

  function buildSections(appType, features) {
    const sections = ['Header & Navigation', 'Hero Banner'];
    if (features.includes('metrics')) sections.push('KPI Metrics Strip');
    if (features.includes('menu') || features.includes('portfolioGrid')) sections.push('Searchable Filter Grid');
    if (features.includes('cart')) sections.push('Live Order Cart & Checkout');
    if (features.includes('booking')) sections.push('Appointment / Slot Scheduler');
    if (features.includes('calculator')) sections.push('Interactive Line-Item Calculator');
    if (features.includes('expenseLog')) sections.push('Transaction Form & Ledger');
    if (features.includes('budgetChart')) sections.push('Inline SVG Analytics Chart');
    if (features.includes('taskList')) sections.push('Interactive CRUD List Manager');
    if (features.includes('reviews')) sections.push('Customer Reviews');
    if (features.includes('contactForm')) sections.push('Validated Contact Form');
    sections.push('Accessible Footer');
    return sections;
  }

  function plan(rawPrompt) {
    const prompt = sanitizePrompt(rawPrompt);
    const lower = prompt.toLowerCase();
    const domain = detectDomain(lower);
    const palette = detectPalette(lower, domain.defaultPalette);
    const { features, explicitlyMatched } = detectFeatures(lower, domain.type);
    const brandName = detectBrandName(prompt, domain.defaultBrand);
    const dataModel = buildDataModel(domain.type);
    const sections = buildSections(domain.type, features);

    // Heuristic prompt clarity score (affects confidence notes, never blocks valid prompts)
    const clarity = Math.min(
      1,
      0.72 +
        (domain.detectedFromKeyword ? 0.12 : 0) +
        (explicitlyMatched.length > 0 ? Math.min(0.12, explicitlyMatched.length * 0.04) : 0) +
        (prompt.split(' ').length >= 5 ? 0.04 : 0)
    );

    const slug = brandName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'agentforge-app';

    return {
      rawPrompt: prompt,
      appType: domain.type,
      appLabel: domain.label,
      brandName,
      slug,
      palette,
      features,
      explicitlyMatched,
      dataModel,
      sections,
      clarity: Number(clarity.toFixed(2)),
      detectedFromKeyword: domain.detectedFromKeyword,
      summary: domain.label + ' for "' + brandName + '" using ' + palette.name + ' palette and ' + features.length + ' features.',
      toolCalls: [
        'parse_intent(words=' + prompt.split(' ').filter(Boolean).length + ', domain="' + domain.type + '")',
        'detect_palette(theme="' + palette.key + '", explicit=' + palette.explicitlyRequested + ')',
        'extract_features(count=' + features.length + ', schema_entities=' + dataModel.length + ')'
      ]
    };
  }

  return {
    PALETTES,
    DOMAIN_RULES,
    FEATURE_KEYWORDS,
    plan
  };
});

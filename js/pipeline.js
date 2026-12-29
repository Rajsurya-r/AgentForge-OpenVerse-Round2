(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const Planner = require('./planner');
    const KG = require('./knowledge-graph');
    const Generator = require('./generator');
    const Verifier = require('./verifier');
    module.exports = factory(Planner, KG, Generator, Verifier);
  } else {
    root.AgentForge = root.AgentForge || {};
    root.AgentForge.Pipeline = factory(
      root.AgentForge.Planner,
      root.AgentForge.KnowledgeGraph,
      root.AgentForge.Generator,
      root.AgentForge.Verifier
    );
  }
})(typeof self !== 'undefined' ? self : this, function (Planner, KG, Generator, Verifier) {
  'use strict';

  const EXAMPLE_PROMPTS = [
    {
      id: 'bakery',
      label: 'Bakery Website',
      prompt: 'Build a warm amber bakery website called "Golden Crust Bakery" with menu categories, order cart, validated order form, and customer reviews.'
    },
    {
      id: 'clinic',
      label: 'Clinic Booking',
      prompt: 'Build a clean teal clinic appointment booking portal called "CarePulse Clinic" with doctor roster, time-slot picker, and upcoming visits tracker.'
    },
    {
      id: 'portfolio',
      label: 'Developer Portfolio',
      prompt: 'Create a sleek dark indigo developer portfolio called "Aarav Menon Studio" with filterable projects, modal case studies, skills, and contact form.'
    },
    {
      id: 'expense',
      label: 'Expense Tracker',
      prompt: 'Build a green expense tracker called "LedgerFlow" with income/expense form, live category SVG chart, search filter, delete, and CSV export.'
    }
  ];

  const EVAL_PROMPTS = [
    { id: 'E01', name: 'Artisan Bakery Storefront', prompt: EXAMPLE_PROMPTS[0].prompt, expectedType: 'bakery' },
    { id: 'E02', name: 'Clinic Appointment Portal', prompt: EXAMPLE_PROMPTS[1].prompt, expectedType: 'clinic' },
    { id: 'E03', name: 'Developer Portfolio', prompt: EXAMPLE_PROMPTS[2].prompt, expectedType: 'portfolio' },
    { id: 'E04', name: 'Personal Expense Tracker', prompt: EXAMPLE_PROMPTS[3].prompt, expectedType: 'expense' },
    { id: 'E05', name: 'Specialty Cafe Menu', prompt: 'Create a warm amber specialty coffee cafe menu called "Roast & Bloom" with drink categories, search filter, and quick table order list.', expectedType: 'cafe' },
    { id: 'E06', name: 'Local Grocery Store', prompt: 'Build a fresh green local grocery store app called "FreshBasket" with organic produce aisles, search filter, and add/delete shopping list.', expectedType: 'grocery' },
    { id: 'E07', name: 'Restaurant Order Board', prompt: 'Build a rose red restaurant ordering app called "Spice Route Kitchen" with dishes by course, filter pills, and order requests.', expectedType: 'restaurant' },
    { id: 'E08', name: 'Fitness Class Studio', prompt: 'Create a purple fitness gym class booking app called "PulseFit Studio" with yoga and strength classes, search, and session reservations.', expectedType: 'fitness' },
    { id: 'E09', name: 'Tech Event Hub & RSVP', prompt: 'Build a modern violet tech event hub called "CampusPulse Events" with keynote schedule, workshop tracks, and RSVP registration form.', expectedType: 'events' },
    { id: 'E10', name: 'Study Task Planner', prompt: 'Build a blue student study task planner called "FocusBoard" with priority filters, add/delete checklist, completion toggle, and KPI stats.', expectedType: 'tasks' },
    { id: 'E11', name: 'Travel Itinerary Builder', prompt: 'Create an ocean blue travel itinerary planner called "WanderPlan" with day-by-day stops, activity categories, and trip budget list.', expectedType: 'travel' },
    { id: 'E12', name: 'Freelance Invoice Calculator', prompt: 'Build a minimal slate freelance invoice calculator called "BillCraft" with hours, rate, live GST calculation, and line-item tracker.', expectedType: 'invoice' }
  ];

  function nowMs() {
    if (typeof performance !== 'undefined' && performance.now) return performance.now();
    return Date.now();
  }

  function makeEvent(agent, status, message, payload) {
    return {
      ts: new Date().toISOString(),
      agent,
      status,
      message,
      payload: payload || null
    };
  }

  /**
   * Synchronous end-to-end execution of the 6-agent pipeline with bounded retries.
   * Returns complete state, trace log, retry history, and final artifacts.
   */
  function runPipeline(rawPrompt, options) {
    const opts = options || {};
    const maxRetries = typeof opts.maxRetries === 'number' ? opts.maxRetries : Verifier.MAX_RETRIES;
    const totalStart = nowMs();
    const trace = [];
    const agentMetrics = {};

    // Agent 1: Planner
    let t0 = nowMs();
    const plan = Planner.plan(rawPrompt);
    agentMetrics.planner = { ms: Math.max(1, Math.round(nowMs() - t0)), status: 'pass', summary: plan.summary, toolCalls: plan.toolCalls };
    trace.push(makeEvent('Planner', 'pass', plan.summary, { appType: plan.appType, palette: plan.palette.key, features: plan.features, clarity: plan.clarity }));

    // Agent 2: GraphRAG Retriever
    t0 = nowMs();
    const retrieval = KG.retrieve(plan);
    agentMetrics.retriever = {
      ms: Math.max(1, Math.round(nowMs() - t0)),
      status: 'pass',
      summary: 'Retrieved ' + retrieval.retrievedNodes.length + '/' + retrieval.totalNodes + ' nodes & ' + retrieval.activeEdges.length + ' edges (grounding ' + retrieval.groundingScore + '%).',
      toolCalls: retrieval.toolCalls
    };
    trace.push(makeEvent('GraphRAG Retriever', 'pass', agentMetrics.retriever.summary, { retrievedIds: retrieval.retrievedIds, groundingScore: retrieval.groundingScore }));

    // Agent 3: Generator
    t0 = nowMs();
    const gen = Generator.generate(plan, retrieval, { injectDefect: opts.injectDefect });
    let currentHtml = gen.html;
    agentMetrics.generator = { ms: Math.max(1, Math.round(nowMs() - t0)), status: 'pass', summary: gen.summary, toolCalls: gen.toolCalls };
    trace.push(makeEvent('Generator', 'pass', gen.summary + (opts.injectDefect && opts.injectDefect !== 'none' ? ' [Seeded defect: ' + opts.injectDefect + ']' : ''), { filename: gen.filename, lines: gen.lines, kb: gen.kb }));

    // Agents 4, 5, 6: Three-Pass Verifiers + Bounded Auto-Repair Loop
    const retryHistory = [];
    let attempt = 0;
    let verification = null;
    let issuesFoundInitial = 0;
    let issuesFixedTotal = 0;
    const repairStartTotal = nowMs();
    let verifyMs = { syntax: 0, security: 0, ux: 0 };

    while (true) {
      t0 = nowMs();
      const syntax = Verifier.verifySyntax(currentHtml);
      verifyMs.syntax += Math.max(1, Math.round(nowMs() - t0));

      t0 = nowMs();
      const security = Verifier.verifySecurity(currentHtml);
      verifyMs.security += Math.max(1, Math.round(nowMs() - t0));

      t0 = nowMs();
      const ux = Verifier.verifyUX(currentHtml);
      verifyMs.ux += Math.max(1, Math.round(nowMs() - t0));

      const trust = Verifier.computeTrust(syntax, security, ux, retrieval.groundingScore, {
        forceLowConfidence: Boolean(opts.forceLowConfidence)
      });
      const allIssues = [...syntax.issues, ...security.issues, ...ux.issues];

      verification = { syntax, security, ux, trust, issues: allIssues };

      if (attempt === 0) issuesFoundInitial = allIssues.length;

      trace.push(makeEvent('Verifier 1 (Syntax)', syntax.ok ? 'pass' : 'warn', 'Pass #' + (attempt + 1) + ': score ' + syntax.score + '/100 — ' + syntax.summary, { issues: syntax.issues.map((i) => i.id) }));
      trace.push(makeEvent('Verifier 2 (Security)', security.ok ? 'pass' : 'fail', 'Pass #' + (attempt + 1) + ': score ' + security.score + '/100 — ' + security.summary, { issues: security.issues.map((i) => i.id) }));
      trace.push(makeEvent('Verifier 3 (UX)', ux.ok ? 'pass' : 'warn', 'Pass #' + (attempt + 1) + ': score ' + ux.score + '/100 — ' + ux.summary, { issues: ux.issues.map((i) => i.id), contrast: ux.contrastRatio }));

      const fixableIssues = allIssues.filter((i) => i.fixable);
      const shouldRetry = allIssues.length > 0 && fixableIssues.length > 0 && attempt < maxRetries;

      if (!shouldRetry) break;

      attempt += 1;
      const rep = Verifier.repair(currentHtml, fixableIssues, attempt);
      retryHistory.push({
        attempt,
        issuesTargeted: fixableIssues.map((i) => i.id + ': ' + i.message),
        appliedFixes: rep.appliedFixes
      });
      issuesFixedTotal += rep.appliedFixes.length;
      currentHtml = rep.html;
      trace.push(makeEvent('Auto-Repair Loop', 'repair', 'Retry ' + attempt + '/' + maxRetries + ': applied ' + rep.appliedFixes.length + ' targeted fix(es).', { fixes: rep.appliedFixes }));
      if (!rep.changed) break;
    }

    const totalMs = Math.max(1, Math.round(nowMs() - totalStart));
    const repaired = retryHistory.length > 0;

    agentMetrics.syntax = {
      ms: verifyMs.syntax,
      status: verification.syntax.ok ? (repaired && issuesFoundInitial > 0 ? 'repaired' : 'pass') : 'fail',
      summary: verification.syntax.summary,
      toolCalls: verification.syntax.toolCalls
    };
    agentMetrics.security = {
      ms: verifyMs.security,
      status: verification.security.ok ? (repaired && issuesFoundInitial > 0 ? 'repaired' : 'pass') : 'fail',
      summary: verification.security.summary,
      toolCalls: verification.security.toolCalls
    };
    agentMetrics.ux = {
      ms: verifyMs.ux,
      status: verification.ux.ok ? (repaired && issuesFoundInitial > 0 ? 'repaired' : 'pass') : 'fail',
      summary: verification.ux.summary,
      toolCalls: verification.ux.toolCalls
    };
    agentMetrics.trustGate = {
      ms: Math.max(1, Math.round(nowMs() - repairStartTotal)),
      status: verification.trust.decision === 'AUTO_SHIP' ? 'ship' : 'review',
      summary: 'Trust ' + verification.trust.score + '/100 (conf ' + verification.trust.confidence.toFixed(2) + ') -> ' + (verification.trust.decision === 'AUTO_SHIP' ? 'SHIP APPROVED' : 'HUMAN REVIEW QUEUE'),
      toolCalls: [
        'score_weighted_trust(threshold=' + Verifier.TRUST_THRESHOLD + ')',
        'evaluate_policy_gate(decision="' + verification.trust.decision + '")'
      ]
    };

    trace.push(makeEvent(
      'Trust Gate',
      verification.trust.decision === 'AUTO_SHIP' ? 'ship' : 'review',
      agentMetrics.trustGate.summary + (verification.trust.blockReason ? ' — ' + verification.trust.blockReason : ''),
      { score: verification.trust.score, confidence: verification.trust.confidence, retries: retryHistory.length, decision: verification.trust.decision }
    ));

    return {
      id: 'run-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      prompt: plan.rawPrompt,
      plan,
      retrieval,
      html: currentHtml,
      initialHtml: gen.html,
      filename: gen.filename,
      lines: currentHtml.split('\n').length,
      kb: Number((currentHtml.length / 1024).toFixed(1)),
      verification,
      retries: retryHistory.length,
      maxRetries,
      retryHistory,
      issuesFoundInitial,
      issuesFixedTotal,
      shipStatus: verification.trust.decision === 'AUTO_SHIP' ? 'SHIPPED' : 'AWAITING_HUMAN_REVIEW',
      totalMs,
      agentMetrics,
      trace
    };
  }

  function runEvaluationSuite() {
    const start = nowMs();
    const results = EVAL_PROMPTS.map((item) => {
      const res = runPipeline(item.prompt);
      const passed =
        res.verification.trust.decision === 'AUTO_SHIP' &&
        res.verification.trust.score >= Verifier.TRUST_THRESHOLD &&
        res.verification.syntax.ok &&
        res.verification.security.ok &&
        res.verification.ux.ok &&
        res.plan.appType === item.expectedType;
      return {
        id: item.id,
        name: item.name,
        prompt: item.prompt,
        appType: res.plan.appType,
        expectedType: item.expectedType,
        features: res.plan.features.length,
        retries: res.retries,
        issuesFound: res.issuesFoundInitial,
        issuesFixed: res.issuesFixedTotal,
        trustScore: res.verification.trust.score,
        confidence: res.verification.trust.confidence,
        syntaxScore: res.verification.syntax.score,
        securityScore: res.verification.security.score,
        uxScore: res.verification.ux.score,
        groundingScore: res.retrieval.groundingScore,
        timeMs: res.totalMs,
        decision: res.verification.trust.decision,
        status: passed ? 'PASS' : 'FAIL',
        agentMs: {
          planner: res.agentMetrics.planner.ms,
          retriever: res.agentMetrics.retriever.ms,
          generator: res.agentMetrics.generator.ms,
          syntax: res.agentMetrics.syntax.ms,
          security: res.agentMetrics.security.ms,
          ux: res.agentMetrics.ux.ms
        }
      };
    });

    const passedCount = results.filter((r) => r.status === 'PASS').length;
    const avgTrust = Number((results.reduce((s, r) => s + r.trustScore, 0) / results.length).toFixed(1));
    const avgTimeMs = Number((results.reduce((s, r) => s + r.timeMs, 0) / results.length).toFixed(1));
    const totalIssuesFixed = results.reduce((s, r) => s + r.issuesFixed, 0);

    return {
      total: results.length,
      passed: passedCount,
      failed: results.length - passedCount,
      passRate: Number(((passedCount / results.length) * 100).toFixed(1)),
      avgTrust,
      avgTimeMs,
      totalIssuesFixed,
      suiteTimeMs: Math.max(1, Math.round(nowMs() - start)),
      results
    };
  }

  // ---- Release policy: the only place that decides what may leave the app ----
  function canExport(run) {
    return Boolean(run) && (run.shipStatus === 'SHIPPED' || run.shipStatus === 'HUMAN_APPROVED');
  }

  function canApprove(run) {
    return Boolean(run) && run.shipStatus === 'AWAITING_HUMAN_REVIEW' &&
      run.verification.trust.unresolvedCriticals === 0;
  }

  function approveRun(run, reason) {
    const note = String(reason || '').trim();
    if (!canApprove(run) || note.length < 10) return false;
    run.shipStatus = 'HUMAN_APPROVED';
    run.trace.push(makeEvent('Human Reviewer', 'ship', 'Approved: ' + note, { score: run.verification.trust.score, reason: note }));
    return true;
  }

  return {
    canExport,
    canApprove,
    approveRun,
    EXAMPLE_PROMPTS,
    EVAL_PROMPTS,
    runPipeline,
    runEvaluationSuite,
    makeEvent
  };
});

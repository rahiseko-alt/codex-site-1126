const token = /^[a-zA-Z][\w-]*$/;
const supportedFields = new Set([
  'trigger', 'property', 'delayMs', 'durationMs', 'easing', 'direction', 'iterations',
  'keyframes', 'targetCount', 'staggerMs', 'onRetrigger',
]);
const properties = {
  translateYPercent: { css: 'translate', format: n => `0px ${n}%`, directions: ['up', 'down'] },
  translateXPercent: { css: 'translate', format: n => `${n}% 0px`, directions: ['left', 'right'] },
  opacity: { css: 'opacity', format: n => n, directions: ['decrease', 'increase'] },
};

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function findScopeRows(table, scope) {
  check(table?.version === 1 && Array.isArray(table.rows), 'Invalid observation table');
  const fields = ['route', 'viewport', 'section', 'state'];
  check(scope && fields.every(key => typeof scope[key] === 'string' && scope[key]),
    'Scope needs route, viewport, section and state');
  const rows = table.rows.filter(row => row.kind === 'motion' && fields.every(key => row[key] === scope[key]));
  check(rows.length, 'No observed motion in this scope');
  return rows;
}

function compileRow(row, selector) {
  const v = row.value;
  check(v && Object.keys(v).every(key => supportedFields.has(key)), `Unsupported motion fields: ${row.id}`);
  const p = Object.hasOwn(properties, v.property) && properties[v.property];
  check(p && Number.isFinite(v.delayMs) && v.delayMs >= 0 &&
    Number.isFinite(v.durationMs) && v.durationMs > 0 && v.iterations === 1 &&
    typeof v.easing === 'string' && v.easing.trim() &&
    Number.isInteger(v.targetCount) && v.targetCount > 0 &&
    Number.isFinite(v.staggerMs) && v.staggerMs >= 0,
  `Unsupported property, timing, iteration count or targets: ${row.id}`);
  check(Array.isArray(v.keyframes) && v.keyframes.length > 1, `Missing frames: ${row.id}`);
  const frames = v.keyframes.map((frame, i) => {
    check(Number.isFinite(frame.atMs) && Number.isFinite(frame.value) &&
      (i === 0 ? frame.atMs === 0 : frame.atMs > v.keyframes[i - 1].atMs) &&
      (i === v.keyframes.length - 1 ? frame.atMs === v.durationMs : frame.atMs < v.durationMs) &&
      (v.property !== 'opacity' || frame.value >= 0 && frame.value <= 1), `Invalid frame: ${row.id}`);
    return { offset: frame.atMs / v.durationMs, [p.css]: p.format(frame.value) };
  });
  const delta = v.keyframes.at(-1).value - v.keyframes[0].value;
  check(delta !== 0 && v.direction === p.directions[delta > 0 ? 1 : 0], `Direction mismatch: ${row.id}`);
  const event = /^event:([a-zA-Z][\w-]*):([a-zA-Z][\w-]*)$/.exec(v.trigger);
  const predecessor = typeof v.trigger === 'string' && v.trigger.startsWith('finish:') ? v.trigger.slice(7) : null;
  check(event || predecessor, `Unsupported trigger: ${row.id}`);
  check(event ? v.onRetrigger === 'ignore-while-running' : !Object.hasOwn(v, 'onRetrigger'),
    `Unsupported retrigger policy: ${row.id}`);
  return {
    id: row.id, selector, frames, css: p.css, easing: v.easing, delay: v.delayMs, duration: v.durationMs,
    count: v.targetCount, stagger: v.staggerMs, predecessor,
    event: event ? { type: event[1], target: event[2] } : null,
  };
}

export function compileMotionPlan(table, plan) {
  check(plan?.version === 1 && plan.site === table?.site, 'The plan must identify the observation table');
  check(Object.keys(plan).every(key => ['version', 'site', 'scope', 'bindings', 'eventTargets'].includes(key)),
    'The plan only accepts scope and bindings');
  const rows = findScopeRows(table, plan.scope);
  for (const row of rows) {
    check(row.status === '確認済み', `Unresolved observation: ${row.id} (${row.status})`);
    const {code, screenshots} = row.evidence ?? {};
    const references = entries => Array.isArray(entries) && entries.every(item => typeof item === 'string' && item.trim());
    check(references(code) && code.length && references(screenshots) && new Set(screenshots).size >= 2,
      `Missing motion evidence: ${row.id}`);
  }
  const ids = new Set(rows.map(row => row.id));
  check(ids.size === rows.length, 'Duplicate observation ID');
  check(plan.bindings && Object.keys(plan.bindings).length === ids.size &&
    rows.every(row => Object.hasOwn(plan.bindings, row.id) &&
      typeof plan.bindings[row.id] === 'string' && plan.bindings[row.id].trim()),
  'Bind every observed motion exactly once');
  const steps = rows.map(row => compileRow(row, plan.bindings[row.id]));
  const index = new Map(steps.map(step => [step.id, step]));
  const roots = new Set();
  for (const step of steps) {
    const seen = new Set([step.id]);
    let root = step;
    while (root.predecessor) {
      check(index.has(root.predecessor), `Missing predecessor: ${root.predecessor}`);
      check(!seen.has(root.predecessor), `Cyclic trigger: ${step.id}`);
      seen.add(root.predecessor);
      root = index.get(root.predecessor);
    }
    roots.add(root.event.target);
  }
  check(plan.eventTargets && Object.keys(plan.eventTargets).length === roots.size &&
    [...roots.keys()].every(key => token.test(key) && Object.hasOwn(plan.eventTargets, key) &&
      typeof plan.eventTargets[key] === 'string' && plan.eventTargets[key].trim()), 'Bind every observed event target');
  return { steps, eventTargets: { ...plan.eventTargets } };
}

export function mountMotionPlan(table, plan, root = document) {
  const { steps, eventTargets } = compileMotionPlan(table, plan);
  const documentRoot = root.ownerDocument ?? root;
  const { KeyframeEffect, CSS, AbortController } = documentRoot.defaultView;
  const events = new Map();
  const successors = new Map();
  const targets = new Map();
  const styles = new Map();
  for (const step of steps) {
    const elements = [...root.querySelectorAll(step.selector)];
    check(elements.length === step.count, `Expected ${step.count} targets for ${step.id}; found ${elements.length}`);
    // Have the browser validate keyframes and easing before registering any trigger.
    check(step.frames.every(frame => CSS.supports(step.css, String(frame[step.css]))),
      `Unsupported browser keyframe: ${step.id}`);
    for (const element of elements) {
      if (!styles.has(element)) styles.set(element, new Map());
      const properties = styles.get(element);
      check(!properties.has(step.css), `Multiple writers for ${step.css}: ${step.id}`);
      properties.set(step.css, {
        initial: step.frames[0][step.css],
        old: element.style.getPropertyValue(step.css),
        priority: element.style.getPropertyPriority(step.css),
      });
      new KeyframeEffect(element, step.frames, {
        delay: step.delay, duration: step.duration, easing: step.easing, fill: 'both',
      });
    }
    targets.set(step.id, elements);
    if (step.predecessor) {
      if (!successors.has(step.predecessor)) successors.set(step.predecessor, []);
      successors.get(step.predecessor).push(step);
    } else {
      const key = JSON.stringify(step.event);
      if (!events.has(key)) {
        const nodes = [...root.querySelectorAll(eventTargets[step.event.target])];
        check(nodes.length === 1, `Expected exactly one event target: ${step.event.target}`);
        events.set(key, { node: nodes[0], type: step.event.type, steps: [] });
      }
      events.get(key).steps.push(step);
    }
  }
  for (const [element, props] of styles) {
    for (const [prop, {initial}] of props) element.style.setProperty(prop, initial);
  }

  const active = new Map();
  const abort = new AbortController();

  function play(step) {
    for (const previous of active.get(step.id) ?? []) previous.cancel();
    const current = targets.get(step.id).map((element, i) => element.animate(step.frames, {
      delay: step.delay + i * step.stagger,
      duration: step.duration,
      easing: step.easing,
      fill: 'both',
    }));
    active.set(step.id, current);
    return Promise.all(current.map(animation => animation.finished)).then(() => {
      if (abort.signal.aborted || active.get(step.id) !== current) return;
      return Promise.all((successors.get(step.id) ?? []).map(play));
    }, () => {
      // A cancelled sequence must not advance to its successors.
    });
  }

  for (const {node, type, steps: initial} of events.values()) {
    let playing = false;
    node.addEventListener(type, async () => {
      if (playing) return;
      playing = true;
      try {
        await Promise.all(initial.map(play));
      } finally {
        playing = false;
      }
    }, {signal:abort.signal});
  }
  return () => {
    abort.abort();
    for (const group of active.values()) for (const animation of group) animation.cancel();
    active.clear();
    for (const [element, props] of styles) {
      for (const [prop, {old, priority}] of props) element.style.setProperty(prop, old, priority);
    }
  };
}

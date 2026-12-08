/**
 * In-page DOM/style normalization helpers.
 *
 * The snapshot routine is defined as a string and shipped to the browser
 * via Playwright's `evaluate(handle, ...)` so it runs in the page context
 * with `window` / `document` available. Keep this file framework-free.
 */

export type NormalizedNode = {
  tag: string;
  attrs: Record<string, string>;
  style: Record<string, string>;
  text?: string;
  children: NormalizedNode[];
  /**
   * Set on an Angular component host that renders its markup inside itself
   * and adds nothing of its own (see `isTransparentHost` in SNAPSHOT_SOURCE):
   * the component's name. `diffTree` may then compare the host's children in
   * its place, when that is what lines the two trees up. Never compared.
   */
  transparent?: string;
  /**
   * Set by `diffTree` on the shell left when a React Dropdown wrapper is split
   * around its trigger: its box wrapped the trigger, which the Angular sibling
   * never does, so only its attributes are compared.
   */
  synthetic?: boolean;
  /**
   * Only on the snapshot's top node: what was left out as dormant — closed
   * portal roots and empty scaffolding (see `isEmptyScaffold`).
   */
  meta?: { dormantPortalRoots: number; emptyScaffolds: number };
};

export const STYLE_KEYS: readonly string[] = [
  'display',
  'position',
  'box-sizing',
  'width',
  'height',
  'min-width',
  'min-height',
  'max-width',
  'max-height',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-left-radius',
  'border-bottom-right-radius',
  'color',
  'background-color',
  'background-image',
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'letter-spacing',
  'text-align',
  'text-transform',
  'text-decoration-line',
  'opacity',
  'visibility',
  'overflow-x',
  'overflow-y',
  'flex-direction',
  'flex-wrap',
  'justify-content',
  'align-items',
  'align-content',
  'gap',
  'grid-template-columns',
  'grid-template-rows',
  'transform',
  'transition-property',
  'cursor',
  'pointer-events',
  'z-index',
];

/**
 * Snapshot routine that runs inside the browser via
 * `page.evaluate(SNAPSHOT_SOURCE, styleKeys)`.
 *
 * Authored as a string (not a TypeScript function) so that tsx/esbuild does
 * not inject helpers like `__name` that would be undefined in the browser
 * context once Playwright serializes the function across the bridge.
 */
export const SNAPSHOT_SOURCE = `
(styleKeys) => {
  // Besides framework bookkeeping, drop the attributes a third-party library
  // or one port's internals stamp on the DOM. They describe how that side is
  // built, not what the component renders:
  //   - \`data-overlayscrollbars*\` — OverlayScrollbars (React Scrollbar).
  //   - \`data-rfd-*\` — @hello-pangea/dnd (React Table drag and drop).
  //   - \`data-column-key\` — Angular Table's column-resize lookup key
  //     (recorded in DEVIATIONS.md as a documentation-only row).
  var DROP_ATTR = /^(_ngcontent|_nghost|ng-version|ng-reflect-|data-reactroot|data-v-|data-overlayscrollbars|data-rfd-|data-column-key$|_)/;
  var KEEP_GENERIC = new Set(['class','role','href','type','name','value','disabled','checked','id','for','placeholder','title','alt','src','tabindex']);

  // Mezzanine uses BEM-style class names (e.g. mzn-button--base-text-link),
  // not CSS-module hashes — compare classes verbatim, only sorting tokens.
  //
  // Dropped, because they are framework plumbing with no React analogue:
  //   - \`ng-*\` (ng-pristine, ng-untouched, ng-valid, ng-dirty, ng-touched,
  //     ng-invalid, …) injected by Angular FormsModule on NgModel/NgForm hosts
  //   - \`cdk-*\` (cdk-drop-list, cdk-drag, cdk-drop-list-disabled, …) state
  //     classes the Angular CDK puts on the elements it manages. Angular uses
  //     the CDK where React uses its own libraries (Table drag-and-drop is
  //     react-beautiful-dnd there); the CDK's bookkeeping classes are not
  //     Mezzanine styling and have nothing to correspond to.
  //   - Vue \`<Transition>\` state classes, both the default \`v-enter-from\`
  //     family and custom-named \`xxx-enter-active\` variants
  //
  // Nothing else is masked. Vue injects no form-state classes, so its diff is
  // naturally more honest than Angular's; every masking rule added here is a
  // place where a real bug can hide.
  var VUE_TRANSITION_CLASS = /-(enter|leave)-(from|active|to)$/;
  function normalizeClass(value) {
    return value
      .split(/\\s+/)
      .filter(function (c) {
        if (!c) return false;
        if (c.indexOf('ng-') === 0) return false;
        if (c.indexOf('cdk-') === 0) return false;
        if (VUE_TRANSITION_CLASS.test(c)) return false;
        return true;
      })
      .sort()
      .join(' ');
  }
  // Id-reference attributes carry framework-generated, non-deterministic values
  // (React useId \`_r_0_\`/\`:r0:\`, Angular/CDK \`cdk-*\`, etc.). Their exact value
  // is meaningless across implementations — only their presence/wiring matters.
  // Collapse the value to a placeholder so a correctly-wired pair is not flagged
  // as a diff purely because the generated id strings differ.
  var ID_REF_ATTRS = new Set(['id','for','aria-controls','aria-labelledby','aria-describedby','aria-owns','aria-activedescendant']);
  // React mirrors a controlled input's value into the \`value\` *attribute*;
  // Vue's v-model and Angular's ngModel set only the DOM property. The field
  // displays identically either way — \`el.value\` agrees on every side — so the
  // attribute is an artifact of React's controlled-input model rather than a
  // difference anyone can see. Ignored on form controls only: elsewhere a
  // \`value\` attribute is still compared, which is what surfaces React leaking
  // an object onto a \`<div>\` (see the select rows in DEVIATIONS.md).
  var VALUE_ATTR_HOSTS = new Set(['input', 'textarea']);
  // The same generated ids also reach attributes that are not id references: a
  // Checkbox with no \`name\` falls back to its own generated id, on both
  // sides, so a tree option's checkbox differed only by which generator wrote
  // it. Matched on the value's shape — React's \`_r_0_\` / \`:r0:\`, Vue's
  // \`v-0\`, Angular's \`cdk-*\` and the Angular Checkbox's own
  // \`mzn-checkbox-<n>\` — so a real name is still compared.
  // A random UUID suffix (Angular's Uploader names its input
  // \`mzn-uploader-<uuid>\`) is generated too, and differs on every run.
  var GENERATED_ID = /^(?:_r_[0-9a-z]+_|:r[0-9a-z]+:|v-[0-9]+|cdk-[0-9a-z-]*[0-9]+|mzn-checkbox-[0-9]+|[a-z][a-z0-9-]*-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
  // An object URL is minted per call: it carries the page's own origin — which
  // differs by port between the two Storybooks — and a fresh uuid that is not
  // even stable between two runs of the same app. Only its presence is
  // comparable, so it collapses the way generated ids do.
  var OBJECT_URL = /^blob:/;
  var CDK_DROP_LIST_ID = /^cdk-drop-list-[0-9]+$/;
  function normalizeAttrs(el) {
    var out = {};
    var attrs = Array.from(el.attributes);
    var tag = el.tagName.toLowerCase();
    for (var i = 0; i < attrs.length; i++) {
      var attr = attrs[i];
      var name = attr.name;
      if (DROP_ATTR.test(name)) continue;
      if (name === 'value' && VALUE_ATTR_HOSTS.has(tag)) continue;
      // The CDK's drop list writes its own \`cdk-drop-list-<n>\` id on the
      // element it manages (the Table's draggable \`<tbody>\`): bookkeeping
      // like the \`cdk-*\` classes above, with no React counterpart.
      if (name === 'id' && CDK_DROP_LIST_ID.test(attr.value)) continue;
      if (!(name.indexOf('aria-') === 0 || name.indexOf('data-') === 0 || KEEP_GENERIC.has(name))) continue;
      var value = attr.value;
      if (name === 'class') {
        value = normalizeClass(value);
        // \`class=""\` and no class attribute are the same element to the
        // browser; Angular's \`[class]\` binding leaves the empty attribute.
        if (value === '') continue;
      }
      else if (ID_REF_ATTRS.has(name) && value) value = '<id>';
      else if (value && GENERATED_ID.test(value)) value = '<id>';
      else if (value && OBJECT_URL.test(value)) value = '<blob>';
      out[name] = value;
    }
    var sorted = {};
    var keys = Object.keys(out).sort();
    for (var k = 0; k < keys.length; k++) sorted[keys[k]] = out[keys[k]];
    return sorted;
  }
  // Project-prefixed CSS custom properties resolved at an element.
  function collectMznVars(cs) {
    var vars = {};
    for (var j = 0; j < cs.length; j++) {
      var name = cs[j];
      if (name && name.indexOf('--mzn-') === 0) {
        var cv = cs.getPropertyValue(name);
        if (cv) vars[name] = cv.trim();
      }
    }
    return vars;
  }
  function pickStyle(cs, ownVars) {
    var out = {};
    for (var i = 0; i < styleKeys.length; i++) {
      var key = styleKeys[i];
      var v = cs.getPropertyValue(key);
      if (v) out[key] = v.trim();
    }
    for (var name in ownVars) out[name] = ownVars[name];
    return out;
  }
  // \`inheritedVars\` is the parent's resolved \`--mzn-*\` map. Only variables an
  // element actually declares are recorded, because custom properties inherit:
  // capturing every resolved variable on every node repeated the same ~500
  // values per element and made up ~89% of a snapshot, for no added signal.
  // What matters is *where* a variable is set, and that is exactly what a
  // difference from the parent identifies.
  function walk(el, inheritedVars) {
    var cs = window.getComputedStyle(el);
    var vars = collectMznVars(cs);
    var own = {};
    for (var name in vars) {
      if (inheritedVars[name] !== vars[name]) own[name] = vars[name];
    }
    var node = { tag: el.tagName.toLowerCase(), attrs: normalizeAttrs(el), style: pickStyle(cs, own), children: [] };
    var hostName = isTransparentHost(el, node.attrs, cs, own);
    if (hostName) node.transparent = hostName;
    var children = Array.from(el.childNodes);
    // Adjacent text nodes are one run of text on screen. JSX splits
    // \`{name} ({count})\` into four nodes where an Angular interpolation makes
    // one, so runs are joined (whitespace collapsed) before they are compared.
    var textRun = null;
    function flushText() {
      if (textRun === null) return;
      var t = textRun.replace(/\\s+/g, ' ').trim();
      if (t) node.children.push({ tag: '#text', attrs: {}, style: {}, text: t, children: [] });
      textRun = null;
    }
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (child.nodeType === 1) {
        flushText();
        if (isEmptyScaffold(child)) emptyScaffolds++;
        else node.children.push(walk(child, vars));
      } else if (child.nodeType === 3) {
        textRun = (textRun || '') + (child.textContent || '');
      }
    }
    flushText();
    return node;
  }

  // Empty scaffolding: an element whose whole subtree has no area, no text
  // and not one compared attribute (class, role, aria-*, data-*, type, name,
  // …). Nothing in it can be seen, read, focused or submitted; it is a host a
  // closed component left behind — an Angular Modal or Backdrop host outside
  // the portal renders \`<div><div></div></div>\` while closed, React nothing.
  // A hidden \`<input>\` still has its \`type\`, so it is always compared.
  var emptyScaffolds = 0;
  function isEmptyScaffold(el) {
    if ((el.textContent || '').trim() !== '') return false;
    var all = [el].concat(Array.from(el.querySelectorAll('*')));
    for (var e = 0; e < all.length; e++) {
      for (var k in normalizeAttrs(all[e])) return false;
    }
    return hasNoArea(el);
  }
  function hasNoArea(el) {
    var rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return false;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (!hasNoArea(c)) return false;
    }
    return true;
  }

  // Transparent Angular component hosts.
  //
  // An Angular component with an attribute selector (\`[mznDatePicker]\`) keeps
  // its host element and renders its own markup inside it, where React renders
  // that markup in place. Both are idiomatic and look the same, but the
  // Angular tree is one level deeper, and because children are paired by
  // position every node below the host was compared with the wrong
  // counterpart: on main this cascade was over 90% of all style diffs, which
  // buried the differences that are real.
  //
  // The snapshot keeps the host and only marks it (\`transparent\`); whether
  // its children stand in for it is decided by \`diffTree\`, which can see
  // what React has at that position. A host is marked only when it cannot
  // affect what anyone sees or hears:
  //   - it is an Angular component host (\`ng.getComponent\`, dev-mode Angular
  //     only) — named after the component — or a plain \`<div>\` / \`<span>\`
  //     wrapper on either side, named after its tag;
  //   - its tag carries no meaning: \`div\`, \`span\` or a custom element. A
  //     \`<label>\` / \`<button>\` host is never marked, so e.g. a label nested
  //     in a label is still reported;
  //   - it carries no compared attribute (class, role, aria-*, data-*, …) and
  //     sets no \`--mzn-*\` variable of its own;
  //   - its box is neutral: \`display: contents\`, or block/inline with no
  //     margin, padding, border, background or positioning;
  //   - at least one child element carries an \`mzn-\` class, i.e. the host
  //     really wraps Mezzanine markup.
  var NEUTRAL_TAG = /^(div|span|[a-z][a-z0-9]*-[a-z0-9-]*)$/;
  var ZERO_BOX = [
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  ];
  function componentName(el) {
    var ng = window.ng;
    if (!ng || typeof ng.getComponent !== 'function') return null;
    var component = null;
    try { component = ng.getComponent(el); } catch (e) { return null; }
    if (!component) return null;
    var name = (component.constructor && component.constructor.name) || el.tagName.toLowerCase();
    return name.replace(/^_+/, '');
  }
  function hasNeutralBox(cs) {
    if (cs.display === 'contents') return true;
    if (cs.display !== 'block' && cs.display !== 'inline') return false;
    if (cs.position !== 'static') return false;
    if (cs.backgroundImage !== 'none') return false;
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') return false;
    for (var z = 0; z < ZERO_BOX.length; z++) {
      if (parseFloat(cs.getPropertyValue(ZERO_BOX[z])) !== 0) return false;
    }
    return true;
  }
  function wrapsMezzanineMarkup(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (/(^|\\s)mzn-/.test(c.getAttribute('class') || '')) return true;
    }
    return false;
  }
  function isTransparentHost(el, attrs, cs, ownVars) {
    var tag = el.tagName.toLowerCase();
    if (!NEUTRAL_TAG.test(tag)) return null;
    for (var a in attrs) return null;
    for (var v in ownVars) return null;
    if (!hasNeutralBox(cs)) return null;
    var component = componentName(el);
    // An Angular component host (a story's \`<mzn-alert-banner-info-demo>\` or
    // \`<div storyProgressLine>\`) never has a React counterpart, so it may wrap
    // anything; a plain \`<div>\` / \`<span>\` must wrap Mezzanine markup.
    // \`display: contents\` generates no box at all, so such a wrapper is
    // equivalent to its children whatever they are (Checkbox projects its
    // label text through \`<span style="display: contents">\`).
    if (!component && cs.display !== 'contents' && !wrapsMezzanineMarkup(el)) return null;
    // Plain wrappers qualify on either side too: React wraps a trigger in a
    // classless \`<div>\` where Angular does not (Cascader), the mirror image
    // of an Angular host. \`diffTree\` only ever looks through one when that
    // is what pairs the two trees up.
    return component || '<' + tag + '>';
  }

  var root = document.querySelector('#storybook-root') || document.body;
  if (!root) return null;
  // Skip framework wrappers to align both sides. Angular's bootstrapped story
  // host is the wrapper: Storybook 9 named it <storybook-root>, Storybook 10
  // names it after the story id (<foundation-button--as-link>), so it is
  // detected by the \`ng-version\` attribute Angular stamps on every app root.
  // Angular stories that need their own state render through a story-only
  // component, by convention \`story-<component>-<scenario>\`, where the React
  // story renders its markup directly. That element is story scaffolding, not
  // part of the component, so it is skipped the same way.
  var WRAPPER_TAGS = new Set(['storybook-root']);
  function isWrapper(el) {
    var tag = el.tagName.toLowerCase();
    return WRAPPER_TAGS.has(tag) || tag.indexOf('story-') === 0 || el.hasAttribute('ng-version');
  }
  var container = root;
  var first = container.firstElementChild;
  // Only a sole child is a wrapper: a story component that renders several
  // \`<story-*>\` sections must keep all of them as roots.
  while (first && isWrapper(first) && first.firstElementChild && container.children.length === 1) {
    container = first;
    first = first.firstElementChild;
  }
  if (!first) return null;
  // Seed with the variables the snapshot root already inherits, so the root
  // node does not dump the whole \`:root\` token set either.
  var seed = collectMznVars(window.getComputedStyle(container));
  // A story with several root nodes — \`<><Toggle /><Fade>…</Fade></>\` — used
  // to be snapshotted from its first element only, so everything after it was
  // never compared: the transition stories' whole subject sat outside the
  // diff. Anything past the first root is collected under a synthetic node.
  // Single-root stories keep their exact previous shape, so their snapshots
  // and report paths do not churn.
  var roots = [];
  var rootNodes = Array.from(container.childNodes);
  for (var r = 0; r < rootNodes.length; r++) {
    var rootNode = rootNodes[r];
    if (rootNode.nodeType === 1) {
      if (isEmptyScaffold(rootNode)) emptyScaffolds++;
      else roots.push(walk(rootNode, seed));
    }
    else if (rootNode.nodeType === 3) {
      var rootText = (rootNode.textContent || '').trim();
      if (rootText) roots.push({ tag: '#text', attrs: {}, style: {}, text: rootText, children: [] });
    }
  }
  // Portalled content lives outside \`#storybook-root\`: both ports append their
  // portal containers to \`document.body\`, so everything a Popper, Modal,
  // Drawer or Tooltip renders was invisible to the diff. A component whose
  // whole subject is portalled — OverflowTooltip — reported "0 diff" while
  // comparing nothing but its anchor. The containers are walked as extra
  // roots, in the order the registry creates them, and skipped when empty so
  // no story's snapshot shape changes unless it actually portals something.
  //
  // A closed overlay is left out. The ports disagree on whether one stays in
  // the DOM — React keeps a closed Backdrop mounted (\`aria-hidden\`, no pointer
  // events) so it can fade; Angular drops it but leaves an empty portal host
  // per Modal — and neither can be seen, heard or clicked. A portal root is
  // dormant when it is hidden from assistive technology and takes no pointer
  // events, or when nothing in it has an area to paint.
  function isDormant(el) {
    var cs = window.getComputedStyle(el);
    if (el.getAttribute('aria-hidden') === 'true' && cs.pointerEvents === 'none') return true;
    return hasNoArea(el);
  }
  var dormantPortalRoots = 0;
  var PORTAL_CONTAINER_IDS = ['mzn-portal-container', 'mzn-alert-container'];
  for (var p = 0; p < PORTAL_CONTAINER_IDS.length; p++) {
    var portalContainer = document.getElementById(PORTAL_CONTAINER_IDS[p]);
    if (!portalContainer) continue;
    var portalNodes = Array.from(portalContainer.childNodes);
    for (var q = 0; q < portalNodes.length; q++) {
      if (portalNodes[q].nodeType !== 1) continue;
      if (isDormant(portalNodes[q])) {
        dormantPortalRoots++;
        continue;
      }
      roots.push(walk(portalNodes[q], seed));
    }
  }
  var top = roots.length === 1 ? roots[0] : { tag: '#roots', attrs: {}, style: {}, children: roots };
  if (dormantPortalRoots || emptyScaffolds) {
    top.meta = { dormantPortalRoots: dormantPortalRoots, emptyScaffolds: emptyScaffolds };
  }
  return top;
}
`;

export type StoryArgs = {
  argTypes: Record<
    string,
    {
      type: string | null;
      options: string[] | null;
      control: string | null;
      /** Whether the docgen failed to enumerate the type (see ARGS_SOURCE). */
      unresolved: boolean;
    }
  >;
  initialArgs: Record<string, unknown>;
};

/**
 * Why the preview store could not be read. Reported instead of `null` so the
 * harness can fail the story: the reader leans on Storybook internals
 * (`__STORYBOOK_PREVIEW__`, the story store), and a Storybook upgrade that
 * moves them must not turn the argTypes comparison off without a trace.
 */
export type StoryArgsUnreadable = { unreadable: string };

export type StoryArgsResult = StoryArgs | StoryArgsUnreadable;

/**
 * In-page argTypes/initialArgs reader. Authored as a string for the same
 * reason as SNAPSHOT_SOURCE — avoid esbuild helpers leaking into the browser.
 */
export const ARGS_SOURCE = `
async (storyId) => {
  var preview = window.__STORYBOOK_PREVIEW__;
  if (!preview) return { unreadable: 'window.__STORYBOOK_PREVIEW__ is missing' };
  var store = preview.storyStoreValue || preview.storyStore;
  if (!store) return { unreadable: 'the preview exposes no story store' };
  if (typeof store.loadStory !== 'function') return { unreadable: 'the story store has no loadStory()' };
  var story = null;
  try { story = await store.loadStory({ storyId: storyId }); }
  catch (e) { return { unreadable: 'loadStory() threw: ' + String(e && e.message ? e.message : e) }; }
  if (!story) return { unreadable: 'loadStory() returned no story' };
  if (!story.argTypes || typeof story.argTypes !== 'object') return { unreadable: 'the prepared story has no argTypes' };
  var argTypes = {};
  var defs = story.argTypes || {};
  var names = Object.keys(defs);
  for (var i = 0; i < names.length; i++) {
    var name = names[i];
    if (name === 'children') continue;
    var def = defs[name];
    // Rows hidden from the Controls panel are not part of the scenario a
    // reader compares by hand. React's docgen infers option lists that Vue's
    // does not, and comparing those on a disabled row reports a difference
    // nobody can see.
    if (def && def.table && def.table.disable) continue;
    var t = def && def.type;
    var typeName = typeof t === 'string' ? t : (t && typeof t === 'object' && 'name' in t ? String(t.name) : null);
    var opts = def && Array.isArray(def.options) ? def.options.slice().sort() : null;
    var ctl = def && def.control;
    var ctlName = typeof ctl === 'string' ? ctl : (ctl && typeof ctl === 'object' && 'type' in ctl ? String(ctl.type) : null);
    // Whether the target's docgen actually enumerated the type. \`other\` is
    // what vue-component-meta reports for anything it could not follow, and a
    // union whose every member is \`other\` is the same gap one level down —
    // an inline \`'left' | 'right'\` comes back that way, so Storybook has no
    // option list to build a radio from and falls back to the object control.
    var unresolved = false;
    if (t && typeof t === 'object') {
      if (t.name === 'other') unresolved = true;
      else if (t.name === 'union' && Array.isArray(t.value) && t.value.length) {
        unresolved = t.value.every(function (member) {
          return member && member.name === 'other';
        });
      }
    }
    argTypes[name] = { type: typeName, options: opts, control: ctlName, unresolved: unresolved };
  }
  return { argTypes: argTypes, initialArgs: story.initialArgs || {} };
}
`;

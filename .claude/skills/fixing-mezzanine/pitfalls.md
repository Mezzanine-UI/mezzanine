# Pitfall catalogue

Defects and traps met while fixing Mezzanine. Each entry: **symptom → cause → fix → PR**.
Check the entries for the component family before settling on a diagnosis. Add a new
entry (next number) when a fix teaches something not listed here.

Vue-port-specific traps (P1–P19) live in
`.claude/skills/architecting-vue-components/PORTING-PLAYBOOK.md`; read it for any
`packages/vue` change.

---

## Cross-framework

### F1 — The bug exists in all three frameworks

- **Symptom:** issue mentions React only.
- **Cause:** the Vue and Angular ports copied React's logic, bugs included.
- **Fix:** search the same file/function in `packages/vue` and `packages/ng`; fix all in
  one PR, one commit per package.
- **PRs:** #509, #517, #520, #528, #531.

### F2 — A sibling component already solves it

- **Symptom:** a component lacks behaviour another one has (focus trap, portal, Escape).
- **Cause:** the feature was wired into one component and missed in its sibling.
- **Fix:** reuse the sibling's hook/service exactly (Drawer ← Modal's `useFocusTrap` /
  `use-focus-trap` / `FocusTrapService`; Table cell ← `TableHeader`'s portaled tooltip).
- **PRs:** #509, #528.

### F3 — The type allows a prop the component never forwards

- **Symptom:** passing a prop has no effect, though TypeScript accepts it.
- **Cause:** props interface `extends Omit<ChildProps, …>` but the wrapper builds its own
  `sharedProps` and drops the rest.
- **Fix:** forward explicitly, declare the prop on the interface with JSDoc stating where it
  goes. List other un-forwarded props as out of scope.
- **When not to forward:** the component decides the value itself (`forceShowClearable` on a
  picker, `segmentedStyle` on Radio). Then `Omit` it from the type in React and Vue. Ask the
  owner first if Angular already makes the prop work.
- **PR:** #531 (`DateTimeRangePicker` `inputLeftProps` / `inputRightProps`).

### F4 — A default the caller cannot override

- **Symptom:** consumer sets an attribute and it is ignored.
- **Cause:** default placed after `{...rest}` / `v-bind="$attrs"`.
- **Fix:** put defaults before the spread, with a comment explaining the ordering.
- **PRs:** #509 (`role` / `aria-modal` / `tabIndex` before `{...rest}`), #530.

### F30 — A built-in button submits the consumer's form

- **Symptom:** a component placed in a `<form>` submits it when its own button is pressed
  (calendar footer, page jumper, notification, dropdown action).
- **Cause:** `Button` renders a native `<button>` without a `type`, and the native default is
  `submit`. In React and Vue `Button` sets no default either.
- **Fix:** `type="button"` at the call site, before the spread of the caller's button props so
  that `type="submit"` still wins. A `Button` rendered as a `span` takes no `type`.
- **Leave alone:** buttons that may be the form's submit button (ModalFooter, PageFooter,
  Empty, ResultState).

### F31 — An order that no test can see

- **Symptom:** a test for the column order of a `<colgroup>` passes on the old, wrong order.
- **Cause:** the columns share one width constant, so every order renders the same markup.
- **Fix:** mock the constants with distinct values, and always run the new test against the
  old source once.

### F32 — An imperative call that lands before React has mounted

- **Symptom:** of two `NotificationCenter.add()` calls in one click handler, only the second
  shows. A test with one call per `act` passes.
- **Cause:** `root.render()` only schedules the mount, so a controller ref is still `null` (or,
  after `render(null)`, still the old one) when the next call reads it.
- **Fix:** keep the calls until the controller attaches and hand them over in its ref callback.
  Test several calls inside **one** `act`, and reproduce in a browser with a real click.

---

## Input / Picker

### F5 — Regex character class instead of a literal

- **Symptom:** some letters slip through a digit-only mask.
- **Cause:** `!/[\dBackspace]/.test(key)` — the brackets match the single letters
  `B a c k s p e`.
- **Fix:** `!/^\d$/.test(key)`; test each of the 7 letters plus a modifier combo.
- **PR:** #531.

### F6 — IME swallows digits (`key="Process"`)

- **Symptom:** on Windows with a Chinese IME in Chinese mode, date fields accept no digits.
- **Cause:** keydown receives `key="Process"` / `keyCode=229`.
- **Fix:** default the mask input to `inputMode="numeric"` (overridable).
- **PR:** #530.

### F7 — Caret restored too late (same-frame keys)

- **Symptom:** fast typing drops digits or writes into the wrong cell.
- **Cause:** caret restored in `requestAnimationFrame`; the next `keydown` reads the DOM
  caret first.
- **Fix:** React `useLayoutEffect`; Vue `nextTick`; Angular write synchronously then
  re-apply after render (no zone.js). Test with keys pressed **without** a frame between.
- **Why tests missed it:** the `typeKeys` helpers waited a frame per key.
- **PR:** #520.

### F8 — Angular (zoneless) effect treats its own emit as an outside change

- **Symptom:** typed characters wiped after the component's commit comes back.
- **Cause:** the value effect cannot tell its own emission from a parent update.
- **Fix:** track the emitted value (`emittedValue`) and skip it once, clear after render.
- **PR:** #520.

### F9 — `readOnly` not honoured everywhere

- **Symptom:** a read-only AutoComplete still opens / edits / clears.
- **Cause:** `readOnly` was only passed to the `<input>`; open, clear and key handlers
  ignored it.
- **Fix:** guard every interaction path; test each one.
- **PR:** #517.

### F22 — Unmounting a closed panel also discards the state that lived in it

- **Symptom:** Angular parity reports an "extra div" for a closed picker: the popper and
  its calendar stay in the DOM under `display: none`, where React renders nothing.
- **Trap:** wrapping the panel in `@if (isOpen())` removes the diff and also resets the
  calendar's month and drill-down view on every opening, because `MznCalendar` held them.
- **Check first:** where React keeps the state. `useCalendarControls` sits in
  `DatePickerCalendar` / `MultipleDatePicker`, which stay mounted, so DatePicker,
  MultipleDatePicker and DateTimePicker keep their view. DateRangePicker keeps its controls
  in `RangeCalendar`, inside the popper, so it resets. Measure both in Storybook; do not
  infer one picker's behaviour from another's.
- **Fix:** where React keeps the view, the picker provides `MznCalendarViewState`
  (`@mezzanine-ui/ng/_internal`) and the calendar injects it; where React resets, a plain
  `@if`. A component that drives calendars of its own (`MznRangeCalendar`) shields them
  with `{ provide: MznCalendarViewState, useValue: null }`.
- **Why tests missed it:** specs asserted that the popper exists while closed.
- **PR:** #578.

---

## Overlay / Tooltip / Portal

### F10 — In-place overlay hidden by sticky (pinned) cells

- **Symptom:** tooltip in a pinned Table column is painted under the next row.
- **Cause:** `position: sticky` + `z-index` makes each cell a stacking context.
- **Fix:** render through the portal (`disablePortal={false}`), not a bigger z-index.
- **PR:** #528.

### F11 — Portaled element closes when hovered

- **Symptom:** tooltip disappears as the pointer moves onto it.
- **Cause:** the portal layer is `pointer-events: none`; the element did not opt back in.
- **Fix:** `pointer-events: auto` in core. Only visible in a real browser.
- **PR:** #528.

### F12 — Fixed z-index inside the portal layer breaks mount order

- **Symptom:** tooltip covers the menu its own button opened.
- **Cause:** the tooltip kept `z-index: popover` while siblings in the portal layer stack
  by mount order.
- **Fix:** direct children of `.mzn-portal-default` use `z-index: auto`; nested in-place
  tooltips keep `popover`.
- **PR:** #528.

### F13 — Tooltip over an open popup trigger

- **Symptom:** hovering back on a "More actions" button covers its menu's first option.
- **Fix:** hide the tooltip title while the trigger has `aria-haspopup` + `aria-expanded="true"`
  (keep it for plain disclosure toggles). Keep the node so focus and anchor survive.
- **PR:** #528.

### F20 — Hoverable tooltip covers a neighbouring trigger and takes its click

- **Symptom:** in a column of icon-only buttons (Table row actions), clicking the next
  row's button does nothing; `elementFromPoint` there returns `.mzn-tooltip`.
- **Cause:** F11 made the portaled tooltip take the pointer, and entering it cancels the
  pending close. Triggers packed closer than a tooltip is tall end up under it.
- **Fix:** `disableInteractive` on Tooltip (`mzn-tooltip--disable-interactive`,
  `pointer-events: none`, and the tooltip's own `mouseenter` no longer keeps it open).
  Icon-only Button always sets it. Not a timing problem: no delay fixes it.
- **Why tests missed it:** hit-testing; jsdom has none. Replay the pointer path in a real
  browser. Scroll the trigger into view first, or the pointer never reaches it.
- **Issue:** #569.

### F23 — An Angular host left in place still takes up layout space

- **Symptom:** a closed Drawer, or a trigger next to a portaled AlertBanner, has one extra
  `gap` in a flex or grid parent. React leaves nothing there.
- **Cause:** a portal moves the content, not the host element. The empty host is still a
  flex or grid item.
- **Fix:** `display: none` on a host that never holds content (`MznPortal`);
  `display: contents` on one that can (`MznBackdrop` holds its root with `disablePortal`).
  Keep `class` and `role` off such a host: they belong on the rendered root.
- **Why tests missed it:** layout; jsdom has none.

### F24 — Angular cannot tell an empty projection from a logo inside a false `@if`

- **Symptom:** a NavigationHeader whose logo sits in an `@if` that is false keeps the 28px
  logo space. React does not render the wrapper then.
- **Cause:** projected content is only known after render, by looking at the wrapper's
  `childNodes`. An `@if` leaves a comment node, which must count as content: it may add
  the logo later.
- **Fix:** none; it is the accepted limit of this detection (`MznEmpty`,
  `MznNavigationHeader`). Cover it with a spec, so the logo still appears when the
  condition turns true.

### F25 — A native `readonly` does not stop a handler that writes the value itself

- **Symptom:** a read-only picker shows `aria-readonly="true"`, yet typing, Backspace, a
  paste, or a blur that fails validation changes its value.
- **Cause:** the mask input (`FormattedInput`) sets the value from `keydown`, `paste` and
  `blur`. The browser only blocks its own editing, so each handler has to check `readOnly`.
- **Also:** in Vue, `:read-only="x"` on a component that does not declare `readOnly` falls
  through as a `read-only` attribute, which means nothing to an `<input>`. Declare the prop
  and bind `:readonly`. Mounting with `h(Comp, { readOnly })` hides this; test it through
  the parent template.
- **Parity sees half of it:** the harness compares the native `readonly` attribute, but not
  what the handlers do with the value. Assert the value in a spec.

### F26 — Remounting an inline trigger drops the focus

- **Symptom:** with `inputPosition="inside"`, the arrow keys, Escape and typing do nothing
  once the list is open; `document.activeElement` is `body`.
- **Cause:** the trigger lives in the closed wrapper and again in the list header. React and
  Vue mount a new one, Angular moves the projected node; the focused element goes either way.
- **Fix:** move the focus along with the trigger, only when it was inside the component. A
  button must not open on focus, or handing it the focus after Escape reopens the list.
- **Why tests missed it:** they checked that the list opened, not `document.activeElement`.
  During the exit transition both triggers are in the DOM; wait for one before asserting.

### F27 — React's `onFocus` bubbles, the native `focus` event does not

- **Symptom:** a Vue handler for `onFocus` on a component that wraps its `<input>` never runs.
- **Fix:** use `onFocusin` / `onFocusout`. A test whose trigger is a bare `<input>` passes
  either way; use the wrapped field.

### F28 — Vue emits return nothing, so a listener's promise is lost

- **Symptom:** `asyncData` in Vue's AutoComplete never showed its loading status, and Enter
  picked an option of the previous search.
- **Cause:** `emit('search')` discards what the listener returns; React awaits it.
- **Fix:** declare the handler as a function prop (`onSearch`). `@search="fn"` compiles to the
  same prop, so templates stay as they are. `onUpload` of the Upload works the same way.
- **Why parity missed it:** the report compares the first render, not a pending search.

### F14 — Dialog-like overlay without a focus model

- **Symptom:** Tab escapes to the page behind a Drawer.
- **Fix:** focus on open (first focusable, else panel `tabindex="-1"`), Tab/Shift+Tab cycle,
  pull escaped focus back, restore on close, only the top overlay traps, `role="dialog"`
  and `aria-modal`. React: compose refs when a transition clones the child (`useComposeRefs`).
- **PR:** #509.

### F29 — `flip` remembers overflows measured against the old reference rect

- **Symptom:** a middleware that swaps the reference rect mid-computation makes `flip` pick a
  placement that does not fit, for example beside a field on a narrow screen.
- **Cause:** a `reset` runs the chain again but keeps `middlewareData`, where `flip` stores
  the overflow of every placement it has tried.
- **Fix:** swap the rect only after `flip` has settled, and only for the sides that need it
  (`alignToInput` of the TimeRangePicker). Guard with the middleware's own `data`.
- **Also:** `useFloating` compares middleware functions by their source, so a new closure
  alone does not count as a change. Put the value that varies in `options`.

### F33 — Angular puts a node you took out of the document back

- **Symptom:** a closed or portalled popper reappears in its original place after a `@for`
  reorders. If it is the first node of the repeated view, inserting an item before it throws
  `NotFoundError`.
- **Cause:** Angular moves a view by re-inserting each of its root nodes, wherever they are
  now, and uses the first one as the reference for an item inserted before the view.
- **Fix:** in `afterEveryRender`, move the placeholder to where Angular put the node and take
  the node out again (`MznPopper.followMovedView`). The throw has no public-API fix: keep
  such a node from being the first one, e.g. write the trigger before it.
- **Test:** reorder a `@for` with the overlay closed, and again with it portalled.

### F34 — `viewChild` on a component's element returns the component

- **Symptom:** clicks inside an overlay count as clicks outside and close it.
- **Cause:** `viewChild<ElementRef>('ref')` on an element that carries a component returns the
  component instance; the type argument hides it and `nativeElement` is `undefined`.
- **Fix:** `viewChild.required('ref', { read: ElementRef<HTMLElement> })`.
- **Why tests missed it:** `ClickAwayService` listens from the next frame on. Await one frame
  before clicking.

### F36 — A CDK overlay does not exist yet when its owner's effect runs

- **Symptom:** a list closes on the first click inside it, but only the first time it opens.
- **Cause:** the owner's effect reads the overlay element before the directive that creates the
  overlay has run. The overlay is kept after closing, so later openings find it.
- **Fix:** look the element up in the click handler, not when registering it.
- **Also:** the overlay pane is a flex row. Its child needs `width: 100%` to fill it.
- **Test:** pick two options in the first opening, after awaiting one frame (see F34).

### F37 — A portal swaps out the node a transition has just prepared

- **Symptom:** an overlay fades out but never in (React), or not at all, with a "non-element
  root node" warning (Vue).
- **Cause:** React's `Portal` renders in place first and then into its container, so a `Fade`
  around it sets its start style on a node that is thrown away. Vue's `Transition` cannot
  reach a component whose root is a portal.
- **Fix:** put the portal outside and the transition inside it, on the node that stays. Do
  not keep that portal mounted while closed (F42).
- **Test:** sample the opacity of the first frames in a real browser.
- **PR:** #597.

### F38 — A closing overlay still takes clicks

- **Symptom:** double-clicking the end date of a range clears the range.
- **Cause:** the panel stays mounted while it fades out, and the second click lands on it.
- **Fix:** set `inert` while it closes. `pointer-events: none` is not enough: `.mzn-calendar`
  sets `pointer-events: auto` itself.
- **PR:** #597.

### F39 — Hiding a transition's host makes everything inside measure 0

- **Symptom:** the first expansion of an Angular Accordion jumps open.
- **Cause:** `MznCollapse` reads its content height while an ancestor `mznFade` is still
  `display: none`.
- **Fix:** drive nested transitions from the same state, not one from the other's event.
- **Why tests missed it:** they mocked `clientHeight` as a constant. Return 0 inside a hidden
  ancestor, as a browser does.
- **PR:** #597.

### F40 — An Angular host binding loses to a `display` in the template

- **Symptom:** `[style.display]` in a directive's `host` does not hide the element.
- **Cause:** a static `style="display: flex"` in the template outranks the directive's host
  binding.
- **Fix:** write `element.style.display` in an effect and restore the old value afterwards
  (`hideWhile` in `transition-runner.ts`).
- **PR:** #597.

### F41 — `linkedSignal` misses changes while nobody reads it

- **Symptom:** a "has been open once" latch stays `false`.
- **Cause:** linked signals are lazy. In `shown() || latch()` the latch is not read while
  `shown()` is true, so it never sees that value.
- **Fix:** read every latch before combining them.
- **PR:** #597.

### F42 — A portal that stays mounted while its content is closed

- **Symptom:** every overlay lands in `body` although the app calls
  `initializePortals('#app')`; in Vue, a popper opened later lies under an earlier one.
- **Cause:** effects run child first, so a closed picker's portal creates the default
  container before the app's own effect. Vue's `Teleport` also takes its place in the
  container when it mounts, not when its content appears.
- **Fix:** mount the portal from opening until the exit has finished. In React, mount the
  `Fade` only once the portal has its container, and set `in` after that, so that later
  openings do not count as `appear`.
- **Test:** call `initializePortals` in a parent's effect, and open two poppers in reverse
  order.
- **PR:** #597.

### F43 — A click on a text field does not close an open overlay

- **Symptom:** two pickers, or a Select and a picker, are open at the same time.
- **Cause:** `TextField` stops its clicks, so a bubble listener on `document` never runs.
- **Fix:** use `useOverlayClickAway` (`_internal`, React and Vue). It judges the click in the
  capture phase, and reports it after the clicked element has reacted. Closing in the capture
  phase would let a button that toggles `open` open the overlay again.
- **Watch for:** the overlay now sees clicks in its own panel, which used to be stopped there. The
  panel element must be right (in Vue, `resolveElement` on a component whose root is a portal is
  `null`), and a second panel opened from the trigger, such as the tooltip of an overflow counter,
  must count as inside.
- **Test:** click another field, a button outside that toggles the overlay, a button inside that is
  replaced by its own click, and the panel itself, also after it was closed and opened again.
- **PR:** #597.

### F44 — Moving focus inside a Vue `watchEffect` tracks what the focus handler reads

- **Symptom:** picking a date inside a Modal opens the calendar again.
- **Cause:** `focus()` runs the element's focus handlers synchronously, so the state they read
  becomes a dependency of the effect. The focus trap restarted on every new value and moved
  focus back to the first field.
- **Fix:** `watch` with explicit sources.
- **Test:** enable the trap after mounting. Enabled from the start, the test passes with the bug.
- **PR:** #597.

### F45 — An effect depends on a prop whose default is `[]`

- **Symptom:** React's MultipleDatePicker without `value` renders without end, logs "Maximum update
  depth exceeded", and drops every picked date.
- **Cause:** `value = []` in the parameters is a new array on every render, so the effect that copies
  it into state runs every time.
- **Fix:** a constant outside the component, or no default at all where a hook already has one.
- **Test:** render without the optional prop. Every existing test and story passed `value`.
- **PR:** #597.

### F46 — A `computed` that reads a class from the DOM keeps the first answer

- **Symptom:** a component inside FilterArea never takes the parent's size, although the parent
  provides it.
- **Cause:** the check looked for a class on an ancestor. Classes bound in a template are not set
  yet when the children first read their size, and the DOM is not a signal, so nothing makes the
  `computed` run again.
- **Fix:** decide by position (`element.parentElement === slot`), which holds from the first
  update pass, and let the component in between hand the value on.
- **Test:** render the real parents around the component; a hand-made context hides the timing.
- **PR:** #598.

### F47 — Moving children to another wrapper remounts them

- **Symptom:** expanding React's FilterArea clears what was typed, even in the line that was
  visible all along.
- **Cause:** the two branches render the lines under different parents, so the framework unmounts
  and mounts them again. Uncontrolled fields lose their value.
- **Fix:** one wrapper for both states, with a class that says which one it is.
- **Test:** type into an uncontrolled field, toggle twice, then check the value.
- **PR:** #598.

---

## Vue-specific

### F15 — `computed` over `slots` never updates

- **Symptom:** removing a slot does not close/hide what depends on it.
- **Cause:** `slots` is not reactive; `computed(() => !!slots.title)` caches the first value.
- **Fix:** read `slots.x` in render (or a function), mirroring React's per-render read.
- **PR:** #528.

### F16 — A declared prop disappears from `$attrs`

- **Symptom:** an attribute React puts on the host is missing in Vue (parity diff).
- **Cause:** React left the prop in `...rest`; declaring it in Vue removes it from `$attrs`.
- **Fix:** bind it back explicitly on the host.

### F35 — An absent boolean prop is `false`, not the inner component's default

- **Symptom:** a wrapper that spreads its props onto an inner component turns off settings the
  inner component has on by default (Breadcrumb's `shift` and `globalPortal`), or makes an
  optional controlled prop such as `open` permanently controlled.
- **Cause:** Vue casts an absent boolean prop to `false`.
- **Fix:** default it to `undefined` in `withDefaults`, in every component along the chain.
  An absent prop of any type is also an `undefined` key: spread after a literal, it erases
  the literal. Write `placement: props.placement ?? 'right-start'` after the spread.
- **Test:** assert the props the inner component receives, not only the rendered output.

### F17 — TS syntax in a story `template` string

- **Symptom:** a Vue story fails to mount; parity reports a `waitForFunction` timeout.
- **Cause:** story templates are compiled by the runtime compiler (plain JS).
- **Fix:** no `as` casts in story template strings.

---

## Table

### F18 — Fixed table layout redistributes leftover width

- **Symptom:** other columns shift while one column is resized.
- **Cause:** `table-layout: fixed` spreads leftover space across every column.
- **Fix:** give leftover space to one designated column (the last) when no column flexes.
- **PR:** #532.

### F19 — A control column is resized but its offset is not

- **Symptom:** widening a fixed toggleable or collectable column covers the fixed column beside it.
- **Cause:** the offsets read the static width of a control column before its resized width.
- **Fix:** look up the resized width first. All three frameworks merge the right-control columns
  into the list that drives the handles, widths and offsets.
- **Test:** fix both columns, drag the last one wider, compare the offset of the other.
- **PR:** #532, #599.

### F48 — A keyboard drag outlives its handle

- **Symptom:** a row lifted with the keyboard keeps floating after a click or a scroll, or Escape
  closes the modal around the table as well.
- **Cause:** the key listener sits on the handle, so nothing hears the interruption; a modal
  listens for Escape on `document`.
- **Fix:** while a row is lifted, listen on `window` in the capture phase, stop the propagation of
  the keys that were handled, and cancel on `mousedown`, `touchstart`, `wheel`, `resize` and
  `visibilitychange`. Release the listeners on unmount and when the rows change.
- **Test:** press the key on `document.body`, and check that a listener on `document` stays silent.
- **PR:** #599.

### F49 — A `position: fixed` row stays behind when the table scrolls

- **Symptom:** scrolling the lifted row into view moves every other row but not the lifted one.
- **Cause:** its `top` is a viewport coordinate taken when it was lifted. The row also left the
  table, which is now one row shorter and cannot scroll to its end.
- **Fix:** subtract the distance scrolled since the lift, and keep a placeholder as high as the row.
- **PR:** #599.

---

## Form

### F21 — A control without text has no baseline to align on

- **Symptom:** a Toggle in a `horizontal` / `stretch` FormField sits 5px above its label
  (3px for the `sub` size), with an empty gap before the hint text.
- **Cause:** the row is `align-items: baseline`. A Toggle holds no text, so the browser
  takes its bottom edge as the baseline and lines that up with the label's text baseline.
- **Fix:** keep baseline alignment and let the slot supply the baseline: when the Toggle is
  the slot's only child, the slot is `display: flex; align-items: center` with a zero-width
  `::before` (`\200b`) in the label's typography. Do not switch the row to `flex-start`:
  that only lines up while `labelSpacing` and `controlFieldSlotLayout` match (measured −4px
  and +5px when they differ).
- **Why tests missed it:** layout; jsdom has none. Measure centres in a real browser across
  `layout` × `labelSpacing` × `controlFieldSlotLayout`.
- **Issue:** #576.

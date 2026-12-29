# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.0.0-rc.34](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.33...@mezzanine-ui/ng@1.0.0-rc.34) (2026-12-29)

### Bug Fixes

- **ng/checkbox:** keep the default mode level checkbox out of the group value ([9bb6ea9](https://github.com/Mezzanine-UI/mezzanine/commit/9bb6ea9bfd62f8543265018c636fa5697c0538da))
- **ng/content-header:** render the back-button and utilities wrappers only with content ([5ec5976](https://github.com/Mezzanine-UI/mezzanine/commit/5ec5976c00d82236a46db0af5edf4042d690e376))
- **ng/dropdown-action:** size the clear icon like React ([dec4563](https://github.com/Mezzanine-UI/mezzanine/commit/dec4563ee170c9a7c92f3766dd8c98f7ac9bb89d))
- **ng/dropdown-item-card:** match React's description variant and append icon size ([eeadb7e](https://github.com/Mezzanine-UI/mezzanine/commit/eeadb7e2fb6225a1bfbc18746e905b3e57b7ddf1))
- **ng/input:** drop the extra wrappers around the strength indicator and the spinners ([e38b526](https://github.com/Mezzanine-UI/mezzanine/commit/e38b526f76d1def78f9d2dc14de15453c600f034))
- **ng/layout:** take closed side panels out of the layout ([76144d6](https://github.com/Mezzanine-UI/mezzanine/commit/76144d603983d58f46bd8578f06ae9484b250c39))
- **ng/slider:** draw the ticks under the handles with caption labels ([173062c](https://github.com/Mezzanine-UI/mezzanine/commit/173062cda9dcd7a2855a19a19b9e1e294b9c8134))
- **ng/upload:** keep a static id and name on the file input only ([33222a4](https://github.com/Mezzanine-UI/mezzanine/commit/33222a4aa052d83fb6b1eaadb4a1a242175243fd))
- **ng/upload:** render the file id on upload items ([e5df06c](https://github.com/Mezzanine-UI/mezzanine/commit/e5df06c2bb0358f824538a32fc93fa63a76a8394))

### Features

- **ng/inline-message:** add multiline input ([#580](https://github.com/Mezzanine-UI/mezzanine/issues/580)) ([9b51a6a](https://github.com/Mezzanine-UI/mezzanine/commit/9b51a6a1f488114b9dfae9d04cdf5f1b855c56e6))

# [1.0.0-rc.33](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.32...@mezzanine-ui/ng@1.0.0-rc.33) (2026-12-23)

### Bug Fixes

- **ng/date-picker:** render the calendar only while open, as React ([967891c](https://github.com/Mezzanine-UI/mezzanine/commit/967891c5626e8d4df8908dcccb3e2a8383fce519))
- **ng/date-range-picker:** render the calendar only while open, as React ([104c37c](https://github.com/Mezzanine-UI/mezzanine/commit/104c37c8148d38e7d85e22c85ffdd04d990c6c1d))
- **ng/date-time-picker:** keep the calendar view across closing, as React ([670ce74](https://github.com/Mezzanine-UI/mezzanine/commit/670ce7448c07aca0a741f12219ff02ee47f7dd22))
- **ng/date-time-picker:** wrap the suffix icon only while clearable ([e5e4b20](https://github.com/Mezzanine-UI/mezzanine/commit/e5e4b2090c98358849ac4781f09319e1079a1a2e))
- **ng/date-time-range-picker:** add warning, validator and error message inputs ([aaee731](https://github.com/Mezzanine-UI/mezzanine/commit/aaee73184719cf4ab7d1dd10918bc68d61e4faf0))
- **ng/multiple-date-picker:** render the calendar only while open, as React ([d3a0222](https://github.com/Mezzanine-UI/mezzanine/commit/d3a0222444a0d438bc20e07e74141b93d0950073))
- **ng/picker:** follow clearable alone for the suffix overlay and wrapper ([3722fb8](https://github.com/Mezzanine-UI/mezzanine/commit/3722fb828ef811c2ef145fcb273db8a0f4f21e45))
- **ng/scrollbar:** clip the content before a deferred init ([82c9a37](https://github.com/Mezzanine-UI/mezzanine/commit/82c9a37f0c7bc1178a002fda78728d65d7278dc3))
- **ng/time-picker:** render the panel only while open, as React ([327d7d1](https://github.com/Mezzanine-UI/mezzanine/commit/327d7d1286a4bcea768c7d58826689b4242c82cc))

- fix(ng/time-range-picker)!: show the format mask in empty inputs, as React does ([81fc29a](https://github.com/Mezzanine-UI/mezzanine/commit/81fc29a691fd874b4ce681bf53d6fb13be367a1b))

### BREAKING CHANGES

- the Angular-only placeholder input of MznTimeRangePicker
  is removed; React has no such prop. Use inputFromPlaceholder and
  inputToPlaceholder. A static placeholder="..." attribute still compiles
  but no longer has any effect.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

# [1.0.0-rc.32](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.31...@mezzanine-ui/ng@1.0.0-rc.32) (2026-12-22)

### Bug Fixes

- **ng/autocomplete:** render the trigger and inputs of React ([0e6fb53](https://github.com/Mezzanine-UI/mezzanine/commit/0e6fb530a989940a886deb5b0b255368e05a324d))
- **ng/button:** stop the icon-only tooltip taking a neighbour's click ([#569](https://github.com/Mezzanine-UI/mezzanine/issues/569)) ([7f1a717](https://github.com/Mezzanine-UI/mezzanine/commit/7f1a7177032561155ac2d5114c7c95573dc8a24f))
- **ng/checkbox:** leave the label bare without text ([0a7dc7b](https://github.com/Mezzanine-UI/mezzanine/commit/0a7dc7b9030afa59924bc334e02c429657133e86))
- **ng/date-time-picker:** honour defaultValue ([890cf95](https://github.com/Mezzanine-UI/mezzanine/commit/890cf95c93d15f599966b81c47012d783b368c08))
- **ng/dropdown:** follow a placement that changes after the first opening ([3465fed](https://github.com/Mezzanine-UI/mezzanine/commit/3465fedb97f26a2cb56c883d23b9f3688c682b11))
- **ng/dropdown:** render the DOM and trigger ARIA of React ([2c8ac2c](https://github.com/Mezzanine-UI/mezzanine/commit/2c8ac2c43f382407631fb159a3487abd1170f393))
- **ng/dropdown:** size the list to its trigger with sameWidth ([b56675d](https://github.com/Mezzanine-UI/mezzanine/commit/b56675ddddde99901fbe3c83ea657f8125366906))
- **ng/navigation:** animate the sub-options when they open and close ([6de62f8](https://github.com/Mezzanine-UI/mezzanine/commit/6de62f8e1faea056bf3bce60d0b1cc85c656b603))
- **ng/navigation:** honour defaultOpen on options ([fe568f7](https://github.com/Mezzanine-UI/mezzanine/commit/fe568f7e542fedb6d363fbed02ddb1c95c3e161e))
- **ng/navigation:** reserve room for the footer icons beside a long user name ([06f59e9](https://github.com/Mezzanine-UI/mezzanine/commit/06f59e92d78a2c92f048154131d4b328e0ec535a))
- **ng/navigation:** show and announce the full title of collapsed options ([4167d13](https://github.com/Mezzanine-UI/mezzanine/commit/4167d13f4e5590332f75370c3f7d4eb503d47828))
- **ng/pagination:** build the page-size select on Dropdown, as React does ([456a3d0](https://github.com/Mezzanine-UI/mezzanine/commit/456a3d0c33796fafb975b62922cc67b4560f84e8))
- **ng/select:** leave the trigger placeholder to the component that owns it ([005e79f](https://github.com/Mezzanine-UI/mezzanine/commit/005e79fec6c4c50f8ed40a5950afdc3d953248ce))
- **ng/table:** wrap the menu triggers in the Dropdown ([e00e287](https://github.com/Mezzanine-UI/mezzanine/commit/e00e2878bee630a588153ae38a6eeb97e12ecc9f))
- **ng/tooltip:** close when the text is removed while open ([5f73d3d](https://github.com/Mezzanine-UI/mezzanine/commit/5f73d3dc15a7328a4dbec43582e56ff157dccc9b))
- **ng/tooltip:** open on keyboard focus only, as React does ([8c2d27e](https://github.com/Mezzanine-UI/mezzanine/commit/8c2d27e6366369f6639a50727ba1df67c7816704))
- **ng/transition:** end each MznFade run exactly once ([cbb6e2f](https://github.com/Mezzanine-UI/mezzanine/commit/cbb6e2faa904c42136fbb74653dd3b1f1f9ac6b2))
- **ng:** wrap the trigger in the Dropdown in the remaining components ([50b1b7f](https://github.com/Mezzanine-UI/mezzanine/commit/50b1b7f86ef74e5a32bc53618089375100b9b0b8))

- feat(ng/navigation)!: wrap the user menu button in Dropdown and add the missing React props ([3647018](https://github.com/Mezzanine-UI/mezzanine/commit/3647018b3e0bb8ec559e48bffcefd11ce59debc9))
- fix(ng/transition)!: animate the collapse host itself, as React does ([d999029](https://github.com/Mezzanine-UI/mezzanine/commit/d9990298471081bd46bc7e2655c628b19bfeec19))
- fix(ng/navigation)!: host options and categories on the li itself ([fdf8cde](https://github.com/Mezzanine-UI/mezzanine/commit/fdf8cdeb623606f63db41ce5ea57952305eab8a4))

### Features

- **ng/dropdown:** scroll the list with the custom scrollbar ([76bbb1b](https://github.com/Mezzanine-UI/mezzanine/commit/76bbb1b1c4bae803dbeff2359fefd52dd117eb80))
- **ng/icon:** expose elementRef ([2954dfb](https://github.com/Mezzanine-UI/mezzanine/commit/2954dfb20685914fcd3f6497bf6728e7cb4bce4b))
- **ng/navigation:** support custom anchor components ([5956f02](https://github.com/Mezzanine-UI/mezzanine/commit/5956f02ab3cc2d286026bdc37621ffaae07583cb))
- **ng/tooltip:** add tooltipDisableInteractive ([#569](https://github.com/Mezzanine-UI/mezzanine/issues/569)) ([5494d38](https://github.com/Mezzanine-UI/mezzanine/commit/5494d389bd49822c3524d0cdb16792de257543ed))

### BREAKING CHANGES

- the MznNavigationUserMenu host is now display: contents, so box
  styles set on it no longer apply.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

- the host of mznCollapse is now the animated root. It no
  longer has display: contents or an extra div inside it.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

- <mzn-navigation-option> is now <li mznNavigationOption>
and <mzn-navigation-option-category> is now
<li mznNavigationOptionCategory>. Both need an explicit </li>, and
hand-written nested options need an <ng-container> around them. Options
rendered by @for or by the items input need no wrapper.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>

# [1.0.0-rc.31](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.30...@mezzanine-ui/ng@1.0.0-rc.31) (2026-12-08)

### Bug Fixes

- **ng/dropdown:** close an empty or tree list on Escape without closing a surrounding Modal ([#550](https://github.com/Mezzanine-UI/mezzanine/issues/550)) ([31e32ce](https://github.com/Mezzanine-UI/mezzanine/commit/31e32ce290417474d3de7d8ff94ba2f066011180))
- **ng/picker:** close every picker on Escape without closing a surrounding Modal ([#549](https://github.com/Mezzanine-UI/mezzanine/issues/549)) ([88faf98](https://github.com/Mezzanine-UI/mezzanine/commit/88faf9842ae551b62bdf797184ef1035aceea4c4))
- **ng/stepper:** drop the Injectable decorator from MznStepperState ([bb0f913](https://github.com/Mezzanine-UI/mezzanine/commit/bb0f91397fa9cee06bf8a4ef183fea4d48667369))
- **ng/stories:** fix bindings the template type check rejects ([d4e4cb5](https://github.com/Mezzanine-UI/mezzanine/commit/d4e4cb5152d73e34998d4361dc408e7493305603))
- **ng:** let radio and checkbox group inputs take static attributes ([dab61ba](https://github.com/Mezzanine-UI/mezzanine/commit/dab61ba3b0f846cd70af3b1f914258048d2d11cd))

# [1.0.0-rc.30](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.29...@mezzanine-ui/ng@1.0.0-rc.30) (2026-12-07)

### Bug Fixes

- **ng/accordion:** stop emitting aria-orientation on the actions group ([40f97f9](https://github.com/Mezzanine-UI/mezzanine/commit/40f97f9b5ede68787c59f86565c57c9906de6df4))
- **ng/autocomplete:** add slim-gap when a prefix is set, like React ([7cd52cc](https://github.com/Mezzanine-UI/mezzanine/commit/7cd52cc01f644e7d793a4f55da2d7d133a5a310c))
- **ng/autocomplete:** align stories with React ([f750c46](https://github.com/Mezzanine-UI/mezzanine/commit/f750c462da38a756bdc53de79b8a66260ada744e))
- **ng/autocomplete:** show a pointer cursor on the suffix chevron ([b7f67d0](https://github.com/Mezzanine-UI/mezzanine/commit/b7f67d08e462faedcf8c6e471b5fe610bef9fc04))
- **ng/calendar-footer-actions:** render aria-disabled like React Button ([2bec3f2](https://github.com/Mezzanine-UI/mezzanine/commit/2bec3f20ce16b0d418899809733380f568230604))
- **ng/calendar:** label the date cells like React ([aab4f43](https://github.com/Mezzanine-UI/mezzanine/commit/aab4f435fcd7e1f124adf27bb8101618015116fe))
- **ng/calendar:** leave out the range calendar's inner-side controls ([b9ec814](https://github.com/Mezzanine-UI/mezzanine/commit/b9ec81436243c573ce0d688ace85bc32f5cf5206))
- **ng/cascader:** set title on a collapsed path and measure only when it can collapse ([05dc49d](https://github.com/Mezzanine-UI/mezzanine/commit/05dc49d3ff57b9277b77c097d6ab1362601d669b))
- **ng/cascader:** show the clear button when clearable like React ([945d440](https://github.com/Mezzanine-UI/mezzanine/commit/945d440c4f11bc2fc5afa1caf54ee1772015b54b))
- **ng/checkbox:** fall back to the input id for the name ([d4060da](https://github.com/Mezzanine-UI/mezzanine/commit/d4060da8bb57469b46c044ea172cc20d8f506c34))
- **ng/checkbox:** give CheckboxGroup React's role and level-control attributes ([ef05f33](https://github.com/Mezzanine-UI/mezzanine/commit/ef05f3359bb4603bc97ee6f03de02a4683132ee4))
- **ng/checkbox:** mirror React's classes, label colour and checked attribute ([6a03587](https://github.com/Mezzanine-UI/mezzanine/commit/6a03587ecf3406e63b2f9c42525feeeef7ca9717))
- **ng/content-header:** align the stories with React ([ba07cb7](https://github.com/Mezzanine-UI/mezzanine/commit/ba07cb7049f9ea50e99567dab0655e45c6c2137c))
- **ng/date-picker:** omit an empty placeholder attribute and align stories with React ([1b9f36b](https://github.com/Mezzanine-UI/mezzanine/commit/1b9f36bfe07cceecd6723104ce4ee3f37a89aa90))
- **ng/date-range-picker:** align stories with React ([074d3b7](https://github.com/Mezzanine-UI/mezzanine/commit/074d3b7d7d0eb324c158933801df9bd5f9774094))
- **ng/date-time-picker:** export the bundle prop types from the entry point ([20a1469](https://github.com/Mezzanine-UI/mezzanine/commit/20a1469665079670026f8682b7a7e2440468c353))
- **ng/date-time-picker:** make the frame presentational and drop slim-gap when read-only ([0231801](https://github.com/Mezzanine-UI/mezzanine/commit/0231801c063eda6a96f11104a41dd72a683c74e6))
- **ng/description:** align the Playground story headings with React ([443d401](https://github.com/Mezzanine-UI/mezzanine/commit/443d401ee65f0a93b3ff6b78f8b9e611ed790a25))
- **ng/dropdown:** render the status text in a <p> ([b6a5ae0](https://github.com/Mezzanine-UI/mezzanine/commit/b6a5ae010ae4007c77153a4718f27291ba3deb16))
- **ng/empty:** render main pictograms as the svg element itself ([9e4857f](https://github.com/Mezzanine-UI/mezzanine/commit/9e4857f0ece5291d797f643f9bf32336efa730af))
- **ng/empty:** render the actions group only when actions are projected ([1804222](https://github.com/Mezzanine-UI/mezzanine/commit/18042223326f94b781dcdc3e125229e8eb245a52))
- **ng/floating-button:** render the icon at size 16 ([e8f4ef4](https://github.com/Mezzanine-UI/mezzanine/commit/e8f4ef4872f4914889d258f32ddaea2602a82013))
- **ng/form:** mirror React's radio and checkbox fields in the Playground story ([66a803f](https://github.com/Mezzanine-UI/mezzanine/commit/66a803fa1775df6a55c192dbdca01415f01edd29))
- **ng/input:** host action and select buttons on the button element like React ([d0fab76](https://github.com/Mezzanine-UI/mezzanine/commit/d0fab76155869e4734476887d5948143a894ecbe))
- **ng/input:** keep the value alias off the host and align stories with React ([6346b93](https://github.com/Mezzanine-UI/mezzanine/commit/6346b9368951b278ed4f0a7170844e524a2d6979))
- **ng/input:** project the prefix and suffix without an extra span ([89e6c93](https://github.com/Mezzanine-UI/mezzanine/commit/89e6c933da0d2d79d0c889a640bded226362c17d))
- **ng/multiple-date-picker:** measure overflow tags in React's fake container ([448cad6](https://github.com/Mezzanine-UI/mezzanine/commit/448cad60f14b3ea0bf11bca28735702c5a55668f))
- **ng/multiple-date-picker:** treat the portalled overflow tooltip as inside the picker ([e78d077](https://github.com/Mezzanine-UI/mezzanine/commit/e78d077faffaeca374f77732de3891054147c407))
- **ng/navigation:** drop the redundant navigation role on a <nav> host ([dea6ece](https://github.com/Mezzanine-UI/mezzanine/commit/dea6eced6c76d610d0197df641af4009997d3348))
- **ng/navigation:** name the user-menu trigger and align stories with React ([8378700](https://github.com/Mezzanine-UI/mezzanine/commit/83787007de9c0d2ef645b6b29421bafbec6ea656))
- **ng/overflow-tooltip:** render the tooltip through the portal like React ([46e21a2](https://github.com/Mezzanine-UI/mezzanine/commit/46e21a22e492ab2c8987ab0529949a1046b7bc2f))
- **ng/page-footer:** render the stories on a <footer> host ([dcd74e9](https://github.com/Mezzanine-UI/mezzanine/commit/dcd74e9945bad786a6e51454cd2797be06f78395))
- **ng/page-header:** drop the explicit banner role on a <header> host ([6504f4b](https://github.com/Mezzanine-UI/mezzanine/commit/6504f4b45e0b4609c654ba6c616055fae08f30ca))
- **ng/pagination:** drop the redundant navigation role on a <nav> host ([8de6442](https://github.com/Mezzanine-UI/mezzanine/commit/8de644276b6aa0bf84aaa2a9cfce56d1d74f5119))
- **ng/pagination:** label the page buttons like React ([126e92a](https://github.com/Mezzanine-UI/mezzanine/commit/126e92a824755b86a2ccf73278261be53495d859))
- **ng/picker:** mirror React's suffix icon cursor and date input size ([d54d590](https://github.com/Mezzanine-UI/mezzanine/commit/d54d590846e81d44b465d0f65b524da29f82d2bf))
- **ng/popper:** render the arrow before the content and skip late position updates ([4b8ab2e](https://github.com/Mezzanine-UI/mezzanine/commit/4b8ab2e9be5f73cd7051e05e3aa4e3a89c044c34))
- **ng/radio:** mirror React's name and checked attributes, add defaultChecked ([d3b6c48](https://github.com/Mezzanine-UI/mezzanine/commit/d3b6c48129ecfeaa979dde186eb336fc948de0c7))
- **ng/radio:** render the label span only when there is a label ([30f2d11](https://github.com/Mezzanine-UI/mezzanine/commit/30f2d119d684fce6eb8febd96b8715183c891b21))
- **ng/result-state:** render the actions group only when actions are projected ([4610914](https://github.com/Mezzanine-UI/mezzanine/commit/461091485fcbc413196a6dfb6bf0a106d4cddba8))
- **ng/result-state:** size the projected action like React ([2af4a66](https://github.com/Mezzanine-UI/mezzanine/commit/2af4a66130dd7b2ff0df73bb45b3a8bb69870efe))
- **ng/selection-card:** mirror React's title, alt, checked and name attributes ([d3edb78](https://github.com/Mezzanine-UI/mezzanine/commit/d3edb78c281468a2883aea459cc59f0243248f36))
- **ng/separator:** drop the redundant separator role on an <hr> host ([3832778](https://github.com/Mezzanine-UI/mezzanine/commit/3832778c213bc8801c6e4e8623be5909edf5f1a7))
- **ng/slider:** put the input class on the input container and align stories ([aed9cd9](https://github.com/Mezzanine-UI/mezzanine/commit/aed9cd90dadd72bd1f835f48b558aa409659dca9))
- **ng/spin:** render the standalone spin on the host like React ([bc2d8f2](https://github.com/Mezzanine-UI/mezzanine/commit/bc2d8f29e25e658464a7bffd4a662beb56db5b7e))
- **ng/tab:** keep projected native change events away from (change) handlers ([32fc58f](https://github.com/Mezzanine-UI/mezzanine/commit/32fc58f1c4d0ed8c8efb38fce48837dfdc8e9fde))
- **ng/table:** align stories with the React table stories ([f527fb4](https://github.com/Mezzanine-UI/mezzanine/commit/f527fb46ba1fc7b50fa9dfe9f5d53eb9a7b49397))
- **ng/table:** align transition, refetch and toggleable stories with React ([1ee949b](https://github.com/Mezzanine-UI/mezzanine/commit/1ee949bbc929d4a93b5376319f103d6f3ae30c66))
- **ng/table:** apply the actions column minWidth to its col ([7d150a3](https://github.com/Mezzanine-UI/mezzanine/commit/7d150a3448808a2efa54a164e8547b840a6ef078))
- **ng/table:** leave icon-less row action buttons without iconType ([1d671e9](https://github.com/Mezzanine-UI/mezzanine/commit/1d671e911f3f82b8c2a32a53ae49ecc3bed4fe62))
- **ng/table:** mirror React cell classes on drag, toggleable and collectable columns ([d84552b](https://github.com/Mezzanine-UI/mezzanine/commit/d84552b47bee3a18d0812e0f057e1e94d02c19e5))
- **ng/table:** render loading skeletons like React ([1e92175](https://github.com/Mezzanine-UI/mezzanine/commit/1e92175f08a2f0b9a1764f08afbb9d3d6f8ba2a4))
- **ng/table:** render the column resize handle like React ([c448fd6](https://github.com/Mezzanine-UI/mezzanine/commit/c448fd60b31a92cb7c6b6f578cc5e495b2e53e24))
- **ng/table:** render the selection radios without a shared name ([969dfb9](https://github.com/Mezzanine-UI/mezzanine/commit/969dfb9b11238b52cb6e8fda7a35613e74c9a23c))
- **ng/table:** size the empty cell with emptyProps.height like React ([46f3d90](https://github.com/Mezzanine-UI/mezzanine/commit/46f3d901c7f2e6d97987c5fd380c1b8fa6b8394d))
- **ng/tag:** align the Types story with React ([37e28b2](https://github.com/Mezzanine-UI/mezzanine/commit/37e28b268de325a80aa2643d86846dbbdba1d11a))
- **ng/text-field:** align the stories with React ([7466313](https://github.com/Mezzanine-UI/mezzanine/commit/74663132f407b03cd27aac89fcd813c7c1804582))
- **ng/text-field:** keep the clear buttons out of the tab order ([49da720](https://github.com/Mezzanine-UI/mezzanine/commit/49da72057a79a6cb1dc8494d332770e9906befd5))
- **ng/text-field:** require hover, focus or typing for the clear icon like React ([fea984b](https://github.com/Mezzanine-UI/mezzanine/commit/fea984b703adad6190977d82bc4e38922485d407))
- **ng/time-panel:** scroll columns with MznScrollbar like React ([43fa6a6](https://github.com/Mezzanine-UI/mezzanine/commit/43fa6a64a8672d72566aca4daa823f301d325df1))
- **ng/time-picker:** omit an empty placeholder attribute and align stories with React ([b02a1df](https://github.com/Mezzanine-UI/mezzanine/commit/b02a1df127b86bee9e9e0e02356510f3e82eb7dd))
- **ng/time-range-picker:** align the story text with React ([3ff90e6](https://github.com/Mezzanine-UI/mezzanine/commit/3ff90e6bd5f23db89919b022b3df9ace5f6b3de1))
- **ng/typography:** align the Variants and Mono Fonts stories with React ([f5a706f](https://github.com/Mezzanine-UI/mezzanine/commit/f5a706f93303391980f0ad399f3489ac6a4031fa))
- **ng/upload:** mirror React's title, role, cursor and label spacing ([1e59d24](https://github.com/Mezzanine-UI/mezzanine/commit/1e59d24cd3e5e77869bace8a6f347c21b44f16c5))

### Features

- **ng/autocomplete:** add value, defaultValue, globalPortal, inputProps, clear and insert ([8755ccd](https://github.com/Mezzanine-UI/mezzanine/commit/8755ccdd5d4ca4187a2057f3cde26f1ece6151a7))
- **ng/calendar:** add React-named outputs and RangeCalendar calendarProps ([aefde8f](https://github.com/Mezzanine-UI/mezzanine/commit/aefde8f7185c7b81b0c9c35a9c957c0917302411))
- **ng/cascader:** add defaultValue and the change, focus and blur outputs ([204ed76](https://github.com/Mezzanine-UI/mezzanine/commit/204ed76c7605eb350fb8a04baad67fadf7a75fb8))
- **ng/date-picker:** add React's missing inputs and outputs ([21b2236](https://github.com/Mezzanine-UI/mezzanine/commit/21b2236a4aa37afe78cad54d3df8eef914943184))
- **ng/date-range-picker:** add React's missing inputs and outputs ([4356493](https://github.com/Mezzanine-UI/mezzanine/commit/43564937b6f62cc9b44979d71c5a4a9d1ef3b530))
- **ng/date-time-range-picker:** forward React's shared picker props ([7c931bf](https://github.com/Mezzanine-UI/mezzanine/commit/7c931bfafc33823903271c6eab3f649a89b0a965))
- **ng/dropdown:** add React's missing inputs and outputs to the dropdown parts ([9288b35](https://github.com/Mezzanine-UI/mezzanine/commit/9288b35729523973d0a1e6e7698b92fe47b817fa))
- **ng/message:** add from, easing, enter and entered ([7175736](https://github.com/Mezzanine-UI/mezzanine/commit/7175736921683c046213b3e1e0852f6eca17cfcf))
- **ng/multiple-date-picker:** add actions, calendar props and calendarToggle ([2558844](https://github.com/Mezzanine-UI/mezzanine/commit/255884415525b6e60a07f78be225a66195de22cb))
- **ng/notification-center:** add React-named outputs and easing ([ba5d428](https://github.com/Mezzanine-UI/mezzanine/commit/ba5d428c1850cbaab653d7c0131cca896f2659e4))
- **ng/picker:** add ariaLabel, warning and range input props to the triggers ([50d1d0e](https://github.com/Mezzanine-UI/mezzanine/commit/50d1d0e00bd4f33af8b5abd6e75d71950e32c52a))
- **ng/table:** add reserveScrollbarSpace input ([#547](https://github.com/Mezzanine-UI/mezzanine/issues/547)) ([1b988ee](https://github.com/Mezzanine-UI/mezzanine/commit/1b988eee1988812661af5f16b00a437b93829e64))
- **ng/text-field:** add the clear output ([96e0c1d](https://github.com/Mezzanine-UI/mezzanine/commit/96e0c1d22a5343cd3ed1fd41a82e8a546bb2f7f6))
- **ng/time-panel:** add change, confirm and cancel outputs ([5a4092f](https://github.com/Mezzanine-UI/mezzanine/commit/5a4092f034b0acf9b96b93a40b4447ea7eb25757))
- **ng/time-picker:** add React's missing inputs and outputs ([acee1cd](https://github.com/Mezzanine-UI/mezzanine/commit/acee1cd9fb7e79611022bde197f39ce5839194c7))
- **ng/time-range-picker:** add React's missing inputs and outputs ([8403cb7](https://github.com/Mezzanine-UI/mezzanine/commit/8403cb723040f92b7d85db101255b49c91f6200e))
- **ng/typography:** set title to plain-text content when ellipsis is on ([9fe6a9c](https://github.com/Mezzanine-UI/mezzanine/commit/9fe6a9c5efa1c7827729b0466f07b4be8afa7348))
- **ng/upload:** add React-named outputs to the picture card ([9e54ab8](https://github.com/Mezzanine-UI/mezzanine/commit/9e54ab83fe2ff43087aaf9db426da7e9cd55b431))
- **ng:** add small React props to tab, pagination, toggle, radio and page-footer ([9431508](https://github.com/Mezzanine-UI/mezzanine/commit/94315083c222610bba84aab45a2405be590f8c7d))
- **ng:** add the React-named close output to overlay components ([8ca599e](https://github.com/Mezzanine-UI/mezzanine/commit/8ca599ec9f7eaf9f523144f189ddfea11f757c34))

# [1.0.0-rc.29](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.28...@mezzanine-ui/ng@1.0.0-rc.29) (2026-12-03)

### Bug Fixes

- **ng/autocomplete:** make the input the combobox, as React does ([df86e32](https://github.com/Mezzanine-UI/mezzanine/commit/df86e324a242fb5f5cdc2e3a33ac227601fed3b9))
- **ng/autocomplete:** omit name and id when they are not set ([827de7b](https://github.com/Mezzanine-UI/mezzanine/commit/827de7b831027ce9bf84f23e49be14d444f0191b))
- **ng/autocomplete:** render the trigger suffix as a div ([7b36230](https://github.com/Mezzanine-UI/mezzanine/commit/7b36230da9ce3942d89998835399f53110dc63da))
- **ng/calendar:** hide the navigation icons from assistive technology ([0fe875e](https://github.com/Mezzanine-UI/mezzanine/commit/0fe875e984bc179e9e48543c91b700e84967f99f))
- **ng/calendar:** leave aria-pressed unset while nothing is selected ([8afb7fa](https://github.com/Mezzanine-UI/mezzanine/commit/8afb7fab87b08f3b853668ed61c1a9d0bf5bc8d3))
- **ng/calendar:** render cell roles and React's ARIA defaults ([e074576](https://github.com/Mezzanine-UI/mezzanine/commit/e07457663f41340f3938f89659205c36fe13d2ab))
- **ng/checkbox:** announce checked and disabled state like React ([7277b12](https://github.com/Mezzanine-UI/mezzanine/commit/7277b12cfe2de89f2e0bd71c98ffa3296c828737))
- **ng/checkbox:** hide the check mark from assistive technology ([5faad80](https://github.com/Mezzanine-UI/mezzanine/commit/5faad80b35c7001665a860659ee47bbeb9b2d7d3))
- **ng/content-header:** give its buttons type="button" like React ([b2fe044](https://github.com/Mezzanine-UI/mezzanine/commit/b2fe044b64a1cb2645abf9926312b7772d19a8c6))
- **ng/form, ng/selection-card:** keep a for attribute set on the label host ([9cdcc7b](https://github.com/Mezzanine-UI/mezzanine/commit/9cdcc7b5d37a5a8d98f5dd3baf6c65da11630780))
- **ng/form:** render the field label on its label host ([94b5755](https://github.com/Mezzanine-UI/mezzanine/commit/94b5755693b00932a80aa14f6b52c9938affc3df))
- **ng/input:** mark the field frame presentational and drop aria-readonly="false" ([ab5eb62](https://github.com/Mezzanine-UI/mezzanine/commit/ab5eb62b0689de3ce0960976ae90ed634aedf895))
- **ng/multiple-date-picker:** render one field root like React ([7e7eeff](https://github.com/Mezzanine-UI/mezzanine/commit/7e7eeff4f7cf27c7c85274f4798f914bc9a81169))
- **ng/navigation:** default icon buttons to type="button" ([4a852fd](https://github.com/Mezzanine-UI/mezzanine/commit/4a852fdd83286e22669c23e397bae4824e895ed1))
- **ng/picker:** label the suffix icons like React ([2980039](https://github.com/Mezzanine-UI/mezzanine/commit/29800399816c7761bdedd73214993aee14b02f7f))
- **ng/picker:** mirror React's trigger accessibility and spacing ([e190a95](https://github.com/Mezzanine-UI/mezzanine/commit/e190a95edf382a8e0a6510308a1fb66b65dbbb96))
- **ng/popper:** leave an in-place host's removal to Angular ([5a62474](https://github.com/Mezzanine-UI/mezzanine/commit/5a62474f823480bdac154157127ac82ef3a2d9b1))
- **ng/radio:** announce checked and disabled state like React ([7f3589e](https://github.com/Mezzanine-UI/mezzanine/commit/7f3589e63fc3fb493579b60a6a5849536ecac6f2))
- **ng/selection-card:** render the card on a label host and label its input ([fbc9750](https://github.com/Mezzanine-UI/mezzanine/commit/fbc975047afe53675fa54015ce67b6a91a8b74c2))
- **ng/selection-card:** render the supporting text as a span ([624c48e](https://github.com/Mezzanine-UI/mezzanine/commit/624c48e69c96733af5307b9031753e69170194f9))
- **ng/slider:** render aria-disabled only once disabled is set ([92d2acf](https://github.com/Mezzanine-UI/mezzanine/commit/92d2acf8eec6c3ae7b808ef79f6974ee892cf3e5))
- **ng/table:** announce the sort order on header cells ([8364555](https://github.com/Mezzanine-UI/mezzanine/commit/83645558edaf272368e646205f075dda18430b4e))
- **ng/table:** expose row position, selection and focus on body rows ([87797de](https://github.com/Mezzanine-UI/mezzanine/commit/87797dead6900c4f4a37adb67abf786a47c1643a))
- **ng/tag:** omit aria-disabled while disabled is not set ([f7f2ed6](https://github.com/Mezzanine-UI/mezzanine/commit/f7f2ed643dd1e2cdca2ee36e02d295f1867dd359))
- **ng/toggle:** render aria-disabled only once disabled is set ([0946960](https://github.com/Mezzanine-UI/mezzanine/commit/0946960843189671f316d293b4aaa15755816651))

### Features

- **ng/layout:** add minWidth and maxWidth inputs to side panels ([#542](https://github.com/Mezzanine-UI/mezzanine/issues/542)) ([2a99018](https://github.com/Mezzanine-UI/mezzanine/commit/2a99018cf374d296bfb0aa84a4c88713df5166a8))
- **ng/popper:** add opt-in disablePortal and container inputs ([db64534](https://github.com/Mezzanine-UI/mezzanine/commit/db6453418511f51cdc42f5401d1689493ff5faed))

# [1.0.0-rc.28](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.27...@mezzanine-ui/ng@1.0.0-rc.28) (2026-12-01)

### Bug Fixes

- **ng/dropdown:** keep Escape from closing a surrounding Modal ([#533](https://github.com/Mezzanine-UI/mezzanine/issues/533)) ([bee337f](https://github.com/Mezzanine-UI/mezzanine/commit/bee337f89aba4d4526f429b99592be1fafe4243f))
- **ng/select:** close the open list on Escape ([#533](https://github.com/Mezzanine-UI/mezzanine/issues/533)) ([a3560d2](https://github.com/Mezzanine-UI/mezzanine/commit/a3560d2ad8fd1a90cc460aab9de63cc23d5cbdde))
- **ng/services:** focus without scrolling the page in FocusTrapService ([#534](https://github.com/Mezzanine-UI/mezzanine/issues/534)) ([047574e](https://github.com/Mezzanine-UI/mezzanine/commit/047574ee76384fb1ac8fa6d5b467eddf87b3b883))

# [1.0.0-rc.27](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.26...@mezzanine-ui/ng@1.0.0-rc.27) (2026-11-25)

### Bug Fixes

- **ng/picker:** block the letters of Backspace in the mask input ([5b2c59f](https://github.com/Mezzanine-UI/mezzanine/commit/5b2c59f318258a0dbd2cf3fa7a263805465930e0))
- **ng/picker:** default the mask input to inputmode numeric ([c6d747c](https://github.com/Mezzanine-UI/mezzanine/commit/c6d747c158db4479f9df79e667607547daee46b6))

### Features

- **ng/table:** add resizeStrategy 'grow-table' ([f2b671d](https://github.com/Mezzanine-UI/mezzanine/commit/f2b671de5098621d30419153f957afa2acb47bd3))

# [1.0.0-rc.26](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.25...@mezzanine-ui/ng@1.0.0-rc.26) (2026-11-17)

**Note:** Version bump only for package @mezzanine-ui/ng

# [1.0.0-rc.25](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.24...@mezzanine-ui/ng@1.0.0-rc.25) (2026-11-12)

### Bug Fixes

- **ng/table:** name dropdown action listboxes ([04c62f2](https://github.com/Mezzanine-UI/mezzanine/commit/04c62f2ba3eb735edb96976d8744f6860847f630))

# [1.0.0-rc.24](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.23...@mezzanine-ui/ng@1.0.0-rc.24) (2026-11-11)

### Bug Fixes

- **ng/textarea:** render the host as the text field and add fullWidth ([7c0580e](https://github.com/Mezzanine-UI/mezzanine/commit/7c0580e01bc3cdd8c5d0faaad0ec01ecad6582b6)), closes [#523](https://github.com/Mezzanine-UI/mezzanine/issues/523)

# [1.0.0-rc.23](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.22...@mezzanine-ui/ng@1.0.0-rc.23) (2026-11-06)

### Features

- **ng/calendar:** mirror the footer control and board bundles, fix drill-down selection ([#521](https://github.com/Mezzanine-UI/mezzanine/issues/521)) ([03e16aa](https://github.com/Mezzanine-UI/mezzanine/commit/03e16aa6f8275a6d5d5f0e50d3ee53c4ffff9072))
- **ng/date-picker:** add calendarProps ([#521](https://github.com/Mezzanine-UI/mezzanine/issues/521)) ([ee5ef5e](https://github.com/Mezzanine-UI/mezzanine/commit/ee5ef5eb0df2e62ac449684cc523c2370e274dc8))
- **ng/date-range-picker:** add actions ([#521](https://github.com/Mezzanine-UI/mezzanine/issues/521)) ([c01f51a](https://github.com/Mezzanine-UI/mezzanine/commit/c01f51a692ad6e6a182c720aee2547f26cf036ee))

# [1.0.0-rc.22](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.21...@mezzanine-ui/ng@1.0.0-rc.22) (2026-11-05)

### Bug Fixes

- **ng/autocomplete:** close remaining readOnly gaps ([#517](https://github.com/Mezzanine-UI/mezzanine/issues/517)) ([b98fe0e](https://github.com/Mezzanine-UI/mezzanine/commit/b98fe0eca292af3792e872fdc62ee02a80243402))
- **ng/picker:** restore the caret before the next key arrives ([#518](https://github.com/Mezzanine-UI/mezzanine/issues/518)) ([cbaf7a1](https://github.com/Mezzanine-UI/mezzanine/commit/cbaf7a13ea62ab1e1eb62f3afdfa53e92e7fccc7))

# [1.0.0-rc.21](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.20...@mezzanine-ui/ng@1.0.0-rc.21) (2026-11-03)

### Bug Fixes

- **ng/autocomplete:** stop the selected name leaking into the search ([8f70194](https://github.com/Mezzanine-UI/mezzanine/commit/8f70194e78222b61df3053b1ee0b42a5bf434df0)), closes [#489](https://github.com/Mezzanine-UI/mezzanine/issues/489)
- **ng/button-group:** emit aria-orientation only for supporting roles ([#502](https://github.com/Mezzanine-UI/mezzanine/issues/502)) ([dcef1aa](https://github.com/Mezzanine-UI/mezzanine/commit/dcef1aa5a56ed25ac8e867847f1468b78bd95b14))
- **ng/clear-actions:** let caller aria-label override default Close ([#498](https://github.com/Mezzanine-UI/mezzanine/issues/498)) ([94d2d62](https://github.com/Mezzanine-UI/mezzanine/commit/94d2d623bb63f7fbabf5095cf178915effc21f24))
- **ng/drawer:** implement the dialog focus model, matching React ([3940712](https://github.com/Mezzanine-UI/mezzanine/commit/3940712022997a0644756182158aa77d5f71543f)), closes [#490](https://github.com/Mezzanine-UI/mezzanine/issues/490)
- **ng/dropdown:** enable shift by default ([#494](https://github.com/Mezzanine-UI/mezzanine/issues/494)) ([a55d6e0](https://github.com/Mezzanine-UI/mezzanine/commit/a55d6e0748c8aabac4269167f4e283448b07ce9c))
- **ng/dropdown:** keep button semantics on native button triggers ([#503](https://github.com/Mezzanine-UI/mezzanine/issues/503)) ([84353aa](https://github.com/Mezzanine-UI/mezzanine/commit/84353aa5b2e218852523cf70ee359cae77eb89b4))
- **ng/input:** forward aria-label to native input ([#504](https://github.com/Mezzanine-UI/mezzanine/issues/504)) ([428b3b7](https://github.com/Mezzanine-UI/mezzanine/commit/428b3b7350663e622f986d3de14192199cbf689e))
- **ng/modal:** add disableScrollLock input to modal and media preview modal ([#499](https://github.com/Mezzanine-UI/mezzanine/issues/499)) ([4c4ba8f](https://github.com/Mezzanine-UI/mezzanine/commit/4c4ba8fb17469768ecb93a7f56d45eb9f8539d70))
- **ng/modal:** label dialog by modal header title ([#497](https://github.com/Mezzanine-UI/mezzanine/issues/497)) ([035b9f2](https://github.com/Mezzanine-UI/mezzanine/commit/035b9f293de0b0a9ad14dbe05600527bae72bdc2))
- **ng/notification-center:** localize sub-minute time stamp and keep it fresh ([#492](https://github.com/Mezzanine-UI/mezzanine/issues/492)) ([4174616](https://github.com/Mezzanine-UI/mezzanine/commit/4174616e48a87093dd45777ed0a89e7974a84566))
- **ng/page-footer:** add dropdownTriggerAriaLabel for overflow trigger ([#495](https://github.com/Mezzanine-UI/mezzanine/issues/495)) ([0d3581d](https://github.com/Mezzanine-UI/mezzanine/commit/0d3581dabc8697ac9a92ee8bef9f59d77b76ddca))
- **ng/select:** expose combobox ARIA and aria-label on the input ([#506](https://github.com/Mezzanine-UI/mezzanine/issues/506)) ([2277b8c](https://github.com/Mezzanine-UI/mezzanine/commit/2277b8c634a029f5da1668749681f0178870cb83))
- **ng/table:** render bulk action separators only after a preceding group ([#493](https://github.com/Mezzanine-UI/mezzanine/issues/493)) ([a4d78f1](https://github.com/Mezzanine-UI/mezzanine/commit/a4d78f17ead095d6d0c7ea8873fc2bff244f63fc))
- **ng/upload:** bind cancel label through clear-actions aria-label input ([#498](https://github.com/Mezzanine-UI/mezzanine/issues/498)) ([32c4a3d](https://github.com/Mezzanine-UI/mezzanine/commit/32c4a3d3c7cbebf51df40b78ed0bad23eee392d8))

# [1.0.0-rc.20](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.19...@mezzanine-ui/ng@1.0.0-rc.20) (2026-10-29)

### Bug Fixes

- **ng/services:** skip fieldset-disabled controls in FocusTrapService ([12d7d66](https://github.com/Mezzanine-UI/mezzanine/commit/12d7d66d27fe8423d01ad3bc7b8118feece73d5e)), closes [#481](https://github.com/Mezzanine-UI/mezzanine/issues/481)

# [1.0.0-rc.19](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.18...@mezzanine-ui/ng@1.0.0-rc.19) (2026-10-27)

### Bug Fixes

- **ng/filter-area:** support loading and button props on actions ([a5fdf95](https://github.com/Mezzanine-UI/mezzanine/commit/a5fdf95c87b1cd3fff58070351e83652fbada531)), closes [#478](https://github.com/Mezzanine-UI/mezzanine/issues/478)

# [1.0.0-rc.18](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.17...@mezzanine-ui/ng@1.0.0-rc.18) (2026-10-21)

### Bug Fixes

- **ng/date-picker:** commit the formatter's ISO value without re-parsing it ([c7538cc](https://github.com/Mezzanine-UI/mezzanine/commit/c7538cce1edc006eba3ef6d30df75b77e65a514a))
- **ng/date-picker:** validate typed input with the current mode's predicate ([a809ed2](https://github.com/Mezzanine-UI/mezzanine/commit/a809ed20d3ce28ce85ddc40949d78edbbf13fd23))
- **ng/date-range-picker:** add validateFrom / validateTo like React ([07b3fb0](https://github.com/Mezzanine-UI/mezzanine/commit/07b3fb08c9cd490c0bcd73fd5e9d82a4f8548d05))
- **ng/date-range-picker:** commit the formatter's ISO value without re-parsing it ([87c98b4](https://github.com/Mezzanine-UI/mezzanine/commit/87c98b47569d985dadf4b35c9f56e57231b821be))
- **ng/date-time-picker:** validate the formatter's ISO value without re-parsing it ([2a899b9](https://github.com/Mezzanine-UI/mezzanine/commit/2a899b939f86038d69947d2be9583c3945e8aae6))
- **ng/picker:** let typing replace a filled cell and skip unchanged commits ([#473](https://github.com/Mezzanine-UI/mezzanine/issues/473)) ([2e03aaf](https://github.com/Mezzanine-UI/mezzanine/commit/2e03aafc5213060af16202026041684674a7ac92))
- **ng/time-picker:** close the panel on click-away like React ([635aeb6](https://github.com/Mezzanine-UI/mezzanine/commit/635aeb63f461eff7cc52fb95b867ae8287536fb2))
- **ng/time-picker:** commit typed time and keep the panel's pending value in sync ([206ca9a](https://github.com/Mezzanine-UI/mezzanine/commit/206ca9ac864a29dedfa897ad38ec3c96160d6254))
- **ng/time-range-picker:** close the panel on click-away like React ([6764376](https://github.com/Mezzanine-UI/mezzanine/commit/67643760d9a6725dbfbc6f3593e134108b5231be))
- **ng/time-range-picker:** commit typed time and keep the pending value in sync ([7592288](https://github.com/Mezzanine-UI/mezzanine/commit/759228818f150299d259262ef53ad9416edc69ec))

# [1.0.0-rc.17](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.16...@mezzanine-ui/ng@1.0.0-rc.17) (2026-10-20)

### Bug Fixes

- **ng/table:** skip leading action cols when snapshotting resize widths ([e844563](https://github.com/Mezzanine-UI/mezzanine/commit/e84456395683bd6ddb41bae2141349d6b88efba7))

### Features

- **ng/table:** add columnWidths input and columnWidthsChange output ([e0c7fee](https://github.com/Mezzanine-UI/mezzanine/commit/e0c7feee2713282166ff572fd2f7dc2447f53165)), closes [#471](https://github.com/Mezzanine-UI/mezzanine/issues/471)

# [1.0.0-rc.16](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.15...@mezzanine-ui/ng@1.0.0-rc.16) (2026-10-12)

**Note:** Version bump only for package @mezzanine-ui/ng

# [1.0.0-rc.15](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.14...@mezzanine-ui/ng@1.0.0-rc.15) (2026-10-02)

### Bug Fixes

- **ng/scrollbar:** respect a caller-supplied options.overflow ([6c49e25](https://github.com/Mezzanine-UI/mezzanine/commit/6c49e252c3589b5ceef697ee29b58d8d9d70cd80))

### Features

- **ng/table:** add scrollbarOptions and contain the scroll area ([d505852](https://github.com/Mezzanine-UI/mezzanine/commit/d505852c6a35d55b91640d18a0a0e81244d3c345))

# [1.0.0-rc.14](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.13...@mezzanine-ui/ng@1.0.0-rc.14) (2026-09-08)

**Note:** Version bump only for package @mezzanine-ui/ng

# [1.0.0-rc.13](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.12...@mezzanine-ui/ng@1.0.0-rc.13) (2026-09-02)

### Bug Fixes

- **ng/backdrop:** unmount the overlay once closed, matching React ([68ad595](https://github.com/Mezzanine-UI/mezzanine/commit/68ad595e751863b49fb71a3ebc43153da113065d))
- **ng/content-header:** make the back button label translatable ([c3f6699](https://github.com/Mezzanine-UI/mezzanine/commit/c3f6699f6256398e61900b447992d59efd615865))
- **ng/dropdown:** let the menu be pushed back inside the viewport ([f59dea5](https://github.com/Mezzanine-UI/mezzanine/commit/f59dea5409f277aacea9709bdeb8be42cc24b2c2))
- **ng/modal:** announce the dialog as modal ([d62c13e](https://github.com/Mezzanine-UI/mezzanine/commit/d62c13e94ccd9f686bb851ce727610504351daae))
- **ng/navigation:** drop the invalid menuitem role, matching React ([b878aca](https://github.com/Mezzanine-UI/mezzanine/commit/b878aca958abca9f6ed7805e65e4617467b7577c))
- **ng/navigation:** make every navigation control announce itself ([31c07ca](https://github.com/Mezzanine-UI/mezzanine/commit/31c07ca2ef5e6cecc5ecf5cf05d2158a2e17baf5))
- **ng/navigation:** render a leaf option with href as a real anchor ([e4ce4cb](https://github.com/Mezzanine-UI/mezzanine/commit/e4ce4cb6e70552166567199a629307946ba59e10))
- **ng/table:** give the dropdown row action an accessible name ([8a78394](https://github.com/Mezzanine-UI/mezzanine/commit/8a78394638fa20f5806004b4168bed879bb7e2db))
- **ng/tooltip:** reach tooltip content by keyboard and assistive tech ([ed6dbc7](https://github.com/Mezzanine-UI/mezzanine/commit/ed6dbc77f1ac08ccd0548e8521cc39799301adf2))

### Features

- **ng/inline-message:** expose role and aria-live as typed inputs ([03ddfd1](https://github.com/Mezzanine-UI/mezzanine/commit/03ddfd1e4e379ce4f9b951a16840d16aacbffce0))
- **ng/modal:** implement the dialog focus model, matching React ([5e1dbf3](https://github.com/Mezzanine-UI/mezzanine/commit/5e1dbf33f916ec2433b231bb9ca982cfcdbb0b91))

# [1.0.0-rc.12](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.11...@mezzanine-ui/ng@1.0.0-rc.12) (2026-08-26)

### Bug Fixes

- **ng/radio:** render the projected label for the default radio type ([85d514a](https://github.com/Mezzanine-UI/mezzanine/commit/85d514a070f074f385f5dc632e57cf8a0e9a6a7f))
- **ng/table:** skip rowState for loading placeholder rows ([d6c9e74](https://github.com/Mezzanine-UI/mezzanine/commit/d6c9e74af9cf0d3de9537fd99c960c8027fed016))

# [1.0.0-rc.11](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.10...@mezzanine-ui/ng@1.0.0-rc.11) (2026-08-17)

### Bug Fixes

- **ng/autocomplete:** skip select and create while IME is composing ([21d22ad](https://github.com/Mezzanine-UI/mezzanine/commit/21d22ad55e77f36b681da750db7718ebda9940a9))
- **ng/dropdown:** skip keyboard select while IME is composing ([af90926](https://github.com/Mezzanine-UI/mezzanine/commit/af90926beb96bedbbd8a2549737f1811270f631f))
- **ng/pagination:** skip jumper submit while IME is composing ([250869e](https://github.com/Mezzanine-UI/mezzanine/commit/250869ea70091a75f49f2890364c363c7261b9a8))
- **ng/picker:** skip confirm and close while IME is composing ([d4a7dba](https://github.com/Mezzanine-UI/mezzanine/commit/d4a7dba4f09bc995d4f3b6281e664b136b0c7296))

# [1.0.0-rc.10](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.9...@mezzanine-ui/ng@1.0.0-rc.10) (2026-07-21)

### Features

- **ng/autocomplete:** add caseSensitive input to mirror React ([f1be96d](https://github.com/Mezzanine-UI/mezzanine/commit/f1be96dc6d1a062620a60f4f75a90e252c5ce55e))

# [1.0.0-rc.9](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.8...@mezzanine-ui/ng@1.0.0-rc.9) (2026-06-22)

### Bug Fixes

- **ng/select:** align tag fake-measurement DOM, aria-disabled, placeholder with React ([751535b](https://github.com/Mezzanine-UI/mezzanine/commit/751535b56e4baca5e0f940f04bc9009c416adbcf))
- **ng/select:** align trigger ARIA, suffix-icon cursor and input value attr with React ([b9b7563](https://github.com/Mezzanine-UI/mezzanine/commit/b9b7563cebe26800c8d61f05332a6066d339a4e7))
- **ng/select:** align trigger input value/placeholder with React getPlaceholder ([f18c504](https://github.com/Mezzanine-UI/mezzanine/commit/f18c504a95c00305251aedd7057a5930b2fc379d))
- **ng/select:** forward disabled state to the trigger input ([415cae3](https://github.com/Mezzanine-UI/mezzanine/commit/415cae338668d7d2a959e23e0a1bd59e3aaa58c3))
- **ng/select:** mirror React clearable/slim-gap (multiple-only inline clear) ([4aa0082](https://github.com/Mezzanine-UI/mezzanine/commit/4aa008220fb5c5e8c090e63939b2d4ed15906aa0))
- **ng/select:** mirror React TagGroup per-child span wrapper in multiple tags ([e0e5bf1](https://github.com/Mezzanine-UI/mezzanine/commit/e0e5bf174f0848e7ff4a074abfe73b3955bc5fc6))
- **ng/select:** wire trigger aria-controls to the listbox id ([fc44734](https://github.com/Mezzanine-UI/mezzanine/commit/fc44734e552dfb148fe22708b6a2a9d30b87ce2a))
- **ng/select:** wrap trigger in mzn-dropdown--outside to mirror React DOM ([9d6346e](https://github.com/Mezzanine-UI/mezzanine/commit/9d6346e275c76847cbf943ab2964e88db6ff01fe))

- feat(ng/dropdown)!: rewrite popover with cdk overlay and align api to react ([d24fbe4](https://github.com/Mezzanine-UI/mezzanine/commit/d24fbe4e685f84ccaf8c93e640c3fe78a7006a48))
- feat(ng/select)!: align outputs with React (rename on-prefixed, add blur/clear/focus/tagClose) ([ee3573b](https://github.com/Mezzanine-UI/mezzanine/commit/ee3573b5c842c326a3db2685ac057da6228b2be6))

### Features

- **ng/dropdown:** add CDK Overlay popper directive and item/action props ([c690e71](https://github.com/Mezzanine-UI/mezzanine/commit/c690e71edb2c49724f4ddc930a94eb7290360944))
- **ng/select:** add React-parity inputs (value/defaultValue/warning/forceXxx/…) ([e372806](https://github.com/Mezzanine-UI/mezzanine/commit/e3728061153db0d16876f6d46f0e693123df3feb))

### BREAKING CHANGES

- MznDropdown outputs renamed (closed->close, selected->select,
  itemHovered->itemHover, actionCancelled->actionCancel, actionCleared->
  actionClear, actionConfirmed->actionConfirm, actionCustomClicked->actionCustom);
  inputs actionConfig/name/showCheckIcon/showHeader/disableClickAway removed.

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>

- MznSelect outputs renamed — (onScroll)->(scroll),
  (onReachBottom)->(reachBottom), (onLeaveBottom)->(leaveBottom),
  (selectionChange)->(change).

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
(cherry picked from commit 1b7928fd8989db0ac1a62dc680d32ca05043c2ea)

# [1.0.0-rc.8](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.7...@mezzanine-ui/ng@1.0.0-rc.8) (2026-06-18)

### Features

- **ng/dropdown:** add flip input mirroring React Dropdown ([861b71e](https://github.com/Mezzanine-UI/mezzanine/commit/861b71e9dc103f14275034c0f3f5cce249d024fc))
- **ng/select:** forward flip through InputTriggerPopper with placement-aware transition ([da9c9b6](https://github.com/Mezzanine-UI/mezzanine/commit/da9c9b6666b1ba134ae599de1f4ef5c19dc5a668))

# [1.0.0-rc.7](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.6...@mezzanine-ui/ng@1.0.0-rc.7) (2026-06-11)

### Bug Fixes

- **ng/input:** throw on native input host to prevent silent CVA failure ([17f53ad](https://github.com/Mezzanine-UI/mezzanine/commit/17f53adb3a2680f11d559bc9017c64cd3030a187))

# [1.0.0-rc.6](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.5...@mezzanine-ui/ng@1.0.0-rc.6) (2026-05-22)

### Bug Fixes

- **ng/table:** align resize donor strategy with React ([bc3e604](https://github.com/Mezzanine-UI/mezzanine/commit/bc3e604f0a0eb89ea1d2651746708845fb07dcb2))

# [1.0.0-rc.5](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.4...@mezzanine-ui/ng@1.0.0-rc.5) (2026-05-07)

### Features

- **ng/calendar:** add Temporal column to multi-adapter stories ([d1f070f](https://github.com/Mezzanine-UI/mezzanine/commit/d1f070fee47ae767f0a5f7a03e769acc90ff4ce3))

# [1.0.0-rc.4](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.3...@mezzanine-ui/ng@1.0.0-rc.4) (2026-04-22)

**Note:** Version bump only for package @mezzanine-ui/ng

# [1.0.0-rc.3](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.2...@mezzanine-ui/ng@1.0.0-rc.3) (2026-04-21)

### Bug Fixes

- **ng:** declare `clsx` as an explicit dependency so the package can be installed standalone without relying on `@mezzanine-ui/react` hoisting it through the workspace ([2acd076](https://github.com/Mezzanine-UI/mezzanine/commit/2acd076c5ebf3c8f57d87953da6ce8091bc72e13))
- **ng:** whitelist `clsx` in `ng-package.json` `allowedNonPeerDependencies` so ng-packagr can emit the package manifest during build

# [1.0.0-rc.2](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.1...@mezzanine-ui/ng@1.0.0-rc.2) (2026-04-21)

### Dependencies

- bump `@mezzanine-ui/core` from `1.0.3-rc.1` to `1.0.3` (graduated to stable)

# [1.0.0-rc.1](https://github.com/Mezzanine-UI/mezzanine/compare/@mezzanine-ui/ng@1.0.0-rc.0...@mezzanine-ui/ng@1.0.0-rc.1) (2026-04-20)

### Bug Fixes

- **ng/accordion:** strongly type group context parameter as MznAccordion ([603336b](https://github.com/Mezzanine-UI/mezzanine/commit/603336bd42f7cfc5f4468dfb817769588480b305))

### Features

- **ng/breadcrumb:** implement overflow menu with popper + click-away ([438676e](https://github.com/Mezzanine-UI/mezzanine/commit/438676e25afa0cf325a5878e39be1e95e1820281))
- **ng/checkbox:** port CheckboxGroup level bundle prop from React ([9e33030](https://github.com/Mezzanine-UI/mezzanine/commit/9e330302b1bae1456ba87d496a0bdb593f494336))

# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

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

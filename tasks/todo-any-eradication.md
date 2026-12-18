# Task List: `any` eradication — typing everything

Companion to `tasks/plan-any-eradication.md`. **Approved 2026-12-15**
("I approve. Let's start"). Baselines (2026-12-15, HEAD `1e723c514`):
ratchet diatonicvue 4955 · core 439 · icons 5 · forms 142 · typecheck 11/11 ·
lint 0E/866W · unit 3F/435P of 438. apidoc parity baseline:
**CORRECTED during spike T0.5** — the originally recorded file
(`9643d499c5a5a16e…`, claimed pristine @ `1e723c514`) was stale (predates
batch 1.4 `f26afd952`; its treetable props lack the `| null` truth-fixes).
Rebuilt pristine at `758a52f3c`: `/tmp/opencode/apidoc-master-baseline-
758a52f3c.json`, sha256 `e08daaf1a1a45259748ba5f6…`, 133 keys, self-diff
0. Use THIS file for all parity gates; the stale one is provenance-only.

Recording convention (from strict-TS/dts-retirement): every batch appends
findings, counts, judgment calls, and commit hashes here; public-API
deviations go on the flag list below; counts are re-measured, never quoted
from memory.

## Flag list (public-surface `any` kept deliberately — the contract)

| component | site | reason | decision |
| --- | --- | --- | --- |
| ALL (PT families) | `PassThroughMethodOptions.instance: any` + `.attrs: any` (repo-wide, 174 files) + per-component `attrs: Record<string, any>` variant ×17 (1.7k recount: Slider/TieredMenu/InputOtp/InputMask/Password/TreeSelect/DatePicker/Menu/Menubar/TreeTable/ColorPicker/Editor/PanelMenu/FileUpload/TabMenu/MegaMenu/ContextMenu) + `state`/`context` facade bags — CheckboxState/RadioButtonState/AccordionPanelContext/TabListContext/TabPanelsContext pure `[key: string]: any` (same PT method-options interface family; 1.7k) | runtime value is the core host-facade Proxy (`UseBaseComponent.ts:264/284`); real type = core facade type; `attrs` is the same facade-typed shape (TreeSelect row) | 3.1 FINAL (2026-12-17): attrs ×89 → `Record<string, any>` (shape-true — `$params.attrs` = `$trackedAttrs()`; class complete 104/104); instance/state/context keep+flag — probe: facade Proxy get trap answers arbitrary keys (props → exposed → globalProperties → instance.proxy); no shape-true finite type; index signature = laundering (decision 2); zero in-repo member reads |
| TreeSelect (then PickList/OrderList/SelectButton/InputChips/SplitButton/DataTable/Galleria/Carousel/Timeline/DataView — same shape; + Select.ts:42 `parent: T \| any` — the lone generic-form variant, 1.7i) | PT `parent: any` | shape `{instance, props, state, attrs}` is all facade-typed; typing the shape adds 3 any-tokens (ratchet-worse) | 3.1 FINAL (2026-12-17): keep+flag — probe: parent.instance is a union of two runtime shapes (Options API public instance or composable host facade — `$getHostInstance` walks `$parentInstance`); no single shape-true type |
| TreeSelect (then Checkbox family — 1.7a normalized CheckboxGroup/RadioButtonGroup bare `any` to this Record shape; Checkbox/RadioButton/ToggleSwitch/Knob already carried it) | `formControl?: Record<string, any>` | architectural form-integration bag | keep |
| TreeSelect (then 238 sites repo-wide; + forms Form.ts:201/FormField.ts:125 — 2.1) | `dt?: DesignToken<any>` | `DesignToken<T> = T \| object \| undefined` — `<any>` absorbs to `any`; cross-cutting | design-token/core phase; single-component change inconsistent |
| ALL (PT attrs) | `[key: string]: any` attribute bags | architectural | keep (plan known-blocker) |
| MenuItem (menu family) | `[key: string]: any` ×2 — `MenuItemCommandEvent` + `MenuItem` model | intentional extension points: custom command-event props; custom model fields (url/badge/…) | keep |
| 16 files, 23 sites (menu family first) | getter signatures `((...args: any) => T)` — label/disabled/visible etc.; DataTable adds `(item: any) => string` sortField getters (3 sites: SortMeta.field · SortEvent.sortField · State.d_sortField — invoked WITH the row item, consumer reads domain fields off it); TreeTable adds (4 sites: SortEvent.sortField · State.d_sortField · Props.dataKey · Props.sortField); DataView adds (1 site: Props.sortField — resolveFieldData-style, same class); Column adds (4 sites: Props.field L376 · Props.sortField L380 · Props.filterField L384 · body slot scope field L676 — resolveFieldData-style, same class; 1.7k); forms/types.ts:4 `PassThroughMergePropsType` `(...args: any)` (forms copy of the diatonicvue passthrough/index.ts signature — 2.1) | repo-wide convention (Dock, Breadcrumb, TieredMenu, TabMenu, Steps, SplitButton, passthrough/index.ts ...); menu getters run zero-arg, DataTable getters run resolveFieldData-style | dedicated cross-cutting pass — narrowing only menu would be inconsistent |
| 12 files + Galleria (MenuItem first) | model `style?: any` / `class?: any` (Dock, VirtualScroller, Image, Button, SpeedDial, TreeNode, FileUpload, Column, Dialog, SplitButton, InputIcon …) + Galleria `containerStyle?`/`containerClass?: any` (runtime `type: null`) + prop variants (1.7k recount): Toast `styleClass` · Image `imageStyle`/`imageClass` · SpeedDial `maskStyle` · Column `footerStyle`/`footerClass`/`filterHeaderStyle`/`filterHeaderClass`/`filterMenuStyle`/`filterMenuClass` · SplitButton `style?: any \| undefined` (L162) — same style/class binding convention | repo-wide convention; consumed via Vue style/class bindings (Galleria: GalleriaContent `:style`/`:class` L150-151) | dedicated cross-cutting pass |
| Menu family (Menu, ContextMenu, TieredMenu, …) — 1.7d: 20 components, 30 sites (not an `any` retention) | slot-scope `class` (itemicon/headericon/closeicon/filtericon/dropdownicon/…): `any` → `string` | mirrors `base.cx()` (string at runtime); prior "slot can't be tighter than its producer (`UseBaseComponent.ts:96` types cx `any`)" rationale voided — repo-wide slot dormancy (only Badge.vue uses defineSlots, BadgeSlots has no class field) + 8-file `class: string` precedent (Button/DataTable/Rating/Checkbox/Step/CascadeSelect/VirtualScroller/MegaMenu) | converted → `string` in 1.7d — see batch log |
| TieredMenu (then any generic PT family) | PT generic defaults `T = any` ×3 (`PassThroughOptionType`/`PassThroughTransitionType`/`PassThroughOptions`) + 18 component-level `*PassThroughOptions<T = any>` defaults (Badge/TieredMenu/IconField/Row/Button/Select/ProgressBar/Paginator/Tree/ToggleButton/OverlayBadge/Listbox/Message/InputIcon/Chip/Dialog/InputText/InputNumber) + explicit `PassThrough<*PassThroughOptions<any>>` instantiations (Button.ts:199 · Row.ts:81 — 1.7i); 1.7k recount: 48 `T = any` sites across 18 files (per-component ×3 pattern: OptionType/TransitionType/Options aliases — the 18 listed above; DataTable's 14 data-generics are row 39, DynamicDialogCloseOptions row 48) | `T` instantiates the parent-facade lineage — same phase-3 block as `instance`/`parent`; Menu.ts carries no generic (1.1a) so the pattern is TieredMenu-first; Select (1.2a) / Listbox (1.2c) keeps are per-component instances; Button.ts:199 / Row.ts:81 explicit `<any>`: dropping to rely on the `T = any` default is token-cosmetic (ratchet-gaming without a type win), kept here | phase 3 (core) |
| VirtualScroller | content slot `items: any` | consumer boundary: Listbox/Select/MultiSelect/AutoComplete `v-for of items` and pass elements to `ListboxOption`-typed helpers (`getOptionRenderKey`/`isOptionGroup`/…) — `unknown[]` breaks all 4 in-package consumers | keep until the selection-family helpers are typed (phase 2) |
| VirtualScroller (Select/MultiSelect/Listbox/AutoComplete same family; Tab default-slot dataP — 1.7e revert) | content slot `contentRef: (el: any) => void` + `itemSize: any`; TabSlots.default scope `dataP: any` | apidoc builder defect: slot-scope function-param/scope types render via `type.name` → unions render `undefined` (1.2a decision); 1.7c: generic type arguments drop the same way (`Record<string, unknown>` renders as bare `Record`); 1.7e revert record: dataP converted `any` → `string \| undefined` (producer `cn()` declared `string \| undefined` — Tab.vue:110 computed bound at :255) then REVERTED pre-commit — slot-scope union rendered as bare `undefined` (last member), actively misleading, not 1.7c-style degradation; itemSize runtime is `number \| unknown[]` (prop `type: [Number, Array]`) so `number \| number[]` would overstate | keep until the builder defect is fixed |
| DataTable (follow-up — NOT an `any` retention) | `findIndexInList(selection[i], data)` selection-identity lookups (L1211-1219) | same reactive-proxy-vs-raw class as the OrderList/PickList fix (see fix record) — latent with plain non-reactive parent data | fix when a batch touches DataTable selection |
| PickList/OrderList/SelectButton/Galleria/Carousel/Timeline/DataView (then Select family — 1.7f) | item/option slot scope `item: any` / `option: any` (5 sites: PickList.ts L442/460 · OrderList.ts L303/321 · SelectButton.ts L226) + Galleria.ts item/caption/thumbnail slot scopes `item: any` (3 sites: L449/459/487) + Carousel.ts item-slot scope `data: any` (L361) + Timeline.ts item-slot scope `item: any` (4 sites: L163/177/191/204 — content/opposite/marker/connector slots) + DataView.ts list/grid slot scope `items: any` (2 sites: L360/370) + Select family value/option/optiongroup slot scope `value: any` / `option: any` (12 sites: Select.ts L588/630/648 · MultiSelect.ts L616/674/692 · Listbox.ts L500/518 · CascadeSelect.ts L506/520 · AutoComplete.ts L644/658 — 1.7f revert record) | consumer boundary: showcase TemplateDocs read domain fields off the slot props (option.image/name/category/price; SelectButton `slotProps.option.icon`; Galleria `slotProps.item.itemImageSrc`/`alt`/`thumbnailImageSrc`; Carousel `slotProps.data.image`/`name`/`price`/`inventoryStatus`; Timeline `slotProps.item.color`/`icon`/`status`/`date`/`image`/`name`; DataView `slotProps.items` v-for + `item.image`/`name`/`category`/`rating`/inventoryStatus; 1.7f Select family: FormDoc/FilterDoc #value read `slotProps.value.label/.name/.code` + #option `.label/.name`, GroupDoc/PTViewer #optiongroup `.label/.code`) and showcase typecheck resolves`diatonicvue/*` → `src/*` — `unknown` would break the demos. 1.7f mechanism confirmation: paths map → component dir `package.json` `types` → `<Component>.d.ts` mirror whose `DefineComponent<Props, Slots, Emits, Methods>` (Select.d.ts:811) binds the published *Slots — demo slotProps typed from there; the 12-site `unknown` conversion failed showcase typecheck (TS18046) and was reverted; voids the 1.7c dormancy finding — see 1.7f batch log | keep until the demos get typed item models or the slots gain a generic layer (phase 2) |
| Select family (Select/MultiSelect/Listbox/CascadeSelect/AutoComplete/SelectButton — 1.2a/b/c/d/e/h records) | option-field callbacks `optionLabel?/optionValue?/optionDisabled?/optionGroupLabel?/optionGroupChildren?: string \| ((data: any) => T)` — 6 files, 27 sites | resolveFieldData boundary: consumer-supplied getters read domain fields off `data` — `(data: unknown)` would break them; runtime props are untyped (`[String, Function]` or `null` → `any`) | keep (consumer boundary — same class as slot scope; revisit with typed item models) |
| MenuItem/TieredMenu/SplitButton | menu-item label getter `label?: string \| ((...args: any) => string) \| undefined` (MenuItem.ts L35 · TieredMenu.ts L303 · SplitButton.ts L302 item slot) | consumer-supplied getter: consumers write `(item) => item.field` into `MenuItem.label` with their own param shapes; the SplitButton item slot re-exports that same value — narrowing the param (`unknown[]`) would diverge from MenuItem's public surface and break typed consumer getters by contravariance in the prop direction | keep until menu-family conversion |
| DataTable family | data-generic defaults `<T = any>` ×14 (ExportFunctionOptions · RowClick/RowSelect/RowSelectAll/RowExpand/CellEditInit/CellEditComplete/RowEditInit/RowEditSave/RowEditCancel/State events · Props · Slots · EmitsOptions) | three sub-classes: (1) `keyof T` fields (Props dataKey/sortField/globalFilterFields · StateEvent.sortField) — `keyof any` = string\|number\|symbol is permissive, `keyof unknown` = never, so conversion makes the bare default strictly worse; (2) ExportFunctionOptions.data — consumer-supplied `exportFunction` param (contravariance, resolveFieldData class); (3) event/surface generics — unparameterized consumer annotations read `.data` domain fields (`unknown` would break `e.data.name`); zero in-repo usage, no runtime evidence for a tighter default | keep (phase-3 generics pass; PT-family generic-defaults precedent — TieredMenu/Select/Listbox records) |
| TreeNode (then OrganizationChartNode — 1.7i: `key: any` → `string` converted on the TreeNode.key precedent; `data?: any` + index signature kept — same class) | model `data?: any` + `[key: string]: any` index signature | data = consumer-supplied domain payload — showcase TemplateDoc binds `slotProps.node.data` to `:href` ×4 (`unknown` breaks showcase typecheck), zero typed reads in-repo, no runtime evidence for a tighter type (DataTable data-generic row rationale); index signature = intentional custom-field extension point (MenuItem model row class) | keep |
| Tree (then InputGroup, InputGroupAddon, OrganizationChart — same shape ×4) | Slots catch-all `[key: string]: (node: any) => VNode[]` | `@todo`-marked placeholder in source — the named slots carry the real contract; param shape undocumented, no runtime evidence for a tighter type; 4 files share the shape with divergent param meanings | keep (placeholder catch-all — revisit with a slots typing pass) |
| ConfirmationOptions (1.6f — not an `any` retention) | `acceptProps`/`rejectProps` `object` → `ButtonProps` + new `closeOnEscape?: boolean` member | ConfirmDialog template/script read the ButtonProps surface (`rejectProps?.text`, `acceptProps.icon`) and the JSDoc already declared `@type {ButtonProps}`; `closeOnEscape` is consumed by the ConfirmDialog computed → Dialog `close-on-escape` but was absent from the interface. Object-literal consumers now face excess-property checks (narrowing) | accepted root-cause fix (1.6f; apidoc parity CHANGED 2 + ADDED 1 · LOST 0) |
| Checkbox/RadioButton/CheckboxGroup/RadioButtonGroup (1.7a) | value-family emits `update:modelValue`/`value-change` `(value: any) => void` (8 sites: Checkbox.ts L273/283 · RadioButton.ts L221/226 · CheckboxGroup.ts L130/135 · RadioButtonGroup.ts L130/135) | consumer boundary (OUT direction): the emit payload reaches consumer handlers with arbitrary param shapes — showcase `doc/forms/ResolversDoc.vue` binds RadioButtonGroup `@update:model-value` to `changeResolver: (schema: string) => void`, and under strictFunctionTypes an `unknown` payload is not assignable to a string-param handler (contravariance); showcase is out of scope (plan decision 6), and external consumers write typed-param handlers that `any` accepts and `unknown` rejects. Props (IN) converted to `unknown` per 1.2a — contrast Select 1.2a emits → `unknown` (its in-repo consumers happened to be compatible) | keep (consumer boundary — same class as the slot-scope / option-field-callback rows) |
| Stepper (1.7b) | `'update:value': (value: any) => void` + its `@param {any}` JSDoc (Stepper.ts L146/148) | consumer boundary (OUT direction): the payload is the concrete union `string \| number \| undefined` (updateValue signature — Stepper.vue:38), but the showcase binds `v-model:value` to `ref(1)` (number, TemplateDoc.vue:4/20): neither the concrete union nor `unknown` is assignable to a number-typed v-model target; external consumers write typed-param handlers | keep (consumer boundary — same class as the 1.7a value-family emits row) |
| DataTable filter slot (1.7i) | `ColumnFilterModelType.value: any` (Column.ts:76) — the #filter slot scope `filterModel.value` | consumer boundary: the compiled AdvancedFilterDoc template v-models it against InputText (string) · MultiSelect (array) · DatePicker (Date) · InputNumber (number) — no single type satisfies all four and `unknown` fails v-model in both directions (row 36 class); same pattern across LazyLoad/Customers/Stateful/BasicFilter docs | keep |
| Chart (1.7i) | `ChartSelectEvent.element: HTMLElement \| any` (Chart.ts:82) · `.dataset: any` (L86) · `plugins?: any[]` (L108) · `loaded: (chart: any)` (L159) · `generateLegend: () => string \| any` (L182) · `getChart: () => any` (L188 — 1.7k) | chart.js is not a diatonicvue dependency — no typed shim available in-repo; element/dataset/plugin shapes are chart.js-internal (plan-known blocker); a typed shim would be speculative | keep |
| Toast (1.7i) | `ToastMessageOptions.detail?: any \| undefined` (Toast.ts:128) | opaque polymorphic user-content bag rendered via `{{ message.detail }}` interpolation (string/number/object/VNode all valid); zero compiled consumers read it in-repo; `unknown` would be a consumer-breaking last resort with no evidence of need (plan decision 2) | keep |
| DynamicDialogOptions (1.7j) | `DynamicDialogCloseOptions<T = any>` generic default (DynamicDialogOptions.ts:31) + unparameterized `onClose?: (options?: DynamicDialogCloseOptions) => void` | consumer boundary: onClose consumers read `options.data.<field>` off the close payload (compiled ExampleDoc onClose reads data.buttonType/data.name; runtime forwards close params via the event bus); `T = unknown` breaks those property reads; row-39 data-generic class (consumer-supplied payload, no in-repo evidence for a tighter default) | keep |
| DynamicDialogOptions (1.7j) | `DynamicDialogOptions.data?: any` (:59) + `[key: string]: any` extension (:67) + `DynamicDialogInstance.data: any` (:87) + `close: (params?: any) => void` (:92) | row-40 class: consumer-supplied domain payload — demos only write `data: {...}` at open (compiled ProductListDemo/InfoDemo calls) and read back via `inject<any>('dialogRef')`; close params flow to onClose untyped; zero typed reads in-repo; `unknown` = consumer-breaking last resort without evidence (plan decision 2); index signature = intentional options extension point ("Optional" JSDoc) | keep |
| Config (1.7j) | `DiatonicVuePTOptions.global.css` callback param `(options: any)` (Config.ts:284 — `((options: any) => string \| undefined) \| string \| undefined`) | getter/callback-param class (rows 29/37 — contravariant consumer-written function); runtime `BaseStyle.load(global?.css, ...)` accepts string-or-function; core mirror (core/src/config/DiatonicVue.ts) carries the same callback any — phase-3 coordination (unify both interfaces before converting; the DiatonicVueConfiguration siblings filterMatchModeOptions/theme converted in 1.7j via local-interface-wins precedence) | keep (phase 3 — core coordination) |
| DataTable/TreeTable (1.7k) | ColumnSlots row slot scope: body/node/editor/loading scope `data: any` ×4 (Column.ts:664/704/764/899) + `node: any` ×2 (:668/:708) | consumer boundary: DataTable BodyCell binds `rowData`/`editingRowData` (runtime prop `PropType<unknown>` — BodyCell.vue:37/150); TreeTable BodyCell binds `:node` (domain tree node — treetable/BodyCell.vue:279); demos read domain fields off the slot props; ColumnSlots.node itself is never rendered (TreeTable renders `children.body`) — phantom declaration, removal blocked by the 0-lost-paths parity gate; same class as rows 36/40 (`unknown` breaks property reads — plan decision 2) | keep |
| Dock/SpeedDial/Toast/VirtualScroller/MeterGroup (1.7k) | trailing `[key: string]: any` extension signature ×5: DockTooltipOptions (Dock.ts:159) · SpeedDialTooltipOptions (SpeedDial.ts:179) · ToastBreakpointsType (Toast.ts:164) · VirtualScrollerItemOptions (VirtualScroller.ts:126) · MeterItem (MeterGroup.ts:129) | intentional extension points on public options/model types — the Toast breakpoints JSDoc shows the consumer media-query map (`{'960px': { width: '75vw', ... }}`); tooltip options, item options, and MeterItem carry consumer-supplied extra fields; no in-repo evidence for a tighter shape; `unknown` value = consumer-breaking last resort (plan decision 2) | keep |
| ConfirmDialog (1.7k) | container slot scope `message: any` (ConfirmDialog.ts:252) — binds the `confirmation` prop, typed `ConfirmationOptions \| null` (:148) at ConfirmDialog.vue:201 | ConfirmPopup sibling converted in 1.7k (non-null prop :130 → scope `message: ConfirmationOptions`); ConfirmDialog keeps: HeadlessDoc reads `message.header`/`message.message` — `ConfirmationOptions \| null` breaks those reads (TS18047 possibly-null) and non-null would be a type lie against the nullable prop | keep |
| forms (useform/Form/FormField) (2.1) | domain values/errors/resolver cluster: `useFormFieldState.value/error/errors` + `FormFieldState` mirror + FormFieldSlots scope value/error/errors + `setFieldValue` value + `FormFieldResolverOptions.value` + `initialValue` ×2 + resolver signatures (option values + `Record<string, any>` returns across useform/Form/FormField) + `FormResolverOptions.values` + `FormSubmitEvent<T>` constraint/values/errors + `useFormOptions.initialValues`/`useFormResolverOptions.values`/`setValues` values + `FormInstance.validate` return values/errors | resolver-dependent domain boundary (zod issues / yup errors / custom strings); showcase reads `.message` off errors (BasicDoc `error?.message`, SubmitDoc `errors` v-for `error.message`) — `unknown` breaks property reads (plan decision 2); value-shape genericization is architectural. NOTE (discovery, not fixed): `FormSubmitEvent.errors: any[]` + `FormInstance.validate` errors — runtime produces a RECORD (`groupKeys` — index.js:37/250; SubmitDoc comment "An object that holds ... errors"); published array is a type lie; container-shape fix is a separate change class; no in-repo `e.errors` consumers | keep |
| forms useform (2.1) | `onInput`/`onChange` `Event \| any` ×4 (index.ts:19/20/28/29) | runtime handles DOM Event OR a custom object with own `value` (`Object.hasOwn(event, 'value')` branch — index.js:134-145) — heterogeneous emitter boundary; `any` is load-bearing; `unknown` breaks handler bodies | keep |
| forms Form/FormField (2.1) | PT method-options `instance`/`attrs`/`parent` ×6 (Form.ts:25/33/37 · FormField.ts:23/31/35) | same core host-facade Proxy class as rows 23/24 (diatonicvue PT families) | phase 3 (core) — coordinate with rows 23/24 |
| forms (2.1) | `[key: string]: any` ×5 — Form.ts:64 PT attrs · Form.ts:251 slot catch-all (JSDoc rationale: "field names are runtime strings") · FormField.ts:62 PT attrs · useform index.ts:22/31 options/props extension — + `props?: Record<string, any> \| ((state) => Record<string, any>)` ×2 (index.ts:14) | same class as rows 27/52 (attribute/extension bags; the slot catch-all is the dynamic field-name tree) | keep |
| forms (2.1) | `handleSubmit`/`handleReset` `(event: any) => any` + `validate` `=> any` (useform index.ts:49/50/51) + Form.vue internal `(e: any)` ×2 (:87/:91) + FormField.vue `inject<any>('$pcForm')` (:55) | handleSubmit payload spreads the resolver result (`...results` — open record; index.js:182-188/250) — precise typing needs an open-record intersection (speculative); validate return same class; injected `$pcForm` is the core host facade Proxy (rows 23/24 class) | keep (payload/inject — phase 3 core coordination) |
| icons UseBaseIcon (2.1) | `pti: () => Record<string, any>` (:29) + `useBaseIcon(props: Record<string, any>, ...)` (:46) + 3 mirror sites (UseBaseIcon.d.ts) | pti returns a PT-attrs bag (class/role/aria-label/aria-hidden — row 27 class); props bag feeds core `useBaseComponent` (host facade — phase 3); every icon spreads `baseIconProps` into defineProps — single-component narrowing inconsistent | keep (props bag — phase 3 coordination) |
| core UseBaseComponent (3.2a) | `uid: any` + `$id: Ref<any>` (interface :77/:81; impl :201/:223 — `attrs.id \|\| $attrSelector.replace('pc','pv_id_')` / `attrs.id \|\| uid`) | fallthrough id — value domain open: vue `Attrs = Data & AllowedAttrs` types the fallthrough `id` as `unknown` (a `:id="number"` binding is possible); the generated fallback is a string but the attrs branch wins; `string` would lie against the unknown domain (spike criterion); zero in-repo `uid` reads; `$id` consumers are string-context (DockSub:102, TieredMenu:818/894/899/909 — template ids) but do not prove the domain | keep |
| core UseBaseComponent (3.2a) | style/config surface: `style?: any` (options :42) · `$theme`/`$style`/`$primevueConfig` Refs (:83/:84/:86) · `sx` return `[any, any]` (:98) · `state?: any` (:56) · internals `scopedStyleEl`/`_themeScopedListener` lets (:207/:208) + dt watcher callback (:645) | producer types still carry the any — BaseStyleModule `load: (...) => any` (BaseStyle.ts:29) + DiatonicVueConfiguration `theme?: any` (DiatonicVue.ts:13); `scopedStyleEl` = the `load(...)` result's `.el` (any producer); `_themeScopedListener` = the ThemeService listener handle (service typing is remainder); `state` = row-23-class producer side (per-component arbitrary bag → `$params.state`); dt watcher: `props.dt` is any (row 26/27 class) — inference yields any anyway (annotation removal = token-cosmetic, 1.7i precedent) | keep (phase 3 — 3.3 coordination; rows 23/26) |
| core UseBaseComponent (3.2a) | PT plumbing + facade return surface: `$params`/`globalPT`/`defaultPT` (:88-90) · `ptm`/`ptmo` returns (:94/:96) · `_mergeProps` (:108) · `_getHostInstance`/`_getPropValue`/`_getOptionValue`/`_getPTValue`/`_getPTSelf`/`_getPTClassValue`/`_getPT`/`_usePT`/`_useGlobalPT`/`_useDefaultPT` (:118-128) · `hostInstance` (:135 + let :212) · impl chains (:237/:365-525/:706-723) · `datasets` local annotation (:476) | rows 23/24 class — open PT plumbing on the host facade (3.1 probe: the get trap answers arbitrary keys); @primeuix/utils `getKeyValue`/`resolve` conservatively typed (unknown return — the cx conversion needed the proven `as string \| undefined` assertion); `datasets` = the `_getPTDatasets` result (now `Record<string, string> \| false`) flowing into `_mergeProps(...args: any[])` — annotation removal deferred to the 3.3 remainder sweep | keep (rows 23/24 class — 3.3 micro-site) |
| core UseBaseComponent (3.2a) | attribute/extension bags + facade inject + escape-hatch casts: `exposed?: Record<string, any>` (:65) · `$inProps`/`$styleOptions`/`$_attrsPT`/`$_attrsWithoutPT` (:82/:85/:91/:92) · `props: Record<string, any>` (:157) · `$trackedAttrs` (:176) · `inject<any>('$parentInstance')` (:177) · casts: `(instance.type as any)` name/hostName/style (:179/:202/:203) · `(instance.proxy as any).$parent` (:262) + dynamic key (:337) · `(target as any)[key]` (:324) · `(rootEl.value as any).$pc` (:676) · isUnstyled watcher callback annotation (:636) | rows 27/58 class (attribute bags; `$parentInstance` = the Options-API-or-facade union — 3.1 probe) + escape-hatch cast class: `instance.type` is `ConcreteComponent` — the custom name/hostName/style options are undeclared (removal → TS2538/TS2345 — load-bearing); the facade get trap answers arbitrary dynamic keys; the `$pc` attach is a runtime injection point; isUnstyled watcher arg is convertible (inference `boolean \| undefined`) — deferred to the 3.3 remainder sweep | keep (rows 27/58 class) |
| core UseBaseEditableHolder (3.2b) | form-value domain cluster: `d_value: any` (:42) · `$formDefaultValue`/`$formValue` computeds (:49/:50) · `writeValue` value param (:57) | row 54 class — open form-value domain: the `modelValue`/`defaultValue` props are `type: null` (any type — baseEditableHolderProps :12-18); the computeds are `findNonEmpty` results over the facade-injected initial values; components read domain fields off them | keep |
| core UseBaseEditableHolder (3.2b) | facade inject chain: `$formControl`/`$formNovalidate`/`$formName` computeds (:46-48) · `inject<any>('$pcForm')`/`inject<any>('$pcFormField')` (:81/:82) · `formField` + `shallowRef<any>({})` registration record (:55/:103) | row 58 class — the injects ARE the core host facade Proxy (`provide('$pcForm', base.hostInstance)` Form.vue:126 · `provide('$pcFormField', base.hostInstance)` FormField.vue:98 — confirms the 3.1 probe class); the registration record is `useFormFieldProps \| Record<string, unknown>` per the forms register signature (Form.vue:59/77) — a forms-domain type core cannot import (dependency direction); row 57 class bag | keep (row 58 chain) |
| core UseBaseEditableHolder (3.2b) | emitter boundary + bags + watcher annotations: `writeValue` event param (:57) · `props: Record<string, any>` (:76) · 6 watcher `(newValue: any)` annotations (:106/:109/:112/:115/:118/:121) | row 55 class — the event forwards to any-typed `onChange` (`formField.value.onChange?.({ originalEvent: event, value })`); all in-repo callers pass DOM events but external consumers write their own handlers (public surface); props bag row 27; watcher sources are any via the injects/props bag — inference yields any, removal = token-cosmetic (1.7i precedent) | keep |
| core Utils (3.3) | `getVNodeProp(vnode: any, prop: string): any` (Utils.ts:19) | polymorphic arguments — Splitter passes `SplitterPanelNode` (Splitter.vue:94 local interface; :149/:159 call sites), the 1.3c `columnProp(col: unknown, ...)` wrappers pass `unknown` (DataTable:639 · TableHeader:150 · TreeTable:390 · TreeTableRow:177), column-definition bags pass `props.column` (BodyCell:140 · FooterCell:37 · FilterHeaderCell:86 · HeaderCell:135 · treetable HeaderCell:136); the narrowed `VNode \| undefined` form failed 15+ call sites (TS2345) — no single concrete type fits; return stays any (arbitrary vnode prop values — Splitter reads `minSize`) | keep (consumer boundary) |
| core Utils (3.3) | `HelperSet` cluster: constructor `init?: any` (:11) · `add(instance: any)` (:12) · `delete(instance: any)` (:14) · `get(parentInstance?: any, slots?: any): any[] \| null \| undefined` (:16) | instance params row 23/61 class (column-group/row bags — sole in-repo construction TableHeader.vue:139 passes no init; `_get` reads `slots \|\| parentInstance?.$slots`); `add`/`delete`/`init` have zero in-repo consumers; `get`'s `any[]` is load-bearing — the DataTable `columns` computed collapses over it (the 1.7 `draggedColumn`/`orderedColumns` conversions cited "HelperSet.get → any[]", todo:2423/2437); a shape-true `VNode[]` return would lie about the column-definition reads | keep |
| core Api (3.3) | `FilterService.filter(value: any, fields: string[], filterValue: any, filterMatchMode: string, filterLocale?: string): any[]` (Api.ts:35) | row 36/37 class — consumer boundary: Listbox.vue:198 passes optional `props.options` (`unknown[] \| undefined` — a generic `filter<T>` fails overload resolution), Select.vue:309 returns the result from `computed<SelectOption[]>` (the `any[]` return collapses; an element-preserving `<T>` generic breaks that annotation), GroupDoc flows untyped (`filteredCities = ref<any>(null)`); the generic form was tried and reverted after 19 diatonicvue typecheck errors (fallback policy) | keep (consumer boundary) |
| core Api (3.3) | `FilterService.register(rule: string, fn: (...arg: any[]) => boolean)` (Api.ts:55) | row 38/55 class — `register` receives consumer-provided filter functions (runtime `this.filters[rule] = fn`); the contravariant parameter position must stay open — a typed `fn` would reject external custom matchers; the `filters` interface matchers convert to `value: unknown` safely (parameter-position contravariance; TreeTable 1.3a matcher contract) | keep |
| core BaseDirective (3.3) | `DirectiveInstance`/`DirectiveOptions`/`DirectiveHooks` generic defaults (BaseDirective.ts:10/:26/:33 — `T = any` · `V = any` · `Prev = VNode<any, T> \| null`) · `defaultPT: any` (:20) · `[key: string]: any` (:22) · `VNode<any, T>` at :29/:37/:38 — 12 tokens | row 32 class — zero in-repo explicit instantiations (Ripple.ts:55 · BadgeDirective consume the default generics); `defaultPT` is a PT bag (row 23/24); the index signature is an open instance bag — the runtime spreads arbitrary consumer methods onto directive instances; `VNode<any, T>` mirrors vue's own VNode type | keep (row 32 class) |
| core BaseComponent (3.3) | `BaseComponentPassThroughMethodOptions<I = any, P = any, S = any>` (BaseComponent.ts:26) — 3 tokens | row 32 class — PT generic defaults with zero in-repo explicit instantiations (consumers rely on the defaults; partial instantiation depends on them); no shape-true finite type for the PT options triple | keep (row 32 class) |

## Phase 0: spike — TreeSelect end-to-end

- [x] T0.1 Baseline revalidation (2026-12-15, HEAD `758a52f3c` + plan/todo
       commit): ratchet 4955/439/5/142 all AT baseline · apidoc baseline sha
       `9643d499c5a5a16ef4f4…` matches plan record · unit 3F/435P of 438
       (OrderList ×1, PickList ×2 — unchanged) · worktree non-artifact dirty
       0. No TreeSelect spec file exists (unit coverage for the spike =
       typecheck + apidoc parity + showcase typecheck).
- [x] T0.2 Track 1 — `Treeselect.vue` internal `any`s (39): refs, listener
       handles, handlers, computed shapes → evidence-driven types.
- [x] T0.3 Track 2 — `Treeselect.ts` published `any`s (17): props, emits,
       PT options, `DesignToken<any>`; real type or flag entry per site,
       every call recorded. Decision-5 probe: PT `instance` treatment.

### T0.2/T0.3 judgment table (calibration evidence for all later batches)

Runtime-evidence sources: `UseBaseComponent.ts` `$params` (instance =
host-facade Proxy, attrs = `Record<string, any>` via `$trackedAttrs`,
parent = `{instance, props, state, attrs}` of the facade/Options instance) ·
`UseBaseEditableHolder.ts` `writeValue` (emits `update:modelValue` +
`value-change` with the raw selection-keys value; `d_value` init
`defaultValue ?? modelValue`) · `Tree.vue` `onNodeClick`/`onCheckboxChange`
(`update:selectionKeys` = keys map; `node-select`/`node-unselect` = TreeNode)
· `TreeNode.vue:900/872/877` (default/toggle slots pass `node`, boolean
`expanded`, `selected`) · showcase demos (`selectedValue = ref(null)`).

**TreeSelect.ts (published, 17 sites):**

| site | was | now | basis |
| --- | --- | --- | --- |
| PT `instance` | `any` | KEEP + flag | decision-5 probe RESULT: runtime value is the core host-facade Proxy (`UseBaseComponent.ts:264/284`); a real type requires the core facade type → phase 3. Cross-component (all 130+ PT families). |
| PT `attrs` | `any` | `Record<string, any>` | `$trackedAttrs()` returns exactly this (UseBaseComponent.ts:175). Shape-true; any-count neutral. |
| PT `parent` | `any` | KEEP + flag | runtime shape `{instance, props, state, attrs}` all facade-typed (any); typing the shape would ADD 3 any-tokens (ratchet-worse). Phase 3. |
| PT attrs bag `[key: string]: any` | — | KEEP + flag | architectural (plan known-blocker). |
| `modelValue` | `TreeNode \| any` (≡ any, absorbed) | `TreeSelectionKeys \| null` | d_value IS the selection-keys map (Object.keys + `keys[node.key]`/`.checked`; Tree emits keys maps; showcase `ref(null)`). `TreeNode \|` was dead weight. Flag: public narrowing w/ runtime proof. |
| `defaultValue` | `TreeNode \| any` | `TreeSelectionKeys \| null` | same (d_value init source). |
| `panelClass` | `any` | `string \| object \| undefined \| null` | runtime `[String, Object]` default null; IN-REPO PRECEDENT Select/CascadeSelect/Password identical. |
| `formControl` | `Record<string, any>` | KEEP + flag | architectural form-integration bag. |
| `dt` | `DesignToken<any>` (≡ any) | KEEP + flag | `DesignToken<T> = T \| object \| undefined` (core index.ts:37) — `<any>` absorbs; 238 occurrences repo-wide → cross-cutting design-token phase, single-component change would be inconsistent. |
| slot `value.value` | `TreeNode \| any` | `TreeNode[]` | template passes `:value="selectedNodes"` (TreeNode[]). |
| slot `option.node` | `TreeNode \| any` | `TreeNode` | TreeNode.vue:900 `:node="node"`. |
| slot `header.value` / `footer.value` | `TreeNode \| any` | `TreeSelectionKeys` | template passes `:value="d_value"` (keys map). |
| slot `itemtogglericon.node` / `itemtoggleicon.node` | `TreeNode \| any` | `TreeNode` | TreeNode.vue:872/877 `:node="node"`. |
| slot `itemtoggleicon.expanded` | `TreeNode[]` (WRONG) | `boolean` | TreeNode.vue:141 `expanded = expandedKeys[node.key] === true`. Truth-fix, flag. |
| emit `update:modelValue` | `(value: any)` | `(value: TreeSelectionKeys \| null)` | writeValue emits raw keys value; clear passes null. |
| emit `value-change` | `(value: any)` | `(value: TreeSelectionKeys \| null)` | same. |
| emit `change` | `(value: string[])` (WRONG) | `(value: TreeSelectionKeys \| null)` | `emit('change', keys)` — keys map, never string[]. Truth-fix, flag. |

**TreeSelect.vue (internal, 39 sites):** `d_expandedKeys` →
`ref<TreeExpandedKeys>` · listener handles → `((event: Event) => void) |
null` / `(() => void) | null` / `ConnectedOverlayScrollHandler | null` /
`HTMLElement | null` (overlay; ZIndex.set/clear + addStyle take HTMLElement,
verified in @primeuix/utils 0.6.4 d.mts) · `focusInput` →
`ref<HTMLInputElement | null>` (+ `focusInput.value!.focus()` in hide —
74 non-null-assertion precedents in Slider.vue, no eslint ban; ref is
always mounted when hide runs) · `tree` →
`ref<{ $el: HTMLElement } | null>` — **NOT** `InstanceType<typeof TSTree>`:
the published `diatonicvue/tree` type is the core `DefineComponent` shim
(`{ $props, $slots, $emit }`, no `$el` — verified via typecheck probe with
a scratch file + `tsc`), so the ref is typed by its actual use surface;
vue-tsc does not police string template refs against component refs
(probe confirmed: no error on `ref="tree"` binding) · hidden focusable
refs → `ref<HTMLElement | null>` · `styleExposed` →
`Record<string, unknown>` (assignable to core's `exposed?: Record<string,
any>`; core typing is phase 3) · `nodeMap` → `Record<string, TreeNode>` ·
`selectedNodes` → `TreeNode[]` · `label` → `string | null` · handlers →
`FocusEvent`/`KeyboardEvent`/`MouseEvent` (+ one `event.target as HTMLElement`
narrowing in onClick, one in isOutsideClicked — template/event-guaranteed
elements, code already assumed them) · `overlayRef(el: HTMLElement | null)`
(div ref; true runtime shape) · `onSelectionChange(keys: TreeSelectionKeys |
null)` · node handlers → `TreeNode` · `onNodeToggle(keys: TreeExpandedKeys)`
· overlay enter/leave hooks → `Element` (Vue `BaseTransitionProps` default
`HostElement = RendererElement` = `Element`; internal `as HTMLElement`
casts for ZIndex/addStyle — existing precedent at the old line 541) ·
`fillNodeMap`/`isSelected` → TreeNode/TreeSelectionKeys ·
`updateTreeBranchState(node: TreeNode | null, path: string[] | null, keys:
TreeSelectionKeys)` + two `path!` (path non-null iff node non-null — call
structure proof in comment) · `expandPath(path: string[])`.

- [x] T0.4 Regenerate + drift (2026-12-15): diatonicvue `generate:dts` → 256
       declarations, 0 errors (5 pre-existing warnings). `TreeSelect.d.ts`
       diff = exactly the intended source surface (attrs/modelValue/
       defaultValue/panelClass/slots/emits + TreeSelectionKeys import); no
       unintended regeneration noise anywhere else in the package.
       `dts:drift` fails pre-commit BY DESIGN (it diffs against HEAD —
       "genuine drift: commit the regenerated .d.ts"); expected green
       post-commit. "dist parity" in this repo = the checked-in d.ts IS the
       published surface (dts-retirement decision); `dts:drift` is the parity
       gate — no separate dist build in the loop.
- [x] T0.5 apidoc parity (2026-12-15): **baseline staleness found + fixed**
       (see header + plan correction). Against the rebuilt pristine
       `758a52f3c` baseline: **13 differing paths, ALL `.treeselect.*`, all
       intended type-string changes from the judgment table, 0 REMOVED /
       0 ADDED / 0 LOST**. Hard gate passed. Flag list unchanged (all
       kept-`any` sites — instance/parent/formControl/dt/attrs-bags —
       produced NO apidoc change, as expected for no-ops).
- [x] T0.6 Ratchet + commit (2026-12-15): diatonicvue 4955 → **4890** (−65:
       .vue ≈42 tokens incl. one reworded comment · .ts 11 · .d.ts 12 —
       breakdown consistent with the judgment tables). Baseline lowered
       in the same commit. Commit: `types(any-eradication): batch 0.1 —
       TreeSelect spike` (source + regenerated d.ts + ratchet + plan/todo;
       mcp components.json + apidoc artifacts deliberately NOT committed).
- [x] **Checkpoint** (2026-12-15): user approved — "Approve — start batch
      1.1". Judgment calls + calibration accepted as-is.

## Phase 1: diatonicvue — clusters

- [x] 1.1 menu family — delivered as gated sub-batches (census: ~549
      internal `.vue` + 80 published `.ts` + 80 generated `.d.ts`; the
      ContextMenuSub/TieredMenuSub/MenubarSub/MegaMenuSub are structural
      clones, so patterns transfer after the first) — 2026-12-15:
  - [x] 1.1a menu foundation — `menu/` (Menu.vue, Menuitem.vue, Menu.ts) +
        `menuitem/` (MenuItem.ts shared surface) — 2026-12-15
  - [x] 1.1b contextmenu + tieredmenu (+ their Sub clones) — 2026-12-15
  - [x] 1.1c menubar + megamenu (+ their Sub clones) — 2026-12-15
  - [x] 1.1d panelmenu (+ List/Sub), tabmenu — 2026-12-15
- [x] 1.2 selection family — multiselect, autocomplete, select, listbox,
      cascadeselect, virtualscroller, picklist, orderlist, selectbutton,
      inputchips, splitbutton — 2026-12-15/16 (sub-batches 1.2a–1.2j)
- [x] 1.3 datatable family — delivered as gated sub-batches (census 2026-12-16:
      `datatable/` 13 `.vue` = 291 internal tokens (DataTable.vue 152, BodyRow
      38, ColumnFilter 31, BodyCell 28, HeaderCell 13, TableHeader 10,
      TableBody/TableFooter 6+6, FilterHeaderCell/FooterCell 2+2, checkboxes
      1+1+1) + DataTable.ts/.d.ts 40+40; `treetable/` 5 `.vue` = 103
      (TreeTable.vue 64, TreeTableRow 27, HeaderCell 6, BodyCell 4,
      FooterCell 2) + TreeTable.ts/.d.ts 19+19):
  - [x] 1.3a datatable published surface — DataTable.ts + .d.ts (2026-12-16)
  - [x] 1.3b DataTable.vue part 1 — self-contained lets/refs/exposed/state
        helpers (2026-12-16; handler-coupled lets — sort mirrors, anchor/
        range, resize/drag scalars, styleElement — re-scoped into 1.3c
        because precise typing there forces read-site fixes inside the
        handler bodies)
  - [x] 1.3c DataTable.vue part 2 — event handlers + sort/filter/selection
        cluster + re-scoped lets (2026-12-16; multiSortMeta PropType,
        d_sortField/d_sortOrder/d_groupRowsSortMeta, anchor/rangeRowIndex,
        lastResizeHelperX, resizeColumnElement, colReorderIcon*,
        draggedRowIndex/droppedRowIndex, styleElement; child emits are
        array-form → $event unconstrained; evidence = body usage +
        BodyRow emit sources L496-542)
  - [x] 1.3d datatable cell/row subcomponents (+ ColumnFilter) (2026-12-16;
        12 files 139 → 0; PropType<unknown> default-null poisoning fix,
        mergeProps `.icon` template casts, VNodeRef widening per TieredMenu
        precedent, bus listener `!` bridges; only public DataTable.ts/.d.ts
        remain in datatable)
  - [x] 1.3e-i treetable published surface — TreeTable.ts + .d.ts
        (2026-12-16; 19 → 9 flagged tokens; attrs per T0.3 calibration,
        keys maps from runtime evidence, dead State decls unknown-typed)
  - [x] 1.3e-ii treetable .vue family — TreeTable/TreeTableRow/HeaderCell/
        BodyCell/FooterCell (2026-12-16; census recount: 87 lines / 103
        occurrences — 64/27/6/4/2 per file — all → 0)
- [x] 1.4 input/date family — datepicker, inputnumber, colorpicker,
      inputmask, password, inputotp, fileupload, editor, slider
  - [x] 1.4a public surface A — Editor.ts + ColorPicker.ts + DatePicker.ts
        (2026-12-16; 44 → 18 flagged/neutral tokens; ColorPicker value
        cluster → format-dependent union per FormatDoc shapes; quill-
        typed Editor fields → unknown; DatePicker slot class ×6 → string)
  - [x] 1.4b public surface B — InputNumber.ts + InputMask.ts +
        Password.ts + InputOtp.ts + FileUpload.ts + Slider.ts
        (2026-12-16; 41 → 36 tokens; InputNumber all-keep per flag rows
        30/32; Password invalid → Event; FileUpload files ×3 → File[])
  - [x] 1.4c DatePicker.vue (59 occurrences)
        (2026-12-16; 59 → 0; DateMeta cell descriptor for template v-for
        literals; time-ref ! invariant; runtime quirks preserved verbatim)
  - [x] 1.4d InputNumber.vue (50)
        (2026-12-16; 50 → 0; $el template refs typed by use surface;
        operation string-literal union; selectionStart/End ! invariant)
  - [x] 1.4e ColorPicker.vue (37)
        (2026-12-16; 37 → 0; HSB/RGB descriptors for color math;
        MouseEvent | TouchEvent drag path preserving || short-circuit;
        hsbValue ! invariant)
  - [x] 1.4f InputMask.vue + Password.vue (42)
        (2026-12-16; 42 → 0; LegacyTextRange/LegacyDocument probe types +
        MaskInputEl Omit for caret(); onInput InputEvent | CompositionEvent
        union; PasswordMeterStateOptions meter ref)
  - [x] 1.4g InputOtp.vue + Slider.vue (39)
        (2026-12-16; 39 → 0; findNext/PrevInput Element→HTMLInputElement;
        Slider MouseEvent | TouchEvent drag path; handleIndex three-member
        domain for index-less template calls)
  - [x] 1.4h Editor.vue + FileUpload.vue + FileContent.vue (35)
        (2026-12-16; 35 → 0; quill 2.x real types for Editor (constructor-shape
        casts for window-global + parceljs branches); FileUploadFile for
        files/uploadedFiles refs; DragEvent/ProgressEvent handlers)
- [x] 1.5 data display — tree, galleria, carousel, paginator, timeline, …
  - [x] 1.5a tree public surface — TreeExpandedKeys/TreeSelectionKeys maps
        (2026-12-16; ratchet −4; TreeTable 1.3e-i keys-map precedent; 4
        erasure-identical ripple casts in Tree/TreeNode/TreeSelect SFCs)
  - [x] 1.5b Tree.vue internals (50 → 0)
        (2026-12-16; ratchet −50; local payload interfaces; DragEvent/
        KeyboardEvent DOM handlers; TreeNode type alias past the component
        import; 3 decorative casts dropped)
  - [x] 1.5c TreeNode.vue internals (46 → 0)
        (2026-12-16; ratchet −46; TreeHostFacade inject contract; exact DOM
        handler types; DataTable focusRowChange precedent; the `;`-after-
        return parser-absorption antfu/curly trap)
  - [x] 1.5d Galleria public surface — value → unknown[]
        (2026-12-16; ratchet −2; VirtualScroller items precedent; apidoc
        parity CHANGED 1:1; ALL-row `attrs` gap closed repo-wide)
  - [x] 1.5e Galleria.vue + GalleriaContent.vue + GalleriaItem.vue
        internals (36 → 0)
        (2026-12-16; ratchet −36; the `?? undefined` child-prop boundary
        and v-if-ancestor template-narrowing discoveries;
        consistent-type-definitions interface + double assertion)
  - [x] 1.5f GalleriaThumbnails.vue internals (39 → 0)
        (2026-12-16; ratchet −39; 16 decorative value casts + 7
        hostInstance casts dropped — vue infers `type: Array` props as
        `unknown[]`; exact DOM handler types; the member-delimiter-style
        comma trap on inline object types)
  - [x] 1.5g Carousel public surface — value → unknown[], class props → string
        (2026-12-16; ratchet −8; 1.5d Galleria value precedent; `String`
        shorthand class props typed; apidoc parity CHANGED 4 · LOST 0;
        item-slot `data` keep row extended to Carousel)
  - [x] 1.5h Carousel.vue internals (18 → 0)
        (2026-12-16; ratchet −18; CarouselNavEvent `Event | Record<string,
        never>` union for the `{}` page-watcher placeholder; TouchEvent/
        KeyboardEvent/MouseEvent handlers; startPos + `!` GalleriaThumbnails
        precedent; responsiveOptions CarouselResponsiveOptions[] casts;
        v-for index `Number()` coercion at the ariaSlideNumber call)
  - [x] 1.5i Paginator public surface — template → Record<string, string> | string
        (2026-12-16; ratchet −6; paginatorContainer PT-union `| any` artifact
        dropped; DataTable paginatorTemplate narrowed in the same batch per
        the coupled flag row — removed as resolved)
  - [x] 1.5j Paginator SFC internals (18 → 0)
        (2026-12-16; ratchet −18; styleElement HTMLStyleElement | null per
        Carousel precedent; templateItems keys union → concrete string[]
        returns; link handlers MouseEvent; exposed Record<string, unknown>;
        dropdown opts { label, value }[]; `$event as number` template casts
        per the ColumnFilter precedent)
  - [x] 1.5k Timeline public surface + SFC getKey — value → unknown[] | null
        (2026-12-16; ratchet −3; 1.5d/1.5g value precedent; SFC getKey item
        → unknown at the resolveFieldData any-boundary; apidoc parity
        CHANGED 1 · LOST 0; slot-scope item keep row extended to Timeline)
  - [x] 1.5l DataView SFC internals (2 → 0)
        (2026-12-16; ratchet −2; getKey item → unknown per the 1.5k
        Timeline precedent; page event → PageState per Paginator's exported
        page-state interface; 2 template casts `$event as PageState` per the
        ColumnFilter precedent — array-syntax emits type $event as unknown
        at call sites)
- [x] 1.6 long tail — remaining small components
  - [x] 1.6a exposed/styleExposed Record bags (28 → 0 across
        28 files)
        (2026-12-16; ratchet −28; converted-component convention — every
        converted file already carries Record<string, unknown>; no member-
        read site depends on any — only CheckboxGroup/RadioButtonGroup
        write sites, unknown-compatible)
  - [x] 1.6b inject contracts (17 → 0 across 13 files)
        (2026-12-16; ratchet −17; SplitButton/TreeNode/TableHeader
        precedents — HelperSet for $columns/$columnGroups/$rows, unknown
        for $pcFluid/$pcStepList, local shape interfaces for member
        reads; direct-read required injects keep their null/undefined
        default + boundary `as`; union absorption zeroes Checkbox/
        RadioButton ripple)
  - [x] 1.6c DOM event handler contracts (17 → 0 across 10 files)
        (2026-12-16; ratchet −17; native event types per binding — Event/
        MouseEvent/KeyboardEvent/InputEvent — Slider/InputOtp inline target
        casts; .d.ts emit/slot contracts win where declared; TieredMenu
        Element + `as HTMLElement` for the ZIndex hooks, menubarRef-style
        ComponentPublicInstance cast for the function ref; Inplace close
        optional param for the `closeCallback: () => void` slot contract)
  - [x] 1.6d declared-type contracts (9 → 0 across 5 files)
        (2026-12-16; ratchet −9; PropType<any[]> → .d.ts-backed types —
        MenuItem[] for Breadcrumb model, MeterItem[] for MeterGroup/
        MeterGroupLabel value (+ meterCalculatedStyles/getPTOptions param
        family); Carousel structural-cast precedent for the InlineMessage
        vestigial sticky/life reads; Knob valueTemplate cast per its .d.ts
        `(val: number) => string`)
  - [x] 1.6e value-state contracts (13 → 0 across 6 files)
        (2026-12-16; ratchet −13; groupName → `string | undefined` per
        name-prop contract + 1.6b reader shapes; d_value state bags →
        unknown per the 1.6b group shapes + `state?: any`; Checkbox
        newModelValue/filter → unknown (equals takes any); Stepper/Tabs
        d_value/updateValue/isStepActive → `string | number | undefined`
        per the [String, Number] prop domain; Tabs orientation cast per
        the documented vestigial-read quirk)
  - [x] 1.6f instance-field & event-bus contracts (14 → 0 across 7 files)
        (2026-12-16; ratchet −14; Dock `MediaQueryList | null` + Slider-
        style listener closure; ScrollTop/BlockUI element containers with
        `!` at the unguarded/assign sites; Terminal commands
        `{ text, response? }` + unknown listener param; SplitterPanel
        vnode name via `as unknown as { name?: string }`; Chart root
        typed `Chart` class + generateLegend cast; ConfirmDialog
        `ConfirmationOptions | null` + template casts (MegaMenuSub 1.1c
        precedent) + EventBus contravariant listeners; ConfirmationOptions
        public widening — acceptProps/rejectProps → ButtonProps +
        closeOnEscape member)
  - [x] 1.6g node-payload contracts (5 → 0 across 2 files)
        (2026-12-16; ratchet −5; OrganizationChartNode relay handlers →
        sibling .ts `OrganizationChartNode` type (Carousel/Badge
        precedent; probe-verified against the array-syntax child emits);
        OrganizationChart `d_collapsedKeys` → `OrganizationChartCollapsedKeys`
        declared interface + node handlers → aliased `OrganizationChartNode as
        OrganizationChartNodeType` (the component value import occupies the
        name — TreeNode alias precedent); both files fully any-free)
  - [x] 1.6h toast message & container contracts (16 → 0 across 2 files)
        (2026-12-16; ratchet −16; ToastMessage timer trio
        `ReturnType<typeof setTimeout> | null` + `number | null` pair with
        `!` at the two post-assignment read sites; close params
        `{ message: ToastMessageOptions, type }` (ToastEvent.message shape);
        MouseEvent per binding; Toast `ToastMessageEntry` local intersection
        (runtime-assigned id over the id-less public options),
        `HTMLStyleElement`/`HTMLElement` containers with the TieredMenu
        div-ref cast, `!` at the unguarded onEnter set + the onLeave
        setTimeout closure; unknown-param EventBus handlers with inner casts)
  - [x] 1.6i ref/inject/event/instance-map contracts (35 → 0 across 4 files)
        (2026-12-16; ratchet −35; Image mask/container `HTMLElement | null`
        + `previewClick` boolean with the div-ref cast, `!` at the
        unguarded ZIndex/addClass/focus reads, `querySelector<HTMLElement>`,
        after-leave `el: Element` + cast (TieredMenu house pattern);
        StepPanel three local inject interfaces (PcStepperShape mirrors the
        Stepper 1.6e signature) + `string | number | undefined` value chain;
        Rating MouseEvent/FocusEvent/Event per binding + sourceCapabilities
        structural intersection (absent from lib.dom) + `number | null`
        model value; DynamicDialog `DynamicDialogEntry` local intersection
        (declared instance + runtime visible/key), unknown bus handlers with
        inner casts, `key!` index reads, `getTemplateItems(unknown)` →
        `unknown[]` (:is accepts unknown — probe-verified); all four files
        fully any-free)
  - [x] 1.6j tab list/tab inject + ref + event contracts (27 → 0 across 2 files)
        (2026-12-16; ratchet −27; boundary-cast injects for the required
        direct reads — Vue 3.5 string-key inject returns `T | undefined`
        (AccordionPanel:53 precedent); TabList PcTabsShape ($slots facade +
        exposed/props members, orientation union for aria-orientation) +
        HTMLElement refs + ResizeObserver lets + `@scroll` Event +
        `parseInt(String(scrollTop))` coercion-identical fix; Tab dual inject
        (PcTabListShape `$refs.tabs`) + KeyboardEvent chain + find*Tab
        `Element | null` with `tabElement!` + focus cast; both files fully
        any-free)
  - [x] 1.6k accordion slot-node + dual-mode value + inject contracts
        (31 → 0 across 2 files) (2026-12-16; ratchet −31; AccordionTabNode
        structural interface + boundary cast at the `slots.default!()` read
        (probe: direct `as AccordionTabNode[]` from VNode[] compiles);
        d_value dual-mode union `string | number | unknown[] | null |
        undefined` (OrderList:132 `unknown[]` pattern) with `as unknown[]`
        casts at the four array-method sites; isItemActive/updateValue take
        the family `unknown`/scalar domain (Step + AccordionPanel:47
        precedents); getTabProp unknown + call-site casts (`as boolean`
        :disabled, `as string` :class, `as string || index` getKey,
        `as Record<string, unknown>` ×4 mergeProps/ptmo); AccordionHeader
        PcAccordionShape/PcAccordionPanelShape boundary-cast injects
        (AccordionContent 1.6b shape + `disabled`) + KeyboardEvent chain +
        find*Panel `Element | null | undefined` domain (findPanel's `?.`
        yields undefined) + findSingle `!`; both files fully any-free)
  - [x] 1.6l scroll panel event + listener + indexed-write contracts
        (12 → 0 across 1 file) (2026-12-16; ratchet −12; listener lets
        mirror the assigned functions — `((e: MouseEvent) => void)` for
        mousemove, `(() => void)` for the argument-less mouseup wrapper;
        six mouse handlers → MouseEvent; onScroll → Event +
        `event.target as HTMLElement` local const (VirtualScroller:754
        precedent); onKeyDown → KeyboardEvent; repeat/setTimer bar →
        `'scrollTop' | 'scrollLeft'` union (onKeyDown call-site set) pinning
        the union-key indexed compound write (probe-verified); onFocus →
        FocusEvent + `event.target as Node` for isSameNode; the mousemove
        wrapper `(e: MouseEvent)` at the bind site; file fully any-free)
  - [x] 1.6m steps model + item + keyboard-nav contracts (22 → 0 across 1
        file) (2026-12-16; ratchet −22; model prop realigned to the public
        contract — Steps.ts already declared `MenuItem[] | undefined | null`
        (TabMenu:18 shape); d_activeStep widened to `number | undefined`
        because the keydown path calls onItemClick without an index and the
        `index !==` branch then assigns undefined (Tabs/Stepper family
        pattern); seven item helpers → MenuItem (TabMenu:54/239/245
        committed shapes); onItemClick → `MouseEvent | KeyboardEvent` union
        (TabMenu:82) + `index?: number`; onItemKeydown → KeyboardEvent +
        `event.target as HTMLElement` ×4 (TabMenu:110-128); find*Item →
        `parentElement!` + `children[0] as HTMLElement` (TabMenu:177 form);
        setFocusToMenuitem → HTMLElement params + numeric tabIndex swap
        (TabMenu:216 NB — WebIDL long conversion); router-bind action
        handlers `($event: MouseEvent)`/`($event: KeyboardEvent)`; file
        fully any-free)
  - [x] 1.6n dock model + focus-index + menu-item contracts (16 → 0 across 1
        file) (2026-12-16; ratchet −16; model prop realigned to the public
        contract — Dock.ts declares `MenuItem[] | undefined | null` (Steps
        1.6m precedent, TabMenu:18 shape); focusedOptionIndex → `ref<number
        | string | null>` — the -1 sentinel plus the getAttribute string ids
        changeFocusedOptionIndex writes (probe-verified: the number-only
        domain breaks both that assignment and the aria-activedescendant
        binding; null is tolerated, number is not — the committed Select/
        TieredMenu `string | null` computeds pass the same binding);
        focusedOptionId carries the `as string` boundary cast; isItemActive
        → `id: string` (the getItemId template-literal domain); disabled/
        getItemProp/getPTOptions/getMenuItemProps → MenuItem (TabMenu:54
        committed shape — getItemProp's `.item` read is the ORIGINAL's
        verbatim legacy quirk, git history f5fe822af^ L124-125, satisfied by
        MenuItem's index signature); isSameMenuItem → MouseEvent +
        `currentTarget as HTMLElement | null` local const (Slider:245/
        Rating:99 house pattern, 1.6l form) + `event.target` casts
        (ScrollPanel 1.6l); onItemClick → `(MouseEvent, MenuItem)`;
        onListFocus/Blur → FocusEvent; onListKeyDown → KeyboardEvent;
        find*OptionIndex → `string | number | null` (the focusedOptionIndex
        call-site domain); file fully any-free)
  - [x] 1.6o cascadeselect processed-option contracts (21 → 0 across 2
        files) (2026-12-16; ratchet −21; the parent's canonical
        `ProcessedOption`/`CascadeSelectOption` moved to a plain
        `<script lang="ts">` block and exported (TieredMenu:868/MegaMenu:839
        precedent — SFC exports never reach the d.ts generator or typedoc);
        Sub type-imports it (TieredMenuSub:3 form — circular but type-only);
        options/activeOptionPath props → `PropType<ProcessedOption[]>`
        (the parent passes processedOptions + the activeOptionPath ref);
        twelve processed-option helpers → `ProcessedOption` (`.option` stays
        the loose record — resolveFieldData reads user fields off it); the
        three option handlers → `(MouseEvent, ProcessedOption)`;
        containerRef → the house `Element | ComponentPublicInstance | null`
        signature + `as HTMLElement | null` cast (TieredMenu:851 form);
        in-place verified — the cross-file type export rules out a scratch
        probe, both files committed as the revert net, vue-tsc 0E first
        run; both files fully any-free)
  - [x] 1.6p tabview node + dom + handler contracts (35 → 0 across 1
        file) (2026-12-16; ratchet −35; TabPanelNode structural interface —
        Accordion:88-97 form (type.name/children/props read surface + the
        slots-read boundary cast); the five string template refs →
        `ref<HTMLElement | null>` (ScrollPanel:52 — same field name);
        find*HeaderAction → `Element | null` domain (the selfCheck=false
        deref keeps the ORIGINAL's crash-on-null via `!`); the keyboard/
        mouse handlers → Event/KeyboardEvent/MouseEvent (changeActiveIndex
        → the `MouseEvent | KeyboardEvent` union the call sites actually
        pass — Steps 1.6m precedent; both satisfy the public
        TabViewChangeEvent.originalEvent: Event); changeFocusedTab →
        `focus(element as HTMLElement)` (TieredMenu:264) +
        `dataset.pcIndex as string` (DOMStringMap is string | undefined —
        DataTable:1617 form); the parseInt(scrollLeft) seam →
        `as unknown as string` (lib.dom parseInt takes string, the
        ORIGINAL passes the number — ColumnFilter:407 house seam form);
        template: the three prop-read spreads → `as Record<string, unknown>`
        (Accordion/VirtualScroller:1023 form), the two :style reads →
        `as StyleValue` (GalleriaContent:2/65 domain), aria-disabled →
        `as boolean` (Accordion:228); full-file probe — 4 errors first
        run (3 spreads + the masked parseInt), 3 more on run 2 (:style ×2 +
        aria), 0 on run 3; file fully any-free)
  - [x] 1.6q speeddial dom + item + keyboard-nav contracts (34 → 0 across
        1 file) (2026-12-16; ratchet −34; the three closure lets → the
        assigned listener's mirror `((event: MouseEvent) => void) | null` +
        `HTMLElement | null` (1.6l ScrollPanel form); onFocus/onBlur →
        FocusEvent / `FocusEvent | KeyboardEvent` (the ul @blur AND the
        onEnterKey KeyboardEvent call site — all three emits declare
        `(event: Event) => void`, SpeedDial.ts:384/397/402, so both members
        satisfy them); onItemClick → `(Event, MenuItem)` (the item slot's
        public contract types onClick/toggleCallback as `(event: Event) =>
        void`; `item.command({ originalEvent: e, item })` matches
        MenuItemCommandEvent — originalEvent: Event + item: MenuItem + the
        index signature); the eleven key handlers → KeyboardEvent;
        `find\*OptionIndex` → `(index: number | string | null): number`
        (focusedOptionIndex is that union — the −1 sentinel + the
        getAttribute string ids); changeFocusedOptionIndex → `index: number`
        (only the find\* return values reach it); isItemActive → `id:
        string`; the container/list reads keep the ORIGINAL's crash-on-null
        with the house `!` form; isOutsideClicked → the TieredMenu:619
        `event.target as Node` local-const form; containerRef/listRef → the
        TieredMenu:851 signature + `as HTMLElement | null` (both bound to
        plain div/ul); the two item-slot lambdas → `(event: Event)` (the
        SpeedDialSlots contract); `model: null` stays — flag-list entry for
        the cross-cutting pass; full-file probe, 0 errors first run; file
        fully any-free)
  - [x] 1.6r dialog dom + drag + slot contracts (34 → 0 across
        1 file) (2026-12-16; ratchet −34; the three data refs → focusableMax/
        Close `boolean | null` (the autofocus flag — the :autofocus binding
        is Button's fall-through attr typed Booleanish | undefined
        (ButtonProps extends ButtonHTMLAttributes, Button.d.ts:81), so the
        Accordion:228 `as boolean` template assertion — type-only, the
        runtime null passes through untouched); target → `Element | null`
        (document.activeElement); the fifteen closure lets →
        documentKeydownListener mirrors onKeyDown's `((event: KeyboardEvent)
        => void) | null`; container/mask/content/headerContainer/
        footerContainer → `HTMLElement | null`; maximizableButton/closeButton
        → `HTMLElement | null | undefined` (the Button component refs unset
        to undefined — TieredMenu:92 form); styleElement → `HTMLStyleElement
        | null`; dragging → `boolean | null`; documentDragListener →
        `((event: MouseEvent) => void) | null`; documentDragEndListener →
        `((event?: MouseEvent) => void) | null` (onBeforeLeave L279-280
        calls it with zero args — optional event or TS2554); lastPageX/Y →
        `number | null` (ScrollPanel:42 form); maskMouseDownTarget →
        `EventTarget | null`; onMaskMouseDown → MouseEvent;
        findFocusableElement → `(el: HTMLElement | null)` (the element lets
        reach it); maximize → Event, onKeyDown → KeyboardEvent, initDrag →
        Event (the Dialog.ts:365/394/399 slot contracts pin
        maximizeCallback/initDragCallback as `(event: Event) => void` and
        the template forwards straight here — L540 `:initDragCallback=
        "initDrag"`; the mouse members take the house seam casts — DockSub:
        128 `(event.target as Element).closest('div')!` keeping the
        ORIGINAL's crash-on-null + Slider:154 `(event as MouseEvent).pageX`);
        the seven template-ref functions → the five element refs take the
        TieredMenu:851 signature + `as HTMLElement | null` (all bound to
        plain divs), the two Button refs read `(el as ComponentPublicInstance)
        .$el` (TieredMenu:859 form); the two document drag listeners typed
        as arrows (the optional event mirrors the let); the two template
        maximize lambdas → `(event: Event) => maximize(event)`; ZIndex.set/
        clear + addClass + getOuterHeight demand HTMLElement → the house `!`
        form (3 `mask!` + 9 `container!` sites — refs set before onEnter/
        drag run); focusElement → the TieredMenu:264 cast (`target.value as
        HTMLElement`, `focusTarget as HTMLElement` — focusTarget infers
        `undefined | Element | null` from the `slots.X &&` reads);
        lastPageX!/lastPageY! arithmetic (ScrollPanel:272); full-file probe —
        3 errors first run (TS2531 the closest chain + 2 :autofocus
        Booleanish), 0 on run 2; file fully any-free)
  - [x] 1.6s splitter panel-node + resize contracts (29 → 0 across
        1 file) (2026-12-16; ratchet −29; the four document listener lets →
        the assigned arrows' mirror `((event: MouseEvent) => void) | null`
        (mousemove/mouseup) + `((event: TouchEvent) => void) | null`
        (touchmove/touchend) (1.6q form); gutterElement/prevPanelElement/
        nextPanelElement → `HTMLElement | null` (the sibling assignment
        keeps the crash-on-null with `gutterElement!` + the `as HTMLElement
        | null` sibling cast — the sibling IS the panel div); panelSizes →
        `number[] | null` (the public resize events pin `sizes: number[]` —
        Splitter.ts:55-90); the resizeEnd quirk → `((event: TouchEvent) =>
        void) | undefined` with the call site's `!` (the TypeError failure
        mode stays identical); prevSize → `ref<string | null>` (both writers
        are `.toFixed(4)`); gutter → `ref<HTMLElement[]>` (the v-for
        string-ref array); the SplitterPanelNode structural interface
        (AccordionTabNode 1.6k form — type.name + children + props.size;
        size's domain = SplitterPanel's declared Number prop,
        SplitterPanel.vue:16-19, so getPanelSize needs no cast) + the
        slots-read boundary cast with the house leading-`;` form;
        isSplitterPanel/getPanelSize → SplitterPanelNode; _panelSizes →
        `number[]` + the parseFloat seam (`as unknown as string` —
        ColumnFilter:407 form); onResizeStart → `MouseEvent | TouchEvent |
        KeyboardEvent` (repeat forwards the keydown event; isKeyDown=true
        skips the coordinate reads) + the currentTarget/parentElement
        casts + the pageX/changedTouches seam casts; onResize → `MouseEvent
        | TouchEvent | Touch | KeyboardEvent` (the touchmove listener passes
        changedTouches[0], onGutterTouchMove forwards the TouchEvent
        verbatim) + the three pageX/pageY seam casts; onResizeEnd →
        `event?: MouseEvent | TouchEvent` (the keyup path calls it with no
        args); repeat/setTimer/onGutterKeyDown → KeyboardEvent; the four
        gutter template handlers → their DOM event types; the two
        setAttribute boolean seams → `as unknown as string` (lib.dom takes
        string — the DOM coerces identically); getOuterHeight (4 sites) +
        the two .style.flexBasis writes keep the crash-on-null with `!`
        (probe: 6 errors first run — the 4 getOuterHeight + 2 .style sites,
        0 on run 2); file fully any-free)
  - [x] 1.6t popover refs, listeners, handler contracts (25 → 0 across
        1 file) (2026-12-16; ratchet −25; the ten closure lets → targetEl/
        eventTarget `HTMLElement | null` (TieredMenu:90 form + the
        currentTarget seam casts — TieredMenu:247), outsideClickListener
        `((event: Event) => void) | null` (TieredMenu:86), scrollHandler
        `ConnectedOverlayScrollHandler | null` (TieredMenu:88),
        resizeListener `(() => void) | null` (CascadeSelect:200 — mirrors
        the zero-arg arrow), container `HTMLElement | null` (TieredMenu:91/
        Toast:99), styleElement `HTMLStyleElement | null` (Dialog:201),
        overlayEventListener `((e: unknown) => void) | null` (BodyCell:125),
        documentKeydownListener `((event: KeyboardEvent) => void) | null`,
        contentResizeObserver `ResizeObserver | null`; toggle/show →
        `(event: Event, target?: HTMLElement | null)` (Popover.d.ts:209/217
        pins event: Event — the target domain is the anchor element);
        onEnter/onAfterLeave → `el: Element` + `as HTMLElement` casts
        (TieredMenu:569/598 form); onContentKeydown/onButtonKeydown/
        onKeyDown → KeyboardEvent (onButtonKeydown follows Chip.vue:55/77 —
        the fully typed component with the same keydownCallback slot prop
        passes its KeyboardEvent handler straight through despite the d.ts's
        loose Event); onOverlayClick → MouseEvent; containerRef →
        `el: Element | ComponentPublicInstance | null` + the house comment +
        `as HTMLElement | null` (TieredMenu:851/Toast:121 form); the
        overlay-click listener body → `container!.contains((e as { target?:
        Node | null }).target!)` (BodyCell:334 form — every emitter sends
        { originalEvent, target }, so the `!` is type-only); the unguarded
        onLeave off → `overlayEventListener!` (BodyCell:318);
        absolutePosition `(container!, targetEl!, false)` + the container!
        seams (style/setAttribute/addClass/querySelector/observe) +
        focusElement `(targetEl!)` + `;(focusTarget as HTMLElement).focus()`
        (Element lacks focus in lib.dom — the Dialog:285/334 seam form);
        isTargetClicked → `event: Event` + the `event.target as Node | null`
        cast (TieredMenu:618 form); the template keydownCallback arrow →
        KeyboardEvent (probe: 1 error first run — the missed
        observe(container!) seam, 0 on run 2); file fully any-free)
  - [x] 1.6u confirmpopup refs, bus listeners, handler contracts (20 → 0
        across 1 file) (2026-12-16; ratchet −20; confirmation →
        `ref<ConfirmationOptions | null>` — ConfirmPopup.d.ts:124 pins the
        domain, ConfirmDialog:33 the same ref form; autoFocusAccept/Reject →
        `ref<boolean | null>` (onEnter writes booleans, onLeave nulls); the
        seven closure lets — target `HTMLElement | null | undefined`
        (the options.target domain carries undefined), outsideClickListener/
        scrollHandler/resizeListener/container the Popover 1.6t forms,
        confirmListener `((options: unknown) => void) | null` + closeListener
        `(() => void) | null` (ConfirmDialog:45/46 bus forms — the EventBus
        Handler is (evt: unknown) => void); the confirm listener →
        `options: unknown` + the per-read `as ConfirmationOptions` casts
        (ConfirmDialog:128-134 form); the unguarded bus offs →
        `confirmListener!/closeListener!` (ConfirmDialog:154-155);
        accept/reject/onHide → `confirmation.value!` (ConfirmDialog:159-178
        form); onAcceptKeydown/onRejectKeydown → KeyboardEvent +
        `focusElement(target!)`; onEnter/onAfterLeave → `el: Element` + the
        `as HTMLElement` casts (TieredMenu:569/598 form) + the
        `confirmation.value!.defaultFocus` seams (ConfirmDialog:116/120);
        onLeave's focus return → `focusElement(target!)`; absolutePosition
        `(container!, target!, false)` + the container! style/setAttribute/
        addClass seams; the outside-click arrow → `(event: Event)` + the
        `event.target as Node | null` contains cast + the onHide `!` seams;
        the focus function → `container!.querySelector` + `;(focusTarget as
        HTMLElement).focus({ preventScroll: true })` (Element lacks focus in
        lib.dom — the Dialog:285/334 seam form); isTargetClicked →
        `event: Event` + the `as Node | null` cast (TieredMenu:618 form);
        containerRef → `el: Element | ComponentPublicInstance | null` +
        `container = el as HTMLElement | null` (TieredMenu:851/Toast:121
        form); onOverlayClick → MouseEvent; onOverlayKeydown → KeyboardEvent
        + `focusElement(target!)`; the template reads →
        `(confirmation as ConfirmationOptions).X` (ConfirmDialog's template-
        assertion form) + `:autofocus="autoFocusX as boolean"` (Dialog:550/
        569 form — Button's fall-through attr is Booleanish | undefined; the
        null passes through at runtime); acceptIcon/rejectIcon → the
        ConfirmDialog:101-106 `!.` dead-branch form (probe: 4 errors first
        run — the acceptProps/rejectProps `never` narrowing in the dead
        false-branches, 0 on run 2); file fully any-free)
  - [x] 1.6v drawer refs, listener contracts, handler signatures (19 → 0
        across 1 file) (2026-12-16; ratchet −19; the type-import group joins
        ComponentPublicInstance (TieredMenu:4 form); container/mask/
        headerContainer/footerContainer → `HTMLElement | null` (all :ref on
        <div>; the mask feeds ZIndex/addClass); content write-only
        `HTMLElement | null` (the eslint-disable comment stays untouched
        between the two anchors); closeButton → `HTMLElement | null |
        undefined` (the TieredMenu:92 menubar form — the Button's $el or
        undefined); outsideClickListener `((event: Event) => void) | null`
        (TieredMenu:86); documentKeydownListener `((event: KeyboardEvent) =>
        void) | null` (the Popover 1.6t form — assigned the onKeydown
        function); onMaskClick → MouseEvent (@mousedown family);
        findFocusableElement → `(el: HTMLElement | null)` (querySelector
        yields Element | null); the focus call → `focusElement(focusTarget as
        HTMLElement)` (the Dialog:335 seam form — the autofocus targets are
        HTML elements at runtime); onKeydown → KeyboardEvent (the document
        keydown family — the assignment to documentKeydownListener mirrors
        the type); the five <div> ref callbacks → the house form `el: Element
        | ComponentPublicInstance | null` + `container = el as HTMLElement |
        null` (TieredMenu:851/Toast:121); closeButtonRef → the TieredMenu:
        856-860 menubarRef form (`el ? (el as ComponentPublicInstance).$el :
        undefined`); the outside-click arrow → `(event: Event)` (TieredMenu:
        617); isOutsideClicked → `(event: Event)` + the `event.target as Node
        | null` contains cast (TieredMenu:618); seams: ZIndex.set/addClass/
        ZIndex.clear → `mask!` (the onBeforeUnmount clear is guarded by `if
        (mask && ...)` and narrows — untouched); probe: 0 errors first run;
        file fully any-free)
- [x] 1.7 long-tail published `.ts` residue (Track 2) — the published
      `*Props`/emit interfaces the family SFCs do NOT consume (runtime props
      are inline `{ type: null }`); triaged from the post-1.6v census into
      family batches; public API → flag list + apidoc parity discipline —
      CLOSED 2026-12-17 at 1.7k: 1.7a–1.7k delivered; the close-out sweep
      verified the full residue dump (850 source sites + 851 `.d.ts`
      mirrors incl. hand-written UseDialog.d.ts) with every site converted
      or flag-covered (flag rows 23–53):
  - [x] 1.7a value-family public surface (Checkbox/RadioButton/CheckboxGroup/
        RadioButtonGroup/ToggleSwitch/Knob .ts) (2026-12-16; ratchet −30;
        value props → unknown per 1.2a Select precedent, Knob defaultValue →
        number | undefined (concrete — sibling modelValue is number), group
        formControl bare `any` → Record<string, any> | undefined (TreeSelect
        row shape, ratchet-neutral); emits KEPT any — consumer boundary:
        showcase ResolversDoc binds RadioButtonGroup @update:model-value to
        (schema: string) => void, strictFunctionTypes contravariance breaks
        under unknown + showcase out of scope (new flag row); 17 type edits
        1:1 with apidoc CHANGED 17 · LOST 0 · ADDED 0)
  - [x] 1.7b value-family residue — Tag + Stepper .ts (2026-12-16; ratchet
        −4; TagProps.value → unknown (1.7a/1.2a precedent — display-only
        value, SFC mirrors `value: null` + `{{ value }}` interpolation);
        StepperState.d_value → string | number | undefined (concrete SFC
        mirror — Stepper.vue:30 `ref<string | number | undefined>(props.value)`;
        both interfaces dormant in-package: TagProps only via volt
        @vue-ignore extends, StepperState zero importers); Stepper
        'update:value' emit KEPT any — consumer boundary: showcase
        v-model:value target is ref(1) (number), neither the concrete union
        nor unknown assignable (new flag row); apidoc parity CHANGED 2 ·
        LOST 0 · ADDED 0)
  - [x] 1.7c a11yAttrs slot bags — Tab/Step/StepPanel/TabPanel .ts (2026-12-16;
        ratchet −8; flat bags → Record<string, unknown>, Step nested section
        map → Record<string, Record<string, unknown>>; runtime producers are
        heterogeneous attribute bags (Step's header bag carries onClick), all
        showcase consumers whole-bag v-bind spread; zero ripple — Slots
        interfaces have zero importers, no typed defineSlots in the SFCs
        (showcase slot types from template inference); apidoc parity CHANGED
        4 · LOST 0 · ADDED 0 — builder renders Record as bare name (type.name
        defect class, row 34 reason extended))
  - [x] 1.7d slot-scope class → string — 20 components .ts (2026-12-17;
        ratchet −60; 30 class: any → class: string across 20 published .ts +
        .d.ts mirrors; uniform base.cx producer (string at runtime), 8-file
        class: string precedent (Button/DataTable/Rating/Checkbox/Step/
        CascadeSelect/VirtualScroller/MegaMenu), repo-wide slot dormancy
        (only Badge.vue uses defineSlots, BadgeSlots has no class field) —
        retires flag row 31; apidoc parity CHANGED 30 · LOST 0 · ADDED 0)
  - [x] 1.7e ConfirmDialog confirmation + Popover target .ts (2026-12-17;
        ratchet −6; ConfirmDialogState.confirmation → ConfirmationOptions |
        null (runtime ref<ConfirmationOptions | null>, import pre-existing,
        dormant interface); PopoverMethods.toggle/show target?: any →
        HTMLElement | null (SFC signature match Popover.vue:135/140;
        showcase callers never pass target; showcase typecheck 0E with
        narrowing); Tab dataP → string | undefined TRIED + REVERTED
        in-batch — apidoc renders slot-scope unions as last member (bare
        `undefined`, row 34 defect) — row 34 extended; apidoc parity
        CHANGED 3 · LOST 0 · ADDED 0)
  - [x] 1.7f Select-family slot scope — probe + revert + flag (2026-12-17;
        no source change; ratchet 1775 held): converted the 12 Select-family
        slot-scope value/option/optiongroup sites to `unknown` (header/
        footer precedent in the same files) → showcase typecheck FAILED
        (FormDoc reads `slotProps.value.label/.name/.code` +
        `slotProps.option.label/.name`; TS18046 on `slotProps.option`
        observed) → root cause: component dir `package.json`
        `types` → `.d.ts` mirror → `DefineComponent` binds the published
        *Slots (Select.d.ts:811) — the 1.7c dormancy finding is voided;
        reverted byte-exact to the 1.7e state; row 36 extended with the
        mechanism + Select family; 1.7c/1.7d conversions stand on type-
        compatibility with demo usage, not dormancy)
  - [x] 1.7g Context item + TerminalService + Toast message types (2026-12-17;
        ratchet −18 (9 sites, .ts source + .d.ts mirror), 1775 → 1757):
        DockContext/BreadcrumbContext/StepsContext `item: any` →
        `MenuItem` (producers confirmed — DockSub.getPTOptions(item:
        MenuItem), BreadcrumbItem ptmOptions context.item = props.item,
        Steps.getPTOptions(item: MenuItem); item slot scopes already
        MenuItem in all three); TerminalService on/off `fn: any` →
        `(evt: unknown) => void` + emit `params?: any` → `unknown`
        (mirrors upstream @primeuix/utils EventBus Handler — the runtime
        impl IS `EventBus()`; compiled consumers Terminal.vue
        `responseListener(response: unknown)` + PTViewer
        `commandHandler(text: any)` compatible; AdvancedDoc/BasicDoc
        consumers are display strings); ToastState.messages →
        `ToastMessageOptions[]` + message/container slot scope `message:
        any` → `ToastMessageOptions` (runtime entry adds internal queue
        `id` — intentional under-typing, safe direction; no compiled
        consumer reads beyond `.summary`, all reads inside display
        strings). apidoc parity CHANGED 6 · LOST 0 · ADDED 0;
        TerminalService absent from apidoc surface (0 occurrences)
  - [x] 1.7h Image style slots + previewButtonProps + AutoCompleteContext
        .option (2026-12-17; ratchet −10 (5 sites, .ts source + .d.ts
        mirror), 1757 → 1747): Image previewButtonProps →
        Record<string, unknown> + image/preview/original slot scope
        style → CSSProperties (producer imagePreviewStyle returns a
        plain { transform } object; uniform with 1.7d converting all
        three class fields of the interface); AutoCompleteContext.option
        → unknown (producer binds the raw suggestion which may be a
        scalar — suggestions prop unknown[] | null; AutoCompleteSlots
        option/optiongroup scope stay any per row 36). apidoc parity
        CHANGED 5 · LOST 0 · ADDED 0
  - [x] 1.7i OrganizationChartNode key + ToggleButton icon-slot value
        (2026-12-17; ratchet −4 (2 sites, .ts source + .d.ts mirror),
        1747 → 1743): OrganizationChartNode.key → string (TreeNode.key
        precedent; runtime indexes the [key: string] selection/collapsed
        records; demos carry string keys; index signature + data kept
        per row 40 extension); ToggleButton icon-slot value → boolean
        (runtime d_value from boolean modelValue/defaultValue; no doc
        uses #icon). Flag rows: NEW DataTable filter-slot
        ColumnFilterModelType.value · Chart element/dataset/plugins ·
        Toast detail keeps; rows 24/32/40 extended (Select `parent: T |
        any` variant · 18 component-level PT generics + Button:199/
        Row:81 instantiations · OrganizationChartNode data/index
        signature). apidoc parity CHANGED 2 · LOST 0 · ADDED 0
  - [x] 1.7j DynamicDialog component templates + OrgChart keys/node/emit
        + Config filter/theme (2026-12-17; ratchet −21 (11 sites: 10
        across .ts source + .d.ts mirror, plus the hand-written
        UseDialog.d.ts as 1 site), 1743 → 1722): DynamicDialogTemplates
        header/footer → Component | Component[] (getTemplateItems
        normalizes single or array; defineAsyncComponent T extends
        Component) · DynamicDialogInstance.content + DialogService/useDialog
        open content → Component (markRaw + <component :is>; demos pass
        SFC/async components) · OrgChart SelectionKeys/CollapsedKeys
        index signatures → boolean (runtime writes only true) ·
        update:selectionKeys emit → OrganizationChartSelectionKeys
        (runtime emits the record) · default slot node →
        OrganizationChartNode (sibling emits already type it; TemplateDoc
        .label read via the kept row-40 index signature) · Config
        filterMatchModeOptions → Record<string, string[]> (core
        defaultOptions shape; ColumnFilter consumer) + theme → string
        ('none' comparison + ThemeService string assignment). Flag rows:
        NEW DynamicDialogCloseOptions generic default (row 39 class) ·
        DynamicDialog data/params payload family (row 40 class) · Config
        global.css callback param (phase-3 core coordination).
        UseDialog.d.ts was residue-dump-blind (hand-written .d.ts
        without .ts source); the hand-written-.d.ts sweep found it as
        the only extra site. DynamicDialog.ts:3 + DynamicDialogStyle.ts:3
        prose kept (not-code precedent). apidoc parity CHANGED 10 ·
        LOST 0 · ADDED 0
  - [x] 1.7k close-out sweep — container-slot conversion + full-residue
        row coverage (2026-12-17; ratchet −2 (ConfirmPopup.ts + .d.ts
        mirror), 1722 → 1720): ConfirmPopup container slot `message: any`
        → ConfirmationOptions (runtime binds the non-null `confirmation`
        prop, ConfirmPopup.vue:344/:130; HeadlessDoc `.message` read
        resolves). Row extensions: 23 (+`attrs: Record<string, any>` ×17
        variant + 5 pure-bag state/context interfaces) · 29 (+Column
        resolveFieldData getters ×4) · 30 (+style/class prop variants
        ×11) · 32 (+recount: 48 `T = any` sites / 18 files) · 46 (+Chart
        loaded/generateLegend/getChart). NEW rows: 51 ColumnSlots row
        slot scope data/node ×6 (BodyCell `rowData` PropType<unknown> +
        TreeTable `:node`; ColumnSlots.node phantom — parity-blocked) ·
        52 options/model extension bags ×5 · 53 ConfirmDialog container
        message (TS18047 class — nullable prop). Close-out verified the
        full residue dump (850 source sites + 851 mirrors incl.
        hand-written UseDialog.d.ts) — every site converted or
        row-covered; 1.7 parent closed. apidoc parity CHANGED 1 · LOST 0
        · ADDED 0

## Phase 2: forms + icons

- [x] 2.1 forms (142) + icons quick win (5) — 2026-12-17: forms
      142 → 131 (−11); icons stays 5 (flagged) — phase closed, every
      remaining site flag-covered:
  - [x] 2.1a forms register slot/scope typing + FormField slot props —
        Form.ts FormSlots register options/return → `useFormFieldOptions`
        / `useFormFieldProps \| Record<string, unknown>` (runtime: options
        → defineField; return = defineField fieldProps or `{}` novalidate
        branch), mirrored in the Form.vue defineSlots macro + impl;
        Form.vue formRef → `HTMLFormElement \| null`; FormField.ts slot
        scope props → `useFormFieldProps` (runtime binds field.props =
        mergeProps result). Keeps: flag rows 54-59 (domain cluster incl.
        the FormSubmitEvent errors array-vs-record type-lie discovery,
        `Event \| any` ×4, PT ×6, bags ×7, callback wrappers + inject,
        icons PT/props bags) + dt row and row 29 extensions. apidoc:
        forms has NO apidoc surface (the entryPoint produces nothing —
        pre-existing gap); parity IDENTICAL 0/0/0

## Phase 3: core (dedicated late phase)

- [x] 3.1 PT `instance` riskiest-case probe — 2026-12-17: verdict
      FINAL keep+flag for instance/parent/state-context (dynamic facade
      Proxy — get trap answers arbitrary keys; parent = Options-API-or-
      facade union; no shape-true finite type; zero in-repo member
      reads); attrs portion landed: `attrs: any` → `Record<string,
      any>` ×89 (87 diatonicvue + 2 forms; class complete 104/104; spike
      precedent). Ratchet-neutral (Record keeps the any token — all
      four baselines unchanged); apidoc 87 CHANGED / LOST 0 / ADDED 0
- [x] 3.2 `UseBaseComponent.ts` (78) + `UseBaseEditableHolder.ts` (25)
      — CLOSED 2026-12-17 at 3.2b: 3.2a + 3.2b delivered; ratchet core
      439 → 412 (−27)
  - [x] 3.2a UseBaseComponent.ts — shape-true conversions + vestigial
        cast removals (2026-12-17; ratchet core 439 → 423, −16 = source
        −11 + hand-mirror −5; the mirror is hand-maintained — generate:dts
        deliberately excludes core `usebase*`, surface parity manual,
        forms-useform precedent): isUnstyled → `Ref<boolean | undefined>`
        · $name → `Ref<string>` · cx → `string | undefined` (impl
        assertion — getKeyValue conservatively typed unknown; `as Element`
        :672 precedent) · `_loadScopedThemeStyles` preset → `DesignToken`
        (type-only import '../index') · `_getPTDatasets` → `Record<string,
        string> | false` · 5 vestigial cast removals (proxy?.$attrs ·
        proxy?.$el ×2 · globalProperties[key] · `key in proxy`);
        `(instance.type as any).name` REVERTED load-bearing (string |
        undefined → index access + toFlatCase — TS2538/TS2345); keeps →
        flag rows 60–63 (uid/$id open id domain · style/config family
        3.3 coordination · PT plumbing rows 23/24 class · attribute
        bags/inject/escape-hatch casts rows 27/58 class) + deferred
        micro-sites (watcher annotations · datasets local ·
        `_themeScopedListener` let) → 3.3 remainder sweep; apidoc parity
        IDENTICAL 0 differing (core is not an apidoc entryPoint — the
        2.1-class parity gap); gates green: core/diatonicvue/forms/showcase
        typecheck 0E · unit 439P/0F · lint 0E/866W solo · dts:drift
        green · preview :3000 HTTP 200 + teardown
  - [x] 3.2b UseBaseEditableHolder.ts — boolean + generic conversions
        (2026-12-17; closes 3.2; ratchet core 423 → 412, −11 = source
        −6 + hand-mirror −5): `$filled`/`filled`/`controlled` →
        `Ref<boolean>` (`isNotEmpty` returns boolean — @primeuix/utils
        object/index.d.mts:46; `controlled` = pure `Object.hasOwn`
        logic; consumers destructure + read `.value` or reassign into
        `Record<string, unknown>` bags — propagates to the input family
        via `UseBaseInputReturn`) · `findNonEmpty` →
        `<T>(...values: T[]) => T | undefined` (interface + impl —
        `Array.find` truth; the old `any` lied about the all-empty
        case; zero in-repo consumers) · type-only `Ref` import (source
        + mirror); keeps → flag rows 64–66 (`d_value` row 54 domain ·
        `$form*` chain + injects row 58 — provide sites confirmed
        facade `base.hostInstance` · `formField` registration record
        row 57 class · `writeValue` value/event rows 54/55 · watcher
        annotations token-cosmetic); gates green: core/diatonicvue/forms/
        showcase typecheck 0E · unit 439P/0F · lint 0E/866W solo (the
        3.2a backfill emphasis-marker error fixed in `5cebbd2bc`) ·
        apidoc parity IDENTICAL (core not an entryPoint) · dts:drift
        green · preview :3000 HTTP 200 + teardown
- [x] 3.3 `Api.ts` (19) + `BaseStyle.ts` (14) + remainder (439 total)
      (2026-12-17; closes 3.3 — core remainder; ratchet core 412 →
      351, −61 = source −32 + mirror −29): FilterService `filters`
      interface ×16 + record → `value: unknown` (TreeTable 1.3a
      matcher-contract evidence; zero errors in all four typechecks)
      · `ConnectedOverlayScrollHandler` constructor → `(element:
      Element | null | undefined, listener?: (event: Event) => void)`
      (Popover:282/ConfirmPopup:270 pass `() => void` — TieredMenu:645
      passes `(event: Event) => void`; contravariance rejects the
      optional-parameter form) · BaseStyle `style?: StyleType` +
      `getLayerOrderThemeCSS: () => string` + `getStyleSheet` props →
      `Record<string, any>` (propagates to all style modules —
      showcase typecheck arbiter green) · UseStyle props →
      `Record<string, any>` + `Style.css` → `Ref<string>` · DiatonicVue
      row-50 sync (`filterMatchModeOptions?: Record<string, string[]>`
      + `theme?: string`; hand-synced mirror + regenerate resolved the
      TS2717 `$diatonicvue` redeclaration clash) · UseBaseComponent
      row-61 cascade (`$theme` → `Ref<string | undefined>` ·
      `$primevueConfig` → `Ref<DiatonicVueConfiguration | undefined>`) +
      `_themeScopedListener` → `(() => void) | undefined` (`!` at the
      two `ThemeService.off` sites — EventBus.off runtime no-ops on an
      unassigned handle; resolves the 3.2a deferral) + micro-sites
      (`datasets` annotation removed — `_getPTDatasets` returns
      `Record<string, string> | false`; isUnstyled watcher annotation
      removed — inference `boolean | undefined`, genuine win row 63;
      dt watcher annotation KEPT — 1.7i, `props.dt` is any) ·
      UseBaseInput `$fluid`/`hasFluid` → `Ref<boolean>` + `$variant` →
      `Ref<string | undefined>` · keeps → flag rows 67–72
      (`getVNodeProp` polymorphic args · `HelperSet` instance params +
      load-bearing `any[]` · `FilterService.filter` consumer boundary
      — generic form tried, 19 diatonicvue errors, reverted per fallback
      policy · `register` fn contravariance · BaseDirective/BaseComponent
      row 32 class) · in-batch lint fixes: arrow-parens + perfectionist
      import order (both UseBaseInput files) · gates green:
      core/diatonicvue/forms/showcase typecheck 0E · unit 439P/0F · lint
      0E/866W solo · apidoc parity IDENTICAL (core not an entryPoint) ·
      dts:drift green · preview :3000 HTTP 200 + teardown

## Phase 4: close-out

- [x] 4.1 Final `build:check` + ratchet record; todo closed; flag list
      finalized; eslint `no-explicit-any` option recorded for the user
      (2026-12-17): `build:check` green end-to-end — lint 0E/866W held
      exactly · typecheck 0E across all packages including volt ·
      dts:drift zero diff (4 packages) · any:ratchet at baseline ·
      security:check passed at `--audit-level high` (4 prod advisories
      — 1 low + 3 moderate, none high/critical). Gate-list gap found at
      close-out: apps/volt was absent from the per-batch gate list, so
      the 1.2a/1.2b event-type conversions (`SelectChangeEvent.value` /
      `MultiSelectChangeEvent.value` → `unknown`) broke the volt strict
      gate (zeroed in `d9c9c28f4`) invisibly — restored in `3a076bca3`
      (consumer-boundary narrowing, runtime identical). Final ratchet
      record: diatonicvue 1720 · core 351 · icons 5 · forms 131 — campaign
      total −3334 `any` tokens from the phase-0 baseline 4955/439/5/142
      (diatonicvue −3235 · core −88 · forms −11 · icons 0). Todo closed:
      every phase checkbox `[x]`. Flag list finalized at 72 rows (the
      contract above — public-surface `any` kept deliberately, each row
      evidence-backed). eslint `no-explicit-any` option recorded for the
      user: the ratchet script now mechanically blocks per-package
      count increases; optionally enable `@typescript-eslint/no-explicit-any`
      (warn) in `eslint.config.mjs` for editor-level visibility of the
      remaining sites — deferred to the user, not enabled by this
      campaign.

## Batch log

*(appended per batch — findings, counts, commit hashes)*

### Batch 0.1 — TreeSelect spike (phase 0)

- Files: `TreeSelect.vue` (Track 1, 39 internal sites), `TreeSelect.ts`
  (Track 2, 17 published sites), regenerated `TreeSelect.d.ts`,
  `scripts/any-ratchet.json` (4955 → 4890), plan/todo records.
- Gates: diatonicvue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  unchanged) · apidoc parity 13 intended paths / 0 REMOVED / 0 LOST vs
  rebuilt pristine baseline · ratchet −65.
- Calibration findings for ALL later batches:
  1. **PT `instance`/`parent` are phase-3 blocked** (core facade types) —
     every component's PT family will carry the same flag entries; do not
     re-derive per component.
  2. **`DesignToken<any>` absorbs to `any`** (core `DesignToken<T> = T |
     object | undefined`) — cross-cutting design-token phase; per-component
     changes would be inconsistent.
  3. **Published component types are the core `DefineComponent` shim** —
     `InstanceType<typeof X>` has no `$el`/lifecycle members; type child
     refs by actual use surface (probe pattern: scratch file + `tsc`).
     vue-tsc does not police string template refs.
  4. **Transition hooks receive `Element`** (`BaseTransitionProps` default
     `HostElement`), not `HTMLElement` — cast internally where ZIndex/
     addStyle need HTMLElement (precedent: the repo's own `as HTMLElement`).
  5. **Ratchet counts comment tokens** — reword comments that quote `any`.
  6. **The recorded apidoc baseline was stale** — rebuilt pristine; future
     batches diff against `apidoc-master-baseline-758a52f3c.json`.
- Commit: `8f77c0a96` `types(any-eradication): batch 0.1 — TreeSelect spike`

### Batch 1.1a — menu foundation (phase 1)

- Files: `Menu.vue` (Track 1, 34 internal sites → 0), `Menuitem.vue`
  (Track 1, 7 → 0), `Menu.ts` (Track 2, 10 sites: 4 retyped, 6 flagged),
  `MenuItem.ts` (Track 2, 7 sites: 0 retyped, all flagged — conventions/
  extension points), regenerated `Menu.d.ts` (exactly the 4 intended
  sites, zero churn elsewhere), `scripts/any-ratchet.json` (4890 → 4845).
- Judgment table:
  - `model` → `PropType<MenuItem[]>` — published model IS `MenuItem[]`;
    grouped items (`item.items`) ride MenuItem's index signature.
  - `focusedOptionIndex` → `ref<number | string>(-1)` — number = the -1
    sentinel/reset; every real assignment is a DOM id string (Menuitem's
    `:id` binding + `getAttribute('id')`). `getAttribute('id') as string`
    — the selector only matches item `<li>`s, all template-bound with `:id`.
  - `target`/`container`/`list` → `HTMLElement | null`; listener handles →
    typed null-union; `itemClick`/`itemMouseMove` → `MenuItemCommandEvent`
    (Menuitem's emit shape `{originalEvent, item, id}`); focus/blur →
    `FocusEvent`; all key handlers → `KeyboardEvent`; `onOverlayClick` →
    `MouseEvent`.
  - `toggle`/`show` → `(event: Event, targetEl?: HTMLElement)` — published
    target retyped likewise: every runtime use is an element op
    (`focus`, `absolutePosition`, `contains`, `ConnectedOverlayScrollHandler`)
    and the JSDoc says "Target element"; `event.currentTarget as HTMLElement`
    internal cast (only read when no explicit element passed).
  - `MenuContext.item` → `MenuItem` — Menuitem's `getPTOptions` passes
    `context: { item: props.item, … }`; the model item IS the context item.
  - PT `attrs` → `Record<string, any>` (spike precedent).
  - Non-null assertions (6): `focus(target!)` ×3 / `focus(list!)` /
    `find(container!)` ×4 / `findSingle(list!)` / `absolutePosition(container!,
    target!)` / `container!.style` — popup mode always has a target before
    show; refs mounted when these run. One `event.target as Node | null`
    narrowing in the outside-click closure (clicked targets are nodes).
- Gates: diatonicvue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  same 3 known) · apidoc parity 17 paths (4 new `.menu.*` + 13 spike
  `.treeselect.*`), all intended type-string changes, 0 ADDED / 0 REMOVED /
  0 LOST · lint at baseline · ratchet −45.
- Calibration findings (apply to 1.1b–d and beyond):
  7. **Function refs bound via `:ref` ARE policed by vue-tsc** (strict
     contravariance): `(el: HTMLElement | null) => void` is NOT assignable
     to `VNodeRef` when the element's props object is typed. TreeSelect's
     `overlayRef` passes only as an artifact — its `v-bind` spread is
     `any`-tainted via `ptm(): any`. **Correct pattern**: parameter
     `Element | ComponentPublicInstance | null` + internal
     `el as HTMLElement | null` (tag-guaranteed). This is the pattern for
     every containerRef/listRef/menubarRef in the Sub clones. (Probe-verified
     with a scratch file; probe deleted.)
  8. **`ptm(): any` vs `ptmi(): Record<string, any>`** — a `v-bind` of
     `ptm()` output switches vue-tsc's element prop/ref checking OFF (any
     taint); `ptmi` keeps it on. Knows which sites are actually checked.
  9. Template `:key` over a `string | ((…)=>string) | undefined` label
     union → wrap in `String(…)` — identical stringification in all cases
     (incl. function-source and "undefined"), typechecks, zero runtime
     change. (`label(item) + i.toString()` elsewhere compiled clean —
     the compiler is the gate, don't "fix" what it accepts.)
  10. `MenuItemCommandEvent` doubles as the internal item-click/mousemove
      payload type — its index signature covers the extra `id` field.
- Commit: `b79d98313` `types(any-eradication): batch 1.1a — menu foundation
      (menu, menuitem)`

### Batch 1.1b — contextmenu + tieredmenu (+ Sub clones) (phase 1)

- Files: `ContextMenu.vue` (Track 1, 74 `any` tokens → 0),
  `ContextMenuSub.vue` (26 → 0), `TieredMenu.vue` (71 → 0),
  `TieredMenuSub.vue` (26 → 0), `ContextMenu.ts` + `TieredMenu.ts` (Track 2:
  PT `attrs` → `Record<string, any>`, `ContextMenuContext.item`/
  `TieredMenuContext.item` → `MenuItem`; remaining sites flagged), regenerated
  `ContextMenu.d.ts` + `TieredMenu.d.ts` (exactly the 2 intended sites each,
  zero churn elsewhere), `scripts/any-ratchet.json` (4845 → 4644).
- Ratchet breakdown: −201 = .vue −197 (74+26+71+26) · .ts −2 (context `item`
  ×2; `attrs` retype token-neutral) · .d.ts −2 (same).
- Judgment table:
  - **Processed-item interface LOCAL per file** (4 copies): `generate-dts.mjs`
    walks `src/` recursively and emits a `.d.ts` for every `.ts` file — a
    shared aux module would add a new public surface path (apidoc ADDED
    risk). Shape `{ item: MenuItem, index, level, key, parent:
    Record<string, never> | Self, parentKey, items: Self[] }`.
  - **Local payload interface** `ContextMenuMenuItemEvent`/
    `TieredMenuItemEvent` `{ originalEvent: Event, processedItem, isFocus? }`
    — `MenuItemCommandEvent` requires `item: MenuItem`, which the Sub emit
    payload does not carry.
  - `model` → `Array as PropType<MenuItem[]>` (type-only; runtime `Array`
    validator unchanged). Bare `type: Object` props (`templates`,
    `activeItemPath`) stay untyped — concrete callback-param annotations
    compile against the inferred `Record<string, any>` without touching
    runtime props.
  - `focusedItemInfo` → `ref<{ index: number, level?: number, parentKey:
    string }>` — `level` OPTIONAL: onArrowLeftKey reassigns without it
    (verbatim quirk; downstream `level !== 0` checks then read undefined;
    comment-marked at both files' declaration + assignment site).
  - Closure lets: `target`/`container`/`list`/`menubar` → `HTMLElement |
    null(| undefined)` · `pageX`/`pageY` → `number | null` (+ `pageX!`/
    `pageY!` in position() — only reachable after show/onEnter assign them) ·
    `query` → `MediaQueryList | null` (+ `query.value!` in unbind — bind sets
    it first, in onMounted) · `popup` → `undefined` (never declared in the
    original — TieredMenu copy-paste leftover; reads undefined verbatim) ·
    `searchValue` → `string` (ContextMenu) / kept `string | null`
    (TieredMenu, already typed) · `searchTimeout` →
    `ReturnType<typeof setTimeout> | null` (repo has no better convention —
    Toast/CascadeSelect still carry `any`; not this batch's scope) · listener
    handles → typed function null-unions.
  - Internal `show`/`toggle`: ContextMenu takes `MouseEvent` (show reads
    `pageX`/`pageY` — absent on `Event`); TieredMenu takes `Event` (reads
    `currentTarget`/`relatedTarget`; popup branch `event!` — only caller is
    toggle, original reads unguarded) + `(event as MouseEvent).relatedTarget`
    cast (finding 14). Public d.ts unaffected — generated from the `.ts`
    (`(event: Event) => void`).
  - TieredMenu `hide(event?: Event, isFocus?)`: `event` UNUSED in the body
    (verbatim); `changeFocusedItemIndex(event: Event |
    TieredMenuItemEvent, index)` — unused param, call sites pass
    KeyboardEvent/originalEvent/mousemove-payload.
  - Transition hooks `onEnter`/`onAfterLeave` → `Element` + internal `as
    HTMLElement` casts (calibration #4, Menu.vue precedent).
  - Refs (calibration #7): `containerRef`/`listRef`/`menubarRef` params
    `Element | ComponentPublicInstance | null` + internal casts; `menubarRef`
    reads `.$el` (component ref — the Sub's root `<ul>`).
  - `createProcessedItems(items: MenuItem[] | undefined, level = 0, parent:
    Record<string, never> | Self = {}, parentKey = '')` + `newItem` built via
    `as Self` cast — the literal lacks `items` (assigned on the next line);
    zero runtime change, same key insertion order.
  - Callback annotations dropped where generics give contextual typing
    (`find`/`findIndex`/`some`/`filter` over typed refs; `findLastIndex<T =
    any>` confirmed generic). Sub `getItemProp` `params?: Record<string,
    unknown>` (`resolve` is variadic `<T, P extends unknown[], R>` — no
    `any` token needed).
  - Non-null assertions per the established pattern: `focus(list!)` ×4 /
    `focus(menubar!)` ×5 / `findSingle(list!|menubar!)` ×4 / position()'s
    `container!` ×8 + alignOverlay's `container!`/`target!` (target may be
    null in non-popup mode — verbatim passthrough) / `focus(target!)`
    (onEscapeKey popup branch) / `pageX!`/`pageY!` / outside-click
    `event.target as Node | null`.
  - `styleExposed`/`exposed` → `Record<string, unknown>` (Dialog/SplitButton
    precedent; assignable to core's `exposed?: Record<string, any>` — core
    typing is phase 3).
  - Evidence checks: `OverlayEventBus.emit(type, evt?: unknown)` — any
    payload typechecks (`onOverlayClick(event: Event)`);
    `ConnectedOverlayScrollHandler` registers its listener as a NATIVE scroll
    listener — the event param is always an `Event`.
- Gates: diatonicvue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  same 3 known OrderList/PickList) · apidoc parity 21 paths (4 new
  `.contextmenu.*`/`.tieredmenu.*` + 4 from 1.1a `.menu.*` + 13 spike
  `.treeselect.*` — all intended type-string changes), 0 ADDED / 0 REMOVED /
  0 LOST · lint 0E/866W · ratchet −201.
- Calibration findings (apply to 1.1c–d and beyond):
  11. **`vue/define-macros-order` requires macros to be CONSECUTIVE
      statements** — a local `interface` between `defineOptions` and
      `defineProps` errors ("should be placed at the top"): the rule's
      top-scan skips type declarations, but its adjacency check
      (`program.body[firstStatementIndex + index]`) does not. Put local type
      definitions ABOVE `defineOptions`. (No repo precedent existed — 1.1b
      introduced the first local interfaces in `.vue` files.)
  12. **`style/arrow-parens` (as-needed + requireForBlockBody)**: dropping an
      `: any` annotation from a single-arg callback turns `(p) => …` into an
      ERROR — drop the parens too (`p => …`; Menu.vue:252 precedent).
      `eslint --fix` repairs both error classes mechanically; re-run vue-tsc
      after `--fix` (it is syntax-only, but verify).
  13. **`Record<string, any>` ACCEPTS arrays** (probe-verified: `const r:
      Record<string, any> = arr` compiles; `Record<string, unknown>` does
      NOT — missing index signature). Sub's bare-Object `activeItemPath` prop
      therefore binds a local `ProcessedItem[]` cleanly with no runtime-prop
      change.
  14. **`Event.relatedTarget` is not on the base `Event`** (it lives on
      `FocusEvent`/`MouseEvent`) — when the public contract says `Event` but
      the original reads `relatedTarget`, cast `(event as MouseEvent)` at the
      read site.
- Commit: `b60e92882` `types(any-eradication): batch 1.1b — contextmenu +
      tieredmenu (+ Sub clones)`

### Batch 1.1c — menubar + megamenu (phase 1)

- Targets: `menubar/Menubar.vue` (76 tokens), `menubar/MenubarSub.vue` (24),
  `megamenu/MegaMenu.vue` (72), `megamenu/MegaMenuSub.vue` (22),
  `menubar/Menubar.ts` (8), `megamenu/MegaMenu.ts` (8). Total 210 tokens.
- Settled strategy (recon + probe-verified):
  1. Processed-item types stay LOCAL per file (1.1b convention).
     `MenubarProcessedItem` mirrors 1.1b shape; `MegaMenuProcessedItem` adds
     `columnIndex: number` and polymorphic
     `items: MegaMenuProcessedItem[] | MegaMenuProcessedItem[][]`
     (level-0 items with children are COLUMNS of arrays).
  2. MegaMenu `createProcessedItems(items, level = 0, parent: Record<string,
     never> | MPI = {}, parentKey = '', columnIndex?: number)`; column
     recursion casts `_items as MenuItem[]` (the shared `MenuItem.items`
     interface lies: runtime level-0 children are `MenuItem[][]` — probeC
     verified one assertion compiles).
  3. `visibleItems` column-flatten reduce: script-side cast
     `(processedItem.items as MPI[][]).reduce(...)` (union-of-arrays reduce
     fails otherwise); nested reads cast `(submenu.items as MPI[])`.
  4. Template `:key` IS type-checked (probeA): `v-for` casts work in
     templates (`v-for="col of (pi.items as MI[][])"` compiles), but a
     `getItemKey(col)` call with `col: MI[]` errors — wrap `getItemKey(col
     as MI)`.
  5. Dead `const target: any = null` → `const target = null as HTMLElement |
     null` (assertion-init; TS 6 narrows `const x: T = null` to `never` and
     `target.contains` fails — TS2339). Reads stay verbatim.
  6. `activeItem: ref<MPI | null>(null)`; MegaMenuSub `submenu` prop needs
     explicit `Object as PropType<MPI | null>` — passing `MPI | null` to a
     bare `type: Object` prop FAILS (TS2322; bare-Object infers
     `Record<string, any>` which excludes null). `activeItemPath` binds
     `MPI[]` (non-null array) — bare Object OK.
  7. `focusedItemInfo` must accommodate all three reassignment shapes:
     MegaMenu initial `{ index: -1, key: '', parentKey: '' }`; `show()` adds
     `level`; `onEscapeKey` reassigns WITHOUT `parentKey` → type
     `{ index: number, level?: number, key?: string, parentKey?: string }`
     (1.1c quirk-preservation decision: verbatim code + permissive type).
  8. Menubar: mirrors TieredMenu.vue 1.1b exactly (finding 22 mapping).
     `MenubarItemEvent` local payload type; `query: ref<MediaQueryList |
     null>`; `menubutton: ref<HTMLElement | null>`; `focus(menubutton.value!)`
     in `hide()`; template `:toggleCallback="(event: any) => …"` → `(event:
     Event)`.
  9. Track 2 in both `.ts` files: `attrs: any` → `Record<string, any>`,
     `<X>Context.item: any` → `MenuItem`. Flag (per generalized 1.1a entry):
     `instance: any`, `parent: any` (phase-3 PT), `[key: string]: any`
     PassThroughAttributes, `DesignToken<any>`,
     `label: string | ((...args: any) => string)` (matches MenuItem.d.ts:33),
     itemicon slot `class: any`.
- Commit: `e53a19dc6` `types(any-eradication): batch 1.1c — menubar + megamenu`
- Gates: diatonicvue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  same 3 known OrderList/PickList) · apidoc parity 0 ADDED / 0 REMOVED /
  0 LOST (4 new intended type-string paths) · lint 0E/866W · ratchet
  4644 → 4446 (−198) · dts:drift + ratchet green post-commit.
- Probe findings (round 2, vue-tsc verified — refine items 3/4/7 above):
  10. `isNotEmpty(value: any): boolean` is NOT a type guard → every
      field read inside an `isNotEmpty(x) && x.field` guard needs `x!`
      (e.g. `activeItem.value!.key`). `!` preserves the original's
      crash-or-proceed semantics verbatim.
  11. Template assertion casts between NON-UNION array types FAIL
      (TS2352: `MI[] as MI[][]`, `MI[] as MI` — neither overlaps).
      `processedItem.items as MI[][]` works only because `items` is a
      UNION (`MI[] | MI[][]` → member is legal). For the column `:key`,
      `getItemKey(col as MI)` fails (col: MI[]) → use double assertion
      `getItemKey(col as unknown as MI)` (probeD clean). The original
      passed the column ARRAY to getItemKey (`col.key` → undefined at
      runtime) — the double assertion preserves that verbatim.
  12. vue-tsc types `Array as PropType<X[]>` + `default: null` props as
      `X[]` (null absorbed) in templates — `v-for of items` and
      `props.items.filter` compile without null checks (ContextMenuSub
      precedent holds for MegaMenuSub).

### Batch 1.1c follow-up — ProcessedItem type deduplication (2026-12-15)

User ask: the four `<X>ProcessedItem` interfaces are byte-identical
duplicates across the parent/Sub `.vue` pairs (megamenu, menubar,
contextmenu, tieredmenu) — consolidate instead of keeping them local.

- Decision (user-picked): export each interface from the PARENT `.vue`'s
  regular `<script lang="ts">` block (module scope — Toast/Editor precedent);
  each Sub type-imports it: `import type { <X>ProcessedItem } from
  './<X>Parent.vue'` (external types sort before the sibling import —
  perfectionist). Rejected: export from the component `.ts` (each new export
  adds apidoc paths under `<ns>.interfaces.values` — 4 interfaces would break
  the 0-ADDED expectation, and these internal shapes would become documented
  public API); a shared internal `.ts` module (generate-dts treats every
  `.ts` under src/ as a public types module — needs a skip convention +
  unverified typedoc behavior). This SUPERSEDES the 1.1c "stay LOCAL per
  file" convention (strategy item 1 above).
- Mechanism (probe-verified with vue-tsc): both script blocks share module
  scope — a duplicate import across them is TS2300 (probeF); a `<script
  setup>` import IS visible inside the regular block (probeO); a Sub
  type-importing the parent's regular-block export, with the runtime cycle
  (parent runtime-imports the child), compiles clean (probe pair O).
- HAZARD (cost a full red cycle to root-cause): **NEVER put an import in a
  regular `<script>` block.** `import/first` (antfu config, ERROR severity)
  flags it on EVERY lint run ("Import in body of module; reorder to top"),
  and `eslint --fix`'s reorder — applied through vue-eslint-parser's
  virtual→real range mapping — rewrites the SFC catastrophically: it moves
  the [`</script>`, blank, `<script lang="ts">`, leading comment, import]
  segment up to right after the setup imports, truncating `<script setup>`
  to imports-only and dumping the ~825-line body into the regular block.
  Result: the template loses prop typing → 36 × TS2339 ("Property 'model'
  does not exist on ComponentPublicInstance<{}, …>"). Detection path:
  typecheck red → md5/structure bisect (single-file --fix repro) → ESLint
  API `lintText(fix: false)` surfaced the one `import/first` message behind
  the silent fix (lintText(fix: true) reports 0 messages post-fix-loop, so
  the dry-run JSON looked clean). Fix: keep the `MenuItem` import in
  `<script setup>` ONLY — the regular block references it via the shared
  scope, no import statement, rule never fires. Each parent's comment
  records this.
- Ratchet note: the counter is `/\bany\b/g` over comments/strings too — a
  comment reading "flags any import" added +4 to the diatonicvue count.
  Wording in counted sources must avoid the literal token.
- apidoc/dts: N/A by design — `.vue`-only change; typedoc and generate-dts
  both ignore `.vue` files (zero surface impact). Regenerated `.d.ts` came
  out byte-identical to HEAD.
- Gates: diatonicvue + showcase typecheck 0E · unit 3F/435P of 438 (baseline) ·
  lint 0E/866W · ratchet 4446 unchanged · apidoc skipped (.vue-only) ·
  dts:drift green post-commit.
- Commit: `582e5a195` `types(any-eradication): batch 1.1c follow-up — dedup
  ProcessedItem interfaces into parent .vue`

### Batch 1.1d — panelmenu (+ List/Sub), tabmenu (phase 1)

- Targets: `panelmenu/PanelMenu.vue` (32 tokens), `panelmenu/PanelMenuList.vue`
  (44), `panelmenu/PanelMenuSub.vue` (20), `tabmenu/TabMenu.vue` (23),
  `panelmenu/PanelMenu.ts` (11), `tabmenu/TabMenu.ts` (8). Total 138 tokens.
- Settled strategy:
  1. ProcessedItem dedup (1.1c-followup convention): `PanelMenuProcessedItem`
     exported from PanelMenuList.vue's plain `<script lang="ts">` block
     (ContextMenu-style hazard comment); PanelMenuSub.vue type-imports it.
     Shape = ContextMenuProcessedItem verbatim (no `columnIndex`; `items` is
     NOT polymorphic). PanelMenu.vue never touches the processed shape
     (focusedItem/search live in the List).
  2. `createProcessedItems(items, level = 0, parent: Record<string, never> |
     PanelMenuProcessedItem = {}, parentKey = '')` — ContextMenu pattern:
     literal WITHOUT `items` asserted `as PanelMenuProcessedItem`, then
     `newItem.items = createProcessedItems(item.items, level + 1, newItem,
     key)`.
  3. Falsy-normalization quirk preserved: original
     `findProcessedItemByItemKey` returns `false` when `items` is undefined
     and level > 0 (`items || (level === 0 && processedItems.value)`);
     signature is now `PanelMenuProcessedItem | null | undefined` with an
     appended `|| undefined` + NB comment — runtime unchanged.
  4. Vue 3.5.47 prop inference RESOLVED (extends 1.1c item 6): bare
     `type: Object` props resolve to `Record<string, any>` via
     `InferPropType`/`ExtractPropTypes`; member access like `.some`/
     `.closest` resolves via the index signature — no re-typing needed.
     Mirrored ContextMenuSub exactly: `templates`/`expandedKeys`/
     `activeItemPath` props stay bare.
  5. Local payload interfaces (1.1b convention) above `defineOptions`, one
     set per file: PanelMenuList.vue `PanelMenuSubItemToggleEvent` /
     `PanelMenuSubItemMouseMoveEvent` / `PanelMenuFocusChangeEvent`;
     PanelMenuSub.vue local `PanelMenuSubItemToggleEvent` (same shape);
     PanelMenu.vue `PanelMenuItemToggleEvent` + `PanelMenuHeaderFocusEvent`.
  6. PanelMenuList.vue: `searchValue: string | null = null` + `!` at the
     isItemMatched read (TieredMenu precedent — preserves the null init);
     `searchTimeout: ReturnType<typeof setTimeout> | null`;
     `focusedItem = ref<PanelMenuProcessedItem | null | undefined>(null)`
     - `!` at all isNotEmpty-guarded reads (1.1c probe finding 10:
     isNotEmpty is NOT a type guard); `onArrowLeftKey` parent assignment
     cast `(focusedItem.value!.parent as PanelMenuProcessedItem)` + NB
     comment (isNotEmpty({}) is false → empty-parent branch unreachable);
     `isElementInPanel(event: FocusEvent, element: EventTarget | null)` via
     `(event.currentTarget as Element).closest(...)`.
  7. PanelMenu.vue: `model` → `Array as PropType<MenuItem[]>`;
     `styleExposed`/`exposed` → `Record<string, unknown>`; DOM walkers
     `findNextHeader/findPrevHeader(panelElement: Element | null,
     selfCheck = false): HTMLElement | null` via `findSingle(panelElement!,
     ...) as HTMLElement | null` (1.1c Menubar precedent);
     `changeExpandedKeys` uses `item.key!` (MenuItem.key is
     `string | undefined`) + NB comment; `onHeaderClick`/`changeActiveItem`
     take `MouseEvent | KeyboardEvent` with
     `event.currentTarget as HTMLElement`.
  8. TabMenu.vue: `model` → `PropType<MenuItem[]>`; `exposed` →
     `Record<string, unknown>`; `disabled(item)` keeps the TabMenu-specific
     `item.disabled === true` check; `onItemClick(event: MouseEvent |
     KeyboardEvent, ...)` (template @click AND getMenuItemProps' onKeyDown);
     `onKeydownItem` casts `event.target as HTMLElement` for the navigateTo*
     quartet; `findNextItem/findPrevItem(item: HTMLElement): HTMLElement |
     null` recurse via `parentElement!.nextElementSibling` +
     `children[0] as HTMLElement`; `getMenuItemProps` handlers typed
     `($event: MouseEvent)` / `($event: KeyboardEvent)`; bare `ref()`
     `nav`/`inkbar` left untyped (`Ref<any>` — zero tokens; the
     `getOffset(...).left as number` casts stay load-bearing).
  9. QUIRK DECISION (only literal change of the batch): `setFocusToMenuitem`
     originally assigns the STRINGS `'-1'`/`'0'` to `tabIndex`; TS2322
     (`tabIndex: number`) forces a choice → numeric `-1`/`0` + NB comment:
     the WebIDL long conversion makes it runtime-identical, and the same
     file's `onTabKey`/`onMounted` already use numeric.
  10. Track 2 in both `.ts` files: `attrs: any` → `Record<string, any>`
      (token-neutral), `PanelMenuContext.item`/`TabMenuContext.item` →
      `MenuItem` (1.1b/1.1c sibling precedent), `PanelMenuPanelOpenEvent.item`
      → `MenuItem`, `PanelMenuExpandedKeys` index → `boolean` (surface-only —
      no `.vue` imports it; `changeExpandedKeys` only writes `true` /
      deletes). Flagged (per generalized entries): `instance: any`,
      `parent: any` (phase-3 PT), PTA `[key: string]: any`,
      `DesignToken<any>`, slot `label: string | ((...args: any) => string)`
      union, itemicon slot `class: any`.
- Gates: diatonicvue + showcase typecheck 0E · unit 3F/435P of 438 (baseline,
  same 3 known OrderList/PickList) · apidoc parity 7829 = 7829 paths, 0
  ADDED / 0 REMOVED / 0 LOST · lint 0E/866W · ratchet 4446 → 4319 (−127 =
  −119 `.vue` · −4 `.ts` · −4 `.d.ts`) · dts:drift + ratchet green
  post-commit. Process note: measure the ratchet AFTER `generate:dts` —
  the first read (4323) predated the two regenerated `.d.ts` files.
- Commit: `08c753f02` `types(any-eradication): batch 1.1d — panelmenu + tabmenu`

### Batch 1.2a — Select (phase 1, selection family sub-batch) — COMPLETE

- Targets: `select/Select.vue` (Track 1, 96 `any` tokens), `select/Select.ts`
  (Track 2, 39 `\bany\b` tokens). Select is the FIRST polymorphic-model
  component of the campaign (no concrete domain type like TreeNode exists).
- Probe cycle results (vue-tsc, reverted before edits):
  1. `props.options` (bare `Array` prop) infers **`unknown[] | undefined`**
     — NOT `any` (earlier session note was wrong; the summary's "flatOptions
     cast pending probe" resolves: cast at the call site IS needed).
  2. `optionLabel`/`optionValue`/`optionDisabled`/`optionGroupLabel`/
     `optionGroupChildren` (`[String, Function]`) infer
     **`string | Function | undefined`**.
  3. `dataKey: null` prop infers **`any`** (`InferPropType<null>` → any) —
     `equalityKey.value` passes to `equals(obj1: any, obj2: any, field?:
     string)` with NO cast needed (the planned `as string` fallback is
     dead).
  4. InputText fall-through listeners ARE type-checked by vue-tsc as the
     native element's listener types: `@keydown` → `(payload: KeyboardEvent)
     => void`, `@input` → `(payload: InputEvent) => void`. `@blur` (no-param
     handler) trivially fine. Native `<input>`/`<span>`/`<li>` listeners
     inside Select are NOT checked (calibration finding 8 — `ptm(): any`
     v-bind taint), so their handler param types are judgment + internal
     consistency only.
  5. CORRECTED (was: "resolves via exports to Select.vue — showcase
     typecheck checks the SFC's inferred types, Track-2 cannot break the
     showcase gate"): TS resolves `diatonicvue/select` via the .nuxt tsconfig
     paths mapping (`diatonicvue/*` → `packages/diatonicvue/src/*`) to the
     component dir's package.json `"types"` field → `Select.d.ts`. The
     generated d.ts (GlobalComponents augmentation + DefineComponent types)
     IS the showcase type contract (node_modules/diatonicvue symlinks to
     packages/diatonicvue); the exports map (`"./select": Select.vue`) governs
     runtime bundling (Vite), not TS. Track-2 d.ts changes are gated by the
     showcase typecheck (green — no demo consumes the narrowed slot scopes
     in a type-breaking way) and by apidoc (built from d.ts).
- Track-1 judgment calls:
  - Local `type SelectOption = Record<string, unknown>` above `defineOptions`
    (finding 11; TieredMenu L17/ContextMenu L15 precedent) covering the
    `{optionGroup, group, index}` group wrappers flatOptions pushes + the
    scalar degenerate case (scalars ride `props.options`'s `unknown[]`
    inference — doc comment records this).
  - Option accessors/finders/validators take `SelectOption`; return types
    LEFT INFERRED where `resolveFieldData` (untyped JS boundary) is in the
    expression — `any | T` collapses to `any`, so downstream call sites
    (label `.length`, isOptionExactMatched `?.toLocaleLowerCase`) compile
    verbatim with zero source tokens and zero behavior change. Explicit
    return annotations would force casts at read sites; inference is the
    evidence-honest choice (the boundary is phase-3 core).
  - `visibleOptions` → `computed<SelectOption[]>` — forces every branch
    SelectOption-compatible and gives downstream element type SelectOption;
    `props.options` casts at the two entry points (`as SelectOption[] |
    undefined` / `as SelectOption[]`) are comparability-legal (SelectOption
    → unknown).
  - Handler map (probe-adjusted): FocusEvent onFocus/onBlur/onFirstHiddenFocus/
    onLastHiddenFocus · KeyboardEvent all key handlers incl. onFilterKeyDown/
    onOverlayKeyDown · MouseEvent onContainerClick/onOverlayClick · Event
    onClearClick (public clearicon slot contract `clearCallback: (event:
    Event) => void` + dynamic `<component>` binding) · Event onOptionMouseMove/
    onEditableInput/onFilterChange/searchOptions/changeFocusedOptionIndex
    (probe: InputText `@input` payload InputEvent is assignable to an Event
    param — contravariance; `(event.target as HTMLInputElement)` casts per
    InputText.vue L68 precedent) · `Event | null` onOptionSelect
    (autoUpdateModel passes null) · `unknown` updateModel value (flagged last
    resort — polymorphic model; `writeValue(value: any, event?: any)`
    accepts it).
  - Refs: focusInput/hidden-focusables `ref<HTMLElement | null>` ·
    filterInput `ref<{ $el: HTMLElement } | null>` (string ref on InputText;
    L958 unguarded → `filterInput.value!.$el`) · overlay/list
    `HTMLElement | null` · virtualScroller
    `{ scrollToIndex: (index: number) => void } | null` (L722
    `virtualScroller!.scrollToIndex(0)` — unguarded at runtime today, `!`
    keeps behavior identical; L1237 stays guarded) · searchTimeout
    `ReturnType<typeof setTimeout> | null` · searchValue `string | null`
    (+ `searchValue!` at the two isOptionExactMatched/StartsWith read sites,
    guarded by isNotEmpty in searchOptions) · filterValue `ref<string |
    null>(null)` · queryOrientation `ref<MediaQueryList | null>` (bind
    narrows via assignment; unbind `queryOrientation.value!` — 1.1b
    precedent) · styleExposed `Record<string, unknown>`.
  - Ref callbacks (finding 7): overlayRef/listRef/virtualScrollerRef params
    `Element | ComponentPublicInstance | null` + internal casts;
    `ComponentPublicInstance` added to the vue type import.
  - Transition hooks `Element` (finding 4) + `as HTMLElement` casts for
    ZIndex.set/clear + addStyle + `(el as HTMLElement).style.pointerEvents`
    in onLeave; `el.setAttribute` needs no cast.
  - onContainerClick: hoist `const target = event.target as HTMLElement`
    (TreeSelect L359-367 precedent) + `overlay.contains(target)`.
  - onHomeKey/onEndKey: `event.currentTarget as HTMLInputElement` +
    `(event.target as HTMLInputElement)` casts for setSelectionRange/
    selectionStart/value.
  - getOptionIndex(index: number, fn: (index: number) => { index: number })
    structural (VirtualScrollerItemOptions satisfies); getPTItemOptions
    itemOptions likewise.
  - flatOptions(options: SelectOption[] | undefined): SelectOption[] with
    `[] as SelectOption[]` reduce seed + `(o: SelectOption)` — hmm, pending
    vue-tsc: the children forEach is over resolveFieldData's `any`, so the
    annotation may be droppable (contextual any); iterate empirically.
  - Closure lets: outsideClickListener `((event: Event) => void) | null` ·
    scrollHandler `ConnectedOverlayScrollHandler | null` ·
    resizeListener/labelClickListener/matchMediaOrientationListener
    `(() => void) | null` · composedPath `includes(container.value as
    HTMLElement)` (DatePicker L1322 precedent; overlay narrows via `overlay
    &&`).
- Track-2 outcome (Select.ts): 39 → 23 `\bany\b` lines = 20 KEEP+flag +
  3 prose (L515/525/530 doc comments — not code). Narrowings applied,
  each probe-verified: SelectChangeEvent.value→unknown ·
  SelectFilterEvent.value→string · SelectContext.option→unknown · props
  modelValue/defaultValue→unknown + options→unknown[] · header/footer slot
  value→unknown + options→unknown[] · loader options→unknown[] · content
  items→unknown[] · emits update:modelValue/value-change→unknown.
- KEEP+flag additions this batch:
  - content slot scope `value`/`option`/`optiongroup` (L588/630/648):
    demos do field access + method calls on the scope, and DataTable demos
    (StatefulDoc, BasicFilterDoc, AdvancedFilterDoc, CustomersDoc,
    RowEditDoc, tailwind samples) pass `slotProps.option` into
    `getSeverity(string)` — `unknown` breaks the showcase typecheck
    (gate-enforced). `Record<string, unknown>` inferred to break too
    (not probed).
  - content slot `contentRef` (L679): narrowing to
    `(el: Element | ComponentPublicInstance | null)` renders as
    `(el: undefined) => void` in apidoc — build-apidoc.mjs (~L477-490)
    takes `type.name` on unions (→ undefined) and drops `[]` on arrays.
    Pre-existing builder defect (baseline already carries 1
    `: undefined)` param hit); repairing it repo-wide would churn every
    component's rendering — out of campaign scope. User decision: revert
    to `any` + flag; builder repair = separate task.
- apidoc builder findings (record): (1) the union-rendering defect above;
  (2) `…Slots.methods` is a LIST of `{name, parameters, returnType,
  description}` — navigate by `name`, not by key.
- Gate loop: diatonicvue typecheck 0E · showcase typecheck 0E · unit
  3F/435P of 438 (failures = OrderList "should change order" + PickList
  ×2, known/unrelated — exact campaign baseline) · apidoc semantic diff
  vs pristine baseline: 44 changed paths (12 select — all intended, incl.
  the content slot `items` path · 32 verified carryovers: treeselect 13,
  panelmenu 5, menu 4, tieredmenu 2, tabmenu 2, menubar 2, megamenu 2,
  contextmenu 2), 0 ADDED/REMOVED/LOST · ratchet diatonicvue 4319 → 4195
  (−124) · lint 0E/866W.
- Lint notes: the temporary Menu template-ref probe spec (untracked, from
  the templateRef investigation) was deleted pre-commit — its 17 style
  errors and 2 passing tests are not part of this batch; unit is back to
  the exact 438 baseline. 9 `style/arrow-parens` errors in Select.vue
  (single-param `(option) =>` in filter/findIndex callbacks) fixed by
  dropping the parens; purely syntactic, no runtime change.
- Commit: `c19118bb7` `types(any-eradication): batch 1.2a — select`

### Component-ref exposure fix + showcase template-ref conversion (2026-12-15)

- Trigger: user reported `menu.value.toggle(event)` doing nothing in
  PopupDoc.vue and asked for the showcase docs' component refs to be
  template refs (`useTemplateRef`).
- Root cause (probe-verified; probe spec deleted after recording): NOT
  the ref declaration style — `ref<any>(null)` and `useTemplateRef`
  receive the same `getComponentPublicInstance()` value. `<script setup>`
  components are closed by default; `useBaseComponent` assigns
  `instance.exposed = hostInstance` (facade Proxy), but the `exposed:`
  option channel was EMPTY in Menu/Popover (ContextMenu carried only
  `queryMatches`), so `toggle/show/hide` — declared in MenuMethods/
  ContextMenuMethods/PopoverMethods (d.ts `DefineComponent<…, M>`) —
  were unreachable from production refs. The type contract looked right
  because showcase typecheck resolves `diatonicvue/x` via the .nuxt tsconfig
  paths → component dir package.json `types` → d.ts, the demos used
  `ref<any>` (unchecked), and specs passed because VTU `wrapper.vm`
  reaches setupState through a different path than production refs.
  TieredMenu/DataTable/VirtualScroller were already wired (their docs
  work) — the working model.
- Package fix (TieredMenu precedent): `exposed` channels — Menu.vue
  {toggle, show, hide} · ContextMenu.vue {queryMatches, toggle, show,
  hide} · Popover.vue {toggle, show, hide, alignOverlay}; the now-stale
  `no-unused-vars` disables on the three `toggle`s removed. No d.ts/apidoc
  impact (the generator does not read `exposed`).
- VTU interaction (why ContextMenu had deliberately omitted show/hide):
  `createVMProxy` get reads `$.exposed` BEFORE setupState while set
  writes setupState → `vi.spyOn(wrapper.vm, 'show')` would be shadowed.
  Retargeted both spies to `vi.spyOn(wrapper.vm.$.exposed, …)` — verified
  viable in vitest 5.1.2 (the has-trap satisfies spyOn's assert;
  defineProperty falls through to the proxy target, which the facade get
  reads first). Production surface over test harness.
- Regression test: Menu.spec.js "should expose the public methods through
  the component ref" — host renders `<Menu ref>` via h(); asserts
  toggle/show/hide are functions on the ref (probe recorded `undefined`
  pre-fix). Popover.spec's `wrapper.vm.toggle` now exercises the exposed
  channel too (same function object via the facade).
- Showcase conversion (17 files: `ref<any>(null)` →
  `useTemplateRef<InstanceType<typeof X>>('name')` + `?.` call sites +
  `import type X from 'diatonicvue/x'`, type-import-first convention):
  Menu ×3 (menu/PopupDoc, inputgroup/ButtonDoc, panel/TemplateDoc) ·
  ContextMenu ×7 (contextmenu/{BasicDoc,TemplateDoc,CommandDoc,RouterDoc,
  pt/PTViewer}, datatable/ContextMenuDoc, treetable/ContextMenuDoc) ·
  Popover ×4 (popover/{BasicDoc,SelectDataDoc,DataTableDoc,pt/PTViewer})
  · already-working ×3 (tieredmenu/PopupDoc, datatable/ExportDoc,
  datatable/samples/ProductsDoc → exportCSV). The displayed code-sample
  strings are upstream doc content — left alone; data refs (products,
  selectedUser, …) are not component refs — excluded.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit 3F/436P of
  439 (baseline + the regression test) · lint 0E/866W · ratchet 4195
  unchanged.
- Commits: `7268df29c` `fix(diatonicvue): expose Menu/ContextMenu/Popover
  public methods on the component ref` · `84bf01947`
  `docs(showcase): convert component refs to typed template refs`

### Batch 1.2b — MultiSelect (phase 1, selection family sub-batch) — COMPLETE

- Targets: `multiselect/MultiSelect.vue` (Track 1, 118 `any` tokens → 0),
  `multiselect/MultiSelect.ts` (Track 2, 45 `\bany\b` tokens / 43 lines →
  20 tokens / 18 lines = 15 KEEP+flag code + 3 prose). Same polymorphic
  model shape as Select — calibration mapped 1:1 from the 1.2a final typed
  state, no new probe cycle (all boundaries proven there: `unknown[]`
  options inference, `resolveFieldData` any boundary, InputText listener
  typing, d.ts-is-the-showcase-contract resolution).
- Track-1 judgment calls:
  - Local `type MultiSelectOption = Record<string, unknown>` above
    `defineOptions` (Select L38 mirror; finding 11) + `ComponentPublicInstance`
    added to the vue type import for the ref callbacks.
  - Handler map mirrors Select: FocusEvent onFocus/onBlur · KeyboardEvent
    onKeyDown + every key handler + onFilterKeyDown/onOverlayKeyDown ·
    MouseEvent onContainerClick/onOverlayClick · Event onClearClick/
    onOptionSelect/onOptionMouseMove/onOptionSelectRange/onToggleAll/
    removeOption/searchOptions/changeFocusedOptionIndex · InputEvent
    onFilterChange · `Event | null` updateModel (array-form `defineEmits`
    leaves payloads unchecked, so the explicit union is the contract).
  - onContainerClick: `const target = event.target as HTMLElement` + NB
    comment (Select precedent — runtime contract is an element click).
  - onHomeKey/onEndKey: `event.currentTarget as HTMLInputElement` +
    `(event.target as HTMLInputElement).selectionStart` (Select L869/872
    mirror; `selectionStart` lives on HTMLInputElement, not EventTarget).
  - onFirstHiddenFocus/onLastHiddenFocus: FocusEvent (`relatedTarget` —
    finding 14) + `overlay!` + `focus(focusableEl as HTMLElement)`.
  - isOutsideClicked: `const target = event.target as HTMLElement`
    (TreeSelect L626-629 precedent — TreeSelect is fully typed, 0 tokens).
  - hasFocusableElements: `getFocusableElements(overlay!, ...)` (Select
    L1133 mirror). onTabKey: `focus((shift ? last : first)!)` (Select
    L950 mirror). `focus(focusInput.value!)` ×3 (Select L514/526/1095).
  - Overlay transition hooks `el: Element` → `el as HTMLElement`
    (finding 4). alignOverlay: `overlay!` + `container.value!` (Select
    precedent). onFilterChange: `virtualScroller!.scrollToIndex(0)`.
    scrollInView: `findSingle(list!, ...)` (Select precedent).
  - getOptionIndex: `const itemIndex = index as number` coercion (Select
    mirror — the MultiSelect body lacked it).
  - `label` computed: `let label: string | undefined` — CFA-clean under
    strict (typecheck-verified; the `+= ', '` branches only run after an
    assignment).
  - visibleOptions → `computed<MultiSelectOption[]>` + `props.options`
    casts at both entry points (visibleOptions + getLabelByValue);
    flatOptions → `reduce<MultiSelectOption[]>` + `[] as
    MultiSelectOption[]` seed; `matchedOption as MultiSelectOption` after
    the find (no-undefined guard is the existing runtime contract).
  - Lambdas: `(option: any) => pred(option)` → parens-dropped single-param
    (arrow-parens; 15 replacements across every/filter/map) + template
    chip lambdas `(event: any) => removeOption(event, item)` →
    `(event: Event)` ×2 (Chip emits are array-form — `$event` loose).
  - d_value filter callbacks `(val: unknown)` (polymorphic model).
- Track-2 outcome (MultiSelect.ts): 16 surface narrowings —
  ChangeEvent.value→unknown · props modelValue/defaultValue→unknown +
  options→unknown[] + panelStyle/overlayStyle→`object | undefined | null`
  - panelClass/overlayClass→`string | object | undefined | null` · chip
  slot value→unknown + removeCallback item→unknown · header/footer value→
  unknown + options→unknown[] · content items→unknown[] · loader options→
  unknown[] · removetokenicon/chipicon item→unknown + removeCallback item→
  unknown · emits update:modelValue/value-change→unknown. Plus 3 JSDoc
  `{any}`→`{unknown}` type refs inside the narrowed scopes.
- KEEP+flag (this batch, all architectural / 1.2a precedent): instance/
  attrs/parent (L31/47/51) · PassThroughAttributes `[key: string]: any`
  (L262) · 5 option-field callbacks optionLabel/optionValue/optionDisabled/
  optionGroupLabel/optionGroupChildren (L338-354 — resolveFieldData
  boundary, identical to Select) · value slot scope (L616 — Select sibling
  precedent, demos read fields) · option/optiongroup slot scopes (L674/692)
  · formControl `Record<string, any>` (L582) · dt `DesignToken<any>`
  (L586) · content slot contentRef `(el: any) => void` (L723 — builder
  union-rendering defect, same flag as Select; builder repair = separate
  task).
- apidoc: 17 multiselect paths changed vs pristine baseline — all intended
  narrowings (ChangeEvent 1 · emits 2 · props 7 · slot scopes 7:
  chip/chipicon/content/footer/header/loader/removetokenicon), 0
  ADDED/REMOVED/LOST. Total 61 = 44 carryovers (12 select + 32 prior-batch)
  - 17 multiselect. NOTE: apidoc is built from the GENERATED d.ts, so
  `generate:dts` must run before the parity diff for Track-2 changes to
  appear (this batch initially showed 0 multiselect paths pre-regen).
- Incident (working-tree SFC corruption): `menu/Menu.vue` +
  `doc/menu/PopupDoc.vue` found dirty with multi-line `<script>` tags +
  squashed braces — eslint --fix SFC-corruption residue (known hazard) from
  a pre-session run. Both files' templateRef work was already committed
  (`7268df29c`/`84bf01947`), so restored to HEAD; lint back to 0E/866W.
  No source impact; never `eslint --fix` SFCs.
- Gate loop: diatonicvue typecheck 0E · showcase typecheck 0E · unit 3F/436P
  of 439 (exact baseline; MultiSelect spec 19/19) · lint 0E/866W · ratchet
  diatonicvue 4195 → 4052 (−143 tokens = 163 → 20 in the two files) · apidoc
  parity 0 lost · generate:dts diff = exactly the 16 narrowings.
- Commit: `3bcaef9b0` `types(any-eradication): batch 1.2b — multiselect`

### Batch 1.2c — Listbox (phase 1, selection family sub-batch) — COMPLETE

- Targets: `listbox/Listbox.vue` (Track 1, 95 `any` tokens → 0),
  `listbox/Listbox.ts` (Track 2, 36 `\bany\b` tokens / 33 lines → 22 tokens
  / 20 lines = 17 KEEP+flag code + 3 prose). Same polymorphic model shape as
  Select/MultiSelect — calibration mapped 1:1 from the 1.2a/1.2b final typed
  state; Listbox-specific items resolved by evidence (template bindings,
  `autoUpdateModel`'s null-event path, jsdom-verified tabIndex semantics).
- Track-1 judgment calls:
  - Local `type ListboxOption = Record<string, unknown>` above
    `defineOptions` (MultiSelect mirror; finding 11) + JSDoc recording the
    runtime shape: object options read back through the untyped
    `resolveFieldData` boundary, scalar options ride `props.options`
    `unknown[]` inference (getOptionLabel's typeof guard acknowledges them),
    `optionsListGroup` pushes group wrappers `{ optionGroup, group: true }`.
  - onOptionSelect/Single: `MouseEvent | KeyboardEvent | null` —
    `autoUpdateModel` passes `null` (gated on `!props.multiple`, so the
    multi branch takes `event!` with an NB comment); Single keeps
    `let value: unknown = null` (scalar model; `d_value` is any-typed so the
    bare assignment passes strict — typecheck-proven).
  - onOptionSelectMultiple: `MouseEvent | KeyboardEvent` +
    `let value: unknown[] = null!` — dead null initializer (every branch
    assigns an array before updateModel reads; the spread read requires the
    array type; NB comment).
  - onOptionSelectRange `Event` · DblClick/MouseDown/MouseMove `MouseEvent`
    (template `@click`/`@mousedown`/`@dblclick` bindings).
  - Focus family: onLastHiddenFocus/onFocusout/onListFocus/onListBlur
    `FocusEvent` (`relatedTarget` — finding 14); onFocusout
    `contains(event.relatedTarget as Node | null)` (TreeSelect L626-629
    Node-boundary precedent); sentinel refs `ref<HTMLElement | null>` + `!`
    at unguarded reads.
  - **tabIndex = undefined preservation**: lib.dom types
    `HTMLElement.tabIndex: number`; jsdom 31 verified `el.tabIndex =
    undefined` sets tabindex="0" (WebIDL reflection — NOT attribute
    removal; `removeAttribute` would change behavior: attr→null vs "0").
    Assignments preserved verbatim via `undefined as unknown as number`
    (ternary site wraps the branch) + NB comment; no precedent in converted
    siblings — Listbox establishes the pattern.
  - onFilterChange `InputEvent` + `(event.target as HTMLInputElement).value`
    (v-model writes a string; the cast records the input-element contract);
    key handlers KeyboardEvent; onHomeKey/onEndKey
    `event.currentTarget as HTMLInputElement` +
    `(event.target as HTMLInputElement).selectionStart` (Select mirror).
  - searchOptions `(event: KeyboardEvent, char: string)`;
    listRef/virtualScrollerRef mirror MultiSelect (`Element |
    ComponentPublicInstance | null` + casts; virtualScroller typed
    `{ scrollToIndex: (index: number) => void } | null`); scrollInView
    `findSingle(list!, ...)`.
  - optionsListFlat/optionsListGroup → `computed<ListboxOption[]>`;
    optionsListGroup entry cast `((props.options || []) as ListboxOption[])`
    (unknown[] forEach boundary); optionsListFlat fallback
    `(props.options as ListboxOption[]) || []`.
  - getOptionIndex `(index: string | number, fn: (index: number) => { index:
    number })` + `const itemIndex = index as number` (MultiSelect mirror).
  - Lambdas: 17 option callbacks de-annotated (inferred from the
    `ListboxOption[]` arrays; arrow-parens); styleExposed
    `Record<string, unknown>`; filterValue `ref<string | null>(null)`
    (MultiSelect precedent); searchTimeout
    `ReturnType<typeof setTimeout> | null`; list `HTMLElement | null`.
  - isEquals `(value1: unknown, value2: unknown)`; d_value callbacks
    `(value: unknown)`/`(val: unknown)` (polymorphic model).
- Track-2 outcome (Listbox.ts): 14 surface narrowings — ChangeEvent.value→
  unknown · OptionDblClickEvent.value→unknown · FilterEvent.filterValue→
  unknown[] · props modelValue/defaultValue→unknown + options→unknown[] ·
  header/footer value→unknown + options→unknown[] · content items→unknown[]
  · loader options→unknown[] · emits update:modelValue/value-change→unknown.
  No `{any}` JSDoc type refs in Listbox.ts (unlike MultiSelect's 3).
- KEEP+flag (this batch, all architectural / 1.2a+1.2b precedent): PT
  generics `T = any` ×3 (L19/24/122) · instance (L28) · attrs (L44) ·
  PassThroughAttributes `[key: string]: any` (L210) · 5 option-field
  callbacks optionLabel/optionValue/optionDisabled/optionGroupLabel/
  optionGroupChildren (L281-297 — resolveFieldData boundary, identical to
  Select) · formControl `Record<string, any>` (L438) · dt `DesignToken<any>`
  (L442) · option/optiongroup slot scopes (L500/518 — demo evidence:
  TemplateDoc/GroupDoc/pt/PTViewer read fields off slotProps) · contentRef
  `(el: any) => void` (L549 — builder defect, same flag as Select/
  MultiSelect; builder repair = separate task) · filtericon `class: any`
  (L575 — Select L716/726/736 precedent) · 3 prose lines (L390/400/405 —
  "any results"/"any option" in JSDoc text, not types). NOTE: Listbox has
  NO value slot (unlike Select/MultiSelect) and `parent: T` carries no
  `any` token.
- apidoc: 12 listbox paths changed vs pristine baseline — all intended
  narrowings (ChangeEvent 1 · emits 2 · props 3 · slot scopes 4:
  content/footer/header/loader), 0 ADDED/REMOVED/LOST. Total 73 = 61
  carryovers (44 prior + 17 multiselect) + 12 listbox.
- Incident (SFC corruption RECURRENCE): `menu/Menu.vue` found dirty
  mid-gate with the same eslint --fix corruption signature as the 1.2b
  incident (multi-line `<script>` tag + squashed braces, 80+/23− pure
  formatting diff, mtime 20:06 — between the prior restore and this batch's
  gate). HEAD canonical (templateRef work already committed) → restored;
  lint back to 0E/866W. `pnpm lint` is `eslint .` (no --fix), so the
  linter itself is not the culprit; cause unidentified — watch for
  recurrence. PopupDoc.vue clean this time.
- Ratchet accounting correction: 4052 → 3904 (−148) = Listbox −120 (vue
  95→0 · ts 36→22 · d.ts 36→22) + 25 correction of the 1.2b baseline gap.
  The 1.2b record's math ("163 → 20 in the two files") counted only the
  source files and missed the regenerated MultiSelect.d.ts (45→20 = −25);
  the committed tree at 1.2b was actually 4027 (verified: trees at 1.1d/
  1.2a match their baselines exactly, 1.2b does not). Lesson: ratchet
  measurement must run strictly AFTER generate:dts and count the whole
  tree, never per-file source deltas.
- Gate loop: diatonicvue typecheck 0E · showcase typecheck 0E · unit 3F/436P
  of 439 (exact baseline; failures = known OrderList+PickList×2; Listbox
  spec green) · lint 0E/866W (after Menu.vue restore) · apidoc parity 0
  lost · generate:dts diff = exactly the 14 narrowings · ratchet 4052 →
  3904.
- Commit: `a0bff8cf0` `types(any-eradication): batch 1.2c — listbox`

### templateRef follow-up (user-reported 2026-12-15 — RESOLVED)

- Report: clicking Menu in the showcase PopupDoc threw `TypeError:
  a.value.toggle is not a function`; hypothesis on the table: the refactor
  left dead `const expose =` variables instead of `defineExpose`. Both
  disproved with evidence: no dead expose variable anywhere in packages
  (grep `\b(const|let|var) expose\b`); Menu.vue never had defineExpose/expose
  in its entire git history (`git log -S`). The `const exposed` object is
  live — it is passed to useBaseComponent → `instance.exposed = hostInstance`
  (core, `848505ab0`), which is runtime-equivalent to defineExpose: Vue's
  setRef → getComponentPublicInstance reads `instance.exposed` and wraps it
  in the exposeProxy. defineExpose is one way to set that field; the channel
  is the same field.
- Root cause: stale preview bundle. `.output` was built 13:33, six hours
  before the wiring commit `7268df29c` (19:41). Pre-fix Menu.vue called
  `useBaseComponent(props, { style })` with no exposed channel → the ref
  resolved to an empty exposeProxy → `.toggle` undefined — exactly the
  reported error shape (value truthy, toggle not a function). The specs
  (9/9 incl. the real `h(Menu, { ref })` regression from `7268df29c`) were
  green against source the whole time; the served artifact was stale.
- Fix: rebuilt showcase (`pnpm --filter showcase build`, 26.6s) + restarted
  preview (HTTP 200). New bundle verified to carry the wiring: Menu
  `exposed:{toggle,show,hide}` (DxstLRUL.js) · ContextMenu
  `exposed:{queryMatches,toggle,show,hide}` (ClZ-IPqj.js) · Popover
  `exposed:{toggle,show,hide,alignOverlay}` (D09y0nwu.js). User confirmed
  working after rebuild.
- Lesson: runtime verification of package changes requires rebuilding the
  showcase (`pnpm --filter showcase build`) + browser hard refresh — the
  preview server serves `.output` verbatim. The `84bf01947` showcase
  conversions were correct; only the served artifact predated the fix.

### Batch 1.2d — CascadeSelect (phase 1, selection family sub-batch) — COMPLETE

- Targets: `cascadeselect/CascadeSelect.vue` (Track 1, 71 `any` tokens /
  65 lines → 0), `cascadeselect/CascadeSelect.ts` (Track 2, 30 tokens / 28
  lines → 19 tokens / 17 lines, all KEEP+flag). The `.vue` is standalone
  (runtime defineProps; no type imports from CascadeSelect.ts), so every
  local type is defined in the SFC above `defineOptions` (finding 11).
- Track-1 local types:
  - `type CascadeSelectOption = Record<string, unknown>` (sibling XOption
    precedent) for option-callback params + the options prop boundary.
  - `interface ProcessedOption` (option/index/level/key/parent/parentKey/
    children + optional selected) — the nested option-path node shape
    threaded through activeOptionPath/visibleOptions and Sub's events;
    `children` is assigned post-literal → `as ProcessedOption` cast in
    createProcessedOptions (NB comment).
  - `interface FocusedOptionInfo { index; level?; parentKey }` — level
    optional because the runtime omits it at the ArrowLeft/ArrowRight
    focused resets (quirk preserved, not fixed; level is never read back).
  - `interface OptionChangeEvent { originalEvent?; processedOption; type?;
    isFocus?; isHide?; preventSelection? }` — mirrors Sub's array-form
    emit payloads (untyped `defineEmits`) + the synthetic hover/search
    objects (`{ ...event, type: 'hover' }`, `{ originalEvent, processedOption }`).
- Track-1 judgment calls:
  - `searchValue: string = null!` (1.2c dead-null-init pattern; NB comment
    — isOptionMatched only runs via searchOptions, which assigns a string
    first) + `list: Element | null = null` dead read kept verbatim with a
    `findSingle(list as Element, …)` cast at the single call site.
  - Sub event chain: onOptionClick/onOptionChange/onOptionMouseEnter/
    onOptionMouseMove take OptionChangeEvent; the two destructure sites
    feeding the change emit use `originalEvent!` (CascadeSelectChangeEvent
    .originalEvent: Event is required; runtime always carries a real event
    there — Sub's emits always include originalEvent).
  - changeFocusedOptionIndex `(event: Event | OptionChangeEvent, …)`: the
    hover path (onOptionMouseMove) forwards Sub's payload object, which
    lands nested as `originalEvent` at runtime (NB comment + `as Event`
    casts preserve the quirk; the public ChangeEvent.originalEvent: Event
    is therefore slightly imprecise on that path — noted, not fixed).
  - onOptionSelect/onOptionGroupSelect `(event: Event, processedOption:
    ProcessedOption, …)`; updateModel `(event: Event, value: unknown)` —
    MultiSelect mirror but `Event`, not `Event | null`: the CS chain
    carries undefined (OptionChangeEvent.originalEvent?), never null.
  - findOptionPathByValue `(value: unknown, options: ProcessedOption[] |
    undefined = undefined, level = 0): ProcessedOption[] | null |
    undefined`; both call sites assert with `!` (label computed + show()) —
    isNotEmpty is not a type guard (finding 10); runtime null/undefined
    returns preserved (label's isNotEmpty guard still runs).
  - DOM handlers typed per template binding: FocusEvent (focus/blur) ·
    KeyboardEvent (keydown family, 10 handlers) · MouseEvent (container/
    overlay click) · Event (clearicon — the slot declares `clearCallback:
    (event: Event) => void`). onContainerClick: `const target = event.target
    as HTMLElement` (MultiSelect isOutsideClicked pattern).
  - Transition hooks mirror Select/MultiSelect exactly: `el: Element` +
    `const element = el as HTMLElement` / `ZIndex.clear(el as HTMLElement)`;
    overlayRef `(el: Element | ComponentPublicInstance | null)` +
    `el as HTMLElement | null` (ComponentPublicInstance added to the type
    import). alignOverlay: `overlay!` ×3 — deliberately NO new
    `if (overlay)` guard (Select's else-branch has one; adding it would
    change runtime behavior on the null path).
  - bindOutsideClickListener: `const target = event.target as HTMLElement`
    inside the arrow (CS keeps the event.target read — Select's
    composedPath variant is a different runtime, not mirrored).
  - styleExposed `Record<string, unknown>` (sibling precedent) + state bag
    `reactive<Record<string, unknown>>` (refs-only bag, no local reads,
    sole write `state.d_value = base.d_value`; core option is `state?: any`).
  - getProccessedOptionLabel `(processedOption: ProcessedOption = {} as
    ProcessedOption)` — dead default kept verbatim (function is not
    exposed; the sole caller passes a real path node).
  - createProcessedOptions `(options: CascadeSelectOption[], level = 0,
    parent: ProcessedOption | Record<string, unknown> = {}, parentKey = '')`;
    computed boundary `((props.options || []) as CascadeSelectOption[])`
    (Listbox boundary-cast precedent; the prop is bare `Array` → unknown[]).
  - find-callbacks de-annotated: 4× isValidOption, 3× isOptionMatched,
    1× isValidSelectedOption (inferred from ProcessedOption[] arrays;
    arrow-parens, finding 12).
- Track-2 outcome (CascadeSelect.ts): 11 surface narrowings — ChangeEvent
  .value→unknown (GroupChangeEvent inherits) · State.activeOptionPath→
  Record<string, unknown>[] (revises the earlier KEEP+flag plan) · props
  modelValue/defaultValue→unknown + options→unknown[] · header/footer slot
  value/options→unknown/unknown[] · emits update:modelValue/value-change→
  unknown.
- KEEP+flag (all architectural, pre-flagged; 19 tokens / 17 lines):
  instance/attrs/parent (L26/38/42) · PassThroughAttributes `[key: string]:
  any` (L174) · context.option (L232) · 5 option-field callbacks
  (L285-301 — resolveFieldData boundary, L301 carries 2 tokens) · 3 prose
  lines (L428/438/443 — "any results"/"any option" in JSDoc text) ·
  formControl `Record<string, any>` (L472) · dt `DesignToken<any>` (L476) ·
  option slot (L506) · value slot (L520).
- Scope: `CascadeSelectSub.vue` (19 tokens) deferred to the follow-up —
  1.2c precedent touched only the main component + generated d.ts; Sub's
  array-form emits and `activeOptionPath: PropType<any[]>` stay untyped
  for now (its `.key` read at L137 is the main typing hook).
- apidoc: 10 cascadeselect paths changed vs pristine baseline — all
  intended narrowings (ChangeEvent 1 · GroupChangeEvent 1 · State 1 ·
  props 3 · slot scopes 2: header/footer · emits 2), 0 ADDED/REMOVED/LOST.
  Total 83 = 73 carryovers (44 prior + 17 multiselect + 12 listbox) + 10
  cascadeselect.
- Ratchet accounting: 3904 → 3811 (−93) = vue −71 + ts −11 + d.ts −11
  (token-based via the ratchet's own `/\bany\b/` method; HEAD tree verified
  at exactly 3904 before the edit — no baseline gap this time).
- Gate loop: diatonicvue typecheck 0E · showcase typecheck 0E · unit 3F/436P
  of 439 (exact baseline; failures = known OrderList+PickList×2; CascadeSelect
  spec green) · lint 0E/866W · apidoc parity 0 lost · generate:dts diff =
  exactly the 11 narrowings · ratchet 3904 → 3811.
- Commit: `b59000d65` `types(any-eradication): batch 1.2d — cascadeselect`

### Batch 1.2e — AutoComplete (phase 1, selection family sub-batch) — COMPLETE

- Targets: `autocomplete/AutoComplete.vue` (Track 1, 110 `any` tokens →
  0), `autocomplete/AutoComplete.ts` (Track 2, 32 tokens / 31 lines → 18
  tokens / 17 lines, all KEEP+flag). The `.vue` is standalone (runtime
  defineProps; no type imports from AutoComplete.ts), so the local option
  type is defined in the SFC above `defineOptions` (finding 11).
- Track-1 local type:
  - `type AutoCompleteOption = Record<string, unknown>` (sibling XOption
    precedent; NB comment — options ride the untyped resolveFieldData
    boundary, scalar suggestions pass through getOptionLabel's identity
    path). flatOptions' group-marker literal `{ optionGroup, group: true,
    index }` is assignable to the Record; visibleOptions computed carries
    the boundary cast `((props.suggestions || []) as AutoCompleteOption[])`
    (Listbox precedent; the prop is bare `Array` → unknown[]).
- Track-1 judgment calls:
  - focusInput is genuinely polymorphic: InputText component instance in
    single mode (`.$el` reads ×7), native `<input>` in multiple mode
    (`.value` reads/writes + `focus()` ×3). Typed
    `ref<HTMLInputElement | ComponentPublicInstance | null>` (NOT kept
    `any`) with per-arm casts at ~13 sites — the runtime mode guards at
    each read pick the arm (NB comment at the declaration). InputText
    only emits update:modelValue/value-change, so focus/blur/keydown/input
    fall through to native listeners → concrete DOM event types are safe.
  - updateModel `(event: Event | null, value: unknown)` — MultiSelect
    pattern, NOT CascadeSelect's `Event`: autoUpdateModel genuinely passes
    `null` through onOptionSelect → updateModel. onOptionSelect
    `(event: Event | null, option: AutoCompleteOption, isHide = true)`.
  - search `(event: Event, query: string | null | undefined, source:
    string)` — the runtime undefined/null guard doubles as the TS
    narrowing (call sites pass strings; the null path is defensive dead
    code kept verbatim; NB comment). source literals 'focus'/'input'/
    'dropdown'.
  - ASI incident (new hazard): onEnterKey's `(focusInput.value as
    HTMLInputElement).value = ''` on the line AFTER `updateModel(event,
    [...])` chains onto the void return — `updateModel(...)(focusInput…)
    .value = ''` → TS2349 "void has no call signatures". Restructured to
    `const input = focusInput.value as HTMLInputElement; input.value = ''`
    (NB comment). No committed file has a leading-`(` line after a
    statement — the convention is to avoid the trap.
  - v-for index artifact: chip loop over `d_value` (any) and VS content
    loop over `items` type the index `string | number`. getOptionIndex/
    getPTOptions mirror Listbox verbatim (`index: string | number`,
    `const itemIndex = index as number` inside getOptionIndex); removeOption
    widens to `index: string | number` (body needs no number: any-index +
    `!==` comparison).
  - virtualScroller ref mirrors Listbox committed exactly:
    `{ scrollToIndex: (index: number) => void } | null` +
    `virtualScrollerRef(el: Element | ComponentPublicInstance | null)`
    with cast; overlayRef/listRef same signature family; listRef forwards
    el to VS contentRef. `findSingle(list!, …)` — list is LIVE here
    (assigned via listRef), unlike CS's dead read.
  - DOM handlers typed per binding: FocusEvent (onFocus/onBlur) ·
    InputEvent (onInput) · KeyboardEvent (onKeyDown + 13-key family +
    onMultipleContainerKeyDown) · MouseEvent (onContainerClick/
    onOptionMouseMove/onOverlayClick) · Event (onChange/onDropdownClick/
    onOptionSelect/onOptionSelectRange/onClearClick). `(event.target as
    HTMLInputElement).value` + `event.currentTarget as HTMLInputElement`
    casts per Select's committed pattern.
  - onDropdownClick `(event: Event)` — NOT MouseEvent: the slot's
    `toggleCallback: (event: Event) => void` contract; emits are array-form
    so no interface check. Chip `remove` emits Event (verified). Template
    lambdas ×3 narrow to `(event: Event)`.
  - Transition hooks mirror Select/CS exactly: `el: Element` +
    `const element = el as HTMLElement` / `ZIndex.clear(el as HTMLElement)`;
    ComponentPublicInstance added to the vue type import. alignOverlay +
    isOutsideClicked use `overlay!` — deliberately NO new `if (overlay)`
    guard (runtime parity).
  - Var group: outsideClickListener `((event: Event) => void) | null` ·
    resizeListener `(() => void) | null` · scrollHandler
    `ConnectedOverlayScrollHandler | null` · overlay/list `HTMLElement |
    null` · searchTimeout `ReturnType<typeof setTimeout> | null`.
  - find-callbacks de-annotated (contextual from visibleOptions);
    removeOption filter keeps `_` (argsIgnorePattern `^_`); isEquals
    `(unknown, unknown)`; d_value callbacks typed `(value: unknown)`.
  - styleExposed `Record<string, unknown>` — refs-only component, no
    reactive state bag (unlike CS).
- Track-2 outcome (AutoComplete.ts): 14 surface narrowings —
  ChangeEvent.value→unknown · OptionSelectEvent.value→unknown (UnselectEvent
  is an empty extension, inherits) · props modelValue/defaultValue→unknown
  - suggestions→unknown[] · chip slot value→unknown · header/footer slot
  value+suggestions→unknown/unknown[] · content items→unknown[] + loader
  options→unknown[] (Listbox precedent) · emits update:modelValue/
  value-change→unknown.
- KEEP+flag (all architectural, pre-flagged; 18 tokens / 17 lines):
  instance/attrs/parent (L29/45/49) · PassThroughAttributes `[key: string]:
  any` (L244) · context.option (L294) · 3 option-field callbacks
  (L339/343/347 — resolveFieldData boundary) · optionGroupChildren (L351,
  2 tokens) · 3 prose lines (L518/528/533 — "any results"/"any option" in
  JSDoc text) · formControl `Record<string, any>` (L562) · dt
  `DesignToken<any>` (L566) · option slot (L644) · optiongroup slot (L658)
  · contentRef `(el: any)` (L681 — VS boundary; 1.2c Listbox kept the
  identical site).
- apidoc: 13 autocomplete paths changed vs pristine baseline — all
  intended narrowings (ChangeEvent 1 · OptionSelectEvent 1 · UnselectEvent
  1 via inheritance · props 3 · slot scopes 5: chip/header/footer/content/
  loader · emits 2), 0 ADDED/REMOVED/LOST. Total 96 = 83 carryovers (44
  prior + 17 multiselect + 12 listbox + 10 cascadeselect) + 13
  autocomplete.
- Ratchet accounting: 3811 → 3673 (−138) = vue −110 + ts −14 + d.ts −14
  (token-based via the ratchet's own `/\bany\b/` method).
- Gate loop: diatonicvue typecheck 0E · showcase typecheck 0E · unit 3F/436P
  of 439 (exact baseline; failures = known OrderList+PickList×2;
  AutoComplete spec 6/6 green) · lint 0E/866W · apidoc parity 0 lost ·
  generate:dts diff = exactly the 14 narrowings · ratchet 3811 → 3673.
- Commit: `56de86a8e` `types(any-eradication): batch 1.2e — autocomplete`

### Batch 1.2f — VirtualScroller (phase 1, selection family sub-batch) — COMPLETE

- Targets: `virtualscroller/VirtualScroller.vue` (Track 1, 131 `any` tokens →
  0), `virtualscroller/VirtualScroller.ts` (Track 2, 23 tokens / 22 lines → 11
  tokens / 11 lines, all KEEP+flag). The `.vue` is standalone (runtime
  defineProps: `items`/`columns` bare `Array` + `default: null` → inferred
  `unknown[] | null`; `itemSize` `[Number, Array]` → `number | unknown[]`).
- Track-1 local types:
  - Orientation polymorphism: `interface VIndexPair { rows, cols }` +
    `type VIndex = number | VIndexPair` + `interface VScrollPosPair { top,
    left }` + `type VScrollPos = number | VScrollPosPair` (object shapes are
    `interface` — ts/consistent-type-definitions; unions stay `type`).
    `first/last/page/numItemsInViewport: ref<VIndex>`, `lastScrollPos:
    ref<VScrollPos>`; per-arm casts at ~35 read sites (the runtime orientation
    guard at each read picks the arm).
  - `interface LazyLoadState { first?: number | VIndexPair, last?: number }` —
    members optional because onMounted seeds the channel with `{}`; read sites
    guard with `!` (the seed precedes them).
  - Closure lets (all unseeded root options — first read `undefined`; TS2454
    probe: uninitialized `let x: T | null` fails even for conditional reads,
    so `| undefined` not `| null`): element/content `HTMLElement | undefined`
    · scroll/resize timeouts `ReturnType<typeof setTimeout> | undefined` ·
    defaultWidth/Height + defaultContentWidth/Height `number | undefined` ·
    isRangeChanged `boolean | undefined` · resizeListener `(() => void) | null
    | undefined` · resizeObserver `ResizeObserver | null | undefined` ·
    initialized `boolean | undefined`.
  - `(props.itemSize as any)` ×20 → `as number[]` in both-orientation branches,
    `as number` in non-both branches (prop inferred `number | unknown[]`).
  - d_numToleratedItems `ref<number | number[] | null>` · loaderArr
    `ref<unknown[][] | unknown[]>` · spacerStyle/contentStyle
    `ref<Record<string, string>>` (probe: → Vue `StyleValue` ✓) · exposed
    `Record<string, unknown>`.
  - Function signatures: scrollTo `(options?: ScrollToOptions)` ·
    scrollToIndex/scrollInView `index: number | number[]` + `behavior:
    ScrollBehavior` (per-arm casts; the valid-check casts to the arm the
    orientation guard picks) · onScroll/onScrollChange/onScrollPositionChange
    `(event: Event)` with `event.target as HTMLElement` · getLoaderOptions
    `(index: number, extOptions?: unknown)` + `...(extOptions as Record<
    string, unknown>)` (template passes `isBoth() && { numCols }` =
    `false | { numCols }`).
  - Ref callbacks: elementRef/contentRef `(el: Element | ComponentPublicInstance
    | null)` + `as HTMLElement | undefined` (AutoComplete/Listbox committed
    pattern; `import type { ComponentPublicInstance }` own line); setContentEl
    widened to `… | null | undefined` (contentRef forwards el).
  - setProp: `(_name: 'height' | 'width', _value: string)` — probe:
    literal-union-key assignment passes; plain string TS7015; full `keyof`
    TS2540 (read-only members).
- Track-1 judgment calls:
  - setSize `parentElement!.offsetWidth/offsetHeight` ×2 — DOM lib types
    parentElement `HTMLElement | null`; the original assumed non-null (no
    runtime guard); `!` at the reads = zero runtime change (no new guard).
  - onScrollPositionChange local `rangeChanged` widened to
    `boolean | undefined`: the OR reads the unseeded closure `isRangeChanged`,
    so the expression can yield undefined — the original carried the same
    shape (a cast would be a lie).
  - ASI region untouched (`];` terminates the prior statement — verified no
    leading-`(` line created).
  - Existing shadow NB comments (first/last/isRangeChanged/scrollTo renames)
    kept verbatim; the loader-slot `numItemsInViewport` fix comment kept.
- Track-2 outcome (VirtualScroller.ts): 10 narrowings (11 tokens) — State
  loaderArr → `unknown[][] | unknown[]` · State + content-slot
  spacerStyle/contentStyle → `Record<string, string>` ×4 · props items →
  `unknown[] | unknown[][] | undefined | null` · content-slot getLoaderOptions
  ext → `unknown` (JSDoc `{*}` kept per 1.2e precedent) · rows → `unknown[]` ·
  columns → `unknown[]` (loadedColumns can return props.columns null at
  runtime — the pre-existing `any[]` was equally silent; a `| null` arm would
  render `undefined` in apidoc) · item-slot item → `unknown`. Plus one prose
  tightening: appendOnly JSDoc "removing any items" → "removing items"
  (meaning-preserving; drops the token instead of keeping it flagged).
- KEEP+flag (11 tokens / 11 lines): instance/attrs/parent (L24/36/40 — facade
  family, pre-flagged) · ItemOptions + PassThroughAttributes `[key: string]:
  any` (L126/165 — architectural extension bags; the ItemOptions bag carries
  the getLoaderOptions ext spread) · style/class (L233/237 — "10 files model
  style/class" row, VirtualScroller named) · dt `DesignToken<any>` (L338) ·
  content slot items (L368 — consumer boundary, NEW flag row) · contentRef
  `(el: any)` (L377 — builder defect; 1.2a-1.2e kept the identical site) ·
  content slot itemSize (L398 — builder defect + runtime `number | unknown[]`
  overstate, NEW flag row).
- apidoc: 7 virtualscroller paths changed vs pristine baseline — all intended
  (State 3 · props items 1 · appendOnly description 1 · content-slot scope 1 ·
  item-slot scope 1), 0 ADDED/REMOVED/LOST. Total 103 = 96 carryovers + 7
  virtualscroller. Content-slot blob confirms items/contentRef/itemSize still
  render `any` (KEEP), rows/columns render `unknown` (builder drops `[]` —
  known defect), spacerStyle/contentStyle render `Record` (a11yAttrs
  precedent).
- Ratchet accounting: 3673 → 3518 (−155) = vue −131 + ts −12 + d.ts −12
  (token-based via the ratchet's own `/\bany\b/` method).
- Gate loop: diatonicvue typecheck 0E (first run 4E: parentElement-null ×2 +
  rangeChanged-undefined ×2 — fixed above) · showcase typecheck 0E pre- and
  post-dts (GridDoc `v-for of item` over `unknown` falls to renderList's
  generic object overload) · unit 3F/436P of 439 (exact baseline) · lint 0E/
  866W (after type→interface ×2 + arrow-parens ×2) · apidoc parity 0 lost ·
  generate:dts diff = exactly the 10 narrowings + 1 prose line · ratchet
  3673 → 3518.
- Commit: `f19934718` `types(any-eradication): batch 1.2f — virtualscroller`

### Fix — OrderList/PickList selection-identity lookup (pre-1.2g, user-requested) — COMPLETE

- Trigger: user asked to fix the 3 long-standing failing unit tests before
  1.2g starts (OrderList "should change order" + PickList "should dblclick an
  item from source list" + "should move item up" — the 3F baseline recorded
  since campaign start).
- Root cause (proven by instrumentation, not inferred): `d_selection` is a
  deep `ref` — reads hand back reactive-wrapped items (the ref stores
  `toReactive(value)`; indexed reads return `reactive(item)` proxies, never
  `===` to the raw object). `findIndexInList` (@primeuix/utils 0.6.4)
  compares with strict `===`, so a wrapped selection item never matches a RAW
  modelValue item (plain non-reactive parent data) → lookup -1 → OrderList
  moveUp/moveTop/moveDown/moveBottom swap at negative indices (nothing
  moves); PickList transfers `splice(-1, 1)` move the LAST item instead of
  the selected one.
  - Debug trace: `target === vm.d_selection[0]` false after setData;
    `findIndexInList(vm.d_selection[0], vm.modelValue)` -1; emitted array
    unchanged.
  - Upstream parity: upstream/master carries the IDENTICAL specs
    (byte-for-byte) and the same `findIndexInList(selectedItem, value)`
    logic in Options-API `data()` — a scratch Options-API repro fails
    identically (lookup -1, no move) on BOTH the setData path and the
    direct-assign path (the real onChangeSelection flow). The bug is
    upstream-inherited, not a fork-refactor artifact. Upstream has no CI
    workflow running test:unit.
  - Not test-only: PickList's failing moveUp goes through the REAL prop →
    watcher flow (no setData involved). The showcase demos hide the bug via
    `ref(products)` (reactive data → proxy identity on both sides).
- Fix: local `findItemIndex(item, list)` helper in each component —
  findIndexInList fast path, then a toRaw-normalized both-sides fallback
  (`toRaw(list[i]) === toRaw(item)`). toRaw is a no-op for non-reactive
  values → already-working (reactive-data) cases unchanged; only the broken
  raw-data case changes (broken → correct). Both-side normalization is
  REQUIRED: one-sided `toRaw(item)` would BREAK the reactive-data case (raw
  selection vs proxy list items).
  - OrderList.vue: 4 call sites (moveUp/moveTop/moveDown/moveBottom).
  - PickList.vue: 9 call sites (moveUp/moveTop/moveDown/moveBottom,
    moveToTarget ×2, moveToSource ×2, onItemClick).
  - `findIndexInList` import kept (fast path); `toRaw` added to the vue
    imports. Helper typed `(item: unknown, list: unknown[]): number` — no
    new `any` tokens; new comments word-checked for the ratchet.
- Blast radius: DataTable.vue L1211-1219 (selection-identity lookups vs
  `data`) is the same class — flagged on the list above, NOT fixed here
  (scope: the two components the failing tests exercise). Step/StepPanel use
  findIndexInList on raw DOM elements both sides — unaffected (no reactive
  wrapping).
- Tests unchanged (they assert correct behavior; upstream-identical).
- Gates: unit **439P/0F of 439 — NEW baseline** (was 3F/436P; the 3 known
  failures fixed, zero regressions — future batches gate against 0F) ·
  diatonicvue typecheck 0E · showcase typecheck 0E · lint 0E/866W (exact
  baseline — helper adds no warnings) · ratchet 3518 unchanged ·
  generate:dts zero-diff (runtime-only change, no .ts touched) · apidoc: no
  public .ts change → parity gate not applicable.
- Commit: `b2fb56167` `fix(orderlist,picklist): identity-robust selection index lookup`

### Batch 1.2g — PickList + OrderList (phase 1, selection family sub-batch) — COMPLETE

- Targets: `picklist/PickList.vue` (Track 1, 40 `any` tokens → 0),
  `orderlist/OrderList.vue` (17 → 0), `picklist/PickList.ts` (Track 2, 16
  tokens → 7, all KEEP+flag), `orderlist/OrderList.ts` (15 → 7, all
  KEEP+flag). 88 → 14 tokens, every remainder flagged.
- Payload imports from the generated d.ts surface: `import type {
  ListboxChangeEvent, ListboxOptionDblClickEvent } from 'diatonicvue/listbox'`
  — resolves via `src/listbox/package.json` (`types: ./Listbox.d.ts`) to the
  1.2c-committed strict component type; Menu.vue `diatonicvue/menuitem`
  type-import precedent (type-only, elided at runtime).
- `onChangeSelection(params: ListboxChangeEvent & { event?: Event })`:
  Listbox.ts types `value` as `unknown` (polymorphic modelValue); for a
  multiple Listbox it is the selected-items array `d_selection` holds —
  explicit `params.value as unknown[]` cast. NB comment records the
  verbatim-parity `params.event` read: the payload never carries `event` at
  runtime (it has `originalEvent`) — the optional field preserves the read
  without inventing behavior.
- Polymorphic event params (PickList): `updateSelection(event: Event | {
  event: Event } | undefined)` — MouseEvent from template button clicks, the
  `{ event: Event }` wrapper `onItemDblClick` builds (upstream double-wrap
  `moveToTarget({ event: event.originalEvent })`), or `params.event`; it
  only flows into the unconstrained selection-change payload.
  `moveToTarget/moveToSource(event: MouseEvent | { event: Event })` same
  class; `moveUp/moveTop/moveDown/moveBottom/moveAllToTarget/
  moveAllToSource(event: MouseEvent)` template-only callers.
- focus/blur handlers take `Event`, NOT `FocusEvent`: Listbox.d.ts and all
  three `.ts` emit contracts type them `(event: Event)`; runtime passes a
  FocusEvent subtype (covariance). Typecheck caught the FocusEvent mismatch
  (6 errors — OrderList.vue 471/472, PickList.vue 796/797/861/862) →
  corrected; Listbox.vue's own typed handlers are the in-package precedent.
- Structural component refs: `listbox`/`sourceListBox`/`targetListBox` =
  `ref<{ $el: HTMLElement } | null>(null)` (MultiSelect precedent);
  `findSingle(listbox.value!.$el, ...) as HTMLElement` (DockSub L228 /
  TieredMenu L520 cast precedent). PickList `refLookup: Record<string, Ref<
  { $el: HTMLElement } | null>>` + `listLookup: Record<string, ComputedRef<
  unknown[] | undefined>>`; `!` at the three `.value.$el` reads (onUpdated
  ×2, onItemClick).
- PickList computed casts dropped: `props.modelValue[0]/[1]` are already
  `unknown[]` once modelValue is `PropType<unknown[][]>` — the old
  `as any[]` casts became redundant and were removed (runtime identical).
- OrderList: `selection` prop gained `type: Array as PropType<unknown[]>`
  (was bare `Array` — explicit parity with the public type); 4×
  `[...props.modelValue!]` spreads keep the non-null assertion (lint-safe —
  no-non-null-assertion not enabled).
- Public `.ts` narrowings (17): PickList 9 (ReorderEvent.value +
  SelectionChangeEvent.value → `unknown[][]`, MoveToTargetEvent.items →
  `unknown[]`, State.d_selection → `unknown[][]`, Props.modelValue/
  selection → `unknown[][]`, listStyle → `string | undefined`, emits
  update:modelValue/update:selection → `unknown[][]`) · OrderList 8 (same
  shapes, single-level `unknown[]`). listStyle matches Listbox.ts's
  pre-campaign `string | undefined` (runtime prop stays `type: null,
  default: null`; no showcase demo passes it — grep empty).
- KEEP+flag (14 total, 7 per `.ts`): PT `instance`/`attrs`/`parent` (parent
  flag row extended to PickList/OrderList — same facade shape as TreeSelect),
  `[key: string]: any` attr bag, `dt?: DesignToken<any>`, item/option slot
  scopes ×4 (PickList.ts L442/460 · OrderList.ts L303/321 — NEW flag row:
  consumer boundary, showcase TemplateDocs read option.image/name/category/
  price and showcase typecheck resolves `diatonicvue/*` → `src/*`).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (exact baseline) · lint 0E/866W (exact baseline) · ratchet 3518 →
  **3427 (−91 = 74 source tokens + 17 regenerated .d.ts tokens)** ·
  generate:dts 17-line diff = exactly the 17 narrowings · apidoc parity:
  20 new paths vs pristine baseline — all intended (PickList 12: 9 direct +
  3 inherited `items` flattening — MoveAllToTarget/MoveToSource/
  MoveAllToSource all `extends PickListMoveToTargetEvent` — + OrderList 8),
  0 ADDED/REMOVED/LOST. Total 123 = 103 carryovers + 20
  picklist/orderlist.
- Commit: `4432edbf9` `types(any-eradication): batch 1.2g — picklist, orderlist`

### Batch 1.2h — SelectButton (phase 1, selection family sub-batch) — COMPLETE

- Targets: `selectbutton/SelectButton.vue` (Track 1, 11 `any` tokens → 0),
  `selectbutton/SelectButton.ts` (Track 2, 17 tokens → 11, all KEEP+flag).
- Track-1 decisions:
  - Option helpers `(option: unknown)` ×6 — options are primitives
    (BasicDoc: `['One-Way', 'Return']`) OR objects (TemplateDoc: icon/value
    records), so the `Record<string, unknown>` ListboxOption precedent is
    wrong for this family; `resolveFieldData(data: any, field: any): any`
    accepts `unknown` and the inferred return stays `any` → `:on-label` /
    `:off-label` (ToggleButton `onLabel?: string | undefined`) bindings pass.
  - `onOptionSelect(event: Event, option: unknown, index?: number)` —
    ToggleButton.d.ts `'change': (event: Event) => void` → template `$event`
    is Event.
  - `let newValue: unknown` (polymorphic: scalar | array | null) +
    `(newValue as unknown[]).length` read-site cast right after the array
    assignment — typecheck caught `newValue.length` on unknown (TS18046);
    no sibling precedent (Select/MultiSelect/Listbox carry no newValue var).
  - `styleExposed: Record<string, unknown>` (established exposed pattern;
    core `exposed?: Record<string, any>` accepts).
  - Runtime props untouched: `options: Array` stays bare (infers
    `unknown[] | undefined` — 1.2a probe #1), `optionLabel/optionValue/
    optionDisabled: null` untyped (mirrors BaseSelectButton).
- Public `.ts` narrowings (6): ChangeEvent.value → `unknown`, Props.
  modelValue/defaultValue → `unknown`, options → `unknown[] | undefined`,
  emits update:modelValue/value-change → `unknown`.
- KEEP+flag (11): PT instance/attrs (ALL rows) · parent (row extended) ·
  PassThroughAttributes `[key: string]: any` (ALL row) · option-field
  callbacks optionLabel/optionValue/optionDisabled (L143/147×2/151 — NEW
  flag row formalizing the resolveFieldData-boundary KEEP from the 1.2a/b/c
  records: 6 files, 27 sites repo-wide) · formControl `Record<string, any>`
  (TreeSelect row) · dt `DesignToken<any>` (row) · option slot scope L226
  (slot-scope row extended — demo evidence: TemplateDoc reads
  `slotProps.option.icon`).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (exact baseline) · lint 0E/866W (exact baseline) · ratchet 3427 →
  **3404 (−23 = 17 source + 6 regenerated .d.ts tokens)** · generate:dts
  6-line diff = exactly the 6 narrowings · apidoc parity: 6 new paths vs
  pristine baseline (129 = 123 + 6 selectbutton), 0 ADDED/REMOVED/LOST.
- Commit: `6092e08bd` `types(any-eradication): batch 1.2h — selectbutton`

### Batch 1.2i — InputChips (phase 1, selection family sub-batch) — COMPLETE

- Targets: `inputchips/InputChips.vue` (Track 1, 21 `any` tokens → 0),
  `inputchips/InputChips.ts` (Track 2, 10 tokens → 5, all KEEP+flag).
- Track-1 decisions:
  - modelValue `PropType<unknown[]>` (OrderList 1.2g precedent — same
    shape `Array as PropType<unknown[]>, default: null`).
  - `inputValue: ref<string | null>(null)` + non-null assertions on the
    two `.length` reads — pre-existing unguarded reads (upstream latent
    null crash; runtime unchanged); `!` matches the file's
    `input.value!`/`container.value!` pattern.
  - Handlers per template `$event` + emit contracts: `onInput(event:
    InputEvent)` (AutoComplete 1.2e precedent) + `(event.target as
    HTMLInputElement).value` (Select L667 precedent); focus/blur
    `(event: Event)` (1.2g lesson — emit contracts say `Event`);
    keydown `(event: KeyboardEvent)` (Listbox/AutoComplete precedent);
    paste `(event: ClipboardEvent)` (lib.dom GlobalEventHandlers.onpaste).
  - `(window as unknown as { clipboardData: DataTransfer })` double cast
    — single-step `Window & { clipboardData }` assertion rejected
    (TS2352 — no overlap).
  - `props.separator as string` at the `.match` call site — runtime prop
    `type: [String, Object]` infers `string | Record<string, any>` (Vue
    maps the Object constructor to Record — that is why `.replace` passed
    via Record's index signature but the argument position failed
    TS2769). Cast matches the documented contract ("Separator char") +
    the `.replace` paste path.
  - `updateModel(event: Event, value: unknown[], preventDefault: boolean)`
    · `addItem(event: Event, item: string, preventDefault: boolean)` —
    item: string evidenced by the `item.trim()` guard · `removeItem(event:
    Event, index: number)` — Chip `@remove` $event is any (array-form
    emits) → assignable to Event.
  - Template `val as string` on the two chip bindings (`:aria-label`,
    Chip `:label`) — v-for val becomes unknown after PropType<unknown[]>;
    Chip label accepts `string | number | null`; addItem enforces string
    items; in-template `as` precedent = VirtualScroller 1.2f.
    removeCallback lambdas `(event: Event)` ×2 (slot contract).
- Public `.ts` narrowings (5): AddEvent.value → `unknown` (RemoveEvent
  extends AddEvent — one change covers both) · Props.modelValue →
  `unknown[] | null` · Props.separator → `string | undefined | null`
  (docs: "Separator char"; every code path uses string methods; the
  runtime tuple's Object slot is never exercised — an object separator
  crashes the `.replace` paste path) · chip slot value → `unknown` (no
  demos — apps/showcase/doc has no inputchips — and no in-package
  consumers) · emits update:modelValue → `unknown[]`.
- KEEP+flag (5): PT instance/attrs (ALL rows) · parent (row extended to
  InputChips) · PassThroughAttributes `[key: string]: any` (ALL row) ·
  dt (row).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (exact baseline) · lint 0E/866W (exact baseline) · ratchet
  3404 → **3373 (−31 = 26 source + 5 regenerated .d.ts tokens)** ·
  generate:dts 5-line diff = exactly the 5 narrowings · apidoc parity:
  6 new paths vs pristine baseline (135 = 129 + 6 inputchips, incl.
  RemoveEvent inherited-value flattening + chip slot scope; separator
  renders `string | null` — undefined normalized), 0 ADDED/REMOVED/LOST.
- Commit: `0c28cfb3a` `types(any-eradication): batch 1.2i — inputchips`

### Batch 1.2j — SplitButton (phase 1, selection family sub-batch) — COMPLETE

- Targets: `splitbutton/SplitButton.vue` (Track 1, 5 `any` tokens → 0),
  `splitbutton/SplitButton.ts` (Track 2, 9 tokens → 8, all KEEP+flag).
- Track-1 decisions:
  - `inject<unknown>('$pcFluid', null)` — provider is Fluid.vue L22
    `provide('$pcFluid', base.hostInstance)`; the only consumer read is
    the truthiness check `!!$pcFluid` (L129) → `unknown` suffices.
    (Button.vue L104 carries the same unconverted pattern — future
    button-family batch, not a KEEP.)
  - `exposed: Record<string, unknown> = { hasFluid }` (SelectButton 1.2h
    precedent; assignable to core's `exposed?: Record<string, any>` —
    core typing is phase 3).
  - `onDropdownButtonClick(event?: Event)` / `onDefaultButtonClick(event?:
    Event)` — Button.vue has NO defineEmits (0 "emit" mentions) so
    SplitButton's `@click` bindings are native fall-through listeners
    (type-checked: MouseEvent ⊂ Event); `onDefaultButtonClick` re-emits
    via array-form `emit('click', event)` (payload unchecked locally —
    documented-only surface).
  - `onDropdownKeydown(event: KeyboardEvent)` — `@keydown` native
    fall-through; body reads `event.code` ('ArrowDown'/'ArrowUp').
  - `menu`/`button` refs are bare `ref()` → Vue's default type param
    makes `menu.value` `any` — `toggle/hide/visible` stay unconstrained;
    no new typecheck surface, runtime unchanged.
- Track-2 decisions:
  - menuitemicon slot `class: any` → `class: string` — runtime evidence:
    TieredMenuSub.vue L223 renders `<component :is="templates.itemicon"
    … :class="base.cx('itemIcon')" />` (DockSub L333 same shape) — the
    scope class is a style-class string. MultiSelect 1.2b precedent
    (`class: string` ×5) refines the Select 1.2a / Listbox 1.2c icon-slot
    KEEPs.
  - KEEP+flag (8): PT instance/attrs (ALL rows) · parent (row extended to
    SplitButton) · PassThroughAttributes `[key: string]: any` (ALL row) ·
    declared props `class?: any` (L158) + `style?: any` (L162) — runtime
    `type: null` infers `any`; model class/style row corrected to 12
    files (adds SplitButton + InputIcon) · dt `DesignToken<any>` (row) ·
    item slot `label: string | ((...args: any) => string) | undefined`
    (L302) — mirrors MenuItem.ts L35 / TieredMenu.ts L303 exactly;
    consumer-supplied getter boundary → new flag row.
- Flag-row changes: parent row extended to SplitButton · "12 files, 15
  sites" model class/style row corrected (was 10) · NEW row:
  MenuItem/TieredMenu/SplitButton label getter keep-until-menu-family.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (exact baseline) · lint 0E/866W (exact baseline) · ratchet
  3373 → **3366 (−7 = 6 source + 1 regenerated .d.ts token)** ·
  generate:dts 1-line diff = exactly the menuitemicon narrowing · apidoc
  parity: 1 new path vs pristine baseline (136 = 135 + 1 splitbutton
  menuitemicon slot scope), 0 ADDED/REMOVED/LOST.
- Commit: `67d5fa5ee` `types(any-eradication): batch 1.2j — splitbutton`

### Batch 1.3a — DataTable published surface (phase 1, datatable family) — COMPLETE

- Targets: `datatable/DataTable.ts` (Track 2, 40 `any` tokens → 23: 16
  narrowing lines removed 17 tokens; L1517 emit line carried 2) +
  regenerated `DataTable.d.ts` (same −17).
- Narrowings (evidence per site):
  - `FilterMetaData.value` → `unknown` · `FilterEvent.filteredValue` →
    `unknown[]` (row array; Listbox 1.2c FilterEvent precedent).
  - `ColumnResizeEndEvent.delta` → `number` (offsetLeft arithmetic
    L1609-1611).
  - `RowReorderEvent.value` → `unknown[]` (`[...processedData.value]`).
  - `CellEditCompleteEvent.value`/`newValue` → `unknown` (field values,
    forwarded verbatim from `onCellEditComplete`).
  - `StateEvent.expandedRows`/`expandedRowGroups` → `T[] |
    DataTableExpandedRows` · `expandedRowKeys` → `unknown[]`.
  - `StateEvent.selectionKeys` + `State.d_selectionKeys` +
    `State.d_editingRowKeys` → `Record<string, number> | null` —
    runtime evidence: `updateSelectionKeys`/`updateEditingRowKeys` build
    `{String(resolveFieldData(...)): 1}` MAPS (L1418-1441), reads are
    `map[key] !== undefined` (L1385-1386); published `any[]` was
    inaccurate. `d_expandedRowKeys` → `unknown[]` (dead declaration,
    never assigned in .vue — type kept consistent with expandedRowKeys).
  - `Props.exportFunction` return → `unknown` (return flows through
    template-literal string coercion in generateCSV).
  - `'update:contextMenuSelection'` → `(value: T[] | T | undefined)`
    (prop is `NoInfer<T> | NoInfer<T>[]`; emit site L1071 forwards
    `event.data` — the old `any[] | any | undefined` collapsed to any).
  - `EmitsOptions.exportCSV` data → `unknown[]` (generateCSV reassigns
    `data = processedData.value` / `props.selection` / frozenValue merge —
    row arrays).
- KEEPs (23, all flagged): PT instance/attrs/parent ×3 · `[key: string]:
  any` · `dt?: DesignToken<any>` · sortField getter `((item: any) =>
  string)` ×3 (SortMeta.field · SortEvent.sortField · State.d_sortField —
  getter-row extended to 14 files/18 sites) · `paginatorTemplate?: any |
  string` (runtime `[Object, String]`; narrowing the sender without the
  unconverted Paginator receiver would split the doc surface → NEW flag
  row, revisit at phase 1.5).
- Generic-default decision (14 × `<T = any>` — ExportFunctionOptions ·
  RowClick/RowSelect/RowSelectAll/RowExpand/CellEditInit/CellEditComplete/
  RowEditInit/RowEditSave/RowEditCancel/State events · Props · Slots ·
  EmitsOptions): KEEP + NEW flag row. Three sub-classes: (1) `keyof T`
  fields (Props dataKey/sortField/globalFilterFields · StateEvent
  .sortField) — `keyof any` = string|number|symbol is permissive while
  `keyof unknown` = never, so `<T = unknown>` is strictly WORSE; (2)
  ExportFunctionOptions.data — consumer-supplied getter boundary
  (contravariance, resolveFieldData class); (3) event/surface generics —
  unparameterized consumer annotations read `.data` domain fields. Zero
  in-repo usage beyond apidoc; no runtime evidence for a tighter default;
  PT-family `<T = any>` precedent (Select 1.2a ×3, Listbox 1.2c).
  DataTable has NO PT-family generics, so the row is datatable-specific,
  not a copy of the Select row.
- Flag-row changes: parent row extended to DataTable · getter row 13→14
  files / 15→18 sites (DataTable sortField getters ×3) · NEW rows:
  DataTable `<T = any>` ×14 generic-default keep · Paginator/DataTable
  `template`/`paginatorTemplate` keep-until-1.5.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** · lint 0E/866W · generate:dts diff = exactly the 16 narrowings
  · apidoc parity: 152 = 136 + 16 datatable paths, 0
  ADDED/REMOVED/LOST · ratchet 3366 → **3332 (−34 = 17 source + 17
  regenerated .d.ts tokens)** · dts:drift green · preview 200.
- Commit: `f85d722bf` `types(any-eradication): batch 1.3a — datatable
  published surface`

### Batch 1.3b — DataTable.vue part 1, self-contained internals (phase 1) — COMPLETE

- Target: `datatable/DataTable.vue` (152 → 131 tokens, −21). Scope
  re-cut mid-batch: only lets/refs whose precise types compile without
  touching handler bodies; handler-coupled lets (sort mirrors, anchor/
  range, resize/drag scalars, styleElement) re-scoped to 1.3c — their
  read sites live in handler bodies and would force cross-batch edits.
- Narrowings (evidence per site):
  - `d_selectionKeys`/`d_editingRowKeys` → `Record<string, number> | null`
    (1.3a published parity; `{key: 1}` map construction).
  - `d_editingMeta` → `Record<string, { data: unknown, fields: unknown[] }>`
    (onEditingMetaChange constructs `{ data: {...data}, fields: [] }` per
    index; `&&`-idiom narrowing verified by typecheck).
  - documentColumnResize(End)Listener → `((event: Event) => void) | null` /
    `(() => void) | null` (L1698/L1708 assignment shapes; addEventListener
    call sites are post-assignment or guarded).
  - `draggedColumn` → `unknown` (Column instance from HelperSet — core
    untyped, phase 3); `draggedColumnElement` → `HTMLElement | null`
    (findParentHeader returns TH element; every read guarded — L1763/1768
    `&&`-narrowed, L1795/L1807 `if`-guarded incl. L1857 `.draggable`;
    getIndex(element: HTMLElement) satisfied inside guards).
  - `rowDragging` → `boolean | null` · `columnWidthsState`/`tableWidthState`
    → `string | null` (split(',') + CSS width reads, both guarded).
  - `dropPosition` → `number | null` (assigned 1/-1/null; reads are `===`
    comparisons only — null-safe).
  - `_lastSavedState` → `string | undefined` (serializedState compare/assign).
  - `resizeColumn` → `null` (verbatim quirk: assigned null only, never read
    — comment already documents).
  - `exposed` → `Record<string, unknown>` (SelectButton 1.2h precedent;
    core `exposed?: Record<string, any>` accepts; Object.assign target).
  - `orderedColumns` → `unknown[]` (HelperSet.get → any[]; spread union
    collapses to any[] so columns computed surface unchanged).
  - selection-check lambda `(s: any)` → `(s: unknown)` (equals takes any).
  - `columnProp(col: any)` → `col: unknown` (getVNodeProp(vnode: any) core).
  - saveState `state` / restoreState `restoredState` / saveColumnWidths
    `state` → `Record<string, unknown>` (all write-sites; emit array-form
    unchecked) · reviver `value: any` → `unknown` (JSON.parse reviver
    accepts; typeof-narrowed body).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** · lint 0E/866W · generate:dts no drift (no .ts change — apidoc
  parity N/A) · ratchet 3332 → **3311 (−21, no .d.ts mirror)** · dts:drift
  green · preview 200.
- Commit: `22f341806` `types(any-eradication): batch 1.3b — DataTable.vue
  self-contained internals`

### Batch 1.3c — DataTable.vue part 2, handlers + sort/filter/selection cluster (phase 1) — COMPLETE

- Target: `datatable/DataTable.vue` (131 → **0** tokens, −131; ratchet
  3311 → 3180). Also widened `TableHeader.vue`/`HeaderCell.vue` sortField/
  groupRowSortField/sortOrder prop casts (their remaining tokens are 1.3d).
- Cluster narrowings (evidence per site):
  - sort: `multiSortMeta` → `PropType<DataTableSortMeta[]>` (1.3a published);
    `d_sortField` → `ref<string | ((item: unknown) => string) | null>`
    (published `DataTableSortMeta.field` accessor shape; `unknown` param
    replaces published `any` — also silences no-unsafe-function-type;
    `d_sortOrder` → `ref<number | null>`; sortSingle/sortMultiple/multisortField
    `unknown[]`/`unknown`; addMultiSortField `field: string | accessor` +
    `.order!` bridges; groupRowSortField binding error L2765 fixed by the
    child prop casts, NOT by blanket `Function`).
  - filter: getActiveFilters/removeEmptyFilters/filterValidEntries/
    executeLocalFilter with property-access casts — NEVER `'constraints' in
    value` (throws on string filter entries); `filter(data: unknown[])` early
    return → `unknown[] | undefined`, processedData call site `filter(data)!`;
    `getActiveFilters(props.filters as DataTableFilterMeta)` (props.filters
    includes null/undefined; filter() only runs when hasFilters).
  - keyboard/selection: onRowKeyDown `(e: {originalEvent, data, index},
    slotProps: {rows?})`; arrow/home/end `(KeyboardEvent, Element, number,
    slotProps)`; tabIndex string writes `as unknown as number` +
    `as HTMLElement` (Listbox L341/352 precedent); `props.selection as
    unknown[]` call-site casts; isSelected/findIndex(InSelection/InList)
    `(unknown, unknown[])`; equals `(unknown, unknown)`; selectRange
    `event: Event` + `rangeStart/rangeEnd: number | null` + `!` + `-=`.
  - CSV/resize/drag: generateCSV/exportCSV `(options?:
    DataTableExportCSVOptions, data?: unknown[])`; onColumnResizeStart/
    Resize `MouseEvent` + bind-lambda `event as MouseEvent` bridge;
    findParentHeader `(Element): HTMLElement | null` with verbatim-quirk
    `while (parent!.nodeName !== 'TH')`; column/row drag handlers
    `{originalEvent: DragEvent, ...}` + `dataTransfer!` (BodyRow L520-536
    emit sources: dragstart/dragover wrapped, dragleave/end/drop raw).
  - toggle: toggleRow `let expandedRows: DataTableExpandedRows | unknown[]`
    with dataKey-branch `as DataTableExpandedRows` spread cast (Record<
    string, unknown> spread would not assign); isRowGroupExpanded
    `(rowData: unknown)`.
  - tail: addColumnWidthStyles `(widths: unknown[])` (callers number[] /
    string split(',')) + `styleElement!.innerHTML`; cell/row edit handlers
    typed with published DataTableCellEditInit/Complete/Cancel +
    DataTableRowEditInit/Save/Cancel interfaces (BodyCell emits untyped
    array → handlers only re-emit); onEditingMetaChange
    `{data: object, field: string, index: number, editing: boolean}`;
    createLazyLoadEvent → local `DataTableLazyLoadEventShape` interface
    (published Sort/Page/Filter events span three shapes; .vue emits
    array-form; optional mutation fields filteredValue/pageCount/page);
    cloneFilters `filters?: DataTableFilterMeta` (props.filters nullable) →
    typed `d_filters` ref; dataToRender `unknown[] | undefined`;
    hasSpacerStyle `(style: unknown)`.
- Bridge toolkit applied (probe-verified): `!` for nullable arithmetic;
  whole-literal `as DataTableSortMeta[]`; `as unknown[]` selection unions;
  leading-`;` cast-assignment house style.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** · lint 0E/**866W** (held exactly — Function-type warnings
  eliminated via accessor types, not eslint-disable) · generate:dts no drift
  (generator consumes `.ts` modules only — no `.ts` change; apidoc parity
  N/A) · ratchet 3311 → **3180 (−131)** · dts:drift green · preview 200.
- Commit: `42e47a6ec` `types(any-eradication): batch 1.3c — DataTable.vue
  handlers + sort/filter/selection cluster`

### Batch 1.3d — datatable subcomponents + ColumnFilter/BodyRow/BodyCell (phase 1) — COMPLETE

- Targets: 12 files `datatable/` — HeaderCell (13), TableHeader (10),
  TableFooter (6), TableBody (6), BodyCell (28), ColumnFilter (31), BodyRow
  (36), FooterCell/FilterHeaderCell/RowCheckbox/HeaderCheckbox/
  RowRadioButton (9 combined) — 139 → **0** tokens (ratchet 3180 → 3041).
  Only the public `DataTable.ts` + generated `.d.ts` (23 each) remain in
  datatable — separate batch.
- New mechanism: **`PropType<unknown>` + `default: null` poisons inference**
  — Vue resolves the prop to `null` (default wins over the PropType), which
  broke the v-for binding chain (`unknown` → `null | undefined`, TS2322 at
  TableBody `:row-data`). Fix: dropped the dead `default: null` from
  BodyRow/BodyCell `rowData` (internal-only components — not exported,
  always bound by parents; runtime default null→undefined unobservable) →
  `unknown | undefined` chains cleanly TableBody→BodyRow→BodyCell. Probe:
  `Array as PropType<unknown[]>` + default null NOT poisoned (TableBody
  `value` unaffected).
- Cluster narrowings (evidence per site):
  - PT helpers: `mergeProps` returns `Data` = `Record<string, unknown>` →
    nested member access (`.icon`) is `unknown` → v-bind spread TS2698 →
    property casts at template sites `(getColumnPT('…').icon as Record<
    string, unknown>)` (BodyCell ×3, ColumnFilter ×2); no other component
    spreads nested PT members.
  - `$event` from Select's runtime emit array types as `unknown` →
    call-site casts `$event as string` (evidence: `option-value="value"` +
    `{label, value}` options; FilterOperator values are 'and'/'or').
  - `:ref` inside Portal/transition resolves against generic VNodeRef
    (`Element | ComponentPublicInstance | null`) — native `<tbody>` refs
    resolve element types, so TableBody `bodyRef` passes unmodified →
    TieredMenu `containerRef` precedent: widened `overlayRef` parameter +
    inner cast (`el as HTMLElement | null`).
  - OverlayEventBus contract: listeners `((e: unknown) => void) | null`;
    `.off` sites get `!` bridges (no control-flow change → runtime
    identical); bus payload reads `(e as { target: Node | null }).target`
    (required property — every emit site includes target; avoids `undefined`
    reaching `isOutsideClicked(Node | null)`).
  - DOM sibling walks: `nextElementSibling as HTMLElement | null` at the
    declaration (one cast covers recursion + return); `cell.parentElement!`
    in find(Previous|Next)EditableColumn.
  - BodyRow middle tier mirrors 1.3c: cell/row edit handlers typed with the
    published DataTableCellEditInit/Complete/Cancel +
    DataTableRowEditInit/Save/Cancel interfaces; native tr handlers
    MouseEvent/TouchEvent/KeyboardEvent/DragEvent; onRowToggle
    `{originalEvent: Event, data: unknown}`; radio/checkbox
    `{originalEvent, index, data}`; onEditingMetaChange
    `{data: object, field: string, index: number, editing: boolean}`.
  - BodyRow helpers: findIndex `(unknown, unknown[])` + findIndexInSelection
    `props.selection as unknown[]`; equals `(unknown, unknown)`;
    getVirtualScrollerProp `(option: string, options?: Record<string,
    unknown> | null)` + getItemOptions accessor cast (TableBody L237
    precedent); columnProp `(col: unknown, prop: string)`; column helpers
    `(column: unknown)`; expandedRows/rowData watchers
    `(newValue as DataTableExpandedRows)?.[resolveFieldData(…)]` /
    `(newValue as unknown[])?.some(…)`.
  - ColumnFilter: matchModeOptions → `PropType<{ label: string, value:
    string }[]>`; operator/matchMode → `string`; `$focustrap` read kept
    byte-identical via `(HTMLElement & { $focustrap?: { autoFocus: () =>
    void } }) | null`; `scrollHandler: ConnectedOverlayScrollHandler |
    null`; findNext/PrevItem `(item: HTMLElement): HTMLElement | null`;
    tabIndex write `'0' as unknown as number`; ZIndex calls `el as
    HTMLElement`.
  - TableHeader/TableFooter: HelperItemShape/ParentInstanceShape interfaces
    - typed inject + 7 PT helpers; TableBody `value` →
    `PropType<unknown[]>`, getRowKey `(rowData: unknown, …)`; BodyCell
    documentEdit/overlay listeners typed + completeEdit `(event: Event,
    type: 'outside' | 'enter' | 'tab')`; FooterCell/FilterHeaderCell/
    RowCheckbox/HeaderCheckbox/RowRadioButton exposed → `Record<string,
    unknown>`, styleObject → `Record<string, string>`.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** · lint 0E/**866W** (held exactly) · generate:dts no drift
  (generator consumes `.ts` modules only — no `.ts` change; apidoc parity
  N/A) · ratchet 3180 → **3041 (−139)** · dts:drift green · preview 200.
- Commit: `02ea3aa94` `types(any-eradication): batch 1.3d — datatable
  subcomponents + ColumnFilter/BodyRow/BodyCell`

### Batch 1.3e-i — TreeTable published surface (phase 1, treetable family) — COMPLETE

- Targets: `treetable/TreeTable.ts` (Track 2, 19 tokens → 9: 10 narrowings
  removed) + regenerated `TreeTable.d.ts` (same −10). Census re-measure:
  the plan header's 103 vue / 19+19 ts tokens are token-accurate —
  `grep -c` line counts undercount lines carrying `any[] | any`-style
  doubles (emit L848 carried 2); ratchet (token-based) is authoritative.
- Narrowings (evidence per site):
  - PT `attrs` → `Record<string, any>` — T0.3 calibration ("shape-true;
    any-count neutral"; `$trackedAttrs()` returns exactly this); pilot
    TreeSelect already carries it. NOTE: DataTable 1.3a kept `attrs: any`
    (instance/attrs/parent triple-block retention) — inconsistency
    flagged for the phase-3 core pass.
  - `FilterMetaData.value` → `unknown` (1.3a verbatim).
  - `FilterEvent.filteredValue` → `TreeNode[]` (filteredNodes collects
    copyNode off TreeNode children; value prop `TreeNode[]` — concrete
    beats 1.3a's generic-T `unknown[]`).
  - `TreeTableExpandedKeys` → `[key: string]: boolean` (runtime
    `d_expandedKeys.value[key] = true` / delete / `=== true`;
    DataTableExpandedRows precedent).
  - `TreeTableSelectionKeys` → `[key: string]: boolean | { checked:
    boolean, partialChecked: boolean }` (runtime: `= true` TreeTable.vue
    L464 + TreeTableRow propagateDown `{ checked: true, partialChecked:
    false }`; reads `=== true` / `.checked` / `.partialChecked`).
  - `State.d_selectionKeys` → `TreeTableSelectionKeys | null` (runtime
    map evidence over the published `any[]` — 1.3a "inaccurate" pattern;
    mirrors the prop).
  - `State.d_expandedRowKeys` → `unknown[]` (dead declaration — runtime
    state carries `d_expandedKeys`, never `d_expandedRowKeys`; 1.3a
    dead-declaration verbatim).
  - `State.d_editingRowKeys` → `unknown` (dead declaration; TreeTable
    has no editing runtime — DataTable's `Record<string, number> | null`
    evidence does not transfer).
  - `Props.paginatorTemplate` doc: dropped the "in any order" sentence —
    matches the converted DataTable reference wording verbatim.
  - `'update:contextMenuSelection'` → `(value: TreeNode[] | TreeNode |
    undefined)` (1.3a pattern; emit site L523 forwards `event.node`).
- KEEPs (9, all flagged): PT instance/parent ×2 · `[key: string]: any`
  PT-attrs bag · `dt?: DesignToken<any>` · `(item: any) => string`
  getters ×4 (SortEvent.sortField · State.d_sortField · Props.dataKey ·
  Props.sortField — getter row extended to 15 files/22 sites).
- apidoc parity: pre/post build attribution (stash-rebuild) = exactly
  the 10 intended paths, 0 lost/added; vs pristine baseline: 162
  changed = 152 carryover + 10 treetable, 0 ADDED/REMOVED/LOST.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** · lint 0E/**866W** (held exactly) · generate:dts diff =
  exactly the 10 narrowings · ratchet 3041 → **3021 (−20 = 10 source +
  10 regenerated .d.ts tokens)** · preview 200.
- Commit: `80f8471c4` `types(any-eradication): batch 1.3e-i — treetable
  published surface`

### Batch 1.3e-ii — treetable .vue family (phase 1, treetable family) — COMPLETE

- Targets: TreeTable.vue (64 tokens/54 lines), TreeTableRow.vue (27/22),
  HeaderCell.vue (6/6), BodyCell.vue (4/3), FooterCell.vue (2/2) — 103
  occurrences → 0; ratchet recount confirms exactly −103. Census "87
  lines" was line-accurate; the occurrence recount (grep -o vs grep -c)
  is the 1.3e-i lesson applied.
- Cells mirror DataTable 1.3d verbatim: `styleObject → Record<string,
  string>`, `exposed → Record<string, unknown>`; BodyCell wrapper
  `resolveFieldData(rowData: unknown, field: unknown)`.
- HeaderCell: sortField → `PropType<string | ((item: unknown) => string)
  | null>`, sortOrder → `Number as PropType<number | null>`, multiSortMeta
  → `Array as PropType<TreeTableSortMeta[]>`; `props.multiSortMeta[metaIndex].order!`
  bridges the published `1 | 0 | -1 | undefined | null` union (TS2322 fix
  over the naive annotation).
- TreeTableRow (27): `TreeNode` + `TreeTableSelectionKeys` type imports;
  `columnProp(col: unknown, prop: string)`; event cluster → MouseEvent/
  KeyboardEvent with hoisted `event.target/currentTarget as Element`
  casts; `focusRowChange(Element, Element)` DataTable-mirror (leading-`;`
  tabIndex cast-assignment); `findBeforeClickableNode(node: Element):
  Element | null`; `propagateDown(node: TreeNode, check: boolean,
  selectionKeys: TreeTableSelectionKeys)`; checkbox events typed inline
  (zero casts on `.checked` reads); `onKeyDown(event: KeyboardEvent,
  _item?: unknown)` — optional 2nd param required by the bare template
  binding; `setTabIndexForSelectionMode(event: MouseEvent | KeyboardEvent,
  nodeTouched: boolean | undefined)`.
- TreeTable.vue (64): props sortField/multiSortMeta → PropType (DataTable
  verbatim; sortOrder stays `type: Number`); d_ refs concrete
  (`TreeTableExpandedKeys`, `string | ((item: unknown) => string) | null`,
  `number | null`, inferred multiSortMeta via the ternary); resize quirk
  fields → `unknown` (addEventListener-return void-assignment preserved)
  - `as EventListener` at the two dead unbind sites; `lastResizeHelperX:
  number | null` / `resizeColumnElement: HTMLElement | null` / `styleElement:
  HTMLStyleElement | null` / `columnResizing: boolean | undefined` /
  `resizeColumn: null` with `!`/cast bridges (DataTable resize cluster
  verbatim incl. `minWidth as string` + `nextElementSibling as HTMLElement`
  - `updateTableWidth(el: HTMLElement | null)`); local interfaces
  `TreeTableFilterParams` + `TreeTableLazyLoadEventShape`; filterConstraint
  typed to the FilterService contract (`value: unknown, filter: string,
  filterLocale?: string`) with `filterValue as string` (1.3a verbatim);
  `filterMatchModes` → explicit `Record<string, unknown> | undefined` +
  `!` inside the forEach closure (evolving-let return-site TS7034);
  sort cluster → `TreeNode[]` + `d_sortOrder.value!`/`.order!` (sort util
  takes `number | undefined`); addMultiSortField DataTable-mirror with
  `as TreeTableSortMeta` casts; `onPage`/`onColumnHeaderClick` DataTable
  signatures; recursive `findFilteredNodes` → explicit `boolean |
  undefined` return; onColumnKeyDown wrong-arg call → `as unknown as`
  double cast (TS2559 weak-type) + inline `(event.currentTarget as
  Element)` casts preserving evaluation order; `onRowRightClick(event:
  TreeTableRowContextMenuEvent)` + `;`-prefixed `target as HTMLElement`
  focus cast; node handlers typed to the TTRow emit payloads (array-emits
  `$event` is `any` — TTRow L612 evidence). Verbatim quirks preserved:
  bare-global-`event` in filter(), addEventListener-return assignment,
  `'document'` unbind event name, plain-`{}` onPage assign, write-only
  `resizeColumn`, undefined-initializer closure lets.
- apidoc parity: N/A (no public .ts changes; generate:dts regeneration
  zero-diff — porcelain under src = the 5 source .vue only).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** · lint 0E/**866W** (held exactly; 4 self-inflicted errors —
  sort-named-imports R-before-S order + 3 style/arrow-parens — fixed
  pre-commit) · ratchet 3021 → **2918 (−103)** · preview 200.
- Commit: `698f78e9c` `types(any-eradication): batch 1.3e-ii — treetable
  .vue family`

### Batch 1.4a — input/date public surface A (Editor + ColorPicker + DatePicker)

- Scope: Editor.ts 18→6 · ColorPicker.ts 14→6 · DatePicker.ts 12→6
  (26 removed; ratchet 2918 → **2866**, ts −26 + .d.ts mirror −26).
- Kept per existing flag-list rows: PT `instance`/`parent`, attrs bag
  `[key: string]: any`, `formControl?: Record<string, any>`, `dt?:
  DesignToken<any>` (5/file ×3); attrs → `Record<string, any>` per T0.3
  calibration (count-neutral). No new KEEP rows; unknown-narrowings
  recorded here per 1.3a precedent (batch log, not flag list).
- Editor.ts narrowings (evidence per site):
  - `textValue` → `string` ×2 — emit payloads built from
    `quill.getText().trim()` (Editor.vue L152-189).
  - `delta` (TextChangeEvent), `range`/`oldRange` (SelectionChangeEvent),
    `instance` ×3 (all three events), `modules` prop → `unknown` — quill
    is showcase-only (`catalog:app` in apps/showcase/package.json),
    NOT a diatonicvue dependency; quill@2.0.3 ships `.d.ts` but importing
    it into the published `.ts` would cross the dependency boundary
    (Editor.vue L109-111 comment documents "quill ships no type
    declarations" for the published surface). No showcase consumer reads
    these fields (doc/editor/*.vue has zero text-change/selection-change/
    load handlers) → narrowing is showcase-safe. Deferred: concrete quill
    types if/when quill enters the dependency boundary.
  - `defaultValue?: Nullable<string>` — InputText.ts L93 precedent;
    Editor.vue never reads props.defaultValue.
  - `formats?: string[]` — runtime `type: Array`; quill format whitelists
    are name strings; no showcase `:formats` usage.
  - `editorStyle?: string | object | undefined | null` — Checkbox.ts
    L182 / DataTable.ts L1194 precedent; showcase passes static string
    `editorStyle="height: 320px"` (BasicDoc/ReadOnlyDoc/FormsDoc —
    vue-tsc-checked), so `object`-only would break the demos.
- ColorPicker.ts narrowings:
  - Value cluster — `modelValue`/`defaultValue` (±null),
    `ChangeEvent.value`, `update:modelValue`, `value-change` →
    `string | { h: number, s: number, b: number } | { r: number, g:
    number, b: number }` — format-dependent per updateModel switch
    (ColorPicker.vue L205-225): 'hex' → HSBtoHEX → string; 'rgb' →
    HSBtoRGB → `{r,g,b}` numbers (null can't leak — every branch
    assigns before return); 'hsb' → hsbValue `{h,s,b}` (validateHSB
    shape). FormatDoc.vue binds exactly these shapes
    (`ref('6466f1')`+hex, `ref({r:100,g:102,b:241})`+rgb,
    `ref({h:239,s:59,b:95})`+hsb, all `<script setup lang="ts">` →
    typechecked). Emits carry no null: writeValue always receives the
    formatted value.
  - `defaultColor?: string` — sole use `HEXtoHSB(props.defaultColor)`,
    default `'ff0000'`.
  - `panelClass`/`overlayClass` → `string | object | undefined | null` —
    TreeSelect.ts L332 / CascadeSelect.ts L368+381 precedent; runtime
    `type: null`, template binds both into the panel `:class` array.
- DatePicker.ts narrowings:
  - 6× slot `class: any` → `class: string` (dropdownicon, inputicon,
    previcon, nexticon, incrementicon, decrementicon) — TreeSelect 1.13
    (`class: string` on cx-bound dropdownicon) + DataTable 1.3a
    convention. dropdownicon binds `:class="icon"` (prop `icon?:
    string`); inputicon + ampm inc/dec bind `base.cx(...)` — cx may
    return undefined in unstyled mode; TreeSelect precedent accepts
    `class: string` over that.
  - Observation (no runtime change): previcon/nexticon + timepicker
    incrementicon/decrementicon are declared but NOT bound in the
    template (DatePicker.vue L3477/3559/3719/3744/3774/3800/3830/3856 —
    nested inside Button `#icon` templates; the consumer-facing slot
    receives an empty scope). No showcase usage. Kept uniform `class:
    string`; candidate for a runtime fix (bind the class) in a later
    phase.
- Emit→ref write-back: vue-tsc does not strictly enforce it (TreeSelect
  0.1 pilot — modelValue narrowed to `TreeSelectionKeys | null` while
  BasicDoc binds `ref(null)` → Ref<null>; gate green) → ColorPicker/
  DatePicker `ref(null)` demos stay safe.
- apidoc parity: **LOST 0 · ADDED 0** · CHANGED 29 vs the 1.3e-i
  snapshot — colorpicker 9 + datepicker 7 + editor 13, 1:1 with the 29
  source edit sites (builder normalizes `| undefined` out of rendered
  unions; TreeSelect precedent) · master-baseline diff: 191 changed
  (162 carryover + 29 this batch).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit
  **439P/0F of 439** · lint 0E/**866W** (held exactly, first pass) ·
  ratchet 2918 → **2866 (−52)** lowered in the same commit · preview
  :3000 HTTP 200.
- Commit: `35af6a068` `types(any-eradication): batch 1.4a — input/date
  public surface A` (+8 files, +189/−61; post-commit dts:drift green).

### Batch 1.4b — input/date public surface B (InputNumber + InputMask + Password + InputOtp + FileUpload + Slider)

- Scope: InputNumber.ts 6→6 · InputMask.ts 6→6 · Password.ts 8→6 ·
  InputOtp.ts 5→5 · FileUpload.ts 10→7 · Slider.ts 6→6 (.ts −5; ratchet
  2866 → **2856, −10** incl. .d.ts mirror — generated .d.ts carries the
  JSDoc `@param {any}` too).
- Kept per existing flag-list rows (no new rows): instance/parent/bag/
  formControl/dt triples; InputNumber PT generics `<T = any>` ×2
  (row 32 — TieredMenu-first generic-PT-family record; Button precedent
  keeps `T = any`); FileUpload `style?: any` + `class?: any` (row 30 —
  FileUpload explicitly listed; class flows into `[cx('pcChooseButton'),
  props.class]` array binding, style into `:style=`).
- attrs → `Record<string, any>` ×5 (InputMask/Password/InputOtp/
  FileUpload/Slider) — T0.3 calibration, count-neutral.
- Password `'invalid': (event: any)` → `(event: Event)` + JSDoc
  `@param {Event}` — evidence chain: Password.vue L494 binds
  `@invalid="onInvalid"` on InputText; InputTextEmitsOptions declares
  only update:modelValue/value-change → listener is a fall-through attr;
  InputText has `inheritAttrs: false` but its root `<input>` binds
  `v-bind="attrs"` = `base.ptmi('root', …)` = `mergeProps($_attrsWithoutPT,
  ptm(…))` (UseBaseComponent L384/L714) → the listener lands on the
  input as a NATIVE `invalid` listener → HTML form-validation event,
  payload a plain `Event`. Sibling focus/blur emits already typed
  `(event: Event)`. No showcase consumer (InvalidDoc uses the `:invalid`
  prop only).
- FileUpload files cluster → `File[]` ×3: `FileUploadSelectEvent.files`
  (emitted L301 as `files.value`), State.files, State.uploadedFiles
  (`uploadedFiles.value.push(...files.value)` L368). Elements originate
  from `event.dataTransfer.files : event.target.files` (FileList,
  L287) pushed after validate() (L289-299). The `file.objectURL =
  createObjectURL(file)` image quirk (L294) is internal — the refs stay
  `ref<any[]>([])` until 1.4h; the public surface types the DOM reality.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit
  **439P/0F of 439** · lint 0E/**866W** (held exactly, first pass) ·
  ratchet 2866 → **2856 (−10)** lowered in the same commit · apidoc
  parity vs 1.4a snapshot: **LOST 0 · ADDED 0 · CHANGED 9** (fileupload
  4 + password 2 + inputmask/inputotp/slider 1 each — 1:1 with edit
  sites) · master-baseline: 200 changed (191 carryover + 9) · preview
  :3000 HTTP 200.
- Commit: `809f2af23` `types(any-eradication): batch 1.4b — input/date
  public surface B` (+12 files, +57/−23; post-commit dts:drift green).

### Batch 1.4c — DatePicker.vue internals (SFC)

- Scope: DatePicker.vue 59→0 (ratchet 2856 → **2797, −59**; SFC-only —
  no .d.ts mirror, no public .ts change).
- Declarations/refs typed per module census: overlay/input lets
  (`HTMLElement | null` / `HTMLInputElement | null | undefined`), timer/
  selection-state refs; new `DateMeta` cell-descriptor interface for the
  template v-for literals (the original Options API code had no type for
  these literals; some omit otherMonth/today).
- Computed/consumer casts: `viewDate.value as Date` at .getMonth()/
  .getFullYear() sites (computed infers `Date | (Date | null)[]`);
  `(rawValue.value as Date[])` indexing/filter/spread clusters;
  `(value as Date[])` in formatValue loops.
- Signatures: onDateSelect/selectDate/dayDataP → `DateMeta`;
  onMonthSelect/onMonthCellKeydown month param → monthPickerValues
  element shape `{ value: string, selectable: boolean }`; updateModel
  mirrors the rawValue domain (incl. `undefined` — parseValue's
  non-exhaustive selectionMode branch); formatValue → `string`;
  parseValueForComparison/parseDate/isValidSelection/onInput/getYear
  per call-site evidence.
- Time-ref `!` invariant: updateCurrentMetaData() runs synchronously in
  setup → currentHour/Minute/Second/pm non-null at every arithmetic and
  validateTime call site (probe-verified: TS reports only the FIRST arg
  mismatch per call → every arg gets `!` proactively).
- Runtime behavior unchanged: casts/`!` only; formatDateTime's evolving
  `let formattedValue = null` kept unannotated (return infers
  `string | null`); formatValue catch path `value as unknown as string`
  (TS2352-probed double cast) and parseValueForComparison empty-string
  crash preserved verbatim.
- Lint: first pass 2 errors (style/arrow-parens on the new filter/every
  callbacks) → fixed to as-needed; second pass held exactly.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit
  **439P/0F of 439** · lint 0E/**866W** (held exactly) · generate:dts
  no drift (SFC-only batch, no public .ts change → apidoc parity N/A) ·
  ratchet 2856 → **2797 (−59)** lowered in the same commit · preview
  :3000 HTTP 200.
- Commit: `e6b478254` `types(any-eradication): batch 1.4c — DatePicker.vue
  internals (59→0)` (+2 files, +222/−203; post-commit dts:drift green).

### Batch 1.4d — InputNumber.vue internals (SFC)

- Scope: InputNumber.vue 50→0 (ratchet 2797 → **2747, −50**; SFC-only —
  no .d.ts mirror change, no public .ts change).
- Refs/closures typed per module census: `input` →
  `ref<{ $el: HTMLInputElement } | null>` (InputText root is `<input>`),
  `clearIcon` → `ref<{ $el: HTMLElement } | null>` (DatePicker L351
  precedent); `_index` → `(d: string) => number | undefined` (Map.get),
  `timer` → `ReturnType<typeof setTimeout> | undefined` (ScrollPanel L41
  precedent), `lastValue` → `string | undefined`, `styleExposed` →
  `Record<string, unknown>` (flag-list L104/L388 pattern; assignable to
  core `exposed?: Record<string, any>`).
- Event handlers typed by DOM kind (InputText has no defineEmits → native
  fallthrough listeners): keydown/keypress → KeyboardEvent, paste →
  ClipboardEvent, focus/blur → FocusEvent, clear/mousedown → MouseEvent;
  repeat/spin pass-through → `Event`. onInputBlur keeps its local `input`
  shadow via `event.target as HTMLInputElement` (DatePicker precedent);
  window clipboardData fallback → `(window as unknown as { clipboardData:
  DataTransfer })` (InputChips L214 precedent).
- Value domain: updateValue/updateInput/handleOnInput/isValueChanged/
  validateValue/updateModel → `string | number | null` cluster; `operation`
  → string-literal union ('insert' | 'range-insert' | 'delete-single' |
  'delete-range' | 'delete-back-single'; updateInput adds 'spin' — all six
  compared in the body). updateConstructParser → `unknown` pair
  (heterogeneous watched props — string/number/boolean/null/undefined;
  compare-only).
- Probes: TS2365 fires on `string | number < number` → validateValue
  comparisons get `(value as number)` casts; `string | number !== null`
  clean (no TS2367); `formatter.format(value as number)` for
  Intl.NumberFormat; `.replace(_numeral, _index as unknown as (substring:
  string) => string)` (lib.es5 replacer must return string; avoids an
  `any` token); setAttribute sites `as string` (DOM coerces — runtime
  identical); `parseValue(valueStr as string)` sound because updateValue's
  real call paths pass string|null (the number assignment lives in the
  Tab/Enter branch, which never calls updateValue).
- `!` invariants: input ref mounted before any handler runs (unguarded
  `input.value!.$el.*` sites, Slider `rootEl.value!` precedent);
  selectionStart/End `!` at arithmetic sites (lib types them
  `number | null`); guarded read inside `if (input.value)` (spin) stays
  naturally narrowed; `lastValue!` read gated by isSpecialChar (assigned
  immediately before).
- Runtime behavior unchanged: casts/`!` only.
- Gates: diatonicvue typecheck 0E (one iteration: TS2345 parseValue(valueStr))
  · showcase typecheck 0E · unit **439P/0F of 439** · lint 0E/**866W**
  (held exactly, first pass) · generate:dts no drift (SFC-only → apidoc
  parity N/A) · ratchet 2797 → **2747 (−50)** lowered in the same commit ·
  preview :3000 HTTP 200.
- Commit: `843ffef80` `types(any-eradication): batch 1.4d — InputNumber.vue
  internals (50→0)` (+2 files, +92/−90; post-commit dts:drift green).

### Batch 1.4e — ColorPicker.vue internals (SFC)

- Scope: ColorPicker.vue 37→0 (ratchet 2747 → **2710, −37**; SFC-only —
  no .d.ts mirror change, no public .ts change).
- Local `HSB`/`RGB` interfaces (DatePicker `DateMeta` placement/comment
  precedent) mirroring the 1.4a public cluster `string | {h,s,b} | {r,g,b} |
  null`; color-math cluster typed: validateHSB →
  `{ h: number | null, s: number, b: number }` → `HSB` (null hue = localHue
  before the first pick; Math.max coercion preserved via `as number`),
  validateRGB/RGBtoHSB/HSBtoRGB/RGBtoHEX/HSBtoHEX → `HSB`/`RGB`/`string`,
  toHSB → `string | HSB | RGB | null` → `HSB` with an `HSB | undefined`
  local (`!` invariants preserve the original crash on an unknown `format`;
  switch cases get `as string`/`as RGB`/`as HSB` per the documented format
  contract).
- HSBtoRGB `null as any` ×3 → `null as number | null`; Math.round read
  sites get `!` (every branch assigns all three before return).
- `hsbValue` → `HSB | null` + `!` at the 9 read sites (house style:
  Slider/TieredMenuSub nullable + use-site `!`; the immediate watch
  assigns during setup before any handler runs).
- Module state: listener handles → `((event: Event) => void) | null`
  (outside click, DatePicker L305 precedent) / `((event: MouseEvent) =>
  void) | null` (mousemove/mouseup; onDrag's wider param assigns
  contravariantly); `scrollHandler` → `ConnectedOverlayScrollHandler |
  null`; `styleExposed` → `Record<string, unknown>` (flag-list L104/L388
  pattern); `state` → `reactive<Record<string, unknown>>` (1.2d
  CascadeSelect precedent).
- Drag path: pickColor/pickHue/updateModel/onColorDragStart/onDrag/
  onHueDragStart → `MouseEvent | TouchEvent` (template wires mousedown +
  touchstart/touchmove; document mousemove feeds onDrag). The original's
  `event.pageX || event.changedTouches[0].pageX` is preserved verbatim via
  two named casts (`event as MouseEvent`/`event as TouchEvent` — TieredMenu
  L248 / DataTable L1701 cast precedent); the `||` short-circuit keeps the
  runtime reads identical. No converted precedent existed (Splitter/
  Carousel/GalleriaThumbnails are phase 1.5).
- Handlers by DOM kind: onInputKeydown → KeyboardEvent;
  onColorMousedown/onHueMousedown/onOverlayClick → MouseEvent;
  isInputClicked + the outside-click closure → `Event` with `event.target
  as Node` (DatePicker L1339 / ColumnFilter precedent). Transition hooks →
  `el: Element` + `as HTMLElement` for ZIndex (DatePicker L1098/L1120
  precedent). Five ref callbacks → `Element | ComponentPublicInstance |
  null` + `as HTMLElement | null` (DatePicker L3267 precedent;
  ComponentPublicInstance type import added).
- Runtime behavior unchanged: casts/`!` only.
- Gates: diatonicvue typecheck 0E (one iteration: TS2345 ×2 at updateModel's
  HSBtoHEX/HSBtoRGB call sites) · showcase typecheck 0E · unit
  **439P/0F of 439** · lint 0E/**866W** (held exactly, first pass) ·
  generate:dts no drift (SFC-only → apidoc parity N/A) · ratchet 2747 →
  **2710 (−37)** lowered in the same commit · preview :3000 HTTP 200.
- Commit: `fde6b8e75` `types(any-eradication): batch 1.4e — ColorPicker.vue
  internals (37→0)` (+2 files, +98/−71; post-commit dts:drift green).

### Batch 1.4f — InputMask.vue + Password.vue internals (SFC)

- Scope: InputMask.vue 23→0 + Password.vue 19→0 (ratchet 2710 → **2668, −42**;
  SFC-only — no .d.ts mirror change, no public .ts change).
- InputMask caret(): local `LegacyDocument`/`LegacyTextRange` interfaces
  (function-property signatures — `ts/method-signature-style` flags shorthand
  method syntax) + `MaskInputEl` = `Omit<HTMLInputElement,
  'setSelectionRange'> & { setSelectionRange?, createTextRange? }` — the two
  runtime-probed members are typed optional (lib.dom declares
  setSelectionRange required → TS2774 on the truthiness probes); the Omit
  keeps every other native input member (value/blur/dispatchEvent/
  offsetParent/activeElement comparisons). lib.dom has neither `TextRange`
  nor `Document.selection` (probe TS2304/TS2551) → direct
  `document as LegacyDocument` casts (probe: no double cast needed) + `!`
  at the two optional-member use sites.
- `onInput` is bound to both `@input` (InputEvent) and `@compositionend`
  (CompositionEvent — no `isComposing` member, probe TS2339) → union
  parameter + `(event as InputEvent).isComposing` cast; the composition-end
  path reads `undefined` → falsy, exactly as before.
- InputMask module state: `caretTimeoutId` → `ReturnType<typeof setTimeout>
  | undefined` (probe TS2322: plain `number` fails under @types/node);
  `tests` → `(RegExp | null)[]` + `!` at the three `.test()` call sites
  (element-access narrowing doesn't survive mutable loop indices);
  `pos`/`begin`/`end`/`p`/`c`/`next` concrete types; `caret()` →
  `{ begin, end } | undefined` + `!` at its 3 dereferencing call sites
  (originals crash identically); `selectionStart/End` `!` (1.4d precedent).
  Handlers by DOM kind: InputEvent/FocusEvent/KeyboardEvent/ClipboardEvent +
  `(event.target as HTMLInputElement).value` casts (Textarea precedent).
- Password: `meter` → `ref<PasswordMeterStateOptions | null>` (type import
  from './Password'); `infoText` → `string | null | undefined` (locale
  computeds are optional — `weak?: string`); `input` → `ref<{ $el:
  HTMLInputElement } | null>` (InputNumber precedent) + `!` at use sites;
  `scrollHandler` → `ConnectedOverlayScrollHandler | null`; `overlay` →
  `HTMLElement | null` (Select/CascadeSelect precedent) with `overlayRef`
  callback `Element | ComponentPublicInstance | null` + `as HTMLElement |
  null` and transition hooks `el: Element` + `as HTMLElement` (1.4e);
  onOverlayClick → MouseEvent; onInput/onInvalid/onClearClick → `Event`;
  `checkPasswordStrength(value: string)` with `label: string | null |
  undefined`; `meterDataP` computed key `[meter.value?.strength as string]`
  (probe TS2464 rejects `string | undefined` keys).
- Runtime behavior unchanged: casts/`!`/annotations only.
- Gates: diatonicvue typecheck 0E (one iteration: TS2774 ×3 always-defined
  probes + TS2531 ×2 `tests[i]!` + template contravariance on
  `@compositionend` → union param) · showcase typecheck 0E · unit
  **439P/0F of 439** · lint 0E/**866W** (r1: 872W — 6×
  `ts/method-signature-style` on the new interfaces, fixed to function
  properties; a parallel lint run then raced the concurrent dts regen and
  transiently reported 8371E on regenerated `.d.ts` files — fresh post-
  commit run, zero overlap: 866W held exactly) · generate:dts no drift
  (SFC-only → apidoc parity N/A) · ratchet 2710 → **2668 (−42)** lowered
  in the same commit · preview :3000 HTTP 200.
- Commit: `9e485cb6d` `types(any-eradication): batch 1.4f — InputMask.vue +
  Password.vue internals (42→0)` (+3 files, +110/−72; post-commit
  dts:drift green).

### Batch 1.4g — InputOtp.vue + Slider.vue internals (SFC)

- Scope: InputOtp.vue 19→0 + Slider.vue 20→0 (ratchet 2668 → **2629, −39**;
  SFC-only — no .d.ts mirror change, no public .ts change).
- InputOtp: `tokens` → `ref<string[]>` (watch assigns `split('')` /
  `new Array(length)` — the any[] overload fits); `findNextInput`/
  `findPrevInput` → `(element: Element): HTMLInputElement | undefined`
  (nodeName === 'INPUT' branch carries an `as HTMLInputElement` cast —
  callers read .focus()/.select()); moveToPrev/Next →
  `InputEvent | KeyboardEvent` with `event.target as Element` (the original
  crashes on a null target — cast preserves it); handlers by DOM kind:
  onInput → InputEvent (`inputType` probe intact), onPaste → ClipboardEvent
  (+ `clipboardData!` — lib.dom declares it nullable; the original would
  throw on null), onFocus/onClick → target `as HTMLInputElement` for
  .select(), onKeyDown → KeyboardEvent + two target casts; getTemplateEvents
  arrows typed by their DOM event; `isNaN(pastedCode as unknown as
  number)` — lib's isNaN signature is narrower than the runtime coercion
  (DataTable `'0' as unknown as number` precedent).
- Slider: drag path → 1.4e shape — onDragStart/onDrag/onDragEnd + both
  document listener handles → `MouseEvent | TouchEvent` (template wires
  touchstart/touchmove/touchend + mousedown; document mousemove/mouseup
  feed onDrag/onDragEnd); setValue's `event.touches ? touches[0].pageX :
  pageX` probe preserved verbatim via two named casts per coordinate
  (ColorPicker 1.4e precedent); onBarClick → MouseEvent +
  `event.target as Element` for getAttribute (signature takes Element);
  onKeyDown/decrementValue/incrementValue → KeyboardEvent; updateModel →
  `MouseEvent | TouchEvent | KeyboardEvent` + `nextValue: number`.
- `handleIndex` declaration widened to `number | null | undefined` — the
  template calls onDragStart/onKeyDown without an index on the single
  handle, so the original's runtime domain really includes undefined
  (`handleIndex = index` must not coerce it); the four `value.value[index]`
  reads get `!` (same shape as the existing `value.value[handleIndex!]`).
- Runtime behavior unchanged: casts/`!`/annotations only (+52/−52 symmetric).
- Gates: diatonicvue typecheck 0E (one iteration: TS18047 clipboardData +
  TS2345 isNaN string + TS2538 ×4 undefined index) · showcase typecheck
  0E · unit **439P/0F of 439** · lint 0E/**866W** (backgrounded lint r1
  raced the concurrent dts regen and transiently reported 8327E on
  regenerated `.d.ts` files; sequential re-run with zero overlap: 866W
  held exactly) · generate:dts no drift (SFC-only → apidoc parity N/A) ·
  ratchet 2668 → **2629 (−39)** lowered in the same commit · preview
  :3000 HTTP 200.
- Commit: `c8749af33` `types(any-eradication): batch 1.4g — InputOtp.vue +
  Slider.vue internals (39→0)` (+3 files, +52/−52; post-commit dts:drift
  green).

### Batch 1.4h — Editor.vue + FileUpload.vue + FileContent.vue internals (SFC)

- Scope: Editor.vue 11→0 + FileUpload.vue 22→0 + FileContent.vue 2→0
  (ratchet 2629 → **2594, −35**; SFC-only — no .d.ts mirror change, no
  public .ts change).
- Editor: quill 2.0.3 bundles types (`quill.d.ts` adjacent to `main`; the
  stale "quill ships no type declarations" comment updated) —
  `let quill: Quill | null | undefined` (no initializer, first read
  `undefined`); window global probe → `(window as unknown as {
  Quill?: EditorQuillConstructor }).Quill`; parceljs branch → `new
  (QuillModule as unknown as EditorQuillConstructor)(...)` (an ESM
  namespace is not constructable per the types), webpack branch infers
  `QuillModule.default`; `on('text-change'|'selection-change')` handler
  params inferred from quill's literal event overloads (Delta/Range/
  EmitterSource); `renderValue(value: string)`; `styleExposed` →
  `Record<string, unknown>`; `formats` prop → `PropType<string[]>` —
  matches the already-published `Editor.d.ts` (`formats?: string[]`) and
  fixes the configuration object at all three `new` sites; TS1363 forbids
  default+named in one `import type`, so two type-only imports from
  'quill' (import-x no-duplicates exempts type-only imports — probe
  verified). Import placement per the TieredMenu precedent: imports live
  in `<script setup>` only (import/first flags the plain block and its
  --fix corrupts the SFC), while the `EditorQuillConstructor` type
  declaration stays in the plain block — type declarations in `<script
  setup>` are function-scoped (TS2304 probe); imports are hoisted to
  module scope, so the plain block sees them.
- FileUpload: `files`/`uploadedFiles` → `ref<FileUploadFile[]>` — the
  existing public `FileUploadFile extends File { objectURL?: string }`
  from './FileUpload' (1.4f Password→'./Password' precedent; type-only =
  runtime-erased); `messages` → `ref<string[] | null>([])` + `!` at the
  three push sites; `progress` → `ref<number | null>(null)` (ProgressBar
  `value` prop carries `default: null`); `fileInput`/`content` → typed
  refs + `!` at the unguarded `.click()`/addClass/removeClass sites;
  `onFileSelect(event: Event | DragEvent)` with `(event as DragEvent)
  .dataTransfer` double-cast + `(event.target as HTMLInputElement)
  .files`, `eventFiles!` for-of (lib.dom FileList is iterable under
  dom.iterable); xhr progress → `ProgressEvent`; drag handlers →
  `DragEvent` (onDrop's `event.dataTransfer ? ... : ...` narrows within
  the expression — no cast); helpers (isFileSelected/validate/
  isFileTypeValid/getFileExtension/isImage) take `File`; `isIE11` →
  house window/document probe casts; `(file as FileUploadFile)
  .objectURL = ...`; `duplicateIEEvent: boolean | undefined`; `exposed:
  Record<string, unknown>`; `setAttribute('data-p-highlight', true as
  unknown as string)` — DOM coerces identically.
- FileContent: `files` prop → `PropType<FileUploadFile[]>`;
  `formatSize(bytes: number)`.
- Runtime behavior unchanged: casts/`!`/annotations only (+75/−58).
- Gates: diatonicvue typecheck 0E (iterations: TS2345 `formats` unknown[] vs
  QuillOptions string[] ×3 `new` sites → PropType; TS18047 `eventFiles`
  nullable → `!`; TS2304 cross-block type scope → declaration back in the
  plain block) · showcase typecheck 0E · unit **439P/0F of 439** · lint
  0E/**866W** (first run on the intermediate tree caught 2E — import/first
  - import/no-named-default on `{ default as Quill }` in the plain block;
  fixed per TieredMenu precedent, re-run green) · generate:dts no drift
  (256 generated, zero diff — SFC-only → apidoc parity N/A) · ratchet
  2629 → **2594 (−35)** lowered in the same commit · post-commit
  dts:drift green · preview :3000 HTTP 200.
- Commit: `e3f627674` `types(any-eradication): batch 1.4h — Editor.vue +
  FileUpload.vue + FileContent.vue internals (35→0)` (+4 files,
  +75/−58).

### Batch 1.5a — tree public surface (Tree.ts keys maps)

- Scope: Tree.ts 9→7 + Tree.d.ts mirror 9→7 (ratchet 2594 → **2590, −4**;
  public .ts change → apidoc parity). TreeNode.ts 3→3 — all keep, new flag
  row, no file change.
- `TreeExpandedKeys` value `any` → `boolean`; `TreeSelectionKeys` value →
  `boolean | { checked: boolean, partialChecked: boolean }` — exact
  TreeTable.ts shapes (1.3e-i precedent). Runtime evidence: tree-family
  writes to the maps are `= true` / `delete` / spread-copies (Tree.vue
  onNodeClick paths) and `{ checked, partialChecked }` objects (TreeNode.vue
  propagateDown/Up); reads are `=== true` / truthy / `.checked` /
  `.partialChecked` — nothing else. T0.3 had already narrowed TreeSelect's
  modelValue/defaultValue to `TreeSelectionKeys` (interface was dead-weight
  `TreeNode | any` until now); TreeTable's twins converted in 1.3e-i —
  Tree's were the last `any`-valued keys maps in the tree family.
- Ripple — 4 typed union reads, all erasure-identical narrowing casts to
  the object member: Tree.vue `isChecked` (dead-for-parity code, NB comment
  kept), TreeNode.vue `checked` + `partialChecked` computeds, TreeSelect.vue
  `isSelected`. propagateDown/Up carry `any` params (SFC internals — later
  tree SFC batch) so their reads/writes are untouched; TreeTable.ts L841
  `@param {TreeSelectionKeys}` is a stale JSDoc reference only (actual param
  type TreeTableSelectionKeys); TreeSelect.d.ts references the maps by name
  (import) — no mirror churn there.
- Keeps: TreeNode `data?: any` (showcase TemplateDoc binds
  `slotProps.node.data` → `:href` ×4; consumer payload, no runtime evidence)
  - TreeNode model `[key: string]: any` index signature (MenuItem-row
  extension-point class) + Slots catch-all `[key: string]: (node: any) =>
  VNode[]` ×4 repo-wide (Tree, InputGroup, InputGroupAddon, OrganizationChart
  — `@todo` placeholder) — 2 new flag rows; pre-existing rows cover the
  rest: instance (row 23), PT generics ×3 (row 32), PT attrs bag (row 27),
  `dt?: DesignToken<any>` (row 26).
- Runtime behavior unchanged: casts/annotations only (+12/−9).
- Gates: diatonicvue typecheck 0E (first pass) · showcase typecheck 0E (first
  pass) · unit **439P/0F of 439** · lint 0E/**866W** (held exactly, first
  pass — run strictly after generate:dts completed, no overlap per the
  1.4g/1.4h race rule) · generate:dts exit 0, 256 declarations, only
  Tree.d.ts mirror changed (pre-commit check = no UNEXPECTED drift; the
  dts:drift run on the WIP tree legitimately flagged the dirty mirror —
  it diffs against committed state, so it is a post-commit gate) · apidoc
  parity vs pre snapshot: **LOST 0 · ADDED 0 · CHANGED 1** (tree — exactly
  2 type strings, the keys-map value types, 1:1 with edit sites) · ratchet
  2594 → **2590 (−4)** lowered in the same commit · post-commit dts:drift
  green (4 packages, zero diff) · preview :3000 HTTP 200.
- Commit: `c78777552` `types(any-eradication): batch 1.5a — tree public
  surface — TreeExpandedKeys/TreeSelectionKeys maps` (+6 files, +12/−9).

### Batch 1.5b — Tree.vue internals (50 → 0)

- Scope: Tree.vue 50→0 (ratchet 2590 → **2540, −50**; SFC-only — zero
  `.d.ts` mirror change, apidoc parity N/A). Census-first: every one of the
  50 sites resolved from in-repo wire evidence (TreeNode.vue emit payloads,
  TreeDragDropService.js shapes, Tree.ts public interfaces) — nothing kept,
  no new flag rows.
- Local payload interfaces in `<script setup>`: `TreeDragEvent` (service
  startDrag wire `{node, subNodes, index, scope}` — TreeNode.vue L584 call
  site), `TreeClickEvent` (TreeNode node-click relay
  `{originalEvent, nodeTouched, node}`), `TreeFilterParams` (the shared
  filter object threaded through findFilteredNodes/isFilterMatched); inline
  types for the checkbox-change (`{node, check, selectionKeys}`),
  node-dragenter/leave (`{node}`) and value-change (`{nodes}`) payloads.
  Node/handler params → public `TreeNode` from `diatonicvue/treenode`;
  `TreeExpandedKeys`/`TreeNodeDropEvent`/`TreeSelectionKeys` from `./Tree`
  (self-module relative type import — Badge/DataTable house style).
- **TreeNode alias** (`import type { TreeNode as TreeNodeType }`): the file
  imports the TreeNode component as a value for the template, so the type
  needs an alias — first alias precedent in the repo (none existed);
  TreeTableRow/TreeTable use the plain name because they have no component
  collision.
- State/lets: `dragDropService: ReturnType<typeof useTreeDragDropService> |
  null` (service is internal-only plain JS — not in package.json exports,
  inferred params stay internal; `ReturnType` avoids naming them) + cleanup
  lets `(() => void) | null`; NO `= null` initializers (preserve the
  original's undefined-start semantics). State reactive:
  `d_expandedKeys: (props.expandedKeys || {}) as TreeExpandedKeys`
  (erasure-identical cast), `filterValue: null as string | null` (Listbox
  L153 precedent), drag-state fields typed from the wire evidence;
  `exposed: Record<string, unknown>` (FileUpload L200 precedent — the
  option type accepts it).
- DOM handlers: the four root drag handlers take exact `DragEvent`
  (intersection params break vue-tsc template contravariance — verified by
  probing); `event.dataTransfer!` (both branches),
  `(event.currentTarget as HTMLElement)` for getBoundingClientRect in
  onDragLeave; lib.dom MouseEvent HAS `x`/`y` (verified) so the drop-edge
  comparisons need no cast; `onFilterKeyup(event: KeyboardEvent)` +
  `(event.target as HTMLInputElement).value` (Listbox onFilterChange +
  Slider precedent). InputText declares neither modelValue nor keyup —
  attrs fallthrough; typed handlers on it typecheck (Listbox keydown
  precedent).
- Cast removals (all decorative — the operands were already `any`):
  `(base.hostInstance as any).$diatonicvue...` → direct read (hostInstance is
  `any` in UseBaseComponentReturn; Carousel.vue L147 direct-access
  precedent), `props.value as any[]` → direct for-of,
  `(valueToRender.value as any[])` → direct `.length` (union collapses to
  any).
- `!` at unguarded sites (no-non-null-assertion is OFF; runtime provably
  guarded): `dragDropService!` at the two stopDrag call sites (the third is
  narrowed by its own assignment), `state.dragNodeSubNodes!`/
  `state.dragNodeIndex!` at the splice sites, `state.filterValue!` in the
  filterText read (filteredValue only runs on a truthy filterValue),
  `processTreeDrop(dragNode!, dragNodeIndex!)` ×2 (allowDrop has proven
  dragNode non-null at runtime on both paths).
- **WithMetaKey `let _selectionKeys` stays an evolving let**: the else
  branch has a latent assignment gap (selectionMode neither single nor
  multiple); annotating it → TS2454 ×2 and "fixing" the gap would change
  runtime — recorded keep (original code verbatim).
- `parseInt(rect.right)` ×4 → `parseInt(String(...))`: DOMRect fields are
  numbers under the new typing; String() makes the coercion explicit and is
  identical at runtime (parseInt's own ToString step).
- Emits stay an untyped array: a typed `TreeEmitsOptions` would fail — the
  drop emit sends `dropNode: null` + an `accept` callback, violating the
  published `TreeNodeDropEvent` (`dropNode: TreeNode`). Out of 1.5b scope;
  carries no `any` token, so no ratchet/flag impact.
- Runtime behavior unchanged: type-only (+80/−55).
- Gates: diatonicvue typecheck 0E (iterations: TS2300 TreeNode duplicate →
  alias; TS2454 WithMetaKey → evolving let kept; TS18047 dataTransfer
  else-branch → `!`; TS2345 parseInt(number) ×4 → String(); TS2345
  processTreeDrop args ×2 → `!`; TS2724 a blanket re.sub corrupted the
  alias import's source name → restored; comment-prose corruption ×5 from
  the same re.sub → restored line-wise) · showcase typecheck 0E (re-run on
  the final tree after the comment/import-order fixes) · unit
  **439P/0F of 439** (re-run) · lint 0E/**866W** (first run on the
  intermediate tree caught 2E — perfectionist sort-named-imports +
  type-import-before-type-sibling on the new import block; fixed, re-run
  green; run strictly after generate:dts completed per the race rule) ·
  generate:dts exit 0, 256 declarations, zero `.d.ts` mirror change ·
  ratchet 2590 → **2540 (−50)** lowered in the same commit · post-commit
  dts:drift green (4 packages, zero diff) · preview :3000 HTTP 200.
- Commit: `ed06f0e46` `types(any-eradication): batch 1.5b — Tree.vue
  internals (50→0)` (+2 files, +80/−55 in Tree.vue).

### Batch 1.5c — TreeNode.vue internals (46 → 0)

- Scope: TreeNode.vue 46→0 (ratchet 2540 → **2494, −46**; SFC-only — zero
  `.d.ts` mirror change, apidoc parity N/A, no public type change —
  `label?: string` untouched). All 46 sites resolved from in-repo wire
  evidence (Tree.ts public interfaces, Tree.vue's `$pcTree` provider +
  exposed facade, TreeDragDropService.js shapes, DataTable.vue
  focusRowChange precedent) — nothing kept, no new flag rows. 49 scripted
  edits, each matched exactly once.
- Import resolution: `TreeNode as TreeNodeType` from `diatonicvue/treenode`
  (the component-collision alias pattern 1.5b established — this file
  imports the TreeNode component as a value for the recursive template),
  `TreeSelectionKeys` from `./Tree` (the three checkbox-propagation
  signatures), type-only `useTreeDragDropService` from
  `./TreeDragDropService` (referenced solely inside `ReturnType<>`).
- **`TreeHostFacade`** local interface: the read-side contract for the
  `$pcTree` inject (Tree.vue provides `base.hostInstance` — untyped in
  core): `allowNodeDrop(dropNode: TreeNodeType | null) => boolean` +
  unref-on-read drag state (`dragNode`/`dragNodeIndex`/`dragNodeSubNodes`)
  - `dragDropService: ReturnType<typeof useTreeDragDropService> | null`;
  `$pcTree!` ×5 at the read sites.
- Dead-option deletion with typed lets: the original declared
  `nodeTouched: false`/`toggleClicked: false` as root-level custom options
  — Vue never proxies unknown options, so the first read returned
  `undefined` (verified empirically); replaced by closure
  `let nodeTouched: boolean | undefined` / `let toggleClicked: boolean |
  undefined` WITHOUT initializers (mirrors the undefined-start semantics
  exactly; the `=== false` check in setTabIndexForSelectionMode depends on
  the distinction).
- `currentNode = ref<HTMLElement | null>(null)` (house pattern:
  Slider/Carousel/CascadeSelect/ScrollPanel) + `!` ×2 at guarded reads;
  DOM-walk helpers typed `Element`/`HTMLElement` with the `;(` prefix house
  pattern + `!` at provably-guarded sites (`parentElement!` ×3,
  `dataTransfer!` ×5, `dragDropService!` ×3 — no-non-null-assertion OFF).
- `focusRowChange(firstFocusableRow: Element, currentFocusedRow: Element,
  lastVisibleDescendant?: Element)` — exact DataTable.vue L1290 precedent
  (the third param is TreeNode-only); `tabIndex = '-1' as unknown as
  number` reuses the DataTable L1291 double-cast (lib.dom types tabIndex
  as number; the original assigns the string).
- `label(node)`: public type is `label?: string` only, but the original
  supported function labels — legacy branch preserved via
  `(node.label as () => string)()` (erasure-identical; NB comment in
  file). Tree-manipulation fns typed `TreeNodeType[]`/`string`;
  `props.rootNodes as TreeNodeType[]` (probe: props carry the index
  signature — direct cast OK); `exposed: Record<string, unknown>`
  (FileUpload precedent). Probes settled: index-signature `delete`,
  `parentElement!` chains, `cloneNode(true) as HTMLElement`.
- **antfu/curly parser-absorption trap** (the one iteration): the `;(`
  line directly after a bare `return` in `onArrowRight` tripped `Expect
  curly brackets` — the TS parser consumes a leading `;` as the return's
  terminator (`return ;` is a legal restricted production; no ASI needed),
  so the ReturnStatement node spans three lines → multi-line body →
  `requireCurly(cons)` = true. Evidence: AST probe (consequent source
  `"return\n\n  ;"`) + `--fix-dry-run` relocating the error to
  style/max-statements-per-line. The committed HEAD passed because the
  next statement started with `event` — no `;` token to absorb, pure ASI.
  Fix: drop the leading `;` after `return` (ASI + the restricted
  production already guarantee the split; `no-unexpected-multiline` is not
  enabled — verified), with an NB comment explaining why. The other five
  `;(` sites are block-initial/after-const — safe. Never `eslint --fix`
  SFCs (house rule — the `--fix` experiment was reverted from backup and
  the diff re-verified).
- Runtime behavior unchanged: type-only (+98/−75).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit
  **439P/0F of 439** (80 files) · lint 0E/**866W** (866W held exactly;
  the 1E curly error root-caused via AST probe, fixed by the no-`;`
  change, full re-run green) · generate:dts exit 0, 256 declarations,
  zero `.d.ts` mirror change · ratchet 2540 → **2494 (−46)** lowered in
  the same commit · post-commit dts:drift green (4 packages, zero diff) ·
  preview :3000 HTTP 200.
- Commit: `e0bcaf682` `types(any-eradication): batch 1.5c — TreeNode.vue
  internals (46→0)` (+2 files, TreeNode.vue +98/−75).

### Batch 1.5d — Galleria public surface (Galleria.ts value → unknown[])

- Scope: Galleria.ts 11→10 + Galleria.d.ts mirror 11→10 (ratchet 2494 →
  **2492, −2**; public .ts change → apidoc parity). The one resolvable
  site: `GalleriaProps.value?: any[] | null` → `unknown[] | null` —
  VirtualScroller.ts L241 `items?: unknown[] | unknown[][] | undefined |
  null` is the direct in-repo precedent (array-of-domain-data prop on a
  display component). Zero ripple: the SFCs declare runtime props
  (`value: { type: Array }` → vue-tsc infers `any[]` independently of the
  interface), in-package reads are index/length only, showcase passes typed
  arrays (assignable to `unknown[]`), and the item/caption/thumbnail slot
  scopes stay `any` (keep rows) so demo domain-field reads are unaffected.
  apidoc renders `unknown[]` cleanly (VirtualScroller precedent strings in
  index.json). The apidoc builder documents the generated `.d.ts` (the
  PascalCase `.ts` sources are excluded to avoid duplicate declarations —
  build-apidoc.mjs exclude glob), so the dts mirror is the parity path.
- Keeps (10 tokens, all flag-covered): `instance: any` + `attrs: any`
  (ALL PT-families row — **`attrs` gap closed**: 174 files repo-wide
  carried `attrs: any` with no row coverage; Listbox/Carousel retain it
  too), `parent: any` (TreeSelect row — Galleria named), `[key: string]:
  any` PT attrs bag (ALL row), `dt?: DesignToken<any>` (238-sites row),
  `containerStyle?`/`containerClass?: any` (style/class convention row —
  runtime `type: null`, consumed via GalleriaContent `:style`/`:class`
  L150-151), item/caption/thumbnail slot scopes `item: any` ×3 (L449/459/
  487 — PickList/OrderList/SelectButton row: showcase demos read
  `slotProps.item.itemImageSrc`/`alt`/`thumbnailImageSrc`, `unknown` would
  break showcase typecheck).
- Runtime behavior unchanged: one type-string edit (+3/−3 across .ts/.d.ts/
  ratchet).
- Gates: diatonicvue typecheck 0E (first pass) · showcase typecheck 0E (first
  pass) · unit **439P/0F of 439** (80 files) · lint 0E/**866W** (held
  exactly, first pass; run after the apidoc build + generate:dts
  completed, no overlap per the race rule) · generate:dts exit 0, 256
  declarations, only Galleria.d.ts mirror changed (1:1 with the edit
  site) · apidoc parity vs pre snapshot (`diff-apidoc.mjs --semantic`):
  **CHANGED 1 · LOST 0 · ADDED 0** — `GalleriaProps.props[value].type:
  "any[] | null" → "unknown[] | null"`, 1:1 with the edit site · ratchet
  2494 → **2492 (−2)** lowered in the same commit · post-commit dts:drift
  green (4 packages, zero diff) · preview :3000 HTTP 200.
- Commit: `30705ce7d` `types(any-eradication): batch 1.5d — Galleria
  public surface (value → unknown[])` (+3 files, +3/−3).

### Batch 1.5e — Galleria SFC internals (36 → 0)

- Scope: Galleria.vue 12→0 + GalleriaContent.vue 9→0 + GalleriaItem.vue
  15→0 (ratchet 2492 → **2456, −36**; SFC-only — no public .ts touched,
  zero dts diff, no apidoc parity needed).
- House precedents applied: closure lets without initializers for the dead
  root-level options (1.5c precedent) — `container: ComponentPublic
  Instance | null`, `mask: HTMLElement | null`, `documentKeydownListener:
  ((event: KeyboardEvent) => void) | null`; the `ReturnType<typeof
  setInterval>` form for `interval` (Carousel L91); transition hooks
  `el: Element` + inline `as HTMLElement` casts for ZIndex (DatePicker
  L1098/L1120); ref callbacks `Element | ComponentPublicInstance | null` +
  narrowing casts (DatePicker L3267); direct `base.hostInstance.$diatonicvue`
  reads (the 9 `as any` hostInstance casts were decorative); exact
  `MouseEvent`/`KeyboardEvent` handler types; `exposed: Record<string,
  unknown>` (FileUpload L200); `state.target: Element | null` +
  `focus(state.target as HTMLElement)`.
- GalleriaItem: the 4 `props.value as any[]` casts were decorative — vue
  3.5.47's inference for `{ type: Array, default: null }` supports
  `.length`/index access without null guards (probe-verified), so the
  casts drop cleanly. `indicatorContent` → `ref<HTMLElement | null>` with
  `!` at the 7 find/findSingle sites.
- GalleriaContent attrs: **`GalleriaContentAttrs` interface** — 23 members
  = exactly the $attrs keys the component reads (Galleria.vue's
  `v-bind="$props"` applies every prop default). First attempt used a type
  alias (the object-literal form's implicit index signature makes the
  direct `useAttrs()` cast legal — probe-verified), but lint errored:
  `ts/consistent-type-definitions` bans object-literal type aliases →
  interface + `as unknown as` double assertion (interfaces lack the
  implicit index signature; the double-assertion idiom is house-accepted —
  Listbox/InputOtp/FileUpload/TreeNode/Editor/ColumnFilter). JS output
  byte-identical (types erased); lint held 0E/866W.
- **Probe discovery 1 — `?? undefined` child-prop boundary**: the
  parent-facing type of a child prop `{ type: Array, default: null }` is
  `unknown[] | undefined` (typecheck error message; optional from the
  default, the null default does not leak as `| null`) — so
  `attrs.responsiveOptions` (`| null`) needed `?? undefined` at the
  GalleriaThumbnails binding. Runtime-convergent: the child's
  `default: null` absorbs undefined back to null.
- **Probe discovery 2 — v-if-ancestor template narrowing**: volar narrows
  template expressions through v-if ancestors. The first typecheck run
  had exactly ONE error (responsiveOptions) even though
  `:value="attrs.value"` had the same null-vs-undefined shape — because
  `<GalleriaThumbnails>` is nested inside the root
  `v-if="attrs.value && attrs.value.length > 0"`, which narrows
  `attrs.value` to a non-null array inside the subtree. Discrimination
  probes (bare/alias-source/v-if/v-model variants all erroring; then a
  narrowed/unnarrowed pair — unnarrowed errors, narrowed passes) confirmed
  the mechanism and ruled out every other context factor.
- Runtime behavior unchanged: type-only edits + one convergent
  `?? undefined`.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly after the interface
  fix) · ratchet 2492 → **2456 (−36)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000
  HTTP 200.
- Commit: `c9ae26a64` `types(any-eradication): batch 1.5e — Galleria SFC
  internals (36→0)` (+4 files, +86/−51).

### Batch 1.5f — GalleriaThumbnails.vue internals (39 → 0)

- Scope: GalleriaThumbnails.vue 39→0 (ratchet 2456 → **2417, −39**;
  SFC-only — no public .ts touched, zero dts diff, no apidoc parity needed).
- The 16 `props.value as any[]` casts were decorative — every read site is
  `.length` (number), and vue 3.5.47's inference for `{ type: Array }` props
  is `unknown[]` (the same `InferPropType` as the 1.5e probe's
  `unknown[] | undefined` parent-facing target), so the casts drop cleanly.
  The 7 hostInstance `as any` casts were likewise decorative —
  `hostInstance` is `any` in UseBaseComponentReturn (the GalleriaItem L290
  direct-read precedent).
- Closure lets (1.5e/1.5c precedent): `startPos: { x: number, y: number } |
  undefined`, `thumbnailsStyle: HTMLStyleElement | null`,
  `sortedResponsiveOptions: GalleriaResponsiveOptions[] | null`,
  `documentResizeListener: (() => void) | null`; `itemsContainer` →
  `ref<HTMLElement | null>` with `!` at the 7 find/findSingle sites plus the
  3 unguarded onUpdated style sites (find/findSingle take `Element`,
  `.style` needs HTMLElement).
- `sortedResponsiveOptions` narrows at the spread-assign site with
  `as GalleriaResponsiveOptions[]` — vue infers `type: Array` props as
  `unknown[]`, but the element reads (`.breakpoint`/`.numVisible`) are the
  evidence for the declared element type (Galleria.ts). New
  `import type { GalleriaResponsiveOptions } from './Galleria'`
  (type-import-first; Galleria.ts is interfaces-only, no cycle).
- Handler types from the template `$event` sources: `navBackward`/
  `navForward` → `MouseEvent | TouchEvent` (called from @click AND the
  touch path — the Slider union precedent), `onTouchStart`/`onTouchMove`
  /`onTouchEnd`/`changePageOnTouch` → `TouchEvent`, `onThumbnailKeydown`
  → `KeyboardEvent`, `onTransitionEnd` → `TransitionEvent` (reads
  `e.propertyName`), sort callback → `(data1: GalleriaResponsiveOptions,
  data2: GalleriaResponsiveOptions)`.
- **Lint trap — member-delimiter-style**: the first lint run had exactly
  ONE error — `startPos: { x: number; y: number }` used a semicolon
  between inline members; antfu's rule wants a comma
  (`{ x: number, y: number }`, the BodyRow L578 / ColumnFilter L306 /
  DataTable L642 precedent). Fixed → 0E/866W.
- Runtime behavior unchanged: type-only edits.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly after the delimiter
  fix) · ratchet 2456 → **2417 (−39)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000
  HTTP 200.
- Commit: `adb043a78` `types(any-eradication): batch 1.5f —
  GalleriaThumbnails internals (39→0)` (+2 files, +53/−50).

### Batch 1.5g — Carousel public surface (Carousel.ts value + class props)

- Scope: Carousel.ts 10→6 + Carousel.d.ts mirror 10→6 (ratchet 2417 →
  **2409, −8**; public .ts change → apidoc parity). Four resolvable sites:
  `CarouselProps.value?: any | undefined` → `unknown[] | null` (1.5d
  Galleria.ts L281 `value?: unknown[] | null` precedent; SFC `value: null`
  default; showcase passes typed `Product[]`), and `containerClass` /
  `contentClass` / `indicatorsContentClass?: any` → `string | undefined`
  (SFC `String` shorthand, no default — sibling `verticalViewPortHeight?:
  string | undefined` L285 house style). Zero ripple: Carousel.vue declares
  runtime props inline and does NOT reference CarouselProps (the L21-23
  comment marks `value: null` an untyped-prop mirror), showcase passes
  `containerClass="flex items-center"` (string) and `:value="products"`
  (array). The apidoc builder documents the generated `.d.ts`, so the dts
  mirror is the parity path.
- Evidence-driven split vs 1.5d: Galleria's `containerClass?` stayed `any`
  (runtime `type: null`, style/class convention row); Carousel's are
  `String` shorthand (unambiguous) → typed `string`. The runtime prop type
  decides, not the prop name.
- Keeps (6 tokens, all flag-covered): `instance: any` + `attrs: any` (ALL
  PT-families row — repo-wide), `parent: any` (TreeSelect row — **Carousel
  named**), `[key: string]: any` PT attrs bag (ALL row), `dt?:
  DesignToken<any>` (238-sites row), item-slot scope `data: any` L361
  (**PickList/OrderList/SelectButton/Galleria row extended**: showcase
  BasicDoc/CircularDoc read `slotProps.data.image`/`name`/
  `price`/`inventoryStatus`, `unknown` would break showcase typecheck).
- Runtime behavior unchanged: four type-string edits (+9/−9 across .ts/.d.ts/
  ratchet).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly; re-certified after
  the apidoc build, no overlap per the race rule) · generate:dts exit 0,
  256 declarations, only Carousel.d.ts mirror changed (1:1 with the edit
  sites) · apidoc parity vs pre snapshot (`diff-apidoc.mjs --semantic`):
  **CHANGED 4 · LOST 0 · ADDED 0** —
  `value: "any" → "unknown[] | null"` + 3 class props `"any" → "string"`,
  1:1 with the edit sites · ratchet 2417 → **2409 (−8)** lowered in
  the same commit · post-commit dts:drift green (4 packages, zero diff) ·
  preview :3000 HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `6c46a1650` `types(any-eradication): batch 1.5g — Carousel
  public surface (value → unknown[], class props → string)` (+3 files,
  +9/−9).

### Batch 1.5h — Carousel.vue SFC internals (event handlers, step, responsive, aria)

- Scope: Carousel.vue 18→0 (ratchet 2409 → **2391, −18**; SFC-only batch —
  no public .ts touched → generate:dts + apidoc parity skipped; the SFC
  declares runtime props inline and never references CarouselProps, so 1.5g
  has zero ripple here). All 18 tokens evidence-driven; the nav-event union,
  step page flow, and responsive cast probe-verified before editing
  (/tmp/opencode/navevent-probe.ts).
- Nav events: `navBackward`/`navForward` `e: any` → `CarouselNavEvent`
  (named alias `Event | Record<string, never>` — VirtualScroller VIndex /
  AutoComplete AutoCompleteOption alias precedent). The props.page watcher
  calls `navForward({}, newValue)`/`navBackward({}, newValue)` (L152/L155) —
  probe: plain `Event` REJECTS `{}` (its @ts-expect-error was satisfied),
  the union accepts `{}` + the template MouseEvent/TouchEvent; only
  `.cancelable` + `.preventDefault()` are read and the `e.cancelable` guard
  keeps the placeholder from reaching preventDefault. onIndicatorClick →
  `MouseEvent` (@click $event; GalleriaItem navBackward precedent);
  onTouchStart/onTouchMove/onTouchEnd + changePageOnTouch → `TouchEvent`
  (@touch*; changedTouches/cancelable/preventDefault); onIndicatorKeydown →
  `KeyboardEvent` (@keydown; .code + preventDefault).
- step: `page: any` → `number | undefined` (callers `step(1, index)`/
  `step(-1, index)` with `index?: number`, `step(-1, 0)`,
  `step(-1, d_page.value + 1)`; probe-verified reassignment-to-number flow;
  ends at `emit('update:page', page)` + `d_page.value = page`).
- Responsive: the three `props.responsiveOptions as any[]` casts
  (calculatePosition twice, createStyle once) → `as CarouselResponsiveOptions[]`
  via a new sibling type-import `import type { CarouselResponsiveOptions }
  from './Carousel'` on L2 (GalleriaThumbnails L2 / Badge L2 convention);
  `matchedResponsiveOptionsData: any` → `Pick<CarouselResponsiveOptions,
  'numVisible' | 'numScroll''` (initialized `{numVisible, numScroll}`,
  reassigned to a full `res`; only those two fields read). `sort<T>` +
  `localeComparator(): (val1: string, val2: string) => number` infer
  `T = string` on the `.breakpoint` values — tighter than the old `any`.
- Refs/state: `startPos: any` → `{ x: number, y: number } | undefined` +
  `!` at the four guarded reads (GalleriaThumbnails L92/L452/L455
  precedent); `d_oldValue = ref<any>(null)` → `ref<unknown[] | null>(null)`
  (mirrors the 1.5g-typed `props.value`; written from props.value L176/701,
  read `d_oldValue.value!.length` L668).
- d_circular: `(props as any).allowAutoplay` → `(props as { allowAutoplay?:
  boolean }).allowAutoplay` — `allowAutoplay` is NOT a declared SFC prop
  (the inline props + baseComponentProps `{pt, ptOptions, unstyled, dt}` lack
  it; Carousel.ts L190's `allowAutoplay: boolean` sits in a state interface,
  not props; the L104 local `allowAutoplay` ref is a different binding), so
  the read is always `undefined` at runtime; the structural cast keeps the
  exact read, drops the `any`.
- Aria: `ariaSlideNumber`/`ariaPageLabel` `value: any` → `number` (call
  sites pass `index` / `i + 1`). vue-tsc types the v-for index over the
  `value: null` prop as `string | number` → one template coercion
  `ariaSlideNumber(Number(index))` (L800), matching the file's own
  `Number(index)` pattern at L799/802/803 (identity at runtime — v-for
  over an array always yields numeric indices). The `.replace` receiver is
  `any` (base.hostInstance is any in UseBaseComponentReturn) so no String()
  coercion is needed.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2409 →
  **2391 (−18)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `cffb21467` `types(any-eradication): batch 1.5h — Carousel.vue
  SFC internals (nav/touch/keydown events, step page, responsive options,
  aria params)` (+2 files, +31/−24).

### Batch 1.5i — Paginator public surface (template + paginatorContainer; DataTable coupling)

- Scope: Paginator.ts 7→5 + mirrors (ratchet 2391 → **2385, −6**; public .ts
  change → generate:dts + apidoc parity). Three resolvable sites; four kept
  (flag-covered): `<T = any>` −2 (TieredMenu generic-PT-family row),
  `instance: any` (ALL PT-families row), `[key: string]: any` (ALL PT-attrs
  row), `dt?: DesignToken<any>` (238-sites row).
- `paginatorContainer?: PaginatorPassThroughOptionType<T> | any` → drop the
  `| any`: repo-wide grep — sole occurrence; every sibling option in the same
  interface is the plain union, which is exactly the PT runtime contract
  (attributes | function | string | null | undefined). Generator artifact.
- `template?: any | string` → `Record<string, string> | string`: runtime
  `[Object, String]` (Paginator.vue L45-48); the object form is a
  breakpoint → space-separated-template-string map (showcase ResponsiveDoc
  `{'640px': '...', default: '...'}`; runtime `.split(' ')` on every value
  — values must be strings). The flag row said "keep until phase 1.5
  (Paginator conversion)" — this is that conversion; the row is removed as
  resolved.
- DataTable coupling (same flag row): `paginatorTemplate?: any | string` →
  `Record<string, string> | string` (DataTable.ts L936). DataTable passes it
  straight into Paginator's `template` prop (DataTable.vue L2689
  `:template="paginatorTemplate"`; same `[Object, String]` runtime L81-84)
  — the row's rationale: narrowing the sender without the receiver splits the
  doc surface, so both narrow together. Zero in-repo ripple: no importer of
  PaginatorProps/DataTableProps outside their own files; the SFCs declare
  runtime props inline (`[Object, String]`) and never reference the
  interfaces.
- apidoc parity vs pre snapshot: **CHANGED 3 · LOST 0 · ADDED 0** —
  `template`/`paginatorTemplate` `"any" → "string | Record<string, string>"`
  (builder normalizes union order) + `paginatorContainer` `"any" →
  "PaginatorPassThroughOptionType<T>"`, 1:1 with the edit sites.
- Runtime behavior unchanged: three type-string edits (+7/−7 across .ts/.d.ts/
  ratchet).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly; certified after the
  apidoc build, no overlap per the race rule) · generate:dts exit 0, 256
  declarations, mirrors 1:1 (Paginator.d.ts −2 + DataTable.d.ts −1) ·
  ratchet 2391 → **2385 (−6)** lowered in the same commit · post-commit
  dts:drift green (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `db91db96c` `types(any-eradication): batch 1.5i — Paginator
  public surface (template → Record<string, string> | string,
  paginatorContainer PT union)` (+5 files, +7/−7).

### Batch 1.5j — Paginator SFC internals (18 tokens → 0)

- Scope: Paginator.vue 12 + JumpToPageDropdown 2 + RowsPerPageDropdown 2 +
  JumpToPageInput 1 + PageLinks 1 (ratchet 2385 → **2367, −18**; SFC-only
  batch → generate:dts + apidoc parity skipped, ratchet still counts).
- styleElement: `any` → `HTMLStyleElement | null` (Carousel.vue L93/L536-573
  has the identical createStyle shape and narrows same-scope without `!`;
  DataTable's `styleElement!` differs only because its reads live in other
  functions).
- templateItems `keys`: `Record<string, string | string[]>` during mutation
  (L83 assigns a string default, the loop assigns string[] via
  `.split(' ').map`), concrete `Record<string, string[]>` at both returns
  (post-loop invariant the v-for relies on); `props.template as any` →
  `as Record<string, string>` (3 sites; object form = breakpoint → template
  string, settled in 1.5i; `hasBreakpoints()` returns boolean, no predicate).
- Link handlers: changePageToFirst/Prev/Next/Last `(event: any)` →
  `MouseEvent` — the four link components declare no defineEmits and use
  default inheritAttrs, so `@click` falls through to the root `<button>`
  natively; bodies call `event.preventDefault()`. changePageLink →
  `{ originalEvent: MouseEvent, value: number }` (PageLinks' `click` emit
  payload); PageLinks' own `onPageLinkClick` event → `MouseEvent` (bound to
  a native `<button>` at L61).
- exposed facade: `Record<string, any>` → `Record<string, unknown>` (9
  converted-component precedents; assignable to UseBaseComponent's
  `exposed?: Record<string, any>`).
- Dropdown opts: `any[]` → `{ label: string, value: number }[]` (JumpToPage
  value = loop index; RowsPerPage value = row count per public
  `rowsPerPageOptions?: number[]` — `props.options[i] as number` bridges the
  untyped `options: Array` runtime prop). onChange `any` → `number` (flows
  to changePage/onRowChange, both `(p: number)`; JumpToPageInput does
  `value - 1`).
- Template casts: Select's array-syntax emits type `$event` as `unknown` at
  call sites → `@update:model-value="onChange($event as number)"` (2 sites;
  ColumnFilter.vue L807/L822 precedent). JumpToPageInput binds the handler
  reference directly, so no cast needed.
- Runtime behavior unchanged: type-only edits + casts (+25/−25 across the
  5 .vue files + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2385 →
  **2367 (−18)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `bf29a7dfa` `types(any-eradication): batch 1.5j — Paginator
  SFC internals (style element, templateItems keys, click handlers,
  exposed facade, dropdown opts/onChange)` (+6 files, +25/−25).

### Batch 1.5k — Timeline public surface + SFC getKey (value → unknown[] | null)

- Scope: Timeline.ts 10→9 + Timeline.d.ts mirror 10→9 + Timeline.vue 1→0
  (ratchet 2367 → **2364, −3**; public .ts change → apidoc parity). Two
  resolvable sites: `TimelineProps.value?: any[] | undefined` →
  `unknown[] | null` (1.5d Galleria.ts L281 + 1.5g Carousel.ts L255
  precedent; repo-wide array-value convention — Tree/TreeTable/DataView/
  MeterGroup all carry `| null`; SFC `value: null` shorthand mirrors
  Galleria's `default: null`; v-for over null renders nothing, so null is
  runtime-safe; showcase passes typed event arrays), and Timeline.vue
  `getKey(item: any, index: number | string)` → `getKey(item: unknown, ...)`
  (item flows only into resolveFieldData's all-any boundary + slot
  pass-through; the template v-for item is `any` via the untyped
  `value: null` prop, assignable to unknown; the return type is unchanged —
  resolveFieldData returns any). Zero ripple: TimelineProps unreferenced
  outside the timeline module; the apidoc builder documents the generated
  `.d.ts`, so the dts mirror is the parity path.
- Keeps (9 tokens, all flag-covered): `instance: any` + `attrs: any` (ALL
  PT-families row — repo-wide), `parent: any` (TreeSelect row — **Timeline
  named**), `[key: string]: any` PT attrs bag (ALL row), `dt?:
  DesignToken<any>` (238-sites row), item-slot scope `item: any` (4 sites:
  L163/177/191/204 — content/opposite/marker/connector slots;
  **PickList/OrderList/SelectButton/Galleria/Carousel row extended**:
  showcase TemplateDoc reads `slotProps.item.color`/`icon`/`status`/`date`/
  `image`/`name`, `unknown` would break the demo — Carousel 1.5g precedent).
- Runtime behavior unchanged: two type-string edits (+4/−4 across .ts/
  .vue/.d.ts/ratchet).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly; re-certified after
  the apidoc build, no overlap per the race rule) · generate:dts exit 0,
  256 declarations, only Timeline.d.ts mirror changed (1:1 with the edit
  site) · apidoc parity vs pre snapshot (`diff-apidoc.mjs --semantic`):
  **CHANGED 1 · LOST 0 · ADDED 0** — `value: "any[]" → "unknown[] |
  null"`, 1:1 with the edit site (the SFC getKey is module-local, not part
  of the dts/apidoc surface) · ratchet 2367 → **2364 (−3)** lowered in the
  same commit · post-commit dts:drift green (4 packages, zero diff) ·
  preview :3000 HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `665aa9ecf` `types(any-eradication): batch 1.5k — Timeline
  value → unknown[] | null + SFC getKey → unknown` (+4 files, +4/−4).

### Batch 1.5l — DataView SFC internals (2 tokens → 0)

- Scope: DataView.vue 2→0 (ratchet 2364 → **2362, −2**; SFC-only batch
  — DataView.ts untouched, its 8 tokens are all flag-covered: instance/attrs
  ALL-row, parent TreeSelect-row (**DataView named**), PT-attrs bag ALL-row,
  sortField getter row (**DataView named — extended to 16 files/23 sites**),
  dt 238-sites row, list/grid items slot scope row (**DataView named**)).
  No public .ts change → generate:dts + apidoc parity skipped.
- getKey(item): any → unknown (Timeline 1.5k precedent — identical body
  shape `props.dataKey ? resolveFieldData(item, props.dataKey) : index`;
  the function is kept for API parity per the eslint-disable note, not
  read internally).
- onPage(event): any → PageState (the `page` emit payload of DVPaginator
  — Paginator.vue changePage emits `{ page, first, rows, pageCount }`, matching the
  exported PageState interface in Paginator.ts exactly; onPage reads .first/.rows,
  both number in PageState; the re-emit `emit('page', event)` is DataView's own
  array-syntax emit, untyped).
- Template casts (2 sites: top + bottom DVPaginator): `@page="onPage($event
  as PageState)"` — Paginator declares array-syntax emits (defineEmits(
  ['update:first', 'update:rows', 'page'])) and array-syntax emits type `$event`
  as `unknown` at template call sites (1.5j Select finding); the `$event as T`
  cast is the ColumnFilter.vue L807/L822 precedent. A direct handler-reference
  binding would also pass, but the cast keeps the file's existing binding form.
- Import: `import type { PageState } from 'diatonicvue/paginator'` placed
  before `import type { PropType } from 'vue'` — perfectionist/sort-imports
  probe-verified; import/no-duplicates does not fire for a type import
  alongside the existing value import from the same module (probe).
- Keeps (8 tokens in DataView.ts, all flag-covered): instance/attrs (ALL
  PT-families row), parent (TreeSelect row), `[key: string]: any` PT-attrs
  bag (ALL row), `sortField?: string | ((item: any) => string)` (getter row
 — invoked resolveFieldData-style via sortFn, consumer-supplied getter,
  contravariance class), `dt?: DesignToken<any>` (238-sites row), list/grid
  slot scope `items: any` (row extended — showcase BasicDoc/LayoutDoc v-for
  over `slotProps.items` and read `item.image`/`name`/`category`/`rating`/
  `inventoryStatus`, `unknown` would break the demos).
- Runtime behavior unchanged: type-only edits + casts (+6/−5 across the
  SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2364 →
  **2362 (−2)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `dad6ebb4a` `types(any-eradication): batch 1.5l — DataView SFC
  internals (getKey → unknown, page event → PageState)` (+2 files,
  +6/−5).

### Batch 1.6a — exposed/styleExposed Record bags (28 tokens → 0)

- Scope: 28 long-tail SFCs, 1 token each (ratchet 2362 → **2334, −28**;
  SFC-only batch — no public .ts change → generate:dts + apidoc parity
  skipped).
- Class: useBaseComponent `exposed` option bags (12) + `styleExposed`
  marker objects (16) — `Record<string, any>` → `Record<string,
  unknown>`. Established convention in every converted component
  (Slider, CascadeSelect, MegaMenu, ContextMenuSub, ColorPicker, Select,
  Editor, PanelMenu, TieredMenu(+Sub), Galleria family, Popover,
  OrderList, VirtualScroller, TabMenu — all already
  Record<string, unknown>).
- Safety evidence: core `exposed?: Record<string, any>`
  (UseBaseComponent.ts:64) accepts the narrower bag; zero member-read
  sites depend on `any` across the 28 files — only write sites
  (CheckboxGroup L55-57 / RadioButtonGroup L56-58 `exposed.d_value =
  base.d_value` etc.), and writing any value into a Record<string,
  unknown> slot is fine; SpeedDial `{ d_visible }` ref initializer
  assignable to unknown; Object.assign(styleExposed, {...}) sites
  accept unknown.
- Keeps: none — all 28 converted, no flag-row coverage needed.
- Runtime behavior unchanged: type-only edits (+29/−29 across 28
  SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2362 →
  **2334 (−28)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `05c2a9662` `types(any-eradication): batch 1.6a — exposed/
  styleExposed Record bags → Record<string, unknown>` (+29 files,
  +29/−29).

### Batch 1.6b — inject contracts (17 tokens → 0)

- Scope: 13 long-tail SFCs, 17 `inject<any>` tokens (ratchet 2334 →
  **2317, −17**; SFC-only batch — no public .ts change → generate:dts +
  apidoc parity skipped).
- Contracts: Button `$pcFluid` → `unknown` (SplitButton.vue:113 —
  identical key/default/`!!`-read precedent); Column/ColumnGroup/Row →
  `HelperSet | undefined` type-imported from '@diatonicvue/core/utils' (the
  concrete class the DataTable/TableHeader/TableFooter/TreeTable providers
  hold; `.add`/`.delete` reads only); local shape interfaces (TableHeader
  `ParentInstanceShape` / TreeNode `TreeHostFacade` precedent) for
  StepperSeparator `.pt`, Step `$pcStepper` (+ `$pcStepItem` `.value`,
  `$pcStepList` unknown — truthy-check only), StepItem `.d_value`,
  Checkbox/RadioButton group bags, MeterGroupLabel `.labelOrientation` +
  `.percentValue`, TabPanel `d_value`/`$id`/`tabindex`/`lazy`,
  AccordionPanel `.isItemActive`, AccordionContent `$pcAccordion` +
  `$pcAccordionPanel`.
- Boundary `as` assertions (7 sites) only where the original's required
  inject is read directly (StepperSeparator `.pt` no-`?.` quirk; Step
  `active`/`isCompleted`; MeterGroupLabel ×2; AccordionPanel;
  AccordionContent ×2) — the null/undefined default is unreachable in the
  rendered tree; absent-ancestor use throws on the first member read
  identically on both sides (runtime unchanged — assertions are
  type-level only). Guarded reads (`?.`, ternary, `!$pcTabs` branch) need
  none.
- Union absorption (Checkbox/RadioButton): every `$pcX ? $pcX.member :
  base.member` fallback is core `any` (UseBaseEditableHolderReturn
  `d_value`/`$formName`) — `unknown | any` collapses to `any`, so the
  downstream `contains`/`equals`/filter/spread sites stay exactly as
  typed as today. Zero ripple.
- Keeps: none — all 17 converted, no flag-row coverage needed.
- Import order: `import type { HelperSet }` sits in the `type-import`
  perfectionist group (first line) — antfu's sort-imports is error-level;
  TieredMenu.vue precedent (type imports above all value imports).
- Runtime behavior unchanged: type-only edits (+96/−18 across 13 SFCs +
  ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2334 →
  **2317 (−17)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `10aa1f2c9` `types(any-eradication): batch 1.6b — inject
  contracts across 13 SFCs (17 tokens)` (+14 files, +96/−18).

### Batch 1.6c — DOM event handler contracts (17 tokens → 0)

- Scope: 10 long-tail SFCs, 17 DOM-handler `any` tokens (ratchet 2317 →
  **2300, −17**; SFC-only batch — no public .ts change → generate:dts +
  apidoc parity skipped).
- Contracts: native event types per binding — BreadcrumbItem `onClick` +
  PT arrow → Event (MenuItemCommandEvent.originalEvent: Event); Fieldset
  toggle → Event (Fieldset.d.ts FieldsetToggleEvent.originalEvent + legend
  slot `toggleCallback: (event: Event) => void`; the spec's `toggle({})`
  vm call is in a .js file, not typechecked), onKeyDown → KeyboardEvent;
  Inplace open → Event (.d.ts 'open': (event: Event)), close → **optional**
  `event?: Event` (.d.ts content slot types `closeCallback: () => void` —
  `(event: Event) => void` is not assignable to `() => void`, the optional
  form is; runtime callers pass the browser event verbatim); Chart
  onCanvasClick → MouseEvent (Slider onBarClick precedent); Terminal
  onKeydown + OrgChartNode onKeydown → KeyboardEvent; ToggleButton
  onChange/onBlur → Event (Checkbox onChange/onBlur precedent — identical
  writeValue / `formField.value.onBlur?.(event)` internals; ToggleButton.d.ts
  'change': (event: Event)); ImageCompare onSlide → InputEvent (InputOtp
  onInput precedent); DeferredContent load → `event?: unknown` (.d.ts
  `load: () => void`; param never passed by either internal caller — kept
  for verbatim parity).
- Inline target casts per Slider (`event.target as Element` for
  isAttributeEquals) / Textarea-InputOtp (`(event.target as
  HTMLInputElement)` value reads) precedents: ImageCompare ×2 + `image as
  HTMLElement` (setCSSProperty requires HTMLElement); OrgChartNode
  onNodeClick ×2.
- ScrollTop transition hooks + ref (TieredMenu precedents): onEnter/
  onAfterLeave → `el: Element` + `el as HTMLElement` (ZIndex.set/clear
  require HTMLElement); containerRef → `Element | ComponentPublicInstance |
  null` + `(el as ComponentPublicInstance).$el` (menubarRef pattern) +
  `import type { ComponentPublicInstance } from 'vue'` in the type-import
  group.
- Keeps: none — all 17 converted, no flag-row coverage needed.
- Runtime behavior unchanged: type-only edits (+29/−25 across 10 SFCs +
  ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2317 →
  **2300 (−17)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `afe77fd5f` `types(any-eradication): batch 1.6c — DOM event
  handler contracts (17 tokens, 10 files)` (+11 files, +29/−25).

### Batch 1.6d — declared-type contracts (9 tokens → 0)

- Scope: 5 long-tail SFCs, 9 `any` tokens (ratchet 2300 → **2291, −9**;
  SFC-only batch — no public .ts change → generate:dts + apidoc parity
  skipped). All 5 files are now fully `any`-free.
- Contracts: Breadcrumb `model` → `PropType<MenuItem[]>` (Breadcrumb.d.ts
  `model?: MenuItem[] | undefined | null`; `import type { MenuItem } from
  'diatonicvue/menuitem'` per TieredMenu/TabMenu/MegaMenu/ContextMenu — type-
  import group, external paths alphabetical). MeterGroup `value` →
  `PropType<MeterItem[]>` + `meterCalculatedStyles(val)` /
  `getPTOptions(value)` params → `MeterItem` (MeterGroup.d.ts `value?:
  MeterItem[] | undefined | null`; MeterItem exported from MeterGroup.ts —
  label/value/color/icon; sibling type import `from './MeterGroup'` per
  Badge/Carousel/Galleria/TableHeader precedent; internal type import after
  externals per TieredMenuSub). MeterGroupLabel `value` → `PropType<
  MeterItem[]>` (local $parentInstance shape already types `percentValue:
  (meter: number) => string` — exact match for val.value).
- InlineMessage `(props as any).sticky/.life` → `(props as { sticky?:
  unknown })` / `(props as { life?: number })` (Carousel.vue:105
  `(props as { allowAutoplay?: boolean }).allowAutoplay` precedent for
  undeclared/vestigial reads; life typed number per Message.vue
  `life: { type: Number }` — `number | undefined` assignable to the
  setTimeout delay; the existing comment already documents the vestigial
  always-undefined semantics). Knob `(props.valueTemplate as (val: any)
  => any)` → `(val: number) => string` (Knob.d.ts `valueTemplate?:
  ((val: number) => string) | string | undefined`; string branch handled by
  the typeof guard above; d_value.value any-typed via the core
  UseBaseEditableHolder interface).
- Nullability note: `default: null` + `PropType<T[]>` infers non-nullable
  under vue-tsc (TieredMenu `PropType<MenuItem[]>` + `default: null`
  precedent; MeterGroup's existing unguarded `props.value.reduce` proves
  it) — the element-type swap preserves the inference.
- Keeps: none — all 9 converted, no flag-row coverage needed.
- Runtime behavior unchanged: type-only edits (+12/−9 across 5 SFCs +
  ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2300 →
  **2291 (−9)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `e5cd3425d` `types(any-eradication): batch 1.6d — declared-type
  contracts (9 tokens, 5 files)` (+6 files, +12/−9).

### Batch 1.6e — value-state contracts (13 tokens → 0)

- Scope: 6 editable-holder-family SFCs, 13 `any` tokens (ratchet 2291 →
  **2278, −13**; SFC-only batch — no public .ts change → generate:dts +
  apidoc parity skipped). All 6 files are now fully `any`-free.
- Contracts: CheckboxGroup/RadioButtonGroup `groupName` →
  `ref<string | undefined>` (baseEditableHolderProps `name: { type: String,
  default: undefined }`; the 1.6b reader-side Checkbox/RadioButton shapes
  already type `groupName: string | undefined` — exact match; the watch/
  onMounted `newValue || uuid(...)` assignments produce string).
  CheckboxGroup/RadioButtonGroup/ToggleButton `d_value: undefined as any`
  → `undefined as unknown` (1.6b reader-side group shapes type `d_value:
  unknown`; `state?: any` on UseBaseComponentOptions; baseEditableHolderProps
  modelValue/defaultValue are `type: null` so the runtime domain is any —
  unknown matches the committed reader contract + the 1.6a
  Record<string, unknown> convention). Checkbox `newModelValue` →
  `unknown` + filter callback `(val: unknown)` (writeValue accepts
  any/unknown per the core interface + the 1.6b group shape
  `writeValue: (value: unknown, event?: unknown) => void`;
  `equals(obj1: any, obj2: any)` accepts unknown; the `value` ternary
  collapses to any via unknown|any union absorption per the 1.6b log).
  Stepper/Tabs `d_value` ref → `ref<string | number | undefined>` (both
  declare `value: { type: [String, Number], default: undefined }`; the refs
  ride `state?: any` + `exposed: Record<string, unknown>` — no narrower
  consumer; d_value is not read in either template). Stepper/Tabs
  `updateValue`/`isStepActive` params → `string | number | undefined` (the
  prop domain; Tab.vue:220 `$pcTabs.updateValue(props.value)` passes
  exactly that; the 1.6b reader-side PcStepperShape types the params
  `unknown` but it is a reader-only view over the loosely-typed
  hostInstance provide — no compile-time writer coupling; StepPanel/
  TabList inject `any`). Tabs `(props as any).orientation` →
  `(props as { orientation?: unknown }).orientation` (the comment above
  documents orientation as an undeclared carry-over flag — always
  undefined, isVertical() always false; the Carousel.vue:105
  `(props as { allowAutoplay?: boolean })` precedent covers undeclared-prop
  reads; `unknown === 'vertical'` compiles).
- Keeps: none — all 13 converted, no flag-row coverage needed.
- Runtime behavior unchanged: type-only edits (+14/−14 across 6 SFCs +
  ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2291 →
  **2278 (−13)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `634047e1f` `types(any-eradication): batch 1.6e — value-state
  contracts (13 tokens, 6 files)` (+7 files, +14/−14).

### Batch 1.6f — instance-field & event-bus contracts (14 tokens → 0)

- Scope: 7 SFCs (Dock, ScrollTop, BlockUI, Terminal, SplitterPanel, Chart,
  ConfirmDialog), 14 `any` tokens (ratchet 2278 → **2264, −14**) + the
  ConfirmationOptions public widening below. All 7 files are now fully
  `any`-free. Contracts scratch-verified with vue-tsc before apply
  (throwaway SFC reproducing every pattern, incl. template reads of
  nullable refs → TS18047/TS2339; 0 errors after the final shapes).
- Contracts: Dock `query` → `ref<MediaQueryList | null>` (bind side narrows
  via assignment — persists across calls; `!` at the unbind
  `removeEventListener`) + `matchMediaListener` → `(() => void) | null`
  (Slider.vue:68 precedent). ScrollTop `container` →
  `HTMLElement | null | undefined` (TieredMenu `menubar` precedent;
  `if (container)` narrows for `ZIndex.clear`). BlockUI `mask` →
  `HTMLElement | null` + `!` on both `createElement` assignments (returns
  `HTMLElement | undefined`) and the three unguarded `removeMask` reads
  (latent null-reachability preserved — `removeChild` still throws as
  before). Terminal `commands` → `ref<{ text: string, response?: unknown
  }[]>` (comma delimiter per `style/member-delimiter-style`; TieredMenu:105
  precedent) + `responseListener(response: unknown)` (TerminalService
  on/off take `fn: any` — its 3 `any`s are public .ts, out of scope).
  SplitterPanel `nestedState` → `ref<boolean | null>` + vnode name read
  via `(child.type as unknown as { name?: string }).name` (VNodeTypes
  union has no `.name`; double-cast precedent GalleriaContent/InputOtp/
  ColumnFilter/DataTable). Chart: the root `'chart.js'` `Chart` export is
  the TYPED generic class (`dist/types/index.d.ts:421`), not the loose
  `core.controller` class the plan notes assumed — `update(mode?)` is
  optional (the planned `update(undefined)` workaround unnecessary; bare
  `chart.update()` compiles), `toBase64Image(): string` typed, and
  `generateLegend` is ABSENT → `(chart as Chart & { generateLegend: () =>
  unknown }).generateLegend()` cast kept (function-property form per
  `ts/method-signature-style`; documented latent throw, existing comment
  "Kept for API parity (TODO(phase-3))"). `canvas` →
  `ref<HTMLCanvasElement | null>` + `canvas.value!` at the ctor; `chart`
  → `Chart | null` + `chart!` at getBase64Image. ConfirmDialog
  `confirmation` → `ref<ConfirmationOptions | null>`; template read sites
  cast `(confirmation as ConfirmationOptions).x` (template casts are
  campaign practice — MegaMenuSub 1.1c `e53a19dc6` verified via git
  blame); `confirmListener` → `((options: unknown) => void) | null`
  (EventBus `Handler = (evt: unknown) => void` contravariance,
  strictFunctionTypes) with inner `(options as ConfirmationOptions)`
  casts + `!` at the `off()` calls (no assignment narrowing in
  onBeforeUnmount); `closeListener` → `(() => void) | null`; unguarded
  script reads get `!` (autoFocusAccept/Reject, accept/reject/onHide —
  latent null-throws preserved); the dead false-branch ternaries
  (acceptIcon/rejectIcon) preserved with `!` on the provably-null branch
  (comment updated from "verbatim"; TS2339 on `never` otherwise — member
  access on a null-narrowed ref errors even via `?.`); `:position` cast
  `position as ConfirmationOptions['position']` — the computed must keep
  returning `null` (Vue prop semantics: `null` ≠ `undefined`, defaults do
  not fire for `null`), so the runtime-preserving fix is the cast, not a
  `?? undefined` swap.
- Public .ts: ConfirmationOptions.ts `acceptProps`/`rejectProps` `object`
  → `ButtonProps` (JSDoc already declared `@type {ButtonProps}`; template
  `rejectProps?.text` cannot be cast through `object` — TS2339; Carousel.d.ts
  `diatonicvue/button` type-import precedent) + `closeOnEscape?: boolean |
  undefined` (the ConfirmDialog computed consumes it → Dialog
  `close-on-escape`; absent from the interface despite the runtime read —
  honest typing of the consumed contract). Flag-list row added (consumer
  narrowing: excess-property checks on object literals). dts regenerated
  in-batch; drift confined to confirmationoptions (expected).
- Keeps: none — all 14 converted; the flag row records the public-surface
  deviation, not a retained `any`.
- Runtime behavior unchanged: type-only edits (+64/−50 across 10 files —
  7 SFCs + ConfirmationOptions .ts/.d.ts + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly — after fixing the
  batch's own `member-delimiter-style` error + `method-signature-style`
  warning to house style and re-certifying typecheck/unit) · ratchet
  2278 → **2264 (−14)** lowered in the same commit · apidoc parity vs
  pre snapshot: CHANGED 2 (acceptProps/rejectProps type) + ADDED 1
  (closeOnEscape) · LOST 0 (also 0 REMOVED vs the 758a52f3c master
  baseline — 214 cumulative changed paths) · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000`
  teardown.
- Commit: `9d2af5264` `types(any-eradication): batch 1.6f — instance-field
  & event-bus contracts (14 tokens, 7 files)` (+10 files, +64/−50).

### Batch 1.6g — node-payload contracts (5 tokens → 0)

- Scope: 2 SFCs (OrganizationChartNode, OrganizationChart), 5 `any` tokens
  (ratchet 2264 → **2259, −5**). Both files now fully `any`-free. SFC-only
  batch — no public .ts change (the new imports are `import type`, the
  handlers are SFC-internal) → generate:dts + apidoc parity skipped.
- Contracts: Node relay handlers `onChildNodeClick`/`onChildNodeToggle` →
  `node: OrganizationChartNode` (type-imported from the sibling .ts —
  Carousel/Badge/DataTable/BodyRow precedent); the array-syntax child emits
  type handlers bivariantly, so concrete params are accepted (probe-verified
  with a throwaway SFC incl. the template binding + a re-emit shape —
  0 errors; scratch deleted). OrganizationChart `d_collapsedKeys` →
  `ref<OrganizationChartCollapsedKeys>` (the declared public interface —
  `[key: string]: any` index map; all reads/writes/delete/spread + the
  watch's `any` newValue are compatible) + `onNodeClick`/`onNodeToggle` →
  aliased `OrganizationChartNode as OrganizationChartNodeType` (the
  component VALUE import from './OrganizationChartNode.vue' occupies the
  name — TreeNode-as-TreeNodeType alias precedent Tree/TreeNode.vue). The
  `node.key` reads + re-emits compile against the concrete shape (probe 3).
- Keeps: none — all 5 converted.
- Runtime behavior unchanged: type-only edits (+8/−6 across 3 files —
  2 SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2264 → **2259 (−5)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000
  HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `7f4712247` `types(any-eradication): batch 1.6g — node-payload
  contracts (5 tokens, 2 files)` (+3 files, +8/−6).

### Batch 1.6h — toast message & container contracts (16 tokens → 0)

- Scope: 2 SFCs (Toast, ToastMessage), 16 `any` tokens (ratchet 2259 →
  **2243, −16**). Both files now fully `any`-free. SFC-only batch — no
  public .ts change (the type imports are `import type`, the entry alias is
  SFC-internal; Toast.d.ts `ToastState.messages: any[]` stays public/flagged)
  → generate:dts + apidoc parity skipped. Contracts probe-verified with
  vue-tsc before apply (throwaway SFC incl. the real ToastEventBus import +
  both emit names declared — 0 errors; scratch deleted).
- Contracts: ToastMessage `closeTimeout` → `ReturnType<typeof setTimeout> |
  null` (TieredMenu:93/ScrollPanel:41/BodyCell:126 precedent; the
  `if (closeTimeout)` guard narrows for clearTimeout) + `createdAt`/
  `lifeRemaining` → `number | null` with `!` at exactly the two unguarded
  read sites the existing L74-78 comment already documents as
  post-assignment (startTimeout's setTimeout delay — lib.dom wants `number`;
  the handleMouseEnter `createdAt! + lifeRemaining!` arithmetic — `+`
  rejects null operands). Null-init semantics preserved. `close(params)` →
  `{ message: ToastMessageOptions, type: 'close' | 'life-end' }` — the
  declared public message shape (ToastEvent.message) + the two internal type
  domains; the call sites pass `props.message` (any via `type: null`);
  type import from './Toast' (Carousel precedent). onMessageClick/
  handleMouseEnter/handleMouseLeave → `MouseEvent` per binding (1.6c
  precedent; `defaultPrevented` is on MouseEvent). Toast `messages` →
  `ref<ToastMessageEntry[]>` with local alias
  `ToastMessageEntry = ToastMessageOptions & { id?: number }` — the runtime
  `add` assigns `message.id ??= messageIdx++` but the public options
  interface declares no id (the intersection documents the addition; `??=`
  - the findIndex key reads + the template `:key` all compile; the spec's
  `remove({ message, type: 'close' })` call shape verified). `styleElement`
  → `HTMLStyleElement | null` (Carousel:93 precedent — `document.createElement('style')`
  returns HTMLStyleElement, NO `!` needed; same-function reads narrow via
  assignment). `container` → `HTMLElement | null` + containerRef
  `(el: Element | ComponentPublicInstance | null)` with `el as HTMLElement |
  null` (TieredMenu:851 div-ref precedent, comment included); `!` at the
  two unguarded ZIndex reads — onEnter's `ZIndex.set('modal', container!,
  ...)` (no guard today — latent null-reachability preserved) and the
  onLeave setTimeout closure (narrowing does not cross closures for `let`)
  — while the onBeforeUnmount `if (container && ...)` guard narrows in-body
  (no `!`). add/remove → concrete entry/params types; onAdd/onRemove/
  onRemoveGroup → `(x: unknown)` bus handlers with inner `as ToastMessageEntry`
  casts (EventBus `Handler = (evt: unknown) => void` contravariance —
  ConfirmDialog 1.6f precedent; `===` with unknown compiles; the
  array-syntax emit accepts the union-typed `params.type` because both
  event names are declared).
- Keeps: none — all 16 converted.
- Runtime behavior unchanged: type-only edits (+33/−25 across 3 files —
  2 SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2259 → **2243 (−16)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000
  HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `0da479336` `types(any-eradication): batch 1.6h — toast message
  & container contracts (16 tokens, 2 files)` (+3 files, +33/−25).

### Batch 1.6i — ref/inject/event/instance-map contracts (35 tokens → 0)

- Scope: 4 SFCs (Image, StepPanel, Rating, DynamicDialog), 35 `any` tokens
  (ratchet 2243 → **2208, −35**). All four files now fully `any`-free.
  SFC-only batch — no public .ts change (DynamicDialogEntry + the three
  inject interfaces are SFC-internal; DynamicDialogOptions.ts untouched —
  its consumer-boundary `any`s (data payloads/templates/index signature/
  generic defaults) are a flag-list candidate for a dialog-family batch)
  → generate:dts + apidoc parity skipped. Contracts probe-verified with
  vue-tsc before apply (throwaway SFC: TS2630 fires identically on the
  typed toolbarRef param — the @ts-expect-error stays consumed; an
  unassigned-let closure read is clean (no TS2454) but null-init lets need
  `!` at the off() sites (TS2345); `<component :is>` accepts `unknown`;
  scratch deleted).
- Contracts: Image `mask`/`container` → `HTMLElement | null` (the unassigned
  `container` keeps the vestigial literal read — `!` at the sole unguarded
  `ZIndex.clear(container!)`), `previewClick` → `boolean | undefined`,
  maskRef `(el: Element | ComponentPublicInstance | null)` + `el as
  HTMLElement | null` (TieredMenu:851 div-ref precedent), toolbarRef typed
  param (self-assignment quirk + directive intact — probe-verified),
  onMaskClick → `MouseEvent` + `event.target as Element` local const
  (VirtualScroller:754 precedent), onMaskKeydown → `KeyboardEvent`,
  `mask!` at the three post-assignment ZIndex/addClass/focus reads,
  `mask!.querySelector<HTMLElement>` (TreeNode:593 precedent — plain
  querySelector yields `Element | null`, which lacks `.focus()`),
  onAfterLeave `(el: Element)` + `ZIndex.clear(el as HTMLElement)`
  (TieredMenu:598 house pattern). StepPanel three file-local inject
  interfaces — `PcStepperShape { $el, $id, d_value?: unknown, updateValue }`
  (mirrors the Stepper 1.6e signature) + `PcStepItemShape { value?, $el }`
  - `PcStepListShape { $el }` (StepItem 1.6b precedent), `$pcStepper!.$el`
  - the ternary `!` on the findSingle input (the impl guards isElement —
  undefined input returns null, original tolerance preserved), updateValue
  `(val: string | number | undefined)` + four slot lambdas. Rating event
  chain per binding — onOptionClick `MouseEvent`, onFocus/onBlur
  `FocusEvent`, onChange/onOptionSelect/updateModel `Event` (Checkbox/
  RadioButton precedent) — `sourceCapabilities` via structural intersection
  cast (absent from lib.dom: no InputDeviceCapabilities/firesTouchEvents in
  TS 6.0.3), `updateModel` value → `number | null` (the `value || null`
  0→null quirk preserved), both toggleCallback slot lambdas → `(event:
  Event)` (no showcase Rating consumers). DynamicDialog `DynamicDialogEntry`
  = declared `DynamicDialogInstance` & `{ visible?: boolean, key?: string }`
  (local alias — 1.6h ToastMessageEntry precedent; the runtime openListener
  assigns visible/key before storing), instanceMap →
  `Record<string, DynamicDialogEntry>`, openListener/closeListener →
  `(evt: unknown)` bus handlers with inner destructure casts (EventBus
  Handler signature — ConfirmDialog 1.6f precedent), closure lets keep the
  `= null` init + `!` ×2 at the off() sites (probe: TS2345), `key!` at both
  instanceMap index reads, onDialogHide/onDialogAfterHide →
  `DynamicDialogEntry`, `getTemplateItems(template: unknown): unknown[]` —
  probe-verified `<component :is>` accepts unknown (the
  DynamicDialogTemplates.header `any` input stays public/untouched).
- Keeps: none — all 35 converted. Note: the Rating census "9" was
  line-based; L134 `updateModel(event: any, value: any)` carries two tokens
  (actual 10).
- Runtime behavior unchanged: type-only edits (+81/−50 across 5 files —
  4 SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2243 → **2208 (−35)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000
  HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `cae605bd3` `types(any-eradication): batch 1.6i — Image/StepPanel/
  Rating/DynamicDialog event + ref + inject types (35 tokens)` (+5 files,
  +81/−50).

### Batch 1.6j — tab list/tab inject + ref + event contracts (27 tokens → 0)

- Scope: 2 SFCs (TabList, Tab), 27 `any` tokens (ratchet 2208 → **2181,
  −27**). Both files now fully `any`-free. SFC-only batch — no public .ts
  change → generate:dts + apidoc parity skipped. Contracts probe-verified
  with vue-tsc before apply (throwaway SFC, scratch deleted): the decisive
  finding is that **Vue 3.5's string-key `inject<T>(key)` returns
  `T | undefined`** (the only non-undefined overload needs an
  `InjectionKey<T>`), so every required-direct-read site in this family
  needs the boundary cast — the internal house pattern confirmed across
  AccordionPanel:53 / AccordionContent:44 / MeterGroupLabel:43 / Step:55 /
  StepperSeparator:27 (`inject<Shape | undefined>(key) as Shape`). Also
  probe-verified: `@scroll` handler type is `Event` (VirtualScroller:899
  house precedent), aria-orientation binding needs the literal union
  `'horizontal' | 'vertical'` (plain `string` → TS2322), and
  `parseInt(numericValue)` fails (TS2345) — the original's redundant
  `parseInt(scrollTop)` on the numeric destructure becomes
  `parseInt(String(scrollTop))`, the identical ToString coercion parseInt
  performs on its first argument.
- Utility evidence (before typing): `focus` guards `t&&` internally
  (null-safe at runtime), `getHeight`/`getWidth`/`getOuterHeight` take
  `HTMLElement`, `getOffset(element?: Element | null)` →
  `{ top: number | string, left: number | string }` (existing `as number`
  call sites stay), `getOuterWidth(element: unknown)` (why the L178-style
  call compiled before), `findSingle` guards isElement internally.
  `$pcTabs` shape evidence: the real provider is tabs/Tabs.vue
  (`provide('$pcTabs', base.hostInstance)` L81); the hostInstance Proxy
  reads target → props → exposed → globalProperties → proxy, which is
  where `$slots`/`$id`/`$refs` (target), `showNavigators`/`scrollable`/
  `tabindex` (Tabs props), `d_value`/`isVertical`/`updateValue` (Tabs
  exposed) all resolve from.
- Contracts: TabList `PcTabsShape` (7 members: `$slots:
  Record<string, unknown>` through the facade, `d_value?: string | number |
  undefined`, `showNavigators?`/`scrollable?` booleans, `isVertical: () =>
  boolean`, `tabindex?: number`, `orientation?: 'horizontal' |
  'vertical'` — the carry-over flag is never provided, the template's
  `|| 'horizontal'` fallback is the live path) + boundary-cast inject;
  six template refs → `ref<HTMLElement | null>(null)` (list/prevButton/
  content/tabs/inkbar/nextButton); `resizeObserver`/`inkBarObserver`
  unassigned lets → `ResizeObserver | undefined` (assign-or-reset pattern,
  `?.` at the unbind sites); `onScroll(event: Event)`; `content.value!`/
  `list.value!` at the 9 post-guard read sites; `contentEl` local const
  (`content.value!`) in onPrevButtonClick/onClick; `getWidth(content.value!
  )`/`getHeight(content.value!)` (caught by the first typecheck pass — the
  probe had the `!` but the anchor list didn't, the count-verified script
  pattern's lesson: probe + recount catch what the dry-run misses);
  `getOuterHeight(activeTab as HTMLElement)` (activeTab is `Element |
  null` from findSingle, guarded truthy above). Tab dual injects —
  `PcTabsShape { d_value?, $id?, tabindex?, selectOnFocus?, updateValue:
  (value: string | number | undefined) => void }` + `PcTabListShape {
  $refs: { tabs: Element } }` (TabList's `tabs` string ref via the facade's
  `$refs` getter), both boundary-cast; the full keydown chain →
  `KeyboardEvent` (onKeydown + six on*Key handlers + onEnterKey);
  findNextTab/findPrevTab → `(tabElement: Element | null, selfCheck =
  false): Element | null` with `tabElement!` in the selfCheck=false
  branches (callers: event.currentTarget — always the listener element
  during dispatch — and truthy-checked recursion; the selfCheck=true path
  takes firstElementChild/lastElementChild, which the existing `element ?`
  guard tolerates — original null-tolerance preserved); `event.currentTarget
  as Element` ×2; changeFocusedTab → `(event: KeyboardEvent, element:
  Element | null)` + `focus(element as HTMLElement)` (focus guards
  internally); scrollInView → `(element: Element | null)` (optional-chained
  `?.scrollIntoView?.()` unchanged).
- Keeps: none — all 27 converted.
- Runtime behavior unchanged: type-only edits (+77/−44 across 3 files —
  2 SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2208 → **2181 (−27)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `989b4e787` `types(any-eradication): batch 1.6j — tab list/tab
  inject + ref + event contracts (27 tokens)` (+3 files, +77/−44).

### Batch 1.6k — accordion slot-node + dual-mode value + inject contracts (31 tokens → 0)

- Scope: 2 SFCs (Accordion, AccordionHeader), 31 `any` tokens (ratchet
  2181 → **2150, −31**). Both files now fully `any`-free. SFC-only batch —
  no public .ts change → generate:dts + apidoc parity skipped. Contracts
  probe-verified with vue-tsc before apply (throwaway SFC importing the
  REAL AccordionPanel/AccordionHeader/AccordionContent components to
  exercise the template prop flows; scratch deleted). Probe findings:
  (1) `slots.default!() as AccordionTabNode[]` compiles DIRECTLY from
  `VNode[]` (no `as unknown as` needed — the structural interface is
  comparable); (2) `unknown || number` yields `{} | number`, which `:key`
  (PropertyKey) rejects — `as string` pins the label domain; (3) the
  getTabProp unknown FAILS `:disabled` (AccordionPanel's Boolean prop) and
  `:class` (HTMLAttributes `class?: ClassValue`) — call-site casts
  `as boolean`/`as string` (no ClassValue import precedent in the repo);
  (4) mergeProps items: `unknown` is not assignable to the
  `Data & VNodeProps` inference — option objects cast through
  `Record<string, unknown>` (×4: headerProps/headeractionprops/
  contentProps/pt); (5) findPanel's `?.` yields `Element | null |
  undefined` — the find*Panel param domain must include undefined;
  (6) VNodeNormalizedChildren includes RawSlots — the runtime shape behind
  `tab.children.headericon`.
- Utility evidence: `findSingle(element: Element, ...)` (the `!` at the
  null-tolerant input mirrors the 1.6i ternary precedent — the impl guards
  isElement); `ptmo(obj?: Record<string, any>, ...)`; Step's committed
  `PcStepperShape` uses `$el: Element` + `updateValue: (value: unknown) =>
  void` + `isStepActive: (value: unknown)` — the family domain convention
  AccordionPanel:47 already committed (`isItemActive: (value: unknown) =>
  boolean | undefined`). `$pcAccordion` shape evidence: the hostInstance
  Proxy reads target → props → exposed, so `$el`/`$id`/`$slots` ride the
  facade, `tabindex`/`selectOnFocus`/`collapseIcon`/`expandIcon` are
  Accordion's props, `updateValue` is its exposed member (Object.assign'd
  into styleExposed after the composable — same object reference the trap
  reads).
- Contracts: Accordion `AccordionTabNode { type: { name?: string },
  children?: Record<string, unknown>, props?: Record<string, unknown> }`
  (non-optional `type` — vnodes always carry one; the boundary cast at the
  slots read pins the surface) + `d_value = ref<string | number |
  unknown[] | null | undefined>` (OrderList:132 pattern for the domain not
  statically pinned — scalar single mode, array multiple mode, null on
  deactivate, string[] from the deprecated activeIndex watch's map(String))
  - `as unknown[]` casts at includes/filter/push/map + `isItemActive(value:
  unknown)` / `updateValue(newValue: string | number | undefined)` + the
  six get* helpers on AccordionTabNode + `onTabClick(event: MouseEvent)` +
  template casts (`as boolean` :disabled, `as string` :class).
  AccordionHeader `PcAccordionShape` ($el: Element, $id?, $slots, tabindex?,
  selectOnFocus?, collapseIcon?, expandIcon?, updateValue) +
  `PcAccordionPanelShape` (value?, disabled?, active: boolean | undefined —
  the AccordionContent 1.6b shape plus the header-only disabled read),
  both boundary-cast injects (AccordionPanel:53 house pattern); the
  six-handler keydown chain → KeyboardEvent; findPanel → `(headerElement:
  Element | null)`, findHeader → `(panelElement: Element | null)` +
  `findSingle(panelElement!, ...)`; findNextPanel/findPrevPanel →
  `(panelElement: Element | null | undefined, selfCheck = false): Element |
  null` with `panelElement!` (Tab 1.6j precedent); changeFocusedPanel →
  `(event: KeyboardEvent, element: Element | null)` (the existing
  `focus(findHeader(element) as HTMLElement)` cast untouched);
  `event.currentTarget as Element` ×2 at the findPanel call sites.
- Keeps: none — all 31 converted.
- Runtime behavior unchanged: type-only edits (+80/−43 across 3 files —
  2 SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2181 → **2150 (−31)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `094225473` `types(any-eradication): batch 1.6k — accordion
  slot-node + dual-mode value + inject contracts (31 tokens)` (+3 files,
  +80/−43).

### Batch 1.6l — scroll panel event + listener + indexed-write contracts (12 tokens → 0)

- Scope: 1 SFC (ScrollPanel), 12 `any` tokens (ratchet 2150 → **2138,
  −12**). The file is now fully `any`-free. SFC-only batch — no public .ts
  change → generate:dts + apidoc parity skipped. Contracts probe-verified
  with vue-tsc before apply (throwaway SFC; scratch deleted). Probe
  findings: the union-key indexed compound write
  `;(content.value as HTMLElement)[bar] += step` (bar: `'scrollTop' |
  'scrollLeft'`) compiles directly — no cast gymnastics needed; the
  `@focus` binding
  types the handler param as FocusEvent and `isSameNode` takes
  `Node | null` (the `event.target as Node` cast is the minimal exact
  type); `(() => void) | null` listener lets pass `addEventListener`/
  `removeEventListener` for the argument-less mouseup wrapper.
- Evidence: the file's refs were already `HTMLElement | null` with `!` at
  the post-guard sites (prior batch); the mouse handlers' read surface is
  `pageX`/`pageY`/`preventDefault` (MouseEvent); onKeyDown reads
  `event.code`/`preventDefault` (KeyboardEvent — the template binds
  `@keydown="onKeyDown($event)"`); the bar domain is exactly the onKeyDown
  call-site set ('scrollTop'/'scrollLeft' literals, L178/184/204/210);
  onScroll's target is the content div carrying `@scroll` (the local const
  - `as HTMLElement` cast follows the VirtualScroller:754 precedent —
  event.target is stable during synchronous handling, so the single read
  is identical to the original's four); the mouseup wrapper takes no
  arguments (the existing bind-site NB) so `(() => void)` is the exact let
  type; the mousemove wrapper's param is the event it forwards (pageX/
  pageY reads downstream).
- Contracts: `documentMouseMoveListener: ((e: MouseEvent) => void) | null`
  - `documentMouseUpListener: (() => void) | null` (+ the bind-site
  wrapper `(e: MouseEvent)`); onYBarMouseDown/onXBarMouseDown/
  onDocumentMouseMove/onMouseMoveForXBar/onMouseMoveForYBar → MouseEvent;
  onScroll → `Event` + `const target = event.target as HTMLElement`
  (four reads → the const); onKeyDown → KeyboardEvent; repeat →
  `(bar: 'scrollTop' | 'scrollLeft', step: number)` +
  `;(content.value as HTMLElement)[bar] += step` (the original's cast
  style kept, `any` → HTMLElement); setTimer → the same union param;
  onFocus → `(event: FocusEvent)` + `event.target as Node` ×2 for
  isSameNode.
- Keeps: none — all 12 converted.
- Runtime behavior unchanged: type-only edits (+28/−21 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2150 → **2138 (−12)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `579890694` `types(any-eradication): batch 1.6l — scroll panel
  event + listener + indexed-write contracts (12 tokens)` (+2 files,
  +28/−21).

### Batch 1.6m — steps model + item + keyboard-nav contracts (22 tokens → 0)

- Scope: 1 SFC (Steps), 22 `any` tokens (ratchet 2138 → **2116, −22**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (the d.ts source of truth is `steps/Steps.ts`, untouched; the generator
  reads types modules, not SFCs) → generate:dts + apidoc parity skipped;
  post-commit dts:drift still green. Contracts probe-verified with vue-tsc
  before apply (throwaway SFC mirroring the new signatures + template;
  scratch deleted) — 0 errors first run.
- Evidence: TabMenu is the near-perfect committed template — identical
  `model` prop shape (`Array as PropType<MenuItem[]>`, `default: null`,
  TabMenu:18), identical `disabled`/`visible`/`label` bodies on MenuItem
  (TabMenu:54/239/245 — Steps keeps its own `item.disabled` truthiness
  body per component), identical keyboard-nav topology (`onItemClick(event:
  MouseEvent | KeyboardEvent, item: MenuItem, index)` TabMenu:82;
  `event.target as HTMLElement` ×4 TabMenu:110-128; `find*Item` with
  `parentElement!` + `children[0] as HTMLElement` TabMenu:177/186;
  `setFocusToMenuitem(target: HTMLElement, focusableItem: HTMLElement)`
  TabMenu:216; router-bind action handlers TabMenu:277/278). The original
  Options API Steps (git history `components/lib/steps/Steps.vue`) had a
  different router-command onItemClick — the current file is the sole
  source of truth; `dist/steps/Steps.vue` is the identical untyped port.
- Runtime quirk preserved + documented: the keydown path calls
  `onItemClick(event, item)` WITHOUT an index (L142), so with
  `readonly=false` the `index !== d_activeStep.value` branch assigns
  `undefined` to `d_activeStep` — the widened `ref<number | undefined>`
  domain documents the real flow (the Tabs/Stepper `ref<... | undefined>`
  scalar-state family pattern); no guard added. The `tabIndex = '-1'/'0'`
  string assignments became numeric `-1`/`0` under the TabMenu:216 NB
  (WebIDL long conversion — runtime-identical; this file's onMounted
  already uses numeric 0).
- Contracts: model prop `PropType<MenuItem[]>` (realigned to the public
  `Steps.ts` `MenuItem[] | undefined | null` — the SFC was out of sync);
  `import type { MenuItem } from 'diatonicvue/menuitem'` (TabMenu:2 form,
  ordered before the vue type import); disabled/isItemDisabled/visible/
  label/getPTOptions/getMenuItemProps → `MenuItem`; onItemClick →
  `(event: MouseEvent | KeyboardEvent, item: MenuItem, index?: number)`
  (the union + optional index are the call-site set: template click,
  keydown Enter/Space, router-bind action onClick); onItemKeydown →
  `(event: KeyboardEvent, item: MenuItem)`; navigate\* → `(target:
  HTMLElement)` + `firstItem/lastItem as HTMLElement` at the setFocus call
  sites (findFirst/LastItem keep inferred `Element | null`); find*Item →
  `(item: HTMLElement): HTMLElement | null` with `parentElement!`;
  setFocusToMenuitem → HTMLElement params + numeric tabIndex; the action
  handlers `($event: MouseEvent)`/`($event: KeyboardEvent)`.
- Keeps: none — all 22 converted.
- Runtime behavior unchanged: type-only edits (+40/−33 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2138 → **2116 (−22)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `19252175e` `types(any-eradication): batch 1.6m — steps model +
  item + keyboard-nav contracts (22 tokens)` (+2 files, +40/−33).

### Batch 1.6n — dock model + focus-index + menu-item contracts (16 tokens → 0)

- Scope: 1 SFC (DockSub), 16 `any` tokens (ratchet 2116 → **2100, −16**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (dock/Dock.ts untouched; the d.ts generator reads types modules, not
  SFCs) → generate:dts + apidoc parity skipped; post-commit dts:drift
  still green.
- Evidence: full-file probe methodology — the real SFC copied to
  `__scratch-16n.vue` (package root, tsconfig-included), the candidate
  edits applied to the COPY, vue-tsc 0 errors across the package (the
  raw `processedItem.label` template bindings against MenuItem's
  function-union label pass — the label-union risk did not materialize);
  scratch deleted after the clean run, edits then applied to the real
  file. Contracts: Dock.ts `model?: MenuItem[] | undefined` is the public
  contract the SFC realigns to (Steps 1.6m precedent — `Array as
  PropType<MenuItem[]>` + `default: null`, TabMenu:18 shape); the
  ORIGINAL Options API DockSub (git history f5fe822af^
  components/dock/DockSub.vue L124-125/139-145) reads
  `processedItem.item` verbatim in getItemProp/onItemClick — legacy quirk
  preserved, satisfied by MenuItem's `[key: string]: any` index
  signature; resolve() of an any returns any.
- Probe-verified domain math (throwaway model probe, 2 errors first run):
  `focusedOptionIndex` holds the -1 sentinel (number — initial value +
  blur reset) AND the string item ids changeFocusedOptionIndex writes via
  getAttribute (string | null) — the honest `number | string | null`
  domain; the number-only variant broke the getAttribute assignment
  (TS2322) and the aria-activedescendant binding (number rejected; null
  tolerated — the committed Select/TieredMenu focusedItemId/focusedOptionId
  `string | null` computeds pass the same binding, and this file's own
  `:aria-label="ariaLabel"` (default null) predates the batch). The
  focusedOptionId computed carries the `as string` boundary cast (a
  non-sentinel index always holds the getAttribute string id).
- Contracts: model prop `PropType<MenuItem[]>`; isItemActive → `id:
  string` (the getItemId(index) template-literal domain); disabled →
  MenuItem (TabMenu:54 shape — the typeof-narrowed function form is
  callable with no args); getItemProp/getPTOptions/getMenuItemProps →
  MenuItem; isSameMenuItem → MouseEvent with the `currentTarget as
  HTMLElement | null` local const (Slider:245/Rating:99/DataTable:1048
  house pattern, 1.6l onScroll local-const form) + `event.target as Node`
  / `as Element` casts (ScrollPanel 1.6l); onItemClick → `(event:
  MouseEvent, processedItem: MenuItem)`; onListFocus/onListBlur →
  FocusEvent; onListKeyDown → KeyboardEvent; find*OptionIndex →
  `string | number | null` (the sole call sites pass the
  focusedOptionIndex value); `import type { MenuItem } from
  'diatonicvue/menuitem'` (TabMenu:2 form, before the vue type import).
- Keeps: none — all 16 converted (15 code tokens + the 1 comment mention
  "→ `any`" rewritten to document the new domain).
- Lint repair (docs): the 1.6m backfill introduced a markdown md037
  error (ledger L3885 `navigate* →` — bare `*` + space parsed as an
  emphasis marker); this batch's lint gate was the first run to see it
  post-commit (the 1.6m gate ran pre-backfill). Fixed with a backslash
  escape (`navigate\*`) — the fix rides in this backfill commit; lint
  back to 0E/866W before the gates closed.
- Runtime behavior unchanged: type-only edits (+26/−18 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F
  of 439** (80 files) · lint 0E/**866W** (held exactly after the ledger
  repair above) · ratchet 2116 → **2100 (−16)** lowered in the same
  commit · post-commit dts:drift green (4 packages, zero diff) · preview
  :3000 HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `4f462acf5` `types(any-eradication): batch 1.6n — dock model +
  focus-index + menu-item contracts (16 tokens)` (+2 files, +26/−18).

### Batch 1.6o — cascadeselect processed-option contracts (21 tokens → 0)
- Scope: 2 SFCs (CascadeSelectSub 21 tokens; CascadeSelect parent carries
  the export block, 0 tokens before/after), ratchet 2100 → **2079, −21**.
  Both files fully `any`-free. SFC-only batch — no public .ts change
  (cascadeselect/CascadeSelect.ts untouched; the d.ts generator reads types
  modules, not SFCs, and SFC exports never reach typedoc) → generate:dts +
  apidoc parity skipped; post-commit dts:drift green. The 1.2c deferral
  ("CascadeSelectSub deferred to the follow-up — its `.key` read at L137 is
  the main typing hook") is discharged here.
- Evidence: the parent already owned the canonical shapes —
  `ProcessedOption` (option/index/level/key/parent/parentKey/children/
  selected) + `type CascadeSelectOption = Record<string, unknown>` +
  `activeOptionPath = ref<ProcessedOption[]>` +
  `processedOptions = computed(() => createProcessedOptions(...))` — but
  unexported. The TieredMenu:868/MegaMenu:839 precedent exports the family
  shape from a plain `<script lang="ts">` block "so TieredMenuSub.vue can
  type-import it; deliberately NOT in TieredMenu.ts, because the .ts files
  are the public types surface" — CascadeSelect.vue gets the identical
  block (CascadeSelectOption rides along so the exported shape is
  self-contained; the original "Internal record shape" comment moves with
  it; FocusedOptionInfo/OptionChangeEvent stay in setup — both blocks share
  module scope, MegaMenu precedent). The Sub imports
  `import type { ProcessedOption } from './CascadeSelect.vue'`
  (TieredMenuSub:2-3 exact form — circular but type-only, the cycle erases
  at runtime).
- Contracts: options/activeOptionPath props → `PropType<ProcessedOption[]>`
  (the parent passes processedOptions + the activeOptionPath ref; the Sub's
  recursion passes processedOption.children — same type all the way down);
  twelve processed-option helpers → `processedOption: ProcessedOption`
  (`.option` stays the loose `Record<string, unknown>` — resolveFieldData
  `(data: any, field: any): any` reads user-supplied fields off it; equals
  `(obj1: any, obj2: any): boolean`; isNotEmpty `(value: any): boolean`);
  isOptionActive's `path.key` read (the 1.2c typing hook) now resolves
  through the typed activeOptionPath; the three option handlers →
  `(event: MouseEvent, processedOption: ProcessedOption)` (the template
  binds @click/@mouseenter/@mousemove; the array-form emits are unchecked);
  containerRef → the house function-ref signature
  `el: Element | ComponentPublicInstance | null` + `container.value = el as
  HTMLElement | null` (TieredMenu:851/TieredMenuSub:187/Toast:121/
  Galleria:229 + the parent's own overlayRef in the same file).
- Verification: in-place — the cross-file type export rules out a scratch
  probe (the Sub imports the parent's export; both files were committed,
  git checkout the revert net); vue-tsc 0E first run across the package,
  then the full gate loop.
- Keeps: none — all 21 converted (12 single-param helpers + 3 double-token
  handlers + 2 array props + containerRef).
- Runtime behavior unchanged: type-only edits (+53/−38 across 3 files —
  2 SFCs + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly — zero style fixes
  needed) · ratchet 2100 → **2079 (−21)** lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `cbf8fdb4d` `types(any-eradication): batch 1.6o — cascadeselect
  processed-option contracts (21 tokens)` (+3 files, +53/−38).

### Batch 1.6p — tabview node + dom + handler contracts (35 tokens → 0)
- Scope: 1 SFC (TabView), 35 `any` tokens (ratchet 2079 → **2044, −35**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (tabview/TabView.ts untouched; the d.ts generator reads types modules,
  not SFCs) → generate:dts + apidoc parity skipped; post-commit dts:drift
  green.
- Evidence: Accordion.vue is the direct precedent — the deprecated slot
  children are read by the same surface (`type.name` / `children` /
  `props`) and Accordion:88-97 pins it with a structural interface + a
  boundary cast at the slots read; TabView gets the identical
  `TabPanelNode` shape + `(slots.default!() as TabPanelNode[]).reduce(...)`
  form. The template mirrors Accordion's line-for-line (`<component :is=
  "tab" />`, `tab.props.header`, `tab.children.header`), so the Accordion
  template-cast precedents transfer directly. The ORIGINAL
  (git history f5fe822af^ components/tabview/TabView.vue) reads
  `this.$refs.content` untyped and calls `parseInt(scrollLeft)` on the
  numeric scrollLeft — both seams preserved type-only.
- Contracts: the five string template refs (content/nav/inkbar/prevBtn/
  nextBtn — all native elements) → `ref<HTMLElement | null>(null)`
  (ScrollPanel:52 — the same `content` field name — Slider:72,
  Carousel:110); the direct reads keep the ORIGINAL's crash-on-null with
  the house `!` form (`content.value!` ×3, `nav.value!` ×5,
  `inkbar.value!` ×2, `tabElement!` in the selfCheck=false branch — the
  truthy ternary below narrows the findSingle/getAttribute args to
  Element); find*HeaderAction → `(tabElement: Element | null, selfCheck =
  false): Element | null` (findSingle returns Element | null; the call
  sites pass HTMLElement | null or the recursion's value); onScroll →
  Event (ScrollPanel 1.6l); onTabClick → MouseEvent; onTabKeyDown + the
  six key handlers → KeyboardEvent; changeActiveIndex →
  `MouseEvent | KeyboardEvent` (the union the call sites actually pass —
  Steps 1.6m onItemClick precedent; both members satisfy the public
  TabViewChangeEvent.originalEvent: Event, TabView.ts:57); changeFocusedTab
  → `(KeyboardEvent, Element | null)` with `focus(element as HTMLElement)`
  (focus takes HTMLElement — TieredMenu:264 form) +
  `element.parentElement!.dataset.pcIndex as string` (DOMStringMap's index
  signature is `string | undefined`; parseInt needs string —
  DataTable:1617 cast form); scrollInView → `{ element?: Element, index?:
  number }`; getVisibleButtonWidths → `el: HTMLElement | null` (the
  truthy check narrows for getWidth); updateInkBar's tabHeader →
  `as HTMLElement` (getWidth demands HTMLElement; children[index] is
  Element); getOffset accepts Element | null (no cast) and its existing
  `as number` left-casts stay; getKey → `as string` on the unknown header
  read (Accordion:179 — the :key domain is string | number); getTabPT's
  ptmo arg → `as Record<string, unknown>` (ptmo takes
  `obj?: Record<string, any>` — core UseBaseComponent:81; Accordion:217
  form); the `StyleValue` type import (GalleriaContent:2/65 types the
  user-supplied style domain).
- Seam fix (probe-surfaced): `parseInt(scrollLeft)` — lib.dom declares
  parseInt(string), the ORIGINAL passes the numeric scrollLeft (JS
  coerces); fixed with `scrollLeft as unknown as string` (the house seam
  form — ColumnFilter:407/420 + DataTable:1052/1291-1292 tabIndex
  string-vs-number, MegaMenuSub:247 template form). The String() wrapper
  was rejected: it would add a runtime op to a type-only batch.
- Template casts: the three prop-read spreads (headerProps/headerAction
  Props/contentProps) → `...(getTabProp(tab, '...') as Record<string,
  unknown>)` (Accordion:186-187/193 + VirtualScroller:1023 form — spread
  of unknown is TS2698); the two :style reads (headerStyle/contentStyle)
  → `as StyleValue` (the StyleValue domain — LiHTMLAttributes/
  HTMLAttributes style is StyleValue); :aria-disabled → `as boolean`
  (Booleanish domain — Accordion:228 form; the sibling :data-p-disabled
  needs no cast — data-* attributes accept unknown, probe-verified).
- Verification: full-file probe (1.6n methodology) — run 1: 4 errors (the
  three spreads + the previously masked parseInt); run 2: 3 more
  (:style ×2 + aria-disabled — masked in run 1 by the TS2698 recovery);
  run 3: 0 errors; scratch deleted, edits applied to the real file,
  vue-tsc 0E.
- Keeps: none — all 35 converted (5 refs + 3 tabs-reduce + 12 handler/
  helper params + 2 find* return types + 12 remaining param/prop tokens).
- Runtime behavior unchanged: type-only edits (+67/−53 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2079 →
  **2044 (−35)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `488c56633` `types(any-eradication): batch 1.6p — tabview node +
  dom + handler contracts (35 tokens)` (+2 files, +67/−53).

### Batch 1.6q — speeddial dom + item + keyboard-nav contracts (34 tokens → 0)
- Scope: 1 SFC (SpeedDial), 34 `any` tokens (ratchet 2044 → **2010, −34**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (speeddial/SpeedDial.ts untouched) → generate:dts + apidoc parity skipped;
  post-commit dts:drift green.
- Evidence: SpeedDial.ts:189 declares `model?: MenuItem[] | undefined` and
  the item slot scopes (SpeedDialSlots) carry `item: MenuItem` — MenuItem is
  the item domain. The emits (SpeedDial.ts:384/397/402) all declare
  `(event: Event) => void`, so every handler's concrete event type satisfies
  the emit calls. The ORIGINAL (git history f5fe822af^ components/speeddial)
  reads `this.$refs`-equivalent closure lets untyped — both seams preserved
  type-only. `model: null` (the SFC prop) stays verbatim — flag-list entry
  for the dedicated cross-cutting pass, not this batch.
- Contracts: the three closure lets → the assigned listener's mirror
  `((event: MouseEvent) => void) | null` (document 'click' delivers
  MouseEvent; bind/unbind only ever add/remove that function) + container/
  list `HTMLElement | null` (1.6l ScrollPanel form); onFocus → FocusEvent;
  onBlur → `FocusEvent | KeyboardEvent` (the ul @blur delivers FocusEvent,
  onEnterKey forwards its KeyboardEvent — L335); onItemClick →
  `(e: Event, item: MenuItem)` — Event, not a MouseEvent union, because the
  item slot's public contract (SpeedDialSlots) types onClick/toggleCallback
  as `(event: Event) => void` and the template's item-slot lambdas forward
  straight here; `item.command({ originalEvent: e, item })` matches
  MenuItemCommandEvent (originalEvent: Event + item: MenuItem + the
  `[key: string]: any` index signature); onClick → MouseEvent; the two
  bound keydown switches + the nine key/navigate handlers → KeyboardEvent
  (the DockSub 1.6n keyboard-nav family); getPTOptions → `id: string` (the
  three call sites pass `${$id}_${index}` template literals);
  `findPrev/NextOptionIndex` → `(index: number | string | null): number`
  (focusedOptionIndex is that union — the −1 sentinel + the getAttribute
  string ids; the body's `index === -1` ternary + findIndex compare
  cleanly); changeFocusedOptionIndex → `index: number` (only the find\*
  return values reach it, L413/421); isItemActive → `id: string` (the
  template-literal call site); isItemVisible/isItemDisabled → MenuItem
  (the visible/disabled function-or-boolean reads are MenuItem's shape);
  the container/list reads keep the ORIGINAL's crash-on-null with the house
  `!` form (`container!` ×7, `list!` ×3 — refs set before mounted/keydown
  run); isOutsideClicked → the TieredMenu:619 `const target =
  event.target as Node` local-const form (isSameNode + contains both take
  Node | null); containerRef/listRef → the TieredMenu:851
  `Element | ComponentPublicInstance | null` signature + `as HTMLElement |
  null` (both bound to plain div/ul at L587/611 — an element at runtime,
  never a component instance); the two item-slot lambdas →
  `(event: Event) => onItemClick(event, item)` (the SpeedDialSlots contract).
- Kept: none — all 34 converted (3 closure lets + 1 getPTOptions + 20
  handler params + 2 find\* return types + 2 index-domain params + 1
  listener + 3 predicates + 2 ref signatures).
- Runtime behavior unchanged: type-only edits (+51/−46 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2044 →
  **2010 (−34)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `4e9a9cc26` `types(any-eradication): batch 1.6q — speeddial dom +
  item + keyboard-nav contracts (34 tokens)` (+2 files, +51/−46).

### Batch 1.6r — dialog dom + drag + slot contracts (34 tokens → 0)
- Scope: 1 SFC (Dialog), 34 `any` tokens (ratchet 2010 → **1976, −34**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (dialog/Dialog.ts untouched) → generate:dts + apidoc parity skipped;
  post-commit dts:drift green.
- Evidence: the Dialog.ts slot contracts (L365/394 maximizeCallback,
  L399 initDragCallback) type the two callbacks as `(event: Event) => void`,
  pinning maximize/initDrag to the Event domain; the template forwards
  straight into them (L540 `:initDragCallback="initDrag"`, L540/547
  `:maximizeCallback="(event: Event) => maximize(event)"`). Button's
  fall-through `autofocus` attr is typed Booleanish | undefined (ButtonProps
  extends ButtonHTMLAttributes, Button.d.ts:81; Booleanish = boolean |
  'true' | 'false', @vue/runtime-dom:107). ZIndex.set/clear, addClass and
  getOuterHeight all demand HTMLElement (@primeuix/utils dom declarations);
  focus demands HTMLElement (the TieredMenu:264 cast form). The ORIGINAL
  (pre-batch) passed the untyped closure lets / `$refs`-equivalent
  everywhere — both seams preserved type-only.
- Contracts: the three data refs → focusableMax/Close `boolean | null`
  (set true, reset null; the two `:autofocus` template bindings take the
  Accordion:228 `as boolean` assertion — type-only, Vue removes null/
  undefined attrs identically, so behavior is unchanged); target →
  `Element | null` (document.activeElement); the fifteen closure lets →
  documentKeydownListener `((event: KeyboardEvent) => void) | null` (mirrors
  onKeyDown); container/mask/content/headerContainer/footerContainer
  `HTMLElement | null`; maximizableButton/closeButton `HTMLElement | null |
  undefined` (the Button refs unset to undefined — TieredMenu:92);
  styleElement `HTMLStyleElement | null`; dragging `boolean | null`;
  documentDragListener `((event: MouseEvent) => void) | null`;
  documentDragEndListener `((event?: MouseEvent) => void) | null`
  (onBeforeLeave L279-280 calls it with zero args — the optional event
  avoids TS2554; the ORIGINAL emits dragend with undefined on that path —
  preserved); lastPageX/Y `number | null` (ScrollPanel:42);
  maskMouseDownTarget `EventTarget | null` (event.target verbatim);
  onMaskMouseDown → MouseEvent; findFocusableElement → `(el: HTMLElement |
  null)` (the `el && el.querySelector('[autofocus]')` body — the Galleria:
  277 autofocus-selector precedent); maximize → Event; onKeyDown →
  KeyboardEvent (event.code + isComposing); initDrag → Event with the house
  seam casts (`(event.target as Element).closest('div')!` — DockSub:128
  form, the `!` keeps the ORIGINAL's crash-on-null; `(event as
  MouseEvent).pageX/pageY` — Slider:154 form); the seven template-ref
  functions → the five element refs the TieredMenu:851 `Element |
  ComponentPublicInstance | null` signature + `as HTMLElement | null` (all
  :ref'd plain divs), the two Button refs read `(el as ComponentPublicInstance).$el`
  (TieredMenu:859 — $el is any, no further cast); the two document drag
  listeners typed as arrows (mousemove MouseEvent; mouseup the optional-
  event mirror); the two template maximize lambdas → `(event: Event) =>
  maximize(event)`; the HTMLElement-demanding call sites keep the ORIGINAL's
  crash-on-null with the house `!` (3 `mask!` + 9 `container!` — refs set
  before onEnter/drag run); focusElement casts (`target.value as
  HTMLElement` — document.activeElement is Element | null; `focusTarget as
  HTMLElement` — focusTarget infers `undefined | Element | null` from the
  `slots.X &&` chain + the button-root assignments); lastPageX!/lastPageY!
  arithmetic (ScrollPanel:272).
- Kept: none — all 34 converted (3 data refs + 15 closure lets + 5 handlers
  + 7 ref signatures + 2 listener arrows + 2 template lambdas).
- Runtime behavior unchanged: type-only edits (+73/−64 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 2010 →
  **1976 (−34)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `1d6035bd9` `types(any-eradication): batch 1.6r — dialog refs,
  handlers, drag listeners typed (34 tokens)` (+2 files, +73/−64).

### Batch 1.6s — splitter panel-node + resize handler contracts (29 tokens → 0)
- Scope: 1 SFC (Splitter), 29 `any` tokens (ratchet 1976 → **1947, −29**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (splitter/Splitter.ts untouched) → generate:dts + apidoc parity skipped;
  post-commit dts:drift green.
- Evidence: Splitter.ts:55-90 pins the resize payload `sizes: number[]` +
  `originalEvent: Event` (the SFC emits are a string array — unconstrained,
  but the panelSizes domain is the public contract). SplitterPanel.vue:16-19
  declares `size: { type: Number, default: null }` — the structural
  interface's props surface. SplitterPanel.vue:39-45 reads the same slot
  children surface (`child.type` name check). The Accordion:88-110
  AccordionTabNode precedent is the exact structural match for the panels
  walk. getOuterHeight demands HTMLElement / getOuterWidth takes unknown
  (@primeuix/utils dom declarations:115/117). The ORIGINAL passed the
  untyped closure lets + `$refs`-equivalent everywhere — both seams
  preserved type-only.
- Contracts: the four document listener lets → the assigned arrows' mirror
  (mousemove/mouseup `((event: MouseEvent) => void) | null`;
  touchmove/touchend `((event: TouchEvent) => void) | null` — 1.6q
  listener-mirror form); gutterElement/prevPanelElement/nextPanelElement
  `HTMLElement | null` (the sibling assignment: `gutterElement!` keeps the
  crash-on-null + the `as HTMLElement | null` sibling cast — the sibling IS
  the panel div); panelSizes `number[] | null` (the public resize events pin
  `sizes: number[]`; JSON.parse assigns cleanly); the resizeEnd quirk →
  `((event: TouchEvent) => void) | undefined` with the call site's `!` —
  the TypeError failure mode stays identical (the comment above already
  documents the mirror); prevSize `ref<string | null>(null)` (both writers
  are `.toFixed(4)`); gutter `ref<HTMLElement[]>([])` (the v-for string-ref
  array — the gutter divs); the SplitterPanelNode structural interface
  (AccordionTabNode 1.6k form: `type: { name?: string }` + `children?:
  Record<string, unknown>` + `props?: { size?: number | null }` — size's
  domain is SplitterPanel's declared prop, so getPanelSize's `?? 100/len`
  yields number with NO cast) + the slots-read boundary cast
  `(slots.default!() as SplitterPanelNode[])` with the house leading-`;`
  form (the previous line has no semicolon — the L242/L298 precedent);
  isSplitterPanel/getPanelSize → SplitterPanelNode (the Accordion:135
  `child.type.name` form); _panelSizes `number[]` + the parseFloat seam
  (`_panelSizes[0] as unknown as string` — lib.dom parseFloat takes string,
  the ORIGINAL passes the number — the ColumnFilter:407 house seam);
  onResizeStart → `MouseEvent | TouchEvent | KeyboardEvent` (mousedown/
  touchstart deliver; repeat() forwards the keydown event with
  isKeyDown=true — the ORIGINAL's state machine depends on that path
  skipping the coordinate reads) + the `(event.currentTarget as HTMLElement)
  || (event.target as HTMLElement).parentElement` assignment casts + the
  `(event as MouseEvent).pageX` / `(event as TouchEvent).changedTouches[0]`
  seam casts (the Slider:154 form); onResize → `MouseEvent | TouchEvent |
  Touch | KeyboardEvent` (the touchmove listener passes `changedTouches[0]`,
  onGutterTouchMove forwards the TouchEvent verbatim — its pageX read
  yields undefined → NaN, the ORIGINAL's behavior; repeat the KeyboardEvent)
  + the three pageX/pageY seam casts; onResizeEnd → `event?: MouseEvent |
  TouchEvent` (the keyup path calls it with no args; the body only emits —
  string-array emits); repeat/setTimer → KeyboardEvent (only the keydown
  path reaches them); onGutterKeyDown → KeyboardEvent (event.code +
  preventDefault — the 1.6n family); the four gutter template handlers →
  MouseEvent/TouchEvent per event type; the two setAttribute boolean seams →
  `true/false as unknown as string` (lib.dom takes string — Splitter is the
  codebase's only boolean setAttribute site; the DOM coerces identically,
  type-only); getOuterHeight (4 sites) + the two .style.flexBasis writes
  keep the ORIGINAL's crash-on-null with the house `!`.
- Kept: none — all 29 converted (4 listener lets + 3 element lets + 1
  panelSizes + 1 resizeEnd quirk + 2 refs + 1 panelsList + 2 node predicates
  + 1 _panelSizes + 10 handler params + 4 listener arrows).
- Runtime behavior unchanged: type-only edits (+60/−49 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 1976 →
  **1947 (−29)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `586baac61` `types(any-eradication): batch 1.6s — splitter
  panel-node + resize handler contracts (29 tokens)` (+2 files, +60/−49).

### Batch 1.6t — popover refs, listeners, handler contracts (25 tokens → 0)
- Scope: 1 SFC (Popover), 25 `any` tokens (ratchet 1947 → **1922, −25**).
  The file is now fully `any`-free. SFC-only batch — no public .ts change
  (popover/Popover.d.ts untouched — it still pins `toggle/show: (event:
  Event, target?: any)` and the container slot's `keydownCallback: (event:
  Event) => void`) → generate:dts + apidoc parity skipped; post-commit
  dts:drift green.
- Evidence: Popover.d.ts:209/217 pins the public `toggle/show` event
  contract (`event: Event`); :180 pins the container slot's keydownCallback.
  Chip.vue — fully typed, 0 tokens — passes `onKeydown(event: KeyboardEvent)`
  (Chip.vue:55/77) straight through as the same `keydownCallback` slot prop
  despite Chip.d.ts:163's loose `Event`: the internal convention is
  KeyboardEvent. TieredMenu:86-91 (the outsideClickListener/scrollHandler/
  container lets), :247 (the currentTarget seam cast), :569-573/:598-600
  (the transition-hook Element + `as HTMLElement` forms), :617-622 (the
  outside-click Event + `as Node | null` form), :851-854 (containerRef);
  Toast:99/121-124 (the same containerRef form); CascadeSelect:200
  (`(() => void) | null` resizeListener); BodyCell:125/318/334-338
  (overlayEventListener `((e: unknown) => void) | null` + the unguarded
  off `!` + the structural `{ target? }` cast); Dialog:201 (styleElement) +
  :285/:334 (the `as HTMLElement` focus seams). ConnectedOverlayScrollHandler's
  constructor `(element: any, listener?)` (core Utils.d.ts:3). Every
  `overlay-click` emitter sends `{ originalEvent, target }` (Popover:364,
  ColumnFilter:522, TieredMenu:390, CascadeSelect:655, ColorPicker:773,
  Select:805) — the listener's `.target!` is type-only. lib.dom: Element has
  no focus() (only HTMLOrSVGElement/HTMLElement declare it) — the
  querySelector seam cast. absolutePosition/addStyle/ZIndex.set/clear/
  addClass/setAttribute all demand non-nullable HTMLElement
  (@primeuix/utils dom:20/24 + zindex). The showcase docs call only
  `toggle(event)` (no target) — the narrowed SFC param breaks no caller.
- Contracts: the ten closure lets — targetEl/eventTarget `HTMLElement |
  null` (the trigger element feeds absolutePosition/focusElement/contains;
  the show() assignment keeps the TieredMenu:247 `currentTarget as
  HTMLElement | null` seam casts); outsideClickListener `((event: Event) =>
  void) | null` (TieredMenu:86 — addEventListener accepts it
  contravariantly); scrollHandler `ConnectedOverlayScrollHandler | null`
  (TieredMenu:88 — the constructor takes any element + an optional
  listener); resizeListener `(() => void) | null` (CascadeSelect:200 —
  mirrors the zero-arg arrow); container `HTMLElement | null` (TieredMenu:
  91/Toast:99); styleElement `HTMLStyleElement | null` (Dialog:201 —
  createStyle/destroyStyle are byte-shape twins of Dialog's);
  overlayEventListener `((e: unknown) => void) | null` (BodyCell:125);
  documentKeydownListener `((event: KeyboardEvent) => void) | null` (the
  onKeyDown mirror — 1.6n family); contentResizeObserver `ResizeObserver |
  null`. toggle/show → `(event: Event, target?: HTMLElement | null)` — the
  d.ts pins event: Event; the target's domain is the anchor element (the
  d.ts's `any` stays — public surface untouched). onEnter/onAfterLeave →
  `el: Element` (the transition-hook contract) + the `as HTMLElement` casts
  at addStyle/ZIndex.set/ZIndex.clear (TieredMenu:571/573/600 form).
  onContentKeydown/onKeyDown → KeyboardEvent (@keydown/document keydown —
  1.6n family); onButtonKeydown → KeyboardEvent (the Chip:55/77 precedent);
  onOverlayClick → MouseEvent (@click — 1.6n family). containerRef →
  `el: Element | ComponentPublicInstance | null` + the house comment +
  `container = el as HTMLElement | null` (TieredMenu:851/Toast:121 form;
  ComponentPublicInstance joins the vue type-import group — TieredMenu:4).
  isTargetClicked → `event: Event` + the `event.target as Node | null` cast
  (the TieredMenu:618 "click targets are always nodes at runtime" form).
  The template keydownCallback arrow → `(event: KeyboardEvent) =>` (mirrors
  onButtonKeydown — Chip's d.ts pins the same loose Event shape; the
  runtime delivers KeyboardEvent). Seams: the overlay listener body →
  `container!.contains((e as { target?: Node | null }).target!)` (the
  BodyCell:334 structural-cast form — `{ target? }` because every emitter
  always includes target; the `!` is type-only); the unguarded onLeave
  `OverlayEventBus.off` → `overlayEventListener!` (BodyCell:318);
  `absolutePosition(container!, targetEl!, false)`; the container! seams
  (.style.setProperty/setAttribute/addClass/querySelector/observe);
  `focusElement(targetEl!)`; `;(focusTarget as HTMLElement).focus()` (the
  house leading-`;` form — Element lacks focus() in lib.dom).
- Kept: none — all 25 converted (10 closure lets + 4 toggle/show params +
  10 handler/arrow params + the 1 template arrow param).
- Runtime behavior unchanged: type-only edits (+48/−42 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 1947 →
  **1922 (−25)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `bc4b33126` `types(any-eradication): batch 1.6t — popover refs,
  listeners, handler contracts (25 tokens)` (+2 files, +48/−42).

### Batch 1.6u — confirmpopup refs, bus listeners, handler contracts (20 tokens → 0)
- Scope: 1 SFC (ConfirmPopup), 20 `any` tokens (ratchet 1922 → **1902,
  −20**). The file is now fully `any`-free. SFC-only batch — no public .ts
  change (confirmpopup/ConfirmPopup.d.ts untouched — it still pins
  `confirmation: ConfirmationOptions` on the slot-facing data) →
  generate:dts + apidoc parity skipped; post-commit dts:drift green.
- Evidence: ConfirmPopup.d.ts:13/124 imports and pins the state domain
  (`ConfirmationOptions`); confirmationoptions/ConfirmationOptions.ts pins
  the full options interface (target?: HTMLElement | undefined,
  defaultFocus?: string, accept/reject/onShow/onHide callbacks).
  ConfirmDialog.vue — the 0-token twin on the same ConfirmationEventBus —
  supplies every contract: :33 (`ref<ConfirmationOptions | null>`), :45/46
  (`((options: unknown) => void) | null` / `(() => void) | null` bus lets —
  the EventBus Handler is `(evt: unknown) => void`), :101-106 (the
  documented `!.` dead-branch seam — "the reads never execute"), :128-134
  (`options: unknown` + per-read `as ConfirmationOptions` casts), :154-155
  (the unguarded bus offs `!`), :159-178 (`confirmation.value!` in
  accept/reject/onHide), :230 (`(confirmation as ConfirmationOptions).
  acceptClass` template assertion). Popover 1.6t supplies the
  outsideClickListener/scrollHandler/resizeListener/container forms
  (TieredMenu:86/88/91 + CascadeSelect:200); TieredMenu:569/598/600 the
  transition-hook Element + `as HTMLElement` casts; TieredMenu:617-618 the
  outside-click Event + `as Node | null` form; TieredMenu:851/Toast:121 the
  containerRef form; BlockUI:75 (`document.activeElement as HTMLElement`);
  Dialog:285/334 (the `as HTMLElement` focus seams) + :550/569 (the
  `:autofocus="... as boolean"` template seam — Button's fall-through attr
  is Booleanish | undefined, the null passes through at runtime). lib.dom:
  Element has no focus(); absolutePosition/addClass/ZIndex.set/clear all
  demand non-nullable HTMLElement (@primeuix/utils dom).
- Contracts: the state ref → `ref<ConfirmationOptions | null>(null)`;
  autoFocusAccept/autoFocusReject → `ref<boolean | null>(null)` (onEnter's
  booleans + onLeave's null resets). The seven closure lets — target
  `HTMLElement | null | undefined` (the ConfirmationOptions.target domain
  carries undefined; the null resets stay); outsideClickListener
  `((event: Event) => void) | null`; scrollHandler
  `ConnectedOverlayScrollHandler | null`; resizeListener `(() => void) |
  null`; container `HTMLElement | null`; confirmListener
  `((options: unknown) => void) | null` + closeListener `(() => void) |
  null` (the ConfirmDialog bus forms — the listener must accept the bus's
  unknown). The confirm listener body → `options: unknown` + the per-read
  `as ConfirmationOptions` casts (group read + assignment + target).
  onAcceptKeydown/onRejectKeydown/onOverlayKeydown → KeyboardEvent (the
  1.6n keyboard family); onOverlayClick → MouseEvent (@click family).
  onEnter/onAfterLeave → `el: Element` (the transition-hook contract) +
  the `as HTMLElement` casts at ZIndex.set/ZIndex.clear; the
  `confirmation.value!.defaultFocus` seams (ConfirmDialog:116/120 form);
  the target fallback → `document.activeElement as HTMLElement | null`
  (BlockUI:75 form). isTargetClicked → `event: Event` + the
  `event.target as Node | null` cast (TieredMenu:618 form). containerRef →
  `el: Element | ComponentPublicInstance | null` + `container = el as
  HTMLElement | null` (the house comment + cast — ComponentPublicInstance
  joins the vue type-import group). Template: the eight confirmation reads
  → `(confirmation as ConfirmationOptions).X` (the ConfirmDialog template-
  assertion form); the two `:autofocus` bindings → `as boolean` (the
  Dialog:550/569 seam). Seams: the unguarded bus offs → `confirmListener!/
  closeListener!` (ConfirmDialog:154-155); accept/reject/onHide + the
  onLeave onHide read + the onEnter/onAfterLeave focus reads →
  `confirmation.value!` (the original reads unguarded while visible —
  crash-on-null preserved); `focusElement(target!)` at the four call sites
  (onAcceptKeydown/onRejectKeydown/onLeave/onOverlayKeydown);
  `absolutePosition(container!, target!, false)`; the container! seams
  (.style.setProperty/setAttribute/addClass/querySelector); `;(focusTarget
  as HTMLElement).focus({ preventScroll: true })` (the house leading-`;`
  form — querySelector yields Element, which lacks focus() in lib.dom);
  the outside-click arrow's contains →
  `container.contains(event.target as Node | null)` (TieredMenu:618 form);
  acceptIcon/rejectIcon → the `!.` dead-branch form (the false branch
  narrows confirmation.value to null, so `?.` would yield `never` — the
  ConfirmDialog:101-106 assertion types the provably-null branch; the reads
  never execute — visible=true implies confirmation set).
- Kept: none — all 20 converted (3 refs + 7 closure lets + 1 listener
  param + 6 handler params + the template/icon computed seams).
- Runtime behavior unchanged: type-only edits (+73/−66 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 1922 →
  **1902 (−20)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `e24675d44` `types(any-eradication): batch 1.6u — confirmpopup
  refs, bus listeners, handler contracts (20 tokens)` (+2 files,
  +73/−66).

### Batch 1.6v — drawer refs, listener contracts, handler signatures (19 tokens → 0)
- Scope: 1 SFC (Drawer), 19 `any` tokens (ratchet 1902 → **1883, −19**).
  The file is now fully `any`-free — and with it the **last SFC carrying
  `any` in diatonicvue** (the post-1.6u census was ConfirmPopup 20 + Drawer 19;
  both now cleared). SFC-only batch — no public .ts change (drawer/Drawer.d.ts
  untouched) → generate:dts + apidoc parity skipped; post-commit dts:drift
  green.
- Evidence: TieredMenu.vue:4 (the `import type { ComponentPublicInstance,
  PropType } from 'vue'` group), :92 (`let menubar: HTMLElement | null |
  undefined = null` — the closeButton shape), :851-854 (containerRef house
  form), :856-860 (menubarRef — the `el ? (el as ComponentPublicInstance).$el
  : undefined` form for a component-instance ref); Toast.vue:121-124 (the
  same containerRef form); Dialog.vue:335 (`focusElement(focusTarget as
  HTMLElement, { focusVisible: true })` — the exact focus seam this batch's
  R8 mirrors); @primeuix/utils dom/index.d.mts:62 (`focus(element:
  HTMLElement, options?: FocusOptions): void` — the HTMLElement demand);
  vue.d.mts:526 (`$el` on ComponentPublicInstance). The Popover 1.6t forms
  cover outsideClickListener/documentKeydownListener; the 1.6n keyboard/
  click families cover onKeydown/onMaskClick/isOutsideClicked; the
  TieredMenu:617-618 forms cover the outside-click Event + `as Node | null`
  contains cast. lib.dom: Element has no focus(); ZIndex.set/addClass/
  ZIndex.clear all demand non-nullable HTMLElement (@primeuix/utils
  dom/zindex).
- Contracts: the type-import group joins ComponentPublicInstance. The closure
  lets — container/mask/headerContainer/footerContainer `HTMLElement | null`
  (all :ref on <div>; the mask feeds ZIndex.set/addClass/ZIndex.clear);
  content `HTMLElement | null` (write-only — the eslint-disable comment
  stays byte-untouched between the two split anchors); closeButton
  `HTMLElement | null | undefined` (the TieredMenu:92 menubar form — the
  Button's $el or undefined, the null init stays); outsideClickListener
  `((event: Event) => void) | null` (TieredMenu:86); documentKeydownListener
  `((event: KeyboardEvent) => void) | null` (the Popover 1.6t form —
  `documentKeydownListener = onKeydown` mirrors the type). Handlers —
  onMaskClick → MouseEvent (@mousedown); onKeydown → KeyboardEvent (the
  document keydown family); isOutsideClicked → `event: Event` + the
  `event.target as Node | null` contains cast (TieredMenu:618 form); the
  outside-click arrow → `(event: Event)` (TieredMenu:617 form).
  findFocusableElement → `(el: HTMLElement | null)` (querySelector yields
  Element | null). Ref callbacks — the five <div> refs (container/mask/
  content/headerContainer/footerContainer) take the house form `el: Element
  | ComponentPublicInstance | null` + the house comment + `x = el as
  HTMLElement | null` (TieredMenu:851/Toast:121); closeButtonRef takes the
  TieredMenu:856-860 menubarRef form (`el ? (el as ComponentPublicInstance).
  $el : undefined` — the <Button> component instance). Seams: ZIndex.set
  (onEnter), addClass (onBeforeLeave), ZIndex.clear (onAfterLeave) →
  `mask!` (the onBeforeUnmount clear is guarded by `if (mask && ...)` and
  narrows — untouched); the focus call → `focusElement(focusTarget as
  HTMLElement)` (focusTarget is Element | null | undefined — the
  querySelector results plus the closeButton fallback; focus demands
  HTMLElement — the Dialog:335 seam form).
- Kept: none — all 19 converted (8 closure lets + 5 handler/arrow params —
  onMaskClick/findFocusableElement/onKeydown/the outside-click arrow/
  isOutsideClicked — + 6 ref-callback params).
- Runtime behavior unchanged: type-only edits (+42/−31 across 2 files —
  1 SFC + ratchet baseline).
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit **439P/0F of
  439** (80 files) · lint 0E/**866W** (held exactly) · ratchet 1902 →
  **1883 (−19)** lowered in the same commit · post-commit dts:drift green
  (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `e58fa6b28` `types(any-eradication): batch 1.6v — drawer refs,
  listener contracts, handler signatures (19 tokens)` (+2 files,
  +42/−31).

### Batch 1.7a — value-family public surface (Checkbox/RadioButton/CheckboxGroup/RadioButtonGroup/ToggleSwitch/Knob .ts)

- Scope: 6 published `.ts` + 6 `.d.ts` mirrors, 30 `any` tokens removed
  (15 + 15; ratchet 1883 → **1853, −30**; public `.ts` change → apidoc
  parity). First Track-2 (plan:49-52) long-tail batch — the `*Props`
  interfaces the family SFCs do NOT consume: all 6 SFCs declare runtime
  props inline via `defineProps({...})` + base-prop spread (Checkbox.vue:21
  `value: null` mirror comment), and the only in-repo importers are volt's
  `interface Props extends …Props {}` + `@vue-ignore` (Checkbox/
  RadioButton/ToggleSwitch; the other 3 have zero importers) — zero
  in-package ripple, confirmed by the gates.
- Evidence: 1.2a Select precedent (value-family props → `unknown`; the
  Select *emits* conversions were in-repo-compatible, the checkbox-family
  emits are not — see Keeps); Knob's sibling mirror (`modelValue?: number`
  L121 → `defaultValue?: number | undefined`, the 1.5g concrete-sibling
  form); TreeSelect formControl flag row (the only formControl shape in
  the repo — no `FormControl` type exists).
- Conversions (15 `any` removals + 2 ratchet-neutral normalizations):
  - value-family → `unknown` (1.2a): Checkbox.ts L100/104/108/165/170
    (value/modelValue/defaultValue/trueValue/falseValue), RadioButton.ts
    L99/103/107, CheckboxGroup.ts L73/77, RadioButtonGroup.ts L73/77,
    ToggleSwitch.ts L103/108 (trueValue/falseValue)
  - Knob.ts L125 `defaultValue?: any` → `number | undefined` (concrete —
    sibling `modelValue?: number` L121)
  - CheckboxGroup.ts L90 + RadioButtonGroup.ts L90 bare `formControl?:
    any` → `Record<string, any> | undefined` (TreeSelect row shape;
    ratchet-neutral — the token moves into the Record; flag row extended
    in this backfill)
- Keeps (flagged): 8 value-family emits — `update:modelValue` /
  `value-change` `(value: any) => void` at Checkbox.ts L273/283,
  RadioButton.ts L221/226, CheckboxGroup.ts L130/135,
  RadioButtonGroup.ts L130/135. Consumer boundary (OUT direction): the
  payload reaches consumer handlers with arbitrary param shapes —
  showcase `doc/forms/ResolversDoc.vue:333` binds RadioButtonGroup
  `@update:model-value` to `changeResolver: (schema: string) => void`
  and strictFunctionTypes contravariance rejects an `unknown` payload;
  external consumers write typed-param handlers that `any` accepts and
  `unknown` rejects. Probe: with the 8 conversions applied, showcase
  typecheck rejects that site; reverted via /tmp/opencode/revert-17a-
  emits.py (8 sites, 4 files); new flag row added in this backfill — same
  class as the slot-scope / option-field-callback rows. The remaining 46
  `any` tokens across the 6 `.ts` files are all flag-covered (PT
  instance/attrs/parent + `[key: string]: any` option bags, formControl,
  `dt?: DesignToken<any>`, the emits above).
- Gates: diatonicvue + showcase typecheck 0E (showcase re-run after the
  emit revert) · unit 439P/0F of 439 · lint 0E/866W · generate:dts 6
  `.d.ts` mirrors 17/17 · apidoc parity 17 intended `.type` changes
  (15 → `unknown`/`number | undefined` + 2 formControl →
  `Record<string, any>`), 0 REMOVED/ADDED/LOST (parity-17a.txt;
  snapshots apidoc-17a-before/after.json) · ratchet recount green at
  1853, baseline lowered in the same commit · post-commit dts:drift
  green (4 packages, zero diff) · preview :3000 HTTP 200, clean
  `lsof -ti:3000` teardown.
- Commit: `0fca7172d` `types(any-eradication): batch 1.7a — value-family
  props → unknown/number` (13 files, +35/−35).

### Batch 1.7b — value-family residue (Tag value → unknown, Stepper d_value → concrete)

- Scope: Tag.ts 1 token + Stepper.ts 1 token + `.d.ts` mirrors (ratchet
  1853 → **1849, −4**: `.ts` −2 + `.d.ts` −2; public `.ts` change → apidoc
  parity). Second Track-2 long-tail batch — the 1.7a continuation.
- Evidence: TagProps.value — 1.7a value-family precedent (display-domain
  value, no concrete domain type); Tag.vue:14-15 `value: null` mirror +
  Tag.vue:41-42 `value != null` guard / `{{ value }}` interpolation;
  showcase binds `:value="slotProps.data.inventoryStatus"` (any slot scope —
  assignable to unknown). StepperState.d_value — concrete SFC mirror:
  Stepper.vue:30 `ref<string | number | undefined>(props.value)` + the value
  prop `string | number | undefined` (Stepper.ts:95) + updateValue/
  isStepActive signatures (Stepper.vue:38/45); both interfaces dormant
  in-package (TagProps: only volt's `@vue-ignore` extends; StepperState:
  zero importers) — zero ripple, gates confirmed.
- Conversions: Tag.ts L81 `value?: any` → `unknown`; Stepper.ts L81
  `d_value: any` → `string | number | undefined`.
- Keeps (flagged): Stepper.ts L146/148 `'update:value': (value: any) => void`
  + its `@param {any}` JSDoc — consumer boundary (OUT direction): the payload
  is the concrete union `string | number | undefined` (updateValue
  signature), but the showcase binds `v-model:value="activeStep"` with
  `activeStep = ref(1)` (number, TemplateDoc.vue:4/20) — neither the
  concrete union nor `unknown` is assignable to a number-typed v-model
  target; external consumers write typed-param handlers. New flag row in
  this backfill — same class as the 1.7a value-family emits row. The
  remaining `any` in the two files are all flag-covered (PT
  instance/attrs/parent + `[key: string]: any` attribute bags +
  `dt?: DesignToken<any>`).
- Gates: diatonicvue + showcase typecheck 0E · unit 439P/0F of 439 · lint
  0E/866W · generate:dts 256 files generated, 2 mirrors verified · apidoc
  parity 2 intended `.type` changes (StepperState.d_value + TagProps.value),
  0 REMOVED/ADDED/LOST (parity-17b.txt; snapshot apidoc-17b-before.json) ·
  ratchet recount green at 1849, baseline lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `20b61c03b` `types(any-eradication): batch 1.7b — Tag value →
  unknown, Stepper d_value → concrete` (5 files, +5/−5).

### Batch 1.7c — a11yAttrs slot bags (Tab/Step/StepPanel/TabPanel .ts)

- Scope: 4 published `.ts` + 4 `.d.ts` mirrors, 4 tokens → 0 (ratchet 1849 →
  **1841, −8**: `.ts` −4 + `.d.ts` −4; public `.ts` change → apidoc parity).
  Third Track-2 long-tail batch — the tab/stepper slot-scope family.
- Evidence: runtime producers are plain attribute bags — Tab.vue:84-99 flat
  (id/tabindex/role/aria-selected/aria-controls/data-p-*), StepPanel.vue:
  109-117 + TabPanel.vue:72-81 flat, Step.vue:108-131 nested sections
  root/header with heterogeneous values (string/number/boolean/undefined +
  an `onClick` function in the header bag); the `taindex` typo in Step's
  header bag and the "A11t attributes" JSDoc are source quirks kept
  verbatim. All showcase consumers spread the whole bag:
  tabs/TemplateDoc.vue:17-121 `v-bind="slotProps.a11yAttrs"`,
  stepper/TemplateDoc.vue:23-24 `v-bind="a11yAttrs.root"`/`.header`,
  button/HeadlessDoc.vue:8-59 — 1.6a bag precedent → `Record<string,
  unknown>`; Step keeps its section structure as `Record<string,
  Record<string, unknown>>`.
- Zero ripple: the four Slots interfaces have zero importers (verified —
  only their own definitions); none of the four SFCs uses typed
  defineSlots, so showcase slot types come from template inference via the
  exports map (the 1.7a emit lesson does not apply — slot scopes are not
  the emit channel).
- Conversions: Tab.ts L141 + StepPanel.ts L128 + TabPanel.ts L216
  `a11yAttrs: any` → `Record<string, unknown>`; Step.ts L155 →
  `Record<string, Record<string, unknown>>`.
- apidoc: 4 intended `.type` changes (the slot-scope embedded-source
  renderings), 0 REMOVED/ADDED/LOST (parity-17c.txt; snapshot
  apidoc-17c-before.json). Builder renders `Record<string, unknown>` as
  bare `Record` (type.name defect class — flag row 34 reason extended);
  rendering loss recorded, source of truth correct.
- Gates: diatonicvue + showcase typecheck 0E · unit 439P/0F of 439 · lint
  0E/866W (first run failed transiently under the vitest-parallel load —
  clean solo re-run, no file changes between runs) · generate:dts 256
  files, 4 mirrors verified · ratchet recount green at 1841, baseline
  lowered in the same commit · post-commit dts:drift green (4 packages,
  zero diff) · preview :3000 HTTP 200, clean `lsof -ti:3000` teardown.
- Commit: `ed627466a` `types(any-eradication): batch 1.7c — a11yAttrs slot
  bags → Record` (9 files, +9/−9).

### Batch 1.7d — slot-scope class → string (20 components, 30 sites)

- Scope: 30 slot-scope `class: any` → `string` across 20 published `.ts` +
  20 `.d.ts` mirrors (Breadcrumb · ConfirmDialog · ConfirmPopup · ContextMenu ·
  Dialog · Drawer · Image · Listbox · MegaMenu · Menu · Menubar · Message ·
  PanelMenu · Select · SpeedDial · Tab · TabMenu · TieredMenu · Toast ·
  ToggleButton) → ratchet 1841 → **1781, −60** (`.ts` −30 + `.d.ts` −30;
  public `.ts` change → apidoc parity). Fourth Track-2 long-tail batch —
  surfaced by the flag-coverage verification pass (residue sites vs flag
  rows), not the pre-listed cluster queue.
- Evidence: uniform producer — every site is a slot-scope `class` bound to
  `base.cx('itemIcon'/'root'/'closeicon'/…)` which returns a string at
  runtime (DockSub.vue:341 · TieredMenuSub.vue:223 · TabMenu.vue:337 ·
  BreadcrumbItem.vue:115 · MegaMenuSub.vue:228 · ContextMenuSub.vue:231 ·
  Tab.vue:255 · Image.vue:333). Precedent: 8 files already publish
  `class: string` slot scope — Button.ts (3 sites) · DataTable.ts (6 sites) ·
  Rating.ts (2 sites) · Checkbox.ts · Step.ts:143 · CascadeSelect.ts ·
  VirtualScroller.ts · MegaMenu.ts:344 — several coexisting with `class: any`
  in the SAME
  interface (MegaMenu :344 string vs :376 any), i.e. the drift this batch
  resolves. Dormancy: repo-wide only Badge.vue uses `defineSlots` and
  BadgeSlots carries no class field, so the published Slots interfaces are
  apidoc/doc surfaces, not compile-time contracts (showcase slot types come
  from template inference via the exports map — the 1.7c finding, now
  confirmed repo-wide). Word-boundary replacement — model `class?: any`
  (flag row 30) untouched; zero external importers of the 20 Slots
  interfaces (verified).
- Conversions: `class: any` → `class: string` at all 30 sites (apply-17d.py,
  count-verified 30/30).
- Flag-row effect (row 31 retired): the menu-family `itemicon` `class: any`
  row's "slot can't be tighter than its producer" rationale has no
  compile-time force given the dormancy above and is contradicted by the
  8-file `class: string` precedent; row updated to record the resolution.
  All other residue sites in the 20 files remain flag-covered (PT
  instance/attrs/parent · `[key: string]: any` bags · option-field callbacks ·
  getters · item/option slot scope — rows 23-44).
- Gates: diatonicvue + showcase typecheck 0E · unit 439P/0F of 439 · lint
  0E/866W · generate:dts 256 files, mirrors verified (Menu.d.ts:285 ·
  Image.d.ts:281/300/318) · apidoc parity 30 intended `.type` changes, 0
  REMOVED/ADDED/LOST (parity-17d.txt; snapshot apidoc-17d-before.json) ·
  ratchet recount green at 1781, baseline lowered in the same commit ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean `lsof -ti:3000` teardown.
- Commit: `4b832664f` `types(any-eradication): batch 1.7d — slot-scope class
  → string` (41 files, +61/−61).

### Batch 1.7e — ConfirmDialog confirmation + Popover target (3 sites)

- Scope: 3 sites across 2 published `.ts` + `.d.ts` mirrors → ratchet 1781
  → **1775, −6**: ConfirmDialogState.confirmation → `ConfirmationOptions |
  null`; PopoverMethods.toggle/show `target?: any` → `target?: HTMLElement |
  null` (+ JSDoc `{*}` → `{HTMLElement | null}` sync, 2 sites). Public `.ts`
  change → apidoc parity. Fifth Track-2 long-tail batch — plan-queue clusters
  (Popover target · ConfirmDialog confirmation), evidence gathered during
  the flag-coverage verification pass.
- Evidence: ConfirmDialog runtime is `ref<ConfirmationOptions | null>`
  (ConfirmDialog.vue:33); the `ConfirmationOptions` import is already
  present (ConfirmDialog.ts:13, used at :224); ConfirmDialogState referenced
  comment-only in the SFC (:29) — dormant. Popover SFC signatures are
  `target?: HTMLElement | null` (Popover.vue:135/140), consumed as
  `targetEl = target || event.currentTarget` (:145); every showcase caller
  invokes `toggle(event)`/`show(event)`/`hide()` WITHOUT target (SelectDataDoc
  · BasicDoc · PTViewer) — narrowing is consumer-safe; showcase typecheck 0E
  with the change applied proves it; PopoverMethods referenced comment-only
  (Popover.vue:57/133) — dormant.
- Reverted in-batch (row 34 record): TabSlots.default.dataP `any` →
  `string | undefined` — producer `cn()` is declared `string | undefined`
  (@primeuix/utils classnames d.mts; Tab.vue:110 computed, bound at :255) —
  source-honest, but the apidoc builder renders slot-scope unions as their
  last member: the parity diff showed `dataP: undefined` (actively
  misleading, not 1.7c-style bare-`Record` degradation). Reverted to `any`
  before commit; ratchet −6 not −8; flag row 34 extended with the revert
  record.
- Gates: diatonicvue + showcase typecheck 0E (re-run after the revert) · unit
  439P/0F of 439 · lint 0E/866W · generate:dts 256 files, mirrors verified
  (Tab.d.ts manual revert byte-exact — post-commit dts:drift green) ·
  apidoc parity 3 intended `.type` changes, 0 REMOVED/ADDED/LOST
  (parity-17e.txt; snapshot apidoc-17e-before.json; the first build included
  the Tab change and was superseded) · ratchet recount green at 1775,
  baseline lowered in-commit · post-commit dts:drift green (4 packages,
  zero diff) · preview :3000 HTTP 200, clean teardown.
- Commit: `07d7b7cb4` `types(any-eradication): batch 1.7e — ConfirmDialog
  confirmation + Popover target` (5 files, +11/−11).

### Batch 1.7f — Select-family slot scope: probe, revert, flag (12 sites, no source change)

- Scope: no committed source change — calibration batch. Attempted the 12
  Select-family slot-scope `value: any` / `option: any` sites (Select.ts
  L588/630/648 · MultiSelect.ts L616/674/692 · Listbox.ts L500/518 ·
  CascadeSelect.ts L506/520 · AutoComplete.ts L644/658) → `unknown`
  (header/footer precedent in the same files; internal SelectOption is
  scalar-or-object). Result: showcase typecheck FAILED → reverted all 10
  files to the committed 1.7e state; ratchet 1775 held; flag row 36
  extended.
- Probe history: a Select-only probe (.ts edit, no dts regeneration) passed
  showcase typecheck — this seeded the false belief that the published
  *Slots interfaces were compile-time-inert (the 1.7c "dormancy" finding).
  The full 12-site batch + generate:dts then failed showcase typecheck —
  observed: `doc/tailwind/samples/FormDoc.vue(130,153)` and `(131,25):
  error TS18046: 'slotProps.option' is of type 'unknown'` (output was
  tail-truncated; the #value reads at :121-122 are typed the same way and
  very likely errored above the cut).
- Root cause (mechanism, now precise): showcase tsconfig.typecheck extends
  .nuxt/tsconfig which paths-maps `diatonicvue/*` → `packages/diatonicvue/src/*`;
  TS directory resolution reads the component dir `package.json`
  (`select/package.json`: `"types": "./Select.d.ts"`) → the showcase
  resolves component TYPES from the generated `.d.ts` mirror, whose
  `declare const Select: DefineComponent<SelectProps, SelectSlots,
  SelectEmits, SelectMethods>` (Select.d.ts:811) binds the published
  *Slots. Demo slotProps are typed from there — `unknown` breaks every demo
  that reads domain fields off slot scope. The Select-only probe was clean
  only because generate:dts had not run (the mirror still said `any`).
- Ledger corrections: (1) the 1.7c dormancy finding ("only Badge.vue uses
  defineSlots → published Slots interfaces are apidoc/doc surfaces only")
  is VOID for slot typing — the mirror's DefineComponent binding is the
  live path; (2) 1.7c/1.7d conversions remain VALID — their gates ran with
  regenerated mirrors and passed because the target types are compatible
  with demo usage (`class: string` feeds class bindings;
  `a11yAttrs: Record<string, unknown>` spreads; header/footer
  `value: unknown`/`options: unknown[]` — TemplateDoc uses `<template
  #header>`/`#footer>` with NO slotProps binding), not because the
  interfaces were inert; (3) row 36's original mechanism claim ("showcase
  typecheck resolves `diatonicvue/*` → `src/*` — unknown would break the demos")
  is CONFIRMED, now with the exact resolution chain.
- Demos read (evidence): FilterDoc #value (`slotProps.value` truthiness +
  `.label`/`.name`/`.code`) + #option (`.label`/`.name`); FormDoc same;
  GroupDoc/PTViewer #optiongroup (`.label`/`.code`). The other four
  family components share the slot-scope shape.
- Gates: source tree restored byte-exact (`git status` clean for
  packages/diatonicvue/src + scripts/; ratchet recount 1775 at baseline) —
  the batch's gates are the committed 1.7e state's (all green at
  cd9aded55) plus the probe record above.
- Lesson for remaining slot-scope work (1.7g+, phases 2-4): EVERY published
  *Slots edit is a live compile-time change for the showcase — run showcase
  typecheck AFTER generate:dts (mirror regenerated), never on .ts-only
  state; and type the target against what demos actually read off slot
  scope, not just the runtime producer.

### Batch 1.7g — Context item MenuItem + TerminalService handlers + Toast message types (9 sites)

- Scope: 9 published `.ts` sites across 5 components — DockContext.item,
  BreadcrumbContext.item, StepsContext.item, TerminalServiceOptions
  on/off `fn` + emit `params`, ToastState.messages + ToastSlots.message
  and .container slot scope `message`. Ratchet 1775 → 1757 (−18 = 9
  sites across .ts source + .d.ts mirror; consistent with 1.7e's −6
  for 3 sites).
- Evidence:
  - Context `item` producers located: DockSub.vue `getPTOptions(key, item:
    MenuItem, index)` builds the PT context; BreadcrumbItem.vue ptmOptions
    `context.item = props.item` (BreadcrumbItemProps.item: MenuItem,
    Breadcrumb.ts:184); Steps.vue `getPTOptions(key, item: MenuItem,
    index)`. In-file precedent: the item SLOT scopes in all three
    components already bind `MenuItem`, and all three files already import
    it. The `*Context` interfaces are referenced only from the
    `*PassThroughMethodOptions.context` field (Dock.d.ts:36 family) — no
    external importers.
  - TerminalService: runtime impl IS `EventBus()` from @primeuix/utils
    (TerminalService.js:3); upstream EventBus types the handler as
    `(evt: unknown) => void` and emit payload as `unknown` — the
    conversion mirrors upstream exactly. Compiled consumers verified:
    Terminal.vue `responseListener(response: unknown)` +
    `emit('command', commandText.value)` (string); showcase
    terminal/pt/PTViewer.vue `commandHandler(text: any)` — an explicit
    `any` param is bidirectionally assignable, so contravariance is not
    an issue. Calibration fact: the dock/terminal BasicDoc/AdvancedDoc
    consumers flagged in evidence-gathering (AdvancedDoc:462/576,
    BasicDoc:81/85) are inside display-string samples (`code = ref`
    template literals), not compiled — the 1.6f deferral rationale
    ("public .ts, out of scope") does not apply to them.
  - Toast: runtime slot binding is `<component :is="templates.message"
    :message="message">` (ToastMessage.vue:185) where `message` is the
    ToastMessageEntry from Toast.vue's `ref<ToastMessageEntry[]>` state
    (Toast.vue:91, entry = ToastMessageOptions & { id?: number } —
    internal queue id from the messageIdx counter, never documented).
    Published `ToastMessageOptions` intentionally under-types the
    internal id — safe direction. Consumer survey: the only compiled
    reads of Toast slot props anywhere in showcase are `.summary`
    (TemplateDoc, 4 sites; HeadlessDoc) and all are inside display
    strings; no other doc uses Toast's #message/#container slots. ToastState has
    zero importers outside the mirror's DefineComponent binding.
- Conversions: `item: any` → `item: MenuItem` (Dock/Breadcrumb/Steps);
  `fn: any` → `(evt: unknown) => void` (on/off) + `params?: any` →
  `params?: unknown` (emit); `messages: any[]` →
  `messages: ToastMessageOptions[]` + `message: any` →
  `message: ToastMessageOptions` (message + container slot scopes).
- Keeps: none new in this batch. Deferred to 1.7h+: ToastMessageOptions
  `detail?: any | undefined` (opaque user-content bag rendered via
  `{{ message.detail }}` — flag candidate), AutoCompleteContext.option,
  ToggleButton icon-slot `value`, OrganizationChartNode key/data,
  Config filterMatchModeOptions/theme/css, DynamicDialogOptions family,
  Image style slots + previewButtonProps, Button/Row `PassThrough<…
  Options<any>>` instantiation sites, Select.ts:42 `parent: T | any`,
  Column ColumnFilterModelType.value.
- apidoc parity: CHANGED 6 · LOST 0 · ADDED 0 — BreadcrumbContext.props
  [0] + DockContext.props[1] + StepsContext.props[0] `any` → `MenuItem`;
  ToastState.props[0] `any[]` → `ToastMessageOptions[]`; ToastSlots
  methods[0]/methods[4] parameter scope `message: any` →
  `message: ToastMessageOptions` (named types render cleanly — no row-34
  class degradation). TerminalService is absent from the apidoc surface
  (0 occurrences in index.json — service-only module), so its 3
  conversions produce no apidoc delta. Baseline snapshot:
  /tmp/opencode/apidoc-17f-before.json (verified byte-identical to the
  working-tree index.json before the rebuild).
- Gates: diatonicvue typecheck 0E (pre-mirror-regen and post-regen) ·
  showcase typecheck 0E on regenerated mirrors (1.7f lesson applied) ·
  unit 439P/0F of 439 · lint 0E/866W held solo · generate:dts 256 files,
  `git status` shows exactly the 5 components (.ts + .d.ts each) — no
  drift ·
  post-commit dts:drift green (4 packages, zero diff) · preview :3000
  HTTP 200, clean teardown.
- Commit: `e3021b1ef` `types(any-eradication): batch 1.7g — Context item
  MenuItem, TerminalService handlers, Toast message types` (11 files,
  +19/−19 incl. ratchet baseline).

### Batch 1.7h — Image style slots + previewButtonProps + AutoCompleteContext option (5 sites)

- Scope: 5 published `.ts` sites across 2 components — Image
  previewButtonProps + image/preview/original slot scope `style`, and
  AutoCompleteContext `option`. Ratchet 1757 → 1747 (−10 = 5 sites
  across .ts source + .d.ts mirror; consistent with the 1.7e/1.7g
  2-tokens-per-site calibration).
- Evidence:
  - Image previewButtonProps: runtime spreads it onto the preview
    button (`v-bind="{ ...previewButtonProps, ...base.ptm('previewMask') }"`,
    Image.vue:277); JSDoc says "pass all properties of the
    HTMLButtonElement". Record<string, unknown> accepts any button-attr
    object; no compiled consumer reads it back (showcase typecheck 0E).
  - Image slot scope style (3 sites): runtime producer is the
    imagePreviewStyle computed (Image.vue:109-111) returning
    `{ transform: ... }` — a plain CSS object, so CSSProperties is the
    precise published type for the preview/original slots (both bind
    :style="imagePreviewStyle" at Image.vue:333). The image slot's scope
    is not bound at runtime (Image.vue:273 binds only errorCallback) —
    converted anyway for uniformity: 1.7d already converted all three
    `class` fields of this interface (Image.d.ts:281/300/318 mirrors),
    and leaving `style: any` would split the interface's precision.
    Compiled demo reads: the TemplateDoc `slotProps.style`/
    `slotProps.onClick` occurrences are inside `code = ref` display-
    string samples; the #image slot reads no scope at all.
  - AutoCompleteContext.option: producer getPTOptions (AutoComplete.vue:435-445)
    binds the raw suggestion value into context.option; suggestions can
    be scalars (the SFC comment documents the scalar identity path, and
    the suggestions prop is `unknown[] | null`), so the SFC-local
    `AutoCompleteOption = Record<string, unknown>` annotation
    over-approximates — `unknown` is the honest published type. The
    AutoCompleteSlots option/optiongroup scope `option: any` (L644/658)
    are flag-covered by row 36 (1.7f revert record) and stay.
- Conversions: previewButtonProps → Record<string, unknown> (1 site);
  slot scope style → CSSProperties (3 sites: image/preview/original);
  AutoCompleteContext.option → unknown (1 site).
- Keeps/deferrals for 1.7i+: Config filterMatchModeOptions/theme/css
  (runtime defaults live in core DiatonicVueConfiguration, which carries
  the same anys — phase-3 coordination needed); DynamicDialogOptions
  family (header/footer templates, data, DynamicDialogInstance.content,
  DialogService.open content — demos pass markRaw(Component) as footer,
  probe needed); OrganizationChartNode key/data (key: string candidate
  per TreeNode.key precedent; data = consumer-supplied domain payload);
  ToggleButton icon-slot value (runtime d_value is core-typed any);
  Select.ts:42 parent: T | any (row 24 family); Column.ts:76
  ColumnFilterModelType.value — the compiled AdvancedFilterDoc template
  v-models it against InputText (string), MultiSelect (array),
  DatePicker (Date) and InputNumber (number), so no single type
  satisfies all four and `unknown` would fail both v-model directions —
  keep (consumer boundary, row-36 class), flag row pending; Button.ts:199
  /Row.ts:81 PassThrough<…Options<any>> instantiations (row 32 family);
  Chart element/dataset/plugins (plan-known chart.js blocker — flag row
  needed); Toast detail (opaque content bag — flag row needed).
- apidoc parity: CHANGED 5 · LOST 0 · ADDED 0 — AutoCompleteContext.props
  [0] any → unknown; ImageProps.props[6] any → Record<string, unknown>;
  ImageSlots.methods[7]/[8]/[9] parameters[0] scope style any →
  CSSProperties (member types render cleanly — no row-34 class
  degradation). Baseline snapshot: /tmp/opencode/apidoc-17g-before.json.
- Gates: diatonicvue typecheck 0E (pre-mirror-regen) · showcase typecheck 0E
  on regenerated mirrors · unit 439P/0F of 439 · lint 0E/866W held solo ·
  generate:dts 256 files, drift surface exactly the 2 components (.ts +
  .d.ts each; Image.d.ts mirrors verified at 200/285/304/322,
  AutoComplete.d.ts:283) · post-commit dts:drift green (4 packages, zero
  diff) · preview :3000 HTTP 200, clean teardown.
- Commit: `5458eff1e` `types(any-eradication): batch 1.7h — Image style
  slots + previewButtonProps, AutoCompleteContext option` (5 files,
  +13/−13 incl. ratchet baseline).

### Batch 1.7i — OrganizationChartNode key string + ToggleButton icon-slot value boolean (2 sites)

- Scope: 2 published `.ts` sites / 2 components — OrganizationChartNode
  `key`, ToggleButton icon slot scope `value`. Ratchet 1747 → 1743 (−4 =
  2 sites across .ts source + .d.ts mirror).
- Evidence:
  - OrganizationChartNode.key (`key: any`, required): TreeNode.key is
    `string` (treenode/TreeNode.ts:16) — the direct published precedent
    for a node-model key. Runtime indexes the selection/collapsed-keys
    records with node.key (OrganizationChart.vue onNodeClick L56 /
    onNodeToggle L81: `_selectionKeys[key]`, `d_collapsedKeys.value[key]`);
    the records themselves are `[key: string]: any` (OrganizationChart.ts
    L91-103), i.e. string-indexed. All showcase demos carry string keys
    (BasicDoc/ColoredDoc `ref<any>` with '0'/'0_0' keys; SelectionDoc/
    TemplateDoc inferred literals). The model's own `[key: string]: any`
    index signature stays (row 40 class).
  - ToggleButton icon slot scope value (`value: any`, ToggleButton.ts:210):
    runtime binds `:value="d_value"` (ToggleButton.vue:155); d_value is
    initialized from `defaultValue ?? modelValue` (UseBaseEditableHolder
    L85-86) and both props are published `boolean` (ToggleButton.ts:104/106)
    — boolean is the honest published type. No showcase doc uses the #icon
    slot (grep across doc/togglebutton: zero hits), so no compiled
    consumer reads the scope (1.7f lesson checked). The core `d_value: any`
    (UseBaseEditableHolder.ts:42) is a phase-3 core-facade item, not this
    surface.
- Conversions: `key: any` → `key: string` (1 site); icon slot scope
  `value: any` → `value: boolean` (1 site).
- Keeps + flag-row changes (this batch):
  - NEW row: DataTable filter slot `ColumnFilterModelType.value: any`
    (Column.ts:76) — consumer boundary: the compiled AdvancedFilterDoc
    template v-models filterModel.value against InputText (string) ·
    MultiSelect (array) · DatePicker (Date) · InputNumber (number); no
    single type satisfies all four, `unknown` fails v-model both
    directions (row-36 class); same pattern across LazyLoad/Customers/
    Stateful/BasicFilter docs.
  - NEW row: Chart `ChartSelectEvent.element: HTMLElement | any` (L82) ·
    `.dataset: any` (L86) · `plugins?: any[]` (L108) — chart.js is NOT a
    diatonicvue dependency (package.json grep: zero hits), so no typed shim
    is available in-repo; plan-known blocker confirmed.
  - NEW row: Toast `ToastMessageOptions.detail?: any | undefined`
    (Toast.ts:128) — opaque polymorphic content bag rendered via
    `{{ message.detail }}`; zero compiled consumers read it in-repo;
    `unknown` would be a consumer-breaking last resort with no evidence
    of need (plan decision 2).
  - Row 24 extended: Select.ts:42 `parent: T | any` — the lone
    generic-form PT parent site (repo-wide grep: 1 occurrence), phase 3.
  - Row 32 extended: 18 component-level `*PassThroughOptions<T = any>`
    defaults (Badge/TieredMenu/IconField/Row/Button/Select/ProgressBar/
    Paginator/Tree/ToggleButton/OverlayBadge/Listbox/Message/InputIcon/
    Chip/Dialog/InputText/InputNumber) + explicit
    `PassThrough<*PassThroughOptions<any>>` instantiations (Button.ts:199
    · Row.ts:81 — the only 2 in the repo; Select/Listbox rely on the
    default). T flows into `*PassThroughOptionType<T>` — the parent-
    facade lineage (row-32 rationale). Button/Row explicit `<any>`
    removal would be token-cosmetic (T defaults to any regardless) —
    ratchet-gaming without a type win, so kept under the row.
  - Row 40 extended: OrganizationChartNode joins TreeNode (data + index
    signature; key converted this batch on the TreeNode.key precedent).
- Deferred to 1.7j: Config.ts filterMatchModeOptions:143 / theme:145 /
  css:284 — the runtime defaults and the mirror type live in core
  DiatonicVueConfiguration (core/src/config/DiatonicVue.ts, same anys; phase-3
  coordination); DynamicDialogOptions family (header/footer templates,
  data, DynamicDialogInstance.content, DialogService.open content —
  demos pass markRaw(Component) as footer, probe needed).
- apidoc parity: CHANGED 2 · LOST 0 · ADDED 0 — OrganizationChartNode.
  props[0] `any` → `string`; ToggleButtonSlots.methods[1] (icon) scope
  `value: any` → `value: boolean` (object scope renders cleanly — no
  row-34 class degradation). Baseline snapshot:
  /tmp/opencode/apidoc-17h-before.json (verified byte-identical to the
  working-tree index.json before the rebuild).
- Gates: diatonicvue typecheck 0E (pre-mirror-regen) · showcase typecheck 0E
  on regenerated mirrors · unit 439P/0F of 439 · lint 0E/866W held solo ·
  generate:dts 256 files, drift surface exactly the 2 components (.ts +
  .d.ts each; mirrors verified OrganizationChart.d.ts:56 ·
  ToggleButton.d.ts:204) · post-commit dts:drift green (4 packages, zero
  diff) · preview :3000 HTTP 200, clean teardown.
- Commit: `e3255641a` `types(any-eradication): batch 1.7i —
  OrganizationChartNode key string + ToggleButton icon-slot value
  boolean` (5 files, +5/−5 incl. ratchet baseline).

### Batch 1.7j — DynamicDialog component templates + OrgChart keys/node/emit + Config filter/theme (11 sites)

- Scope: 11 sites / 5 files — DynamicDialogOptions.ts (header/footer/
  instance content) · DialogService.ts (open content) · UseDialog.d.ts
  (open content, hand-written) · OrganizationChart.ts (SelectionKeys/
  CollapsedKeys index signatures · update:selectionKeys emit · default
  slot node) · Config.ts (filterMatchModeOptions · theme). Ratchet
  1743 → 1722 (−21 = 10 sites across .ts source + .d.ts mirror + 1
  hand-written .d.ts site with no mirror duplicate).
- Evidence:
  - DynamicDialogTemplates header/footer (any): runtime
    `getTemplateItems(template: unknown)` normalizes single-or-array
    (DynamicDialog.vue:95-99) and binds `<component :is>`; demos pass
    `markRaw(FooterDemo)` where FooterDemo is a `defineAsyncComponent`
    result — vue's signature `defineAsyncComponent<T extends
    Component>(...): T` (runtime-core.d.ts:1566) guarantees
    assignability to `Component`. ExampleDoc's template usage lives in
    a plain-JS `<script setup>` block (not typechecked), so the gates
    verify the mirror surface instead.
  - DynamicDialogInstance.content / DialogServiceMethods.open content /
    useDialog().open content (any): runtime `content: content &&
    markRaw(content)` (DialogService.js:10) then `<component
    :is="instance.content">` (DynamicDialog.vue:108); compiled demos
    pass SFC components (ProductListDemo `dialog.open(InfoDemo, ...)` —
    showcase typecheck resolves diatonicvue/usedialog → the hand-written
    UseDialog.d.ts).
  - OrganizationChartSelectionKeys/CollapsedKeys `[key: string]: any`:
    runtime writes only `true` (`_selectionKeys[key] = true` /
    `d_collapsedKeys.value[key] = true`, OrganizationChart.vue
    onNodeClick/onNodeToggle) and truthy-checks/deletes; demos v-model
    `ref({})` which stays assignable — diatonicvue's own typecheck
    verifies `ref<...>(props.collapsedKeys || {})` in the SFC.
  - 'update:selectionKeys' emit value: any: runtime emits the record
    (`emit('update:selectionKeys', _selectionKeys)`); sibling emits
    node-select/unselect/expand already type their node as
    OrganizationChartNode.
  - default slot scope node: any: runtime binds `:node="node"` from the
    node v-for (OrganizationChartNode.vue:144). NOT the row-36 class:
    TemplateDoc `#default` reads `.label` (undeclared member), which
    resolves through the kept row-40 index signature (any) — unlike the
    row-36 `unknown` conversions that broke demos (TS18046).
  - Config filterMatchModeOptions: any: core `defaultOptions` carries
    text/numeric/date keys of FilterMatchMode string constants
    (DiatonicVue.js:193-218); ColumnFilter.vue:198 indexes `[props.type]`
    and `.map((key: string) =>`. theme: any: `DiatonicVue.config?.theme
    === 'none'` sentinel comparison (DiatonicVue.js:275) + ThemeService
    assigns theme-name strings (DiatonicVue.js:294). The local
    `DiatonicVueConfiguration` in Config.ts wins over `export * from
    '@diatonicvue/core/config'` (explicit local declaration shadows the
    star re-export) and has zero in-repo importers — diatonicvue-side
    conversion only; the core mirror keeps the same anys for phase-3
    unification.
- Conversions: 11 sites (see Scope).
- Keeps + flag-row changes (this batch):
  - NEW row: `DynamicDialogCloseOptions<T = any>` generic default (:31)
    + unparameterized onClose — row-39 class (consumers read
    `options.data.<field>`; `T = unknown` breaks property access).
  - NEW row: DynamicDialog data/params payload family — `data?: any`
    (:59) · `[key: string]: any` (:67) · instance `data: any` (:87) ·
    `close: (params?: any)` (:92) — row-40 class (demos write only;
    InfoDemo reads back via `inject<any>`; zero typed reads in-repo).
  - NEW row: Config `DiatonicVuePTOptions.global.css` callback param
    `(options: any)` (:284) — rows 29/37 class (contravariant
    consumer-written function; `BaseStyle.load` accepts string-or-
    function); phase-3 core coordination (core mirror carries the same
    callback any).
  - OrgChart catch-all slot `[key: string]: (node: any) => VNode[]`
    (:294) covered by row 41 (OrganizationChart explicitly listed).
  - Prose keeps (not-code precedent, batch-log only): DynamicDialog.ts:3
    + dynamicdialog/style/DynamicDialogStyle.ts:3 ("...with any
    component as the content...").
- Discovery: UseDialog.d.ts was residue-dump-blind (hand-written .d.ts
  without a corresponding .ts source — generate:dts does not touch it;
  git status clean post-regen). The hand-written-.d.ts sweep (find
  *.d.ts lacking a same-name .ts, grep any) found exactly this 1 site;
  usestyle/useconfirm/index/portal/usetoast .d.ts are clean. The 1.7
  close-out sweep must include this class.
- Gates: diatonicvue typecheck 0E post-mirror-regen — pre-regen showed the
  expected TS2717 `$dialog` augmentation conflict (DialogService.ts vs
  stale DialogService.d.ts mirror), gone after generate:dts · showcase
  typecheck 0E on regenerated mirrors · unit 439P/0F of 439 · lint
  0E/866W held solo · generate:dts 256 files, drift surface exactly the
  4 components' .ts + .d.ts mirrors + hand-written UseDialog.d.ts
  (mirrors verified: DynamicDialogOptions.d.ts:9/19/23/76 ·
  DialogService.d.ts:25 · OrganizationChart.d.ts:92/98/278/315 ·
  Config.d.ts:136/138) · apidoc parity CHANGED 10 · LOST 0 · ADDED 0
  (Config props[4]/[6] · DynamicDialogTemplates/Instance · OrgChart
  SelectionKeys/CollapsedKeys/Slots/EmitsOptions · UseDialog useDialog
  returnType; slot scope renders cleanly — no row-34 class) · post-
  commit dts:drift green (4 packages, zero diff) · preview :3000 HTTP
  200, clean teardown.
- Commit: `e132a9964` `types(any-eradication): batch 1.7j —
  DynamicDialog component templates, OrgChart keys/node/emit, Config
  filter/theme` (10 files, +27/−24 incl. ratchet baseline).

### Batch 1.7k — 1.7 close-out: ConfirmPopup container slot + full-residue row coverage (1 site)

- Scope: ConfirmPopup.ts container slot `message: any` →
  `ConfirmationOptions` (1 site + mirror); flag-row extensions
  23/29/30/32/46 + NEW rows 51-53; 1.7 parent closed. Ratchet
  1722 → 1720 (−2 = source + mirror).
- Evidence:
  - ConfirmPopup container slot: runtime binds `:message="confirmation"`
    (ConfirmPopup.vue:344) where the prop is `confirmation:
    ConfirmationOptions` (ConfirmPopup.ts:130, non-null); confirmpopup
    HeadlessDoc reads `message.message` — resolves against the typed
    interface (showcase typecheck 0E on regenerated mirrors).
  - ConfirmDialog container slot (row 53 keep): prop is
    `ConfirmationOptions | null` (:148), bound at ConfirmDialog.vue:201;
    HeadlessDoc reads `message.header`/`message.message` —
    `ConfirmationOptions | null` breaks those reads (TS18047
    possibly-null) and non-null would be a type lie against the nullable
    prop. Sibling asymmetry is justified by the prop types.
  - Close-out sweep: fresh full-token dump (all file types, ratchet
    method) = 850 source `.ts` sites + 851 `.d.ts` mirrors (850
    component mirrors + hand-written UseDialog.d.ts) — consistent with
    the 1.7i dump (862: −2 from 1.7i, −10 from 1.7j source sites).
    Every source site classified: row 23 (instance/attrs + Record
    variant ×17 + 5 state/context bags) · 24 (parent ×96) · 25
    (formControl ×25) · 26 (dt ×119) · 27 (PT attrs bags ×119) · 28
    (MenuItem ×2 incl. CommandEvent) · 29 (getters + Column ×4) · 30
    (style/class + variants ×11) · 32 (PT `T = any` ×48/18 files) · 33
    (VirtualScroller items) · 34 (contentRef/itemSize/dataP) · 36
    (item/option/value slots ×22 + Carousel data + DataView items) · 37
    (option-field callbacks) · 38 (menu label) · 39 (DataTable generics
    ×14) · 40 (TreeNode/OrgChartNode model) · 41 (slot catch-all ×4) ·
    45 (Column filter value) · 46 (Chart + methods ×3) · 47 (Toast
    detail) · 48 (CloseOptions generic) · 49 (DynDialog payload family)
    · 50 (Config css callback) · 51 (ColumnSlots row scope ×6 — NEW) ·
    52 (extension bags ×5 — NEW) · 53 (ConfirmDialog message — NEW) ·
    5 prose sites (not code, DynamicDialog.ts:3 + DynamicDialogStyle.ts:3
    + locale strings).
- Conversions: 1 (ConfirmPopup container message).
- Keeps + flag-row changes: rows 23/29/30/32/46 extended with recount
  figures; NEW row 51 (ColumnSlots body/node/editor/loading scope
  `data: any` ×4 + `node: any` ×2 — DataTable BodyCell binds
  `rowData`/`editingRowData` with runtime prop `PropType<unknown>`
  (BodyCell.vue:37/150), TreeTable BodyCell binds `:node`
  (treetable/BodyCell.vue:279); ColumnSlots.node slot itself never
  rendered — phantom declaration, removal blocked by the 0-lost-paths
  parity gate); NEW row 52 (DockTooltipOptions:159 ·
  SpeedDialTooltipOptions:179 · ToastBreakpointsType:164 ·
  VirtualScrollerItemOptions:126 · MeterItem:129 trailing `[key:
  string]: any` extension signatures — intentional extension points,
  Toast breakpoints JSDoc shows the consumer media-query map); NEW row
  53 (ConfirmDialog message — TS18047 class).
- Discovery: DataTable BodyCell's body-slot component never binds
  `:node` (phantom scope member — only TreeTable binds it, via
  `children.body`); ColumnSlots.node slot declared "Custom body
  template for TreeTable" but never rendered (TreeTable renders
  `children.body`) — noted, not changed (parity gate). Transient: the
  row-30 extension initially carried an unescaped `|` inside
  `style?: any | undefined` → markdown/table-column-count lint error
  (1E/866W); fixed to `\|` before commit, lint held 0E/866W.
- Gates: diatonicvue typecheck 0E · showcase typecheck 0E · unit 439P/0F
  of 439 · lint 0E/866W held solo · generate:dts 256 files, drift
  surface exactly ConfirmPopup .ts + .d.ts · apidoc parity CHANGED 1 ·
  LOST 0 · ADDED 0 (ConfirmPopupSlots.methods[4] container scope renders
  `ConfirmationOptions` cleanly — no row-34 class) · ratchet recounted
  1720, baseline lowered in this commit.
- Commit: `ea6b98089` `types(any-eradication): batch 1.7k — ConfirmPopup
  container slot message + 1.7 close-out coverage` (3 files, +3/−3 incl.
  ratchet baseline).

### Batch 2.1 — forms + icons phase-2 opener: register slot/scope typing, FormField slot props (3 clusters, −11)

- Scope: forms register slot/scope typing + FormField slot `props` +
  Form.vue internals; icons flagged (PT/props bags — not convertible
  without core coordination). Ratchet forms 142 → 131 (−11 = Form.ts/.d.ts
  −2, Form.vue −5, FormField.ts/.d.ts −1); icons 5 unchanged. Phase 2
  closed — every remaining forms/icons site flag-covered (rows 54-59 +
  dt row + row 29 extension).
- Evidence:
  - Form.ts FormSlots register: runtime `register(field, options)` passes
    options to `$form.defineField(field, options)` (defineField typed
    `useFormFieldOptions`); returns the defineField fieldProps (second
    tuple member — typed `useFormFieldProps`) or `{}` (novalidate
    branch). No showcase `register` consumers (demos use FormField name
    props); NonDiatonicVueDoc `v-bind="$field.props"` unaffected.
  - Form.vue formRef: template binds `<form ref="formRef">`; only usage
    is `formRef.value?.requestSubmit()` — HTMLFormElement.
  - FormField.ts slot scope props: runtime binds `:props="field.props"`
    where `fields[name].props` is the mergeProps result (name + handlers
    + user props — exactly the `useFormFieldProps` shape); non-optional
    like the sibling scope members (pre-existing idealization).
- Conversions: 3 clusters — register (Form.ts + Form.vue macro + impl,
  incl. explicit return annotation so the `{}` branch is covered by
  `Record<string, unknown>`), formRef, FormField slot props.
- Keeps + flag rows: NEW rows 54-59 — 54 domain values/errors/resolver
  cluster (showcase `.message` reads — `unknown` breaks; genericization
  architectural) · 55 `Event | any` ×4 (`Object.hasOwn(event, 'value')`
  custom-emitter branch — any load-bearing) · 56 PT instance/attrs/parent
  ×6 (rows 23/24 class — phase 3) · 57 bags ×7 (rows 27/52 class, incl.
  the slot catch-all with its JSDoc rationale) · 58 handleSubmit/
  handleReset/validate callback wrappers (resolver-open `...results`
  spread payload) + FormField `inject<any>` (core host facade) · 59 icons
  UseBaseIcon pti/props bags (row 27 class + core useBaseComponent —
  phase 3). Extensions: dt row (+forms Form.ts:201/FormField.ts:125) ·
  row 29 (+forms/types.ts:4 PassThroughMergePropsType copy).
- Discovery: (1) apidoc has NO forms surface — the `forms` entryPoint
  (build-apidoc.mjs:816) produces nothing in index.json (no form/
  formfield keys); pre-existing gap; parity vacuous (IDENTICAL 0/0/0).
  (2) `FormSubmitEvent.errors: any[]` + `FormInstance.validate` errors —
  runtime produces a RECORD (`groupKeys` — index.js:37/250; SubmitDoc
  comment "An object that holds ... errors"); the published array is a
  type lie — recorded in row 54, NOT fixed (container-shape change is a
  separate class; no in-repo `e.errors` consumers). (3) Transient:
  perfectionist import-sort error on the new Form.vue named imports
  (1E/866W) — reordered pre-commit, lint held 0E/866W.
- Gates: forms typecheck 0E · diatonicvue typecheck 0E · showcase typecheck
  0E · unit 439P/0F of 439 · lint 0E/866W held solo · generate:dts
  (forms) 11 files, drift surface exactly the 5 forms files (useform
  mirror regenerated identical) · apidoc parity IDENTICAL (0 differing) ·
  dts:drift green post-commit · ratchet recounted 131, baseline lowered
  in this commit.
- Commit: `41eb8957e` `types(any-eradication): batch 2.1 — forms
  register slot/scope typing + FormField slot props (phase 2 opener)`
  (6 files, +13/−11 incl. ratchet baseline).

### Batch 3.1 — phase 3 opener: PT attrs shape-true pass + instance/parent probe verdict (ratchet-neutral, 89 conversions)

- Scope: PT method-options family across diatonicvue (87) + forms (2):
  `attrs: any` → `attrs: Record<string, any>`; decision-5 probe on
  `instance`/`parent`/`state`-`context` → FINAL keep+flag verdict.
  Ratchet-neutral by design (Record retains the single any token per
  site): diatonicvue 1720 / core 439 / icons 5 / forms 131 — all at
  baseline, no baseline change.
- Evidence (probe):
  - Facade: PT options carry the core host-facade Proxy
    (UseBaseComponent.ts:284-351) — ~25 declared members + get trap
    falling through to arbitrary keys (props → options.exposed →
    globalProperties → instance.proxy); `instance.exposed = hostInstance`
    (:362) so template refs see the same surface. Dynamic by design
    (mimics Options API `this`).
  - `parent.instance` = union of two runtime shapes: Options API public
    instance (legacy BaseX wrappers) or composable host facade
    ($getHostInstance walks `$parentInstance` :236-244).
  - `state`/`context` bags: per-component arbitrary (`options.state ??
    {}`).
  - Consumers: zero member reads of PT options instance in-repo —
    showcase demos prose-only; diatonicvue internals construct/pass-through
    only (HeaderCheckbox/RowCheckbox/RowRadioButton assign
    `parent.instance = base.hostInstance`); `resolve(value, {instance})`
    opaque pass-through (@primeuix/utils).
  - Ruled out: ComponentInternalInstance (wrong shape — facade exposes
    `$props`/`$attrs`, `$: instance` nested); ComponentPublicInstance
    (facade is not a Vue public instance); finite BaseInstance subset
    (lie-by-omission vs the dynamic trap); `[key: string]: any` index
    signature (laundering — decision 2); `: unknown` (breaks every
    member read).
  - `BaseComponentPassThroughMethodOptions<I = any, P = any, S = any>`
    (core basecomponent, `@todo Update all d.ts`): zero consumers;
    converting defaults = token-cosmetic (1.7i precedent) — untouched.
- Conversion (shape-true, class-completing): `attrs: any` →
  `Record<string, any>` ×89 (87 diatonicvue + Form/FormField PT) — all
  full-line fields inside `*PassThroughMethodOptions` (verified: zero
  other `attrs:<any>` variants, zero .vue sites, core clean); basis
  `$params.attrs = $trackedAttrs()` = exactly `Record<string, any>`
  (UseBaseComponent.ts:175); spike precedent (T0.3 attrs row) + the 17
  components already carrying the Record variant (row 23) → 104/104
  consistent. Mirrors regenerated (diatonicvue 256 + forms 11 files).
- Keeps: rows 23/24 finalized — instance/parent/state/context keep+flag
  with the definitive 3.1 probe verdict (decision cells updated).
- Gates: diatonicvue typecheck 0E · forms typecheck 0E · showcase typecheck
  0E · unit 439P/0F of 439 · lint 0E/866W held solo · generate:dts
  drift surface exactly 89 source + 89 mirror files · apidoc parity 87
  differing — all exactly `PassThroughMethodOptions.props[N].type "any"
  -> "Record<string, any>"`, LOST 0 ADDED 0 (forms: no apidoc surface,
  2.1 discovery) · dts:drift green post-commit · ratchet recounted: all
  four at baseline (neutral batch).
- Commit: `6b164ff8c` `types(any-eradication): batch 3.1 — PT
  method-options attrs shape-true pass + instance/parent probe verdict
  (phase 3 opener)` (178 files, +178/−178).

### Batch 3.2a — core linchpin: UseBaseComponent shape-true conversions + vestigial cast removals (ratchet core 439 → 423)

- Scope: `UseBaseComponent.ts` interface + impl (phase 3, first of the
  two 3.2 files — `UseBaseEditableHolder.ts` rides 3.2b). The mirror
  `UseBaseComponent.d.ts` is hand-maintained (generate:dts deliberately
  excludes core `usebase*` — surface parity manual, forms-useform
  precedent); the 5 mirror conversions are 1:1 with the source interface
  fields.
- Evidence:
  - `isUnstyled`: the only consumer of the computed — `props.unstyled`
    is `Boolean | undefined` (:26-29) + config `unstyled?: boolean`
    (DiatonicVue.ts:14).
  - `$name`: `hostName || componentName` — the name is required by the
    PT-resolution invariant (interface comment :13-15).
  - `cx`: `_getOptionValue($style.value.classes, ...)` → string or
    undefined; `getKeyValue` is conservatively typed unknown → proven
    `as string | undefined` assertion (same assertion style as the
    pre-existing `as Element` :672; 1.7d precedent: 20 components bind
    cx as string).
  - `_loadScopedThemeStyles` preset: the dt prop value — `DesignToken`
    is the canonical dt type minus the flagged `<any>` (row 26 class);
    new type-only import `'../index'` (erased at runtime).
  - `_getPTDatasets`: data-pc-* dataset strings via toFlatCase or
    `false` when `key === 'transition'`.
  - Cast removals: `$attrs`/`$el` declared on ComponentPublicInstance
    (vue 3.5.47 runtime-core :519/:526); `globalProperties` carries an
    index signature (`ComponentCustomProperties & Record<string, any>`
    — :1103); `key in proxy` is guarded by the pre-existing null check.
  - Reverted load-bearing: `(instance.type as any).name` — `instance.type`
    is `ConcreteComponent`; `name` is `string | undefined` feeding index
    access + toFlatCase (TS2538/TS2345 on removal).
- Conversions (shape-true, runtime unchanged): `isUnstyled` · `$name` ·
  `cx` return · `_loadScopedThemeStyles` preset (interface + impl) ·
  `_getPTDatasets` return · 5 vestigial cast removals — source −11 +
  mirror −5 = −16; ratchet core 439 → 423, baseline lowered in the
  main commit.
- Keeps: flag rows 60–63 — uid/$id (fallthrough id — vue `Attrs` types
  `id` unknown; a `:id="number"` binding is possible; zero uid
  consumers) · style/config family (style option/$theme/$style/
  $primevueConfig/sx/state — producer-side any; BaseStyle.ts +
  DiatonicVue.ts are 3.3) · PT plumbing + facade return surface (rows
  23/24 class) · attribute bags + `$parentInstance` inject + escape-
  hatch casts (rows 27/58 class; the `ConcreteComponent` custom-option
  casts are load-bearing). Deferred micro-sites → 3.3 remainder sweep:
  isUnstyled/dt watcher callback annotations · `datasets` local
  annotation · `_themeScopedListener` let.
- Gates: core typecheck 0E (`tsc -p tsconfig.json` — the arbiter for
  the cast removals) · diatonicvue 0E · forms 0E · showcase 0E · unit
  439P/0F of 439 · lint 0E/866W held solo · apidoc parity IDENTICAL 0
  differing (core is not an apidoc entryPoint — the 2.1-class parity
  gap; parity vacuous, LOST 0) · ratchet recounted 423, baseline
  lowered in the main commit · dts:drift green post-commit · preview
  :3000 HTTP 200 + teardown.
- Commit: `7a62ec4ea` `types(any-eradication): batch 3.2a —
  UseBaseComponent shape-true conversions + vestigial cast removals`
  (3 files, +21/−19).

### Batch 3.2b — core form integration: UseBaseEditableHolder boolean + generic conversions (ratchet core 423 → 412; closes 3.2)

- Scope: `UseBaseEditableHolder.ts` interface + impl (second of the two
  3.2 files). Hand-maintained mirror `UseBaseEditableHolder.d.ts`
  edited 1:1 (generate:dts excludes core `usebase*` — 3.2a precedent).
  Propagates to the input family via `UseBaseInputReturn extends
  UseBaseEditableHolderReturn` (useBaseInput wraps this composable).
- Evidence:
  - `isNotEmpty(value: any): boolean` — @primeuix/utils
    object/index.d.mts:46 → `$filled` (the only consumer of the
    computed) is boolean; `filled` mirrors it (deprecated).
  - `controlled` = pure `Object.hasOwn` logic over `$inProps` — no
    any flow; zero in-repo consumers.
  - `findNonEmpty` = `values.find(isNotEmpty)` → `T | undefined`
    (Array.find); the old `=> any` lied about the all-empty case;
    zero in-repo consumers outside the file (internal callers
    `$formDefaultValue`/`$invalid` infer T = any via the injects —
    unchanged).
  - Consumer audit: `$filled` read via `.value` after destructuring
    (Select:277/316/343, CascadeSelect:262/267/297) or reassigned
    into `Record<string, unknown>` styleExposed bags (Textarea:33,
    InputText:32-38, Password, …); `filled` sole consumer InputText:37
    (same bag). No value-vs-ref misuse — showcase typecheck 0E first
    run.
  - Inject class confirmed at the provide sites:
    `provide('$pcForm', base.hostInstance)` (Form.vue:126) /
    `provide('$pcFormField', base.hostInstance)` (FormField.vue:98)
    — the core host facade Proxy (3.1 probe class).
- Conversions (shape-true, runtime unchanged): `$filled` · `filled` ·
  `controlled` → `Ref<boolean>` · `findNonEmpty` → generic
  `<T>(...values: T[]) => T | undefined` (interface + impl) ·
  type-only `Ref` import (source + mirror) — source −6 + mirror −5
  = −11; ratchet core 423 → 412, baseline lowered in the main commit.
- Keeps: flag rows 64–66 — d_value + `$formDefaultValue`/`$formValue`
  (row 54 open form-value domain; `type: null` props) · `$formControl`/
  `$formNovalidate`/`$formName` + the two `inject<any>`s + `formField`
  registration record (row 58 facade chain — provide sites confirmed;
  the record is `useFormFieldProps | Record<string, unknown>` per the
  forms register signature — a forms-domain type core cannot import) ·
  `writeValue` value (row 54) + event (row 55 public emitter boundary)
  · props bag (row 27) · 6 watcher `(newValue: any)` annotations
  (sources any via injects/props — removal token-cosmetic, 1.7i).
  Considered and rejected: `d_value` → `Ref<any>` / `$formControl` →
  `Ref<Record<string, any> | undefined>` (Ref-wrapper documentation
  conversions — ratchet-neutral churn without a class-consistency
  mandate; the 3.1 attrs precedent required a 104-site class).
- Gates: core typecheck 0E (`tsc -p tsconfig.json`) · diatonicvue 0E ·
  forms 0E · showcase 0E · unit 439P/0F of 439 · lint 0E/866W held
  solo (the 3.2a backfill carried a `markdown/no-space-in-emphasis`
  error — bare underscore identifiers paired as emphasis across lines;
  fixed in `5cebbd2bc` by code-spanning them, ledger convention) ·
  apidoc parity IDENTICAL 0 differing (core not an apidoc entryPoint
  — vacuous, LOST 0) · ratchet recounted 412, baseline lowered in the
  main commit · dts:drift green post-commit · preview :3000 HTTP 200 +
  teardown.
- Commits: `9b74d95c8` `types(any-eradication): batch 3.2b —
  UseBaseEditableHolder boolean + generic conversions` (3 files,
  +12/−10) + `5cebbd2bc` lint fix (preceding).

### Batch 3.3 — core remainder: FilterService matchers + style/config/composable cascade (ratchet core 412 → 351; closes 3.3)

- Scope: the core remainder sweep — `Api.ts` FilterService namespace,
  `BaseStyle.ts`, `UseStyle.ts`, `DiatonicVue.ts` (row-50 sync),
  `UseBaseComponent.ts` (row-61 cascade + the 3.2a-deferred
  micro-sites), `UseBaseInput.ts` (hand-written pair), `Utils.ts`
  (`ConnectedOverlayScrollHandler` only). `BaseDirective.ts` +
  `BaseComponent.ts` classified keep-only (flag rows). Generated
  mirrors via `generate:dts` (`api base/style config usestyle utils`
  in the safe list); `UseBaseComponent.d.ts`/`UseBaseInput.d.ts`
  hand-synced 1:1 (usebase*/usebaseinput excluded — 3.2a precedent).
- Evidence:
  - FilterService matchers → `value: unknown`: TreeTable 1.3a typed
    its own filterConstraint "to the FilterService contract
    (`value: unknown, filter: string, filterLocale?: string`)"
    (todo:2677) — the calibrated contract view; the runtime matchers
    run `resolveFieldData` + loose comparisons (no narrowing reads of
    the parameter).
  - `filter()` generic form tried and reverted: Listbox.vue:198 passes
    optional `props.options` (`unknown[] | undefined` — overload
    resolution fails), Select.vue:309 returns the result from
    `computed<SelectOption[]>` (the `any[]` return is load-bearing per
    the 1.3c collapse note), GroupDoc flows untyped — 19 diatonicvue
    typecheck errors total across the attempt → fallback policy
    (revert + flag row 69).
  - `ConnectedOverlayScrollHandler`: Popover.vue:282/ConfirmPopup.vue:270
    pass `() => void`; TieredMenu.vue:645 passes `(event: Event) =>
    void` — strictFunctionTypes contravariance rejects the
    `(event?: Event)` target form; ConfirmPopup's element is
    `HTMLElement | null | undefined`. Runtime forwards the listener to
    `addEventListener('scroll')` — the native event is the contract.
  - `getVNodeProp` → keep: callers pass `SplitterPanelNode`
    (Splitter.vue:94 local interface), the 1.3c `columnProp(col:
    unknown, ...)` wrappers, column-definition bags (`props.column`),
    and `undefined` — the narrowed `VNode | undefined` form failed 15+
    call sites (TS2345 across datatable/treetable/splitter).
  - `HelperSet` → keep: sole in-repo construction TableHeader.vue:139
    (no init passed); `_get` reads `slots || parentInstance?.$slots`;
    `get`'s `any[]` feeds the DataTable `columns` computed collapse
    (the 1.7 `draggedColumn`/`orderedColumns` conversions cited
    "HelperSet.get → any[]" — todo:2423/2437).
  - BaseStyle/UseStyle: `StyleType<T = StyleOptions> = string |
    ((options?: T) => string)` (@primeuix/styled); `useStyle` returns
    `{ el: styleRef, css: cssRef }` — `Style.css` is `Ref<string>`
    (`el` stays absent from the published interface — runtime gap,
    documented, no regression). The style-module cascade
    (`interface XStyle extends BaseStyle {}` across all components)
    was arbitrated by the showcase typecheck — green.
  - `_themeScopedListener`: EventBus runtime `off(e, t)` =
    `splice(indexOf(t) >>> 0, 1)` — an undefined handler misses →
    indexOf -1 → `>>> 0` → splice no-op, so the immediate dt watcher's
    `off`-before-assignment already tolerates it; `!` is compile-time
    only (no `no-non-null-assertion` rule in eslint.config.mjs — new
    but minimal, two sites; recorded per ledger convention).
  - `BaseDirective`/`BaseComponent`: zero in-repo explicit
    instantiations (Ripple.ts:55 + BadgeDirective consume the default
    generics) — row 32 class keep, no edits.
- Conversions (−61 = source −32 + mirror −29; generated −24,
  hand-written −5):
  - Api.ts: `filters` interface ×16 + `filters` record → `value:
    unknown` (−17 ×2 mirror). Keeps: `filter()` (row 69) + `register`
    fn (row 70).
  - Utils.ts: constructor → `(element: Element | null | undefined,
    listener?: (event: Event) => void)` (−2 ×2).
  - BaseStyle.ts: `style?: StyleType` · `getLayerOrderThemeCSS: () =>
    string` (−2 ×2); `getStyleSheet` props → `Record<string, any>`
    (narrowing — token count unchanged, 3.1 attrs precedent).
  - UseStyle.ts: `StyleOptions.props`/`Style.load` props →
    `Record<string, any>` (net 0) · `Style.css` → `Ref<string>` (−1
    ×2) + type-only `Ref` import.
  - DiatonicVue.ts (+ hand-synced mirror): `filterMatchModeOptions?:
    Record<string, string[]>` · `theme?: string` (−2 ×2 — row 50
    runtime + diatonicvue-side 1.7j evidence; the diatonicvue-side
    `DiatonicVuePTOptions.global.css` callback stays a diatonicvue-package
    item — separate ratchet 1720). The stale mirror (`theme?: any`)
    had caused the TS2717 `$diatonicvue` redeclaration clash —
    sync-then-regenerate resolved it (the generator refuses on type
    errors — "Refusing to generate").
  - UseBaseComponent.ts (−5) + hand mirror (−2): `$theme` →
    `Ref<string | undefined>` · `$primevueConfig` →
    `Ref<DiatonicVueConfiguration | undefined>` (type-only import from
    `../config`) · `_themeScopedListener` → `(() => void) | undefined`
    + `!` at the two `ThemeService.off` sites (:619/:652) · `const
    datasets: any` annotation removed (`_getPTDatasets` returns
    `Record<string, string> | false`) · isUnstyled watcher annotation
    removed (inference `boolean | undefined` — genuine win, row 63).
    dt watcher `(newValue: any)` RESTORED (1.7i — `props.dt` is any,
    inference yields any; removal = token-cosmetic ratchet-gaming).
  - UseBaseInput.ts + hand mirror (−3 ×2): `$fluid`/`hasFluid` →
    `Ref<boolean>` · `$variant` → `Ref<string | undefined>`
    (`props.variant ?? (inputStyle || inputVariant)` — provable
    post-row-61) + type-only `Ref` import.
- Keeps (flag rows 67–72): `getVNodeProp` (row 67 — polymorphic
  args) · `HelperSet` (row 68 — instance params row 23/61 class +
  load-bearing `any[]` + zero-consumer members) ·
  `FilterService.filter` (row 69 — consumer boundary) ·
  `FilterService.register` fn (row 70 — row 38/55 contravariance) ·
  BaseDirective ×12 (row 71 — row 32 class) · BaseComponent ×3 (row
  72 — row 32 class). Also kept without new rows (covered): BaseStyle
  Theme-returning methods (row 26 — upstream shapes carry
  `tokens: any`; inlining would RAISE the ratchet above 351) ·
  DiatonicVue `pt`/`ptOptions` (rows 23/24 — core cannot import diatonicvue
  Config types, circular) · UseBaseComponent `$style` +
  `options.style` (row 61 — the producer `(instance.type as any).style`
  cast; converting would drag ~80 style-module assignability checks
  for one token) · UseBaseInput `props` + `inject<any>('$pcFluid')`
  (rows 27/58) · `index.ts` `UnionToIntersection`/`NoInfer`/`EmitFn`
  stdlib idioms (row 55) · BaseEditableHolder (row 54 values +
  `formControl` row 61).
- Gates: core typecheck 0E (`tsc -p tsconfig.json`) · diatonicvue 0E ·
  forms 0E · showcase 0E · unit 439P/0F of 439 (80 files) · lint
  0E/866W held exactly (solo; three in-batch errors fixed before the
  recount — arrow-parens on the isUnstyled watcher + perfectionist
  import order in both UseBaseInput files) · generate:dts 14
  declaration files, no unexpected drift · apidoc parity IDENTICAL
  (core not an apidoc entryPoint — vacuous, LOST 0, 2.1-class gap) ·
  ratchet recounted 351, baseline lowered in the main commit ·
  dts:drift green post-commit (zero diff, 4 packages) · preview :3000
  HTTP 200 + teardown.
- Commits: `70a1a3f30` `types(any-eradication): batch 3.3 —
  core remainder: FilterService matchers + style/config/composable
  cascade` (15 files, +83/−68).

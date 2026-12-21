import type { DefaultPassThrough, PassThrough } from '@diatonicvue/core'
import type { DiatonicVueCSPOptions, DiatonicVueLocaleOptions, DiatonicVueZIndexOptions } from '@diatonicvue/core/config'
import type { Theme as DiatonicUIXTheme } from 'diatonicuix/themes/types'
import type { AccordionPassThroughOptions } from 'diatonicvue/accordion'
import type { AccordionContentPassThroughOptions } from 'diatonicvue/accordioncontent'
import type { AccordionHeaderPassThroughOptions } from 'diatonicvue/accordionheader'
import type { AccordionPanelPassThroughOptions } from 'diatonicvue/accordionpanel'
import type { AccordionTabPassThroughOptions } from 'diatonicvue/accordiontab'
import type { AnimateOnScrollDirectivePassThroughOptions } from 'diatonicvue/animateonscroll'
import type { AutoCompletePassThroughOptions } from 'diatonicvue/autocomplete'
import type { AvatarPassThroughOptions } from 'diatonicvue/avatar'
import type { AvatarGroupPassThroughOptions } from 'diatonicvue/avatargroup'
import type { BadgePassThroughOptions } from 'diatonicvue/badge'
import type { BadgeDirectivePassThroughOptions } from 'diatonicvue/badgedirective'
import type { BlockUIPassThroughOptions } from 'diatonicvue/blockui'
import type { BreadcrumbPassThroughOptions } from 'diatonicvue/breadcrumb'
import type { ButtonPassThroughOptions } from 'diatonicvue/button'
import type { ButtonGroupPassThroughOptions } from 'diatonicvue/buttongroup'

import type { CardPassThroughOptions } from 'diatonicvue/card'
import type { CarouselPassThroughOptions } from 'diatonicvue/carousel'
import type { CascadeSelectPassThroughOptions } from 'diatonicvue/cascadeselect'
import type { ChartPassThroughOptions } from 'diatonicvue/chart'
import type { CheckboxPassThroughOptions } from 'diatonicvue/checkbox'
import type { CheckboxGroupPassThroughOptions } from 'diatonicvue/checkboxgroup'
import type { ChipPassThroughOptions } from 'diatonicvue/chip'

import type { ColorPickerPassThroughOptions } from 'diatonicvue/colorpicker'
import type { ColumnPassThroughOptions } from 'diatonicvue/column'
import type { ColumnGroupPassThroughOptions } from 'diatonicvue/columngroup'
import type { ConfirmDialogPassThroughOptions } from 'diatonicvue/confirmdialog'
import type { ConfirmPopupPassThroughOptions } from 'diatonicvue/confirmpopup'
import type { ContextMenuPassThroughOptions } from 'diatonicvue/contextmenu'
import type { DataTablePassThroughOptions } from 'diatonicvue/datatable'
import type { DataViewPassThroughOptions } from 'diatonicvue/dataview'
import type { DatePickerPassThroughOptions } from 'diatonicvue/datepicker'
import type { DeferredContentPassThroughOptions } from 'diatonicvue/deferredcontent'
import type { DialogPassThroughOptions } from 'diatonicvue/dialog'
import type { DividerPassThroughOptions } from 'diatonicvue/divider'
import type { DockPassThroughOptions } from 'diatonicvue/dock'
import type { DrawerPassThroughOptions } from 'diatonicvue/drawer'

import type { EditorPassThroughOptions } from 'diatonicvue/editor'
import type { FieldsetPassThroughOptions } from 'diatonicvue/fieldset'
import type { FileUploadPassThroughOptions } from 'diatonicvue/fileupload'
import type { FloatLabelPassThroughOptions } from 'diatonicvue/floatlabel'
import type { FluidPassThroughOptions } from 'diatonicvue/fluid'
import type { FocusTrapDirectivePassThroughOptions } from 'diatonicvue/focustrap'
import type { GalleriaPassThroughOptions } from 'diatonicvue/galleria'
import type { IconFieldPassThroughOptions } from 'diatonicvue/iconfield'
import type { IftaLabelPassThroughOptions } from 'diatonicvue/iftalabel'
import type { ImagePassThroughOptions } from 'diatonicvue/image'
import type { ImageComparePassThroughOptions } from 'diatonicvue/imagecompare'
import type { InlineMessagePassThroughOptions } from 'diatonicvue/inlinemessage'
import type { InplacePassThroughOptions } from 'diatonicvue/inplace'
import type { InputChipsPassThroughOptions } from 'diatonicvue/inputchips'
import type { InputGroupPassThroughOptions } from 'diatonicvue/inputgroup'
import type { InputGroupAddonPassThroughOptions } from 'diatonicvue/inputgroupaddon'
import type { InputIconPassThroughOptions } from 'diatonicvue/inputicon'
import type { InputMaskPassThroughOptions } from 'diatonicvue/inputmask'
import type { InputNumberPassThroughOptions } from 'diatonicvue/inputnumber'
import type { InputOtpPassThroughOptions } from 'diatonicvue/inputotp'

import type { InputTextPassThroughOptions } from 'diatonicvue/inputtext'
import type { KeyFilterDirectivePassThroughOptions } from 'diatonicvue/keyfilter'
import type { KnobPassThroughOptions } from 'diatonicvue/knob'
import type { ListboxPassThroughOptions } from 'diatonicvue/listbox'
import type { MegaMenuPassThroughOptions } from 'diatonicvue/megamenu'
import type { MenuPassThroughOptions } from 'diatonicvue/menu'
import type { MenubarPassThroughOptions } from 'diatonicvue/menubar'
import type { MessagePassThroughOptions } from 'diatonicvue/message'
import type { MeterGroupPassThroughOptions } from 'diatonicvue/metergroup'
import type { MultiSelectPassThroughOptions } from 'diatonicvue/multiselect'
import type { OrderListPassThroughOptions } from 'diatonicvue/orderlist'
import type { OrganizationChartPassThroughOptions } from 'diatonicvue/organizationchart'
import type { OverlayBadgePassThroughOptions } from 'diatonicvue/overlaybadge'

import type { PaginatorPassThroughOptions } from 'diatonicvue/paginator'
import type { PanelPassThroughOptions } from 'diatonicvue/panel'
import type { PanelMenuPassThroughOptions } from 'diatonicvue/panelmenu'
import type { PassThroughOptions } from 'diatonicvue/passthrough'
import type { PasswordPassThroughOptions } from 'diatonicvue/password'
import type { PickListPassThroughOptions } from 'diatonicvue/picklist'
import type { PopoverPassThroughOptions } from 'diatonicvue/popover'
import type { ProgressBarPassThroughOptions } from 'diatonicvue/progressbar'
import type { ProgressSpinnerPassThroughOptions } from 'diatonicvue/progressspinner'
import type { RadioButtonPassThroughOptions } from 'diatonicvue/radiobutton'
import type { RadioButtonGroupPassThroughOptions } from 'diatonicvue/radiobuttongroup'
import type { RatingPassThroughOptions } from 'diatonicvue/rating'
import type { RippleDirectivePassThroughOptions } from 'diatonicvue/ripple'
import type { RowPassThroughOptions } from 'diatonicvue/row'
import type { ScrollPanelPassThroughOptions } from 'diatonicvue/scrollpanel'
import type { ScrollTopPassThroughOptions } from 'diatonicvue/scrolltop'
import type { SelectPassThroughOptions } from 'diatonicvue/select'
import type { SelectButtonPassThroughOptions } from 'diatonicvue/selectbutton'

import type { SkeletonPassThroughOptions } from 'diatonicvue/skeleton'
import type { SliderPassThroughOptions } from 'diatonicvue/slider'
import type { SpeedDialPassThroughOptions } from 'diatonicvue/speeddial'
import type { SplitButtonPassThroughOptions } from 'diatonicvue/splitbutton'
import type { SplitterPassThroughOptions } from 'diatonicvue/splitter'
import type { SplitterPanelPassThroughOptions } from 'diatonicvue/splitterpanel'
import type { StepPassThroughOptions } from 'diatonicvue/step'
import type { StepItemPassThroughOptions } from 'diatonicvue/stepitem'
import type { StepListPassThroughOptions } from 'diatonicvue/steplist'
import type { StepPanelPassThroughOptions } from 'diatonicvue/steppanel'
import type { StepPanelsPassThroughOptions } from 'diatonicvue/steppanels'
import type { StepperPassThroughOptions } from 'diatonicvue/stepper'
import type { StepsPassThroughOptions } from 'diatonicvue/steps'
import type { StyleClassDirectivePassThroughOptions } from 'diatonicvue/styleclass'
import type { TabPassThroughOptions } from 'diatonicvue/tab'
import type { TabListPassThroughOptions } from 'diatonicvue/tablist'
import type { TabMenuPassThroughOptions } from 'diatonicvue/tabmenu'
import type { TabPanelPassThroughOptions } from 'diatonicvue/tabpanel'
import type { TabPanelsPassThroughOptions } from 'diatonicvue/tabpanels'
import type { TabsPassThroughOptions } from 'diatonicvue/tabs'
import type { TabViewPassThroughOptions } from 'diatonicvue/tabview'
import type { TagPassThroughOptions } from 'diatonicvue/tag'
import type { TerminalPassThroughOptions } from 'diatonicvue/terminal'
import type { TextareaPassThroughOptions } from 'diatonicvue/textarea'
import type { TieredMenuPassThroughOptions } from 'diatonicvue/tieredmenu'
import type { TimelinePassThroughOptions } from 'diatonicvue/timeline'
import type { ToastPassThroughOptions } from 'diatonicvue/toast'
import type { ToggleButtonPassThroughOptions } from 'diatonicvue/togglebutton'
import type { ToggleSwitchPassThroughOptions } from 'diatonicvue/toggleswitch'
import type { ToolbarPassThroughOptions } from 'diatonicvue/toolbar'
import type { TooltipDirectivePassThroughOptions } from 'diatonicvue/tooltip'
import type { TreePassThroughOptions } from 'diatonicvue/tree'
import type { TreeSelectPassThroughOptions } from 'diatonicvue/treeselect'
import type { TreeTablePassThroughOptions } from 'diatonicvue/treetable'
import type { VirtualScrollerPassThroughOptions } from 'diatonicvue/virtualscroller'

export * from '@diatonicvue/core/config'
export { default } from '@diatonicvue/core/config'

export interface DiatonicVueConfiguration {
  ripple?: boolean
  /**
   * @deprecated since v4.0. Use 'inputVariant' instead.
   */
  inputStyle?: 'filled' | 'outlined' | undefined
  inputVariant?: 'filled' | 'outlined' | undefined
  locale?: DiatonicVueLocaleOptions
  filterMatchModeOptions?: Record<string, string[]>
  zIndex?: DiatonicVueZIndexOptions
  theme?: DiatonicUIXTheme | 'none'
  unstyled?: boolean
  pt?: PassThrough<DiatonicVuePTOptions>
  ptOptions?: PassThroughOptions
  csp?: DiatonicVueCSPOptions
}

export interface DiatonicVuePTOptions {
  accordion?: DefaultPassThrough<AccordionPassThroughOptions>
  accordionpanel?: DefaultPassThrough<AccordionPanelPassThroughOptions>
  accordionheader?: DefaultPassThrough<AccordionHeaderPassThroughOptions>
  accordioncontent?: DefaultPassThrough<AccordionContentPassThroughOptions>
  /**
   * @deprecated since v4. Use the new structure of Accordion instead.
   */
  accordiontab?: DefaultPassThrough<AccordionTabPassThroughOptions>
  autocomplete?: DefaultPassThrough<AutoCompletePassThroughOptions>
  avatar?: DefaultPassThrough<AvatarPassThroughOptions>
  avatargroup?: DefaultPassThrough<AvatarGroupPassThroughOptions>
  badge?: DefaultPassThrough<BadgePassThroughOptions>
  blockui?: DefaultPassThrough<BlockUIPassThroughOptions>
  breadcrumb?: DefaultPassThrough<BreadcrumbPassThroughOptions>
  button?: DefaultPassThrough<ButtonPassThroughOptions>
  buttongroup?: DefaultPassThrough<ButtonGroupPassThroughOptions>
  card?: DefaultPassThrough<CardPassThroughOptions>
  carousel?: DefaultPassThrough<CarouselPassThroughOptions>
  cascadeselect?: DefaultPassThrough<CascadeSelectPassThroughOptions>
  chart?: DefaultPassThrough<ChartPassThroughOptions>
  checkbox?: DefaultPassThrough<CheckboxPassThroughOptions>
  checkboxgroup?: DefaultPassThrough<CheckboxGroupPassThroughOptions>
  chip?: DefaultPassThrough<ChipPassThroughOptions>
  colorpicker?: DefaultPassThrough<ColorPickerPassThroughOptions>
  column?: DefaultPassThrough<ColumnPassThroughOptions>
  columngroup?: DefaultPassThrough<ColumnGroupPassThroughOptions>
  confirmdialog?: DefaultPassThrough<ConfirmDialogPassThroughOptions>
  confirmpopup?: DefaultPassThrough<ConfirmPopupPassThroughOptions>
  contextmenu?: DefaultPassThrough<ContextMenuPassThroughOptions>
  datatable?: DefaultPassThrough<DataTablePassThroughOptions>
  dataview?: DefaultPassThrough<DataViewPassThroughOptions>
  datepicker?: DefaultPassThrough<DatePickerPassThroughOptions>
  deferredcontent?: DefaultPassThrough<DeferredContentPassThroughOptions>
  divider?: DefaultPassThrough<DividerPassThroughOptions>
  dialog?: DefaultPassThrough<DialogPassThroughOptions>
  dock?: DefaultPassThrough<DockPassThroughOptions>
  drawer?: DefaultPassThrough<DrawerPassThroughOptions>
  dynamicdialog?: DefaultPassThrough<DialogPassThroughOptions>
  editor?: DefaultPassThrough<EditorPassThroughOptions>
  fieldset?: DefaultPassThrough<FieldsetPassThroughOptions>
  fileupload?: DefaultPassThrough<FileUploadPassThroughOptions>
  floatlabel?: DefaultPassThrough<FloatLabelPassThroughOptions>
  fluid?: DefaultPassThrough<FluidPassThroughOptions>
  galleria?: DefaultPassThrough<GalleriaPassThroughOptions>
  iconfield?: DefaultPassThrough<IconFieldPassThroughOptions>
  iftalabel?: DefaultPassThrough<IftaLabelPassThroughOptions>
  image?: DefaultPassThrough<ImagePassThroughOptions>
  imagecompare?: DefaultPassThrough<ImageComparePassThroughOptions>
  inlinemessage?: DefaultPassThrough<InlineMessagePassThroughOptions>
  inplace?: DefaultPassThrough<InplacePassThroughOptions>
  inputchips?: DefaultPassThrough<InputChipsPassThroughOptions>
  inputgroup?: DefaultPassThrough<InputGroupPassThroughOptions>
  inputgroupaddon?: DefaultPassThrough<InputGroupAddonPassThroughOptions>
  inputicon?: DefaultPassThrough<InputIconPassThroughOptions>
  inputmask?: DefaultPassThrough<InputMaskPassThroughOptions>
  inputnumber?: DefaultPassThrough<InputNumberPassThroughOptions>
  inputotp?: DefaultPassThrough<InputOtpPassThroughOptions>
  inputtext?: DefaultPassThrough<InputTextPassThroughOptions>
  knob?: DefaultPassThrough<KnobPassThroughOptions>
  listbox?: DefaultPassThrough<ListboxPassThroughOptions>
  megamenu?: DefaultPassThrough<MegaMenuPassThroughOptions>
  menu?: DefaultPassThrough<MenuPassThroughOptions>
  menubar?: DefaultPassThrough<MenubarPassThroughOptions>
  message?: DefaultPassThrough<MessagePassThroughOptions>
  metergroup?: DefaultPassThrough<MeterGroupPassThroughOptions>
  multiselect?: DefaultPassThrough<MultiSelectPassThroughOptions>
  orderlist?: DefaultPassThrough<OrderListPassThroughOptions>
  organizationchart?: DefaultPassThrough<OrganizationChartPassThroughOptions>
  overlaybadge?: DefaultPassThrough<OverlayBadgePassThroughOptions>
  paginator?: DefaultPassThrough<PaginatorPassThroughOptions>
  panel?: DefaultPassThrough<PanelPassThroughOptions>
  panelmenu?: DefaultPassThrough<PanelMenuPassThroughOptions>
  password?: DefaultPassThrough<PasswordPassThroughOptions>
  picklist?: DefaultPassThrough<PickListPassThroughOptions>
  popover?: DefaultPassThrough<PopoverPassThroughOptions>
  progressbar?: DefaultPassThrough<ProgressBarPassThroughOptions>
  progressspinner?: DefaultPassThrough<ProgressSpinnerPassThroughOptions>
  radiobutton?: DefaultPassThrough<RadioButtonPassThroughOptions>
  radiobuttongroup?: DefaultPassThrough<RadioButtonGroupPassThroughOptions>
  rating?: DefaultPassThrough<RatingPassThroughOptions>
  row?: DefaultPassThrough<RowPassThroughOptions>
  scrollpanel?: DefaultPassThrough<ScrollPanelPassThroughOptions>
  scrolltop?: DefaultPassThrough<ScrollTopPassThroughOptions>
  skeleton?: DefaultPassThrough<SkeletonPassThroughOptions>
  slider?: DefaultPassThrough<SliderPassThroughOptions>
  speeddial?: DefaultPassThrough<SpeedDialPassThroughOptions>
  selectbutton?: DefaultPassThrough<SelectButtonPassThroughOptions>
  select?: DefaultPassThrough<SelectPassThroughOptions>
  splitbutton?: DefaultPassThrough<SplitButtonPassThroughOptions>
  splitter?: DefaultPassThrough<SplitterPassThroughOptions>
  splitterpanel?: DefaultPassThrough<SplitterPanelPassThroughOptions>
  step?: DefaultPassThrough<StepPassThroughOptions>
  stepitem?: DefaultPassThrough<StepItemPassThroughOptions>
  steplist?: DefaultPassThrough<StepListPassThroughOptions>
  steppanel?: DefaultPassThrough<StepPanelPassThroughOptions>
  steppanels?: DefaultPassThrough<StepPanelsPassThroughOptions>
  stepper?: DefaultPassThrough<StepperPassThroughOptions>
  steps?: DefaultPassThrough<StepsPassThroughOptions>
  tabmenu?: DefaultPassThrough<TabMenuPassThroughOptions>
  tabs?: DefaultPassThrough<TabsPassThroughOptions>
  tablist?: DefaultPassThrough<TabListPassThroughOptions>
  tab?: DefaultPassThrough<TabPassThroughOptions>
  tabpanels?: DefaultPassThrough<TabPanelsPassThroughOptions>
  tabpanel?: DefaultPassThrough<TabPanelPassThroughOptions>
  /**
   * @deprecated since v4. Use tabs instead.
   */
  tabview?: DefaultPassThrough<TabViewPassThroughOptions>
  tag?: DefaultPassThrough<TagPassThroughOptions>
  terminal?: DefaultPassThrough<TerminalPassThroughOptions>
  textarea?: DefaultPassThrough<TextareaPassThroughOptions>
  tieredmenu?: DefaultPassThrough<TieredMenuPassThroughOptions>
  timeline?: DefaultPassThrough<TimelinePassThroughOptions>
  toast?: DefaultPassThrough<ToastPassThroughOptions>
  togglebutton?: DefaultPassThrough<ToggleButtonPassThroughOptions>
  toggleswitch?: DefaultPassThrough<ToggleSwitchPassThroughOptions>
  toolbar?: DefaultPassThrough<ToolbarPassThroughOptions>
  tree?: DefaultPassThrough<TreePassThroughOptions>
  treeselect?: DefaultPassThrough<TreeSelectPassThroughOptions>
  treetable?: DefaultPassThrough<TreeTablePassThroughOptions>
  virtualscroller?: DefaultPassThrough<VirtualScrollerPassThroughOptions>
  directives?: {
    animate?: AnimateOnScrollDirectivePassThroughOptions
    badge?: BadgeDirectivePassThroughOptions
    focustrap?: FocusTrapDirectivePassThroughOptions
    keyfilter?: KeyFilterDirectivePassThroughOptions
    ripple?: RippleDirectivePassThroughOptions
    styleclass?: StyleClassDirectivePassThroughOptions
    tooltip?: TooltipDirectivePassThroughOptions
  }
  global?: {
    css?: ((options: any) => string | undefined) | string | undefined
  }
}

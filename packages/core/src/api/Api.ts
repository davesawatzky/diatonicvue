import { equals, removeAccents, resolveFieldData } from 'diatonicuix/utils/object'
import DiatonicIconsImpl from './DiatonicIcons'
import FilterMatchModeImpl from './FilterMatchMode'
import FilterOperatorImpl from './FilterOperator'
import ToastSeverityImpl from './ToastSeverity'

// Filter
export interface FilterMatchModeOptions {
  readonly STARTS_WITH: string
  readonly CONTAINS: string
  readonly NOT_CONTAINS: string
  readonly ENDS_WITH: string
  readonly EQUALS: string
  readonly NOT_EQUALS: string
  readonly IN: string
  readonly LESS_THAN: string
  readonly LESS_THAN_OR_EQUAL_TO: string
  readonly GREATER_THAN: string
  readonly GREATER_THAN_OR_EQUAL_TO: string
  readonly BETWEEN: string
  readonly DATE_IS: string
  readonly DATE_IS_NOT: string
  readonly DATE_BEFORE: string
  readonly DATE_AFTER: string
}

export const FilterMatchMode: FilterMatchModeOptions = FilterMatchModeImpl

export interface FilterOperatorOptions {
  readonly AND: string
  readonly OR: string
}

export const FilterOperator: FilterOperatorOptions = FilterOperatorImpl

// Body-wall view for the published `unknown` parameters: the runtime calls
// string/date members on them. Cast target only — not exported, so it never
// reaches the emitted surface.
interface MatcherView {
  toString: () => string
  getTime: () => number
  toDateString: () => string
}

// The FilterService namespace carries the published runtime itself (merged from
// the former FilterService.js module — core/api JS→TS parity campaign); the
// declaration mirrors the published surface 1:1 (dts-retirement: shapes are
// never changed).
// eslint-disable-next-line ts/no-namespace
export namespace FilterService {
  export function filter(value: any, fields: string[], filterValue: any, filterMatchMode: string, filterLocale?: string): any[] {
    const filteredItems: unknown[] = []

    if (!value) {
      return filteredItems
    }

    for (const item of value) {
      if (typeof item === 'string') {
        if (FilterService.filters[filterMatchMode]!(item, filterValue, filterLocale)) {
          filteredItems.push(item)
          continue
        }
      }
      else {
        for (const field of fields) {
          const fieldValue = resolveFieldData(item, field)

          if (FilterService.filters[filterMatchMode]!(fieldValue, filterValue, filterLocale)) {
            filteredItems.push(item)
            break
          }
        }
      }
    }

    return filteredItems
  }
  export interface filters {
    startsWith(value: unknown, filter: string, filterLocale?: string): boolean
    contains(value: unknown, filter: string, filterLocale?: string): boolean
    notContains(value: unknown, filter: string, filterLocale?: string): boolean
    endsWith(value: unknown, filter: string, filterLocale?: string): boolean
    equals(value: unknown, filter: string, filterLocale?: string): boolean
    notEquals(value: unknown, filter: string, filterLocale?: string): boolean
    in(value: unknown, filter: string): boolean
    between(value: unknown, filter: string): boolean
    lt(value: unknown, filter: string): boolean
    lte(value: unknown, filter: string): boolean
    gt(value: unknown, filter: string): boolean
    gte(value: unknown, filter: string): boolean
    dateIs(value: unknown, filter: string): boolean
    dateIsNot(value: unknown, filter: string): boolean
    dateBefore(value: unknown, filter: string): boolean
    dateAfter(value: unknown, filter: string): boolean
  }
  export const filters: { [matchMode: string]: (value: unknown, filter: string, filterLocale?: string) => boolean } = {
    startsWith(value, filter, filterLocale) {
      if (filter === undefined || filter === null || filter === '') {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      const filterValue = removeAccents(filter.toString()).toLocaleLowerCase(filterLocale)
      const stringValue = removeAccents((value as MatcherView).toString()).toLocaleLowerCase(filterLocale)

      return stringValue.slice(0, filterValue.length) === filterValue
    },
    contains(value, filter, filterLocale) {
      if (filter === undefined || filter === null || filter === '') {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      const filterValue = removeAccents(filter.toString()).toLocaleLowerCase(filterLocale)
      const stringValue = removeAccents((value as MatcherView).toString()).toLocaleLowerCase(filterLocale)

      return stringValue.includes(filterValue)
    },
    notContains(value, filter, filterLocale) {
      if (filter === undefined || filter === null || filter === '') {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      const filterValue = removeAccents(filter.toString()).toLocaleLowerCase(filterLocale)
      const stringValue = removeAccents((value as MatcherView).toString()).toLocaleLowerCase(filterLocale)

      return !stringValue.includes(filterValue)
    },
    endsWith(value, filter, filterLocale) {
      if (filter === undefined || filter === null || filter === '') {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      const filterValue = removeAccents(filter.toString()).toLocaleLowerCase(filterLocale)
      const stringValue = removeAccents((value as MatcherView).toString()).toLocaleLowerCase(filterLocale)

      return stringValue.includes(filterValue, stringValue.length - filterValue.length)
    },
    equals(value, filter, filterLocale) {
      if (filter === undefined || filter === null || filter === '') {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if ((value as MatcherView).getTime && (filter as unknown as MatcherView).getTime)
        return (value as MatcherView).getTime() === (filter as unknown as MatcherView).getTime()
      else return removeAccents((value as MatcherView).toString()).toLocaleLowerCase(filterLocale) == removeAccents(filter.toString()).toLocaleLowerCase(filterLocale)
    },
    notEquals(value, filter, filterLocale) {
      if (filter === undefined || filter === null || filter === '') {
        return false
      }

      if (value === undefined || value === null) {
        return true
      }

      if ((value as MatcherView).getTime && (filter as unknown as MatcherView).getTime)
        return (value as MatcherView).getTime() !== (filter as unknown as MatcherView).getTime()
      else return removeAccents((value as MatcherView).toString()).toLocaleLowerCase(filterLocale) != removeAccents(filter.toString()).toLocaleLowerCase(filterLocale)
    },
    in(value, filter) {
      if (filter === undefined || filter === null || filter.length === 0) {
        return true
      }

      for (let i = 0; i < filter.length; i++) {
        if (equals(value, filter[i])) {
          return true
        }
      }

      return false
    },
    between(value, filter) {
      if (filter == null || filter[0] == null || filter[1] == null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if ((value as MatcherView).getTime)
        return (filter[0] as unknown as MatcherView).getTime() <= (value as MatcherView).getTime() && (value as MatcherView).getTime() <= (filter[1] as unknown as MatcherView).getTime()
      else return (filter[0] as string) <= (value as string) && (value as string) <= (filter[1] as string)
    },
    lt(value, filter) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if ((value as MatcherView).getTime && (filter as unknown as MatcherView).getTime)
        return (value as MatcherView).getTime() < (filter as unknown as MatcherView).getTime()
      else return (value as string) < filter
    },
    lte(value, filter) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if ((value as MatcherView).getTime && (filter as unknown as MatcherView).getTime)
        return (value as MatcherView).getTime() <= (filter as unknown as MatcherView).getTime()
      else return (value as string) <= filter
    },
    gt(value, filter) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if ((value as MatcherView).getTime && (filter as unknown as MatcherView).getTime)
        return (value as MatcherView).getTime() > (filter as unknown as MatcherView).getTime()
      else return (value as string) > filter
    },
    gte(value, filter) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if ((value as MatcherView).getTime && (filter as unknown as MatcherView).getTime)
        return (value as MatcherView).getTime() >= (filter as unknown as MatcherView).getTime()
      else return (value as string) >= filter
    },
    dateIs(value, filter: string | Date) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if (typeof value === 'string') {
        value = new Date(value)
      }

      if (typeof filter === 'string') {
        filter = new Date(filter)
      }

      return (value as MatcherView).toDateString() === (filter as MatcherView).toDateString()
    },
    dateIsNot(value, filter: string | Date) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if (typeof value === 'string') {
        value = new Date(value)
      }

      if (typeof filter === 'string') {
        filter = new Date(filter)
      }

      return (value as MatcherView).toDateString() !== (filter as MatcherView).toDateString()
    },
    dateBefore(value, filter: string | Date) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if (typeof value === 'string') {
        value = new Date(value)
      }

      if (typeof filter === 'string') {
        filter = new Date(filter)
      }

      return (value as MatcherView).getTime() < (filter as MatcherView).getTime()
    },
    dateAfter(value, filter: string | Date) {
      if (filter === undefined || filter === null) {
        return true
      }

      if (value === undefined || value === null) {
        return false
      }

      if (typeof value === 'string') {
        value = new Date(value)
      }

      if (typeof filter === 'string') {
        filter = new Date(filter)
      }

      return (value as MatcherView).getTime() > (filter as MatcherView).getTime()
    },
  }
  export function register(rule: string, fn: (...arg: any[]) => boolean): void {
    FilterService.filters[rule] = fn
  }
}

// Icons
export interface DiatonicIconsOptions {
  readonly ADDRESS_BOOK: string
  readonly ALIGN_CENTER: string
  readonly ALIGN_JUSTIFY: string
  readonly ALIGN_LEFT: string
  readonly ALIGN_RIGHT: string
  readonly AMAZON: string
  readonly ANDROID: string
  readonly ANGLE_DOUBLE_DOWN: string
  readonly ANGLE_DOUBLE_LEFT: string
  readonly ANGLE_DOUBLE_RIGHT: string
  readonly ANGLE_DOUBLE_UP: string
  readonly ANGLE_DOWN: string
  readonly ANGLE_LEFT: string
  readonly ANGLE_RIGHT: string
  readonly ANGLE_UP: string
  readonly APPLE: string
  readonly ARROW_CIRCLE_DOWN: string
  readonly ARROW_CIRCLE_LEFT: string
  readonly ARROW_CIRCLE_RIGHT: string
  readonly ARROW_CIRCLE_UP: string
  readonly ARROW_DOWN: string
  readonly ARROW_DOWN_LEFT: string
  readonly ARROW_DOWN_LEFT_AND_ARROW_UP_RIGHT_TO_CENTER: string
  readonly ARROW_DOWN_RIGHT: string
  readonly ARROW_LEFT: string
  readonly ARROW_RIGHT: string
  readonly ARROW_RIGHT_ARROW_LEFT: string
  readonly ARROW_UP: string
  readonly ARROW_UP_LEFT: string
  readonly ARROW_UP_RIGHT: string
  readonly ARROW_UP_RIGHT_AND_ARROW_DOWN_LEFT_FROM_CENTER: string
  readonly ARROWS_H: string
  readonly ARROWS_V: string
  readonly ARROWS_ALT: string
  readonly ASTERISK: string
  readonly AT: string
  readonly BACKWARD: string
  readonly BAN: string
  readonly BARS: string
  readonly BELL: string
  readonly BELL_SLASH: string
  readonly BITCOIN: string
  readonly BOLT: string
  readonly BOOK: string
  readonly BOOKMARK: string
  readonly BOOKMARK_FILL: string
  readonly BOX: string
  readonly BRIEFCASE: string
  readonly BUILDING: string
  readonly BUILDING_COLUMNS: string
  readonly BULLSEYE: string
  readonly CALENDAR: string
  readonly CALENDAR_CLOCK: string
  readonly CALENDAR_MINUS: string
  readonly CALENDAR_PLUS: string
  readonly CALENDAR_TIMES: string
  readonly CALCULATOR: string
  readonly CAMERA: string
  readonly CAR: string
  readonly CARET_DOWN: string
  readonly CARET_LEFT: string
  readonly CARET_RIGHT: string
  readonly CARET_UP: string
  readonly CART_ARROW_DOWN: string
  readonly CART_MINUS: string
  readonly CART_PLUS: string
  readonly CHART_BAR: string
  readonly CHART_LINE: string
  readonly CHART_PIE: string
  readonly CHART_SCATTER: string
  readonly CHECK: string
  readonly CHECK_CIRCLE: string
  readonly CHECK_SQUARE: string
  readonly CHEVRON_CIRCLE_DOWN: string
  readonly CHEVRON_CIRCLE_LEFT: string
  readonly CHEVRON_CIRCLE_RIGHT: string
  readonly CHEVRON_CIRCLE_UP: string
  readonly CHEVRON_DOWN: string
  readonly CHEVRON_LEFT: string
  readonly CHEVRON_RIGHT: string
  readonly CHEVRON_UP: string
  readonly CIRCLE: string
  readonly CIRCLE_FILL: string
  readonly CLIPBOARD: string
  readonly CLOCK: string
  readonly CLONE: string
  readonly CLOUD: string
  readonly CLOUD_DOWNLOAD: string
  readonly CLOUD_UPLOAD: string
  readonly CODE: string
  readonly COG: string
  readonly COMMENT: string
  readonly COMMENTS: string
  readonly COMPASS: string
  readonly COPY: string
  readonly CREDIT_CARD: string
  readonly CROWN: string
  readonly DATABASE: string
  readonly DELETELEFT: string
  readonly DESKTOP: string
  readonly DIRECTIONS: string
  readonly DIRECTIONS_ALT: string
  readonly DISCORD: string
  readonly DOLLAR: string
  readonly DOWNLOAD: string
  readonly EJECT: string
  readonly ELLIPSIS_H: string
  readonly ELLIPSIS_V: string
  readonly ENVELOPE: string
  readonly EQUALS: string
  readonly ERASER: string
  readonly ETHEREUM: string
  readonly EURO: string
  readonly EXCLAMATION_CIRCLE: string
  readonly EXCLAMATION_TRIANGLE: string
  readonly EXPAND: string
  readonly EXTERNAL_LINK: string
  readonly EYE: string
  readonly EYE_SLASH: string
  readonly FACE_SMILE: string
  readonly FACEBOOK: string
  readonly FAST_BACKWARD: string
  readonly FAST_FORWARD: string
  readonly FILE: string
  readonly FILE_ARROW_UP: string
  readonly FILE_CHECK: string
  readonly FILE_EDIT: string
  readonly FILE_EXCEL: string
  readonly FILE_EXPORT: string
  readonly FILE_IMPORT: string
  readonly FILE_PDF: string
  readonly FILE_PLUS: string
  readonly FILE_WORD: string
  readonly FILTER: string
  readonly FILTER_FILL: string
  readonly FILTER_SLASH: string
  readonly FLAG: string
  readonly FLAG_FILL: string
  readonly FOLDER: string
  readonly FOLDER_OPEN: string
  readonly FORWARD: string
  readonly GAUGE: string
  readonly GIFT: string
  readonly GITHUB: string
  readonly GLOBE: string
  readonly GOOGLE: string
  readonly GRADUATION_CAP: string
  readonly HAMMER: string
  readonly HASHTAG: string
  readonly HEADPHONES: string
  readonly HEART: string
  readonly HEART_FILL: string
  readonly HISTORY: string
  readonly HOURGLASS: string
  readonly HOME: string
  readonly ID_CARD: string
  readonly IMAGE: string
  readonly IMAGES: string
  readonly INBOX: string
  readonly INDIAN_RUPEE: string
  readonly INFO: string
  readonly INFO_CIRCLE: string
  readonly INSTAGRAM: string
  readonly KEY: string
  readonly LANGUAGE: string
  readonly LIGHTBULB: string
  readonly LINK: string
  readonly LINKEDIN: string
  readonly LIST: string
  readonly LIST_CHECK: string
  readonly LOCK: string
  readonly LOCK_OPEN: string
  readonly MAP: string
  readonly MAP_MARKER: string
  readonly MARS: string
  readonly MEGAPHONE: string
  readonly MICROCHIP: string
  readonly MICROCHIP_AI: string
  readonly MICROPHONE: string
  readonly MICROSOFT: string
  readonly MINUS: string
  readonly MINUS_CIRCLE: string
  readonly MOBILE: string
  readonly MONEY_BILL: string
  readonly MOON: string
  readonly OBJECTS_COLUMN: string
  readonly PALETTE: string
  readonly PAPERCLIP: string
  readonly PAUSE: string
  readonly PAYPAL: string
  readonly PEN_TO_SQUARE: string
  readonly PENCIL: string
  readonly PERCENTAGE: string
  readonly PHONE: string
  readonly PINTEREST: string
  readonly PLAY: string
  readonly PLAY_CIRCLE: string
  readonly PLUS: string
  readonly PLUS_CIRCLE: string
  readonly POUND: string
  readonly POWER_OFF: string
  readonly PRIME: string
  readonly PRINT: string
  readonly QRCODE: string
  readonly QUESTION: string
  readonly QUESTION_CIRCLE: string
  readonly RECEIPT: string
  readonly REDDIT: string
  readonly REFRESH: string
  readonly REPLAY: string
  readonly REPLY: string
  readonly SAVE: string
  readonly SEARCH: string
  readonly SEARCH_MINUS: string
  readonly SEARCH_PLUS: string
  readonly SEND: string
  readonly SERVER: string
  readonly SHARE_ALT: string
  readonly SHIELD: string
  readonly SHOP: string
  readonly SHOPPING_BAG: string
  readonly SHOPPING_CART: string
  readonly SIGN_IN: string
  readonly SIGN_OUT: string
  readonly SITEMAP: string
  readonly SLACK: string
  readonly SLIDERS_H: string
  readonly SLIDERS_V: string
  readonly SORT: string
  readonly SORT_ALPHA_DOWN: string
  readonly SORT_ALPHA_DOWN_ALT: string
  readonly SORT_ALPHA_UP: string
  readonly SORT_ALPHA_UP_ALT: string
  readonly SORT_ALT: string
  readonly SORT_ALT_SLASH: string
  readonly SORT_AMOUNT_DOWN: string
  readonly SORT_AMOUNT_DOWN_ALT: string
  readonly SORT_AMOUNT_UP: string
  readonly SORT_AMOUNT_UP_ALT: string
  readonly SORT_DOWN: string
  readonly SORT_NUMERIC_DOWN: string
  readonly SORT_NUMERIC_DOWN_ALT: string
  readonly SORT_NUMERIC_UP: string
  readonly SORT_NUMERIC_UP_ALT: string
  readonly SORT_UP: string
  readonly SPARKLES: string
  readonly SPINNER: string
  readonly SPINNER_DOTTED: string
  readonly STAR: string
  readonly STAR_FILL: string
  readonly STAR_HALF: string
  readonly STAR_HALF_FILL: string
  readonly STEP_BACKWARD: string
  readonly STEP_BACKWARD_ALT: string
  readonly STEP_FORWARD: string
  readonly STEP_FORWARD_ALT: string
  readonly STOP: string
  readonly STOPWATCH: string
  readonly STOP_CIRCLE: string
  readonly SUN: string
  readonly SYNC: string
  readonly TABLE: string
  readonly TABLET: string
  readonly TAG: string
  readonly TAGS: string
  readonly TELEGRAM: string
  readonly TH_LARGE: string
  readonly THUMBS_DOWN: string
  readonly THUMBS_DOWN_FILL: string
  readonly THUMBS_UP: string
  readonly THUMBS_UP_FILL: string
  readonly THUMBTACK: string
  readonly TICKET: string
  readonly TIKTOK: string
  readonly TIMES: string
  readonly TIMES_CIRCLE: string
  readonly TRASH: string
  readonly TROPHY: string
  readonly TRUCK: string
  readonly TURKISH_LIRA: string
  readonly TWITCH: string
  readonly TWITTER: string
  readonly UNDO: string
  readonly UNLOCK: string
  readonly UPLOAD: string
  readonly USER: string
  readonly USER_EDIT: string
  readonly USER_MINUS: string
  readonly USER_PLUS: string
  readonly USERS: string
  readonly VENUS: string
  readonly VERIFIED: string
  readonly VIDEO: string
  readonly VIMEO: string
  readonly VOLUME_DOWN: string
  readonly VOLUME_OFF: string
  readonly VOLUME_UP: string
  readonly WALLET: string
  readonly WAREHOUSE: string
  readonly WAVE_PULSE: string
  readonly WHATSAPP: string
  readonly WIFI: string
  readonly WINDOW_MAXIMIZE: string
  readonly WINDOW_MINIMIZE: string
  readonly WRENCH: string
  readonly YOUTUBE: string
}

export const DiatonicIcons: DiatonicIconsOptions = DiatonicIconsImpl

// Severity
export interface ToastSeverityOptions {
  readonly SUCCESS: string
  readonly INFO: string
  readonly WARN: string
  readonly ERROR: string
}

export const ToastSeverity: ToastSeverityOptions = ToastSeverityImpl

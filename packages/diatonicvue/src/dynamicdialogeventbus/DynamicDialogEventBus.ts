import type { EventBusOptions } from 'diatonicuix/utils/eventbus'
import { EventBus } from 'diatonicuix/utils/eventbus'

// NB: named const (not an anonymous `export default EventBus()`) so the
// generated declaration carries the folder name instead of `_default` —
// same shape as terminalservice/TerminalService (batch 5 precedent). The
// annotation is redundant for inference (EventBus() returns EventBusOptions)
// but keeps the emit a clean `import type` reference. Compiles away (AD-7).
const DynamicDialogEventBus: EventBusOptions = EventBus()

export default DynamicDialogEventBus

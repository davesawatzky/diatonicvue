import type { EventBusOptions } from 'diatonicuix/utils/eventbus'
import { EventBus } from 'diatonicuix/utils/eventbus'

export interface DiatonicVueService extends EventBusOptions {}

// NB: named const (not an anonymous `export default EventBus()`) so the
// generated declaration carries a real name instead of `_default` —
// batch 6 bus precedent. The name differs from the interface because
// ts/no-redeclare rejects the interface+const same-name pair (tsc allows
// it; the lint rule doesn't model the merge — probe-verified). The
// interface above is the published type contract (verbatim from the
// original types module); the const is the runtime singleton the barrels
// re-export as `DiatonicVueService`. Compiles away (AD-7); the generated
// d.ts gains the default declaration — additive surface change
// (AD-3 flag row).
const DiatonicVueServiceInstance: EventBusOptions = EventBus()

export default DiatonicVueServiceInstance

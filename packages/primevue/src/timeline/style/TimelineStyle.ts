/**
 *
 * Timeline visualizes a series of chained events.
 *
 * [Live Demo](https://primevue.org/timeline)
 *
 * @module timelinestyle
 *
 */
import type { BaseStyle } from '@primevue/core/base/style'
import { style } from '@primeuix/styles/timeline'
import BaseStyleRuntime from '@primevue/core/base/style'

export enum TimelineClasses {
  /**
   * Class name of the root element
   */
  root = 'p-timeline',
  /**
   * Class name of the event element
   */
  event = 'p-timeline-event',
  /**
   * Class name of the event opposite element
   */
  eventOpposite = 'p-timeline-event-opposite',
  /**
   * Class name of the event separator element
   */
  eventSeparator = 'p-timeline-event-separator',
  /**
   * Class name of the event marker element
   */
  eventMarker = 'p-timeline-event-marker',
  /**
   * Class name of the event connector element
   */
  eventConnector = 'p-timeline-event-connector',
  /**
   * Class name of the event content element
   */
  eventContent = 'p-timeline-event-content',
}

export interface TimelineStyle extends BaseStyle {}

/* ------------------------------------------------------------------ *
 * js-to-ts-parity (batch 10): runtime merged from TimelineStyle.js.
 * AD-7: zero runtime delta — every annotation/assertion is compile-time
 * only; the transpile diff is the documented style-module classes (the
 * checked-in d.ts always declared the classes enum, the runtime now
 * provides it; the const-ified default export; the BaseStyle import
 * rename — the verbatim types block binds the name `BaseStyle` to the
 * interface from the same module). The local `ClassParams` interface
 * gives the class-map callbacks a permissive view of the style-pipeline
 * params bag (house pattern: `Record<string, unknown>`); it is not
 * referenced by the public surface and does not emit.
 * ------------------------------------------------------------------ */

interface ClassParams {
  props: Record<string, unknown>
}

const classes: Record<string, string | ((params: ClassParams) => unknown)> = {
  root: ({ props }) => ['p-timeline p-component', `p-timeline-${props.align}`, `p-timeline-${props.layout}`],
  event: 'p-timeline-event',
  eventOpposite: 'p-timeline-event-opposite',
  eventSeparator: 'p-timeline-event-separator',
  eventMarker: 'p-timeline-event-marker',
  eventConnector: 'p-timeline-event-connector',
  eventContent: 'p-timeline-event-content',
}

const timelineStyle: BaseStyle = BaseStyleRuntime.extend({
  name: 'timeline',
  style,
  classes,
})

export default timelineStyle

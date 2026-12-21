<script setup lang="ts">
import type Quill from 'quill'
import type { QuillOptions } from 'quill'
import type { PropType } from 'vue'
import { baseComponentProps } from '@diatonicvue/core/usebase'
import { baseEditableHolderProps, useBaseEditableHolder } from '@diatonicvue/core/usebaseeditableholder'
import { isExist } from 'diatonicuix/utils/dom'
import EditorStyle from 'diatonicvue/editor/style'
import { onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

defineOptions({
  name: 'Editor',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
  ...baseEditableHolderProps,
  // BaseEditor.vue props (verbatim — <script setup> has no props inheritance;
  // BaseComponent's pt/ptOptions/unstyled/dt and BaseEditableHolder's form
  // surface come in via the spreads above).
  placeholder: {
    type: String,
  },
  readonly: {
    type: Boolean,
  },
  formats: {
    type: Array as PropType<string[]>,
  },
  editorStyle: null,
  modules: null,
})

// The original's extends-merged emits surface: BaseEditableHolder's
// ['update:modelValue', 'value-change'] + Editor's own declaration. Mirroring
// it here keeps these handlers out of $attrs — ptmi merges non-PT attrs into
// the root binding, and unfiltered on* handlers would attach no-op DOM
// listeners to the root div (Knob/FileUpload precedent).
const emit = defineEmits([
  'update:modelValue',
  'value-change',
  'text-change',
  'selection-change',
  'load',
])

// Style callbacks read $invalid through the facade; the exposed object is
// filled after the call (lazy trap reads).
const styleExposed: Record<string, unknown> = {}

const base = useBaseEditableHolder(props, {
  style: EditorStyle,
  exposed: styleExposed,
})

const { d_value, writeValue } = base

Object.assign(styleExposed, {
  $invalid: base.$invalid,
})

// Provide $pcEditor and $parentInstance (mirroring BaseEditor's provide topology)
provide('$pcEditor', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// Template refs: the original's $refs.toolbarElement / $refs.editorElement.
const toolbarElement = ref<HTMLElement | null>(null)
const editorElement = ref<HTMLElement | null>(null)

// Mirrors the original's `quill: null` root custom option — a per-instance
// mutable slot. NB: NO initializer — component-level custom options are NOT
// seeded onto the instance (the original's first read is `undefined`; the
// declared `null` default is dead). Type includes `undefined` for the same
// reason (first read before the onMounted assignment).
let quill: Quill | null | undefined

// Watch order mirrors the original `watch` option (the composable's form
// watchers register first, matching the extends chain's merged watchers).
watch(() => props.modelValue, (newValue, oldValue) => {
  if (newValue !== oldValue && quill && !quill.hasFocus()) {
    renderValue(newValue)
  }
})
watch(d_value, (newValue, oldValue) => {
  if (newValue !== oldValue && quill && !quill.hasFocus()) {
    renderValue(newValue)
  }
})
watch(() => props.readonly, () => {
  handleReadOnlyChange()
})

onMounted(() => {
  const configuration = {
    modules: {
      toolbar: toolbarElement.value,
      ...props.modules,
    },
    readOnly: props.readonly,
    theme: 'snow',
    formats: props.formats,
    placeholder: props.placeholder,
  }

  if (QuillJS) {
    // Loaded by script only
    quill = new QuillJS(editorElement.value!, configuration)
    initQuill()
    handleLoad()
  }
  else {
    // The interop branches below are verbatim from the original (webpack
    // default export vs parceljs namespace). quill 2.x bundles declarations
    // (main → quill.d.ts), so the imported namespace is inferred; the
    // parceljs branch casts to the constructor shape (an ESM namespace is
    // not constructable per the types).
    import('quill')
      .then((QuillModule) => {
        if (QuillModule && isExist(editorElement.value!)) {
          if (QuillModule.default) {
            // webpack
            // eslint-disable-next-line new-cap -- interop: webpack/quill ESM default export is lowercase 'default' by spec
            quill = new QuillModule.default(editorElement.value!, configuration)
          }
          else {
            // parceljs
            quill = new (QuillModule as unknown as EditorQuillConstructor)(editorElement.value!, configuration)
          }

          initQuill()
        }
      })
      .then(() => {
        handleLoad()
      })
  }
})

onBeforeUnmount(() => {
  quill = null
})

function renderValue(value: string) {
  if (quill) {
    if (value) {
      const delta = quill.clipboard.convert({ html: value })
      quill.setContents(delta)
    }
    else {
      quill.setText('')
    }
  }
}

function initQuill() {
  renderValue(d_value.value)

  quill!.on('text-change', (delta, oldContents, source) => {
    if (source === 'user') {
      let html = quill!.getSemanticHTML()
      const text = quill!.getText().trim()

      if (html === '<p><br></p>') {
        html = ''
      }

      writeValue(html)
      emit('text-change', {
        htmlValue: html,
        textValue: text,
        delta,
        source,
        instance: quill,
      })
    }
  })

  quill!.on('selection-change', (range, oldRange, source) => {
    const html = quill!.getSemanticHTML()
    const text = quill!.getText().trim()

    emit('selection-change', {
      htmlValue: html,
      textValue: text,
      range,
      oldRange,
      source,
      instance: quill,
    })
  })
}

function handleLoad() {
  if (quill && quill.getModule('toolbar')) {
    emit('load', { instance: quill })
  }
}

function handleReadOnlyChange() {
  if (quill)
    quill.enable(!props.readonly)
}
</script>

<script lang="ts">
// Constructor shape for the two `new` targets that are not statically typed
// as constructable: the window global probe below + the parceljs namespace
// branch in <script setup>. Stays in this block because type declarations in
// <script setup> are function-scoped. The quill type imports live in
// <script setup> (imports are hoisted to module scope, so this block sees
// them; import/first flags imports in this block — TieredMenu precedent).
type EditorQuillConstructor = new (container: HTMLElement | string, options?: QuillOptions) => Quill

// Module-scope Quill resolution (original: top-level
// `const QuillJS = (function () { try { return window.Quill } catch { return null } })()`
// — resolved once at module load, shared across every Editor instance). Kept
// in a plain <script> block because <script setup> contents run per instance;
// the Vue compiler hoists it to module scope regardless of block order
// (Toast precedent).
const QuillJS = (function () {
  try {
    return (window as unknown as { Quill?: EditorQuillConstructor }).Quill
  }
  catch {
    return null
  }
})()
</script>

<template>
  <div :class="base.cx('root')" v-bind="base.ptmi('root')">
    <div ref="toolbarElement" :class="base.cx('toolbar')" v-bind="base.ptm('toolbar')">
      <slot name="toolbar">
        <span class="ql-formats" v-bind="base.ptm('formats')">
          <select class="ql-header" defaultValue="0" v-bind="base.ptm('header')">
            <option value="1" v-bind="base.ptm('option')">Heading</option>
            <option value="2" v-bind="base.ptm('option')">Subheading</option>
            <option value="0" v-bind="base.ptm('option')">Normal</option>
          </select>
          <select class="ql-font" v-bind="base.ptm('font')">
            <option v-bind="base.ptm('option')" />
            <option value="serif" v-bind="base.ptm('option')" />
            <option value="monospace" v-bind="base.ptm('option')" />
          </select>
        </span>
        <span class="ql-formats" v-bind="base.ptm('formats')">
          <button class="ql-bold" type="button" v-bind="base.ptm('bold')" />
          <button class="ql-italic" type="button" v-bind="base.ptm('italic')" />
          <button class="ql-underline" type="button" v-bind="base.ptm('underline')" />
        </span>
        <span class="ql-formats" v-bind="base.ptm('formats')">
          <select class="ql-color" v-bind="base.ptm('color')" />
          <select class="ql-background" v-bind="base.ptm('background')" />
        </span>
        <span class="ql-formats" v-bind="base.ptm('formats')">
          <button class="ql-list" value="ordered" type="button" v-bind="base.ptm('list')" />
          <button class="ql-list" value="bullet" type="button" v-bind="base.ptm('list')" />
          <select class="ql-align" v-bind="base.ptm('select')">
            <option defaultValue v-bind="base.ptm('option')" />
            <option value="center" v-bind="base.ptm('option')" />
            <option value="right" v-bind="base.ptm('option')" />
            <option value="justify" v-bind="base.ptm('option')" />
          </select>
        </span>
        <span class="ql-formats" v-bind="base.ptm('formats')">
          <button class="ql-link" type="button" v-bind="base.ptm('link')" />
          <button class="ql-image" type="button" v-bind="base.ptm('image')" />
          <button class="ql-code-block" type="button" v-bind="base.ptm('codeBlock')" />
        </span>
        <span class="ql-formats" v-bind="base.ptm('formats')">
          <button class="ql-clean" type="button" v-bind="base.ptm('clean')" />
        </span>
      </slot>
    </div>
    <div ref="editorElement" :class="base.cx('content')" :style="editorStyle" v-bind="base.ptm('content')" />
  </div>
</template>

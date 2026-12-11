<script>
import { isExist } from '@primeuix/utils/dom'
import BaseEditor from './BaseEditor.vue'

const QuillJS = (function () {
  try {
    return window.Quill
  }
  catch {
    return null
  }
})()

export default {
  name: 'Editor',
  extends: BaseEditor,
  inheritAttrs: false,
  emits: ['text-change', 'selection-change', 'load'],
  quill: null,
  watch: {
    modelValue(newValue, oldValue) {
      if (newValue !== oldValue && this.quill && !this.quill.hasFocus()) {
        this.renderValue(newValue)
      }
    },
    d_value(newValue, oldValue) {
      if (newValue !== oldValue && this.quill && !this.quill.hasFocus()) {
        this.renderValue(newValue)
      }
    },
    readonly() {
      this.handleReadOnlyChange()
    },
  },
  mounted() {
    const configuration = {
      modules: {
        toolbar: this.$refs.toolbarElement,
        ...this.modules,
      },
      readOnly: this.readonly,
      theme: 'snow',
      formats: this.formats,
      placeholder: this.placeholder,
    }
    if (QuillJS) {
      // Loaded by script only
      this.quill = new QuillJS(this.$refs.editorElement, configuration)
      this.initQuill()
      this.handleLoad()
    }
    else {
      import('quill')
        .then((QuillModule) => {
          if (QuillModule && isExist(this.$refs.editorElement)) {
            if (QuillModule.default) {
              // webpack
              // eslint-disable-next-line new-cap -- interop: webpack/quill ESM default export is lowercase 'default' by spec
              this.quill = new QuillModule.default(this.$refs.editorElement, configuration)
            }
            else {
              // parceljs
              this.quill = new QuillModule(this.$refs.editorElement, configuration)
            }

            this.initQuill()
          }
        })
        .then(() => {
          this.handleLoad()
        })
    }
  },
  beforeUnmount() {
    this.quill = null
  },
  methods: {
    renderValue(value) {
      if (this.quill) {
        if (value) {
          const delta = this.quill.clipboard.convert({ html: value })
          this.quill.setContents(delta)
        }
        else {
          this.quill.setText('')
        }
      }
    },
    initQuill() {
      this.renderValue(this.d_value)

      this.quill.on('text-change', (delta, oldContents, source) => {
        if (source === 'user') {
          let html = this.quill.getSemanticHTML()
          const text = this.quill.getText().trim()

          if (html === '<p><br></p>') {
            html = ''
          }

          this.writeValue(html)
          this.$emit('text-change', {
            htmlValue: html,
            textValue: text,
            delta,
            source,
            instance: this.quill,
          })
        }
      })

      this.quill.on('selection-change', (range, oldRange, source) => {
        const html = this.quill.getSemanticHTML()
        const text = this.quill.getText().trim()

        this.$emit('selection-change', {
          htmlValue: html,
          textValue: text,
          range,
          oldRange,
          source,
          instance: this.quill,
        })
      })
    },
    handleLoad() {
      if (this.quill && this.quill.getModule('toolbar')) {
        this.$emit('load', { instance: this.quill })
      }
    },
    handleReadOnlyChange() {
      if (this.quill)
        this.quill.enable(!this.readonly)
    },
  },
}
</script>

<template>
  <div :class="cx('root')" v-bind="ptmi('root')">
    <div ref="toolbarElement" :class="cx('toolbar')" v-bind="ptm('toolbar')">
      <slot name="toolbar">
        <span class="ql-formats" v-bind="ptm('formats')">
          <select class="ql-header" defaultValue="0" v-bind="ptm('header')">
            <option value="1" v-bind="ptm('option')">Heading</option>
            <option value="2" v-bind="ptm('option')">Subheading</option>
            <option value="0" v-bind="ptm('option')">Normal</option>
          </select>
          <select class="ql-font" v-bind="ptm('font')">
            <option v-bind="ptm('option')" />
            <option value="serif" v-bind="ptm('option')" />
            <option value="monospace" v-bind="ptm('option')" />
          </select>
        </span>
        <span class="ql-formats" v-bind="ptm('formats')">
          <button class="ql-bold" type="button" v-bind="ptm('bold')" />
          <button class="ql-italic" type="button" v-bind="ptm('italic')" />
          <button class="ql-underline" type="button" v-bind="ptm('underline')" />
        </span>
        <span class="ql-formats" v-bind="ptm('formats')">
          <select class="ql-color" v-bind="ptm('color')" />
          <select class="ql-background" v-bind="ptm('background')" />
        </span>
        <span class="ql-formats" v-bind="ptm('formats')">
          <button class="ql-list" value="ordered" type="button" v-bind="ptm('list')" />
          <button class="ql-list" value="bullet" type="button" v-bind="ptm('list')" />
          <select class="ql-align" v-bind="ptm('select')">
            <option defaultValue v-bind="ptm('option')" />
            <option value="center" v-bind="ptm('option')" />
            <option value="right" v-bind="ptm('option')" />
            <option value="justify" v-bind="ptm('option')" />
          </select>
        </span>
        <span class="ql-formats" v-bind="ptm('formats')">
          <button class="ql-link" type="button" v-bind="ptm('link')" />
          <button class="ql-image" type="button" v-bind="ptm('image')" />
          <button class="ql-code-block" type="button" v-bind="ptm('codeBlock')" />
        </span>
        <span class="ql-formats" v-bind="ptm('formats')">
          <button class="ql-clean" type="button" v-bind="ptm('clean')" />
        </span>
      </slot>
    </div>
    <div ref="editorElement" :class="cx('content')" :style="editorStyle" v-bind="ptm('content')" />
  </div>
</template>

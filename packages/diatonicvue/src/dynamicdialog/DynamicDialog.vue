<script setup lang="ts">
import type { DynamicDialogInstance } from 'diatonicvue/dynamicdialogoptions'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import { uuid } from 'diatonicuix/utils'
import DDialog from 'diatonicvue/dialog'
import DynamicDialogStyle from 'diatonicvue/dynamicdialog/style'
import DynamicDialogEventBus from 'diatonicvue/dynamicdialogeventbus'
import { onBeforeUnmount, onMounted, provide, reactive } from 'vue'

defineOptions({
  name: 'DynamicDialog',
  inheritAttrs: false,
})

const props = defineProps({
  ...baseComponentProps,
})

// Mirrors the original's `data()` state (instanceMap — the original's $data
// surface; DynamicDialog.d.ts declares no DynamicDialogState, mirrored for
// parity). reactive() tracks the add/delete mutations the bus listeners do.
// Local entry alias (1.6h precedent): the declared DynamicDialogInstance +
// the runtime-added visible/key fields (openListener assigns them before
// storing; the template reads visible back through v-model).
type DynamicDialogEntry = DynamicDialogInstance & { visible?: boolean, key?: string }

const instanceMap = reactive<Record<string, DynamicDialogEntry>>({})
const state = reactive({ instanceMap })

// DynamicDialogStyle declares no classes and no instance reads — no styleExposed.
const base = useBaseComponent(props, { style: DynamicDialogStyle, state })

// Provide topology mirrors BaseDynamicDialog's provide() ($pcDynamicDialog/
// $parentInstance: this) via the hostInstance facade.
provide('$pcDynamicDialog', base.hostInstance)
provide('$parentInstance', base.hostInstance)

// The original's `openListener`/`closeListener`/`currentInstance` instance
// fields → closure lets. The bus handlers take `unknown` (the EventBus
// Handler signature) and destructure inside.
let openListener: ((evt: unknown) => void) | null = null
let closeListener: ((evt: unknown) => void) | null = null
let currentInstance: DynamicDialogEntry | null = null

onMounted(() => {
  openListener = (evt: unknown) => {
    const { instance } = evt as { instance: DynamicDialogEntry }
    const key = `${uuid()}_dynamic_dialog`

    instance.visible = true
    instance.key = key
    instanceMap[key] = instance
  }

  closeListener = (evt: unknown) => {
    const { instance, params } = evt as { instance: DynamicDialogEntry, params: unknown }
    const key = instance.key
    // The original shadows `currentInstance` with a local const here
    // (`const currentInstance = this.instanceMap[key]`) before assigning
    // `this.currentInstance` — a non-shadowing local preserves the logic.
    const closedInstance = instanceMap[key!]

    if (closedInstance) {
      closedInstance.visible = false
      closedInstance.options.onClose && closedInstance.options.onClose({ data: params, type: 'config-close' })

      currentInstance = closedInstance
    }
  }

  DynamicDialogEventBus.on('open', openListener)
  DynamicDialogEventBus.on('close', closeListener)
})

onBeforeUnmount(() => {
  // assigned in onMounted before unmount — latent null-reachability preserved.
  DynamicDialogEventBus.off('open', openListener!)
  DynamicDialogEventBus.off('close', closeListener!)
})

function onDialogHide(instance: DynamicDialogEntry) {
  if (!currentInstance && instance.options.onClose) {
    instance.options.onClose({ type: 'dialog-close' })
  }
}

function onDialogAfterHide(instance: DynamicDialogEntry) {
  // The original's `this.currentInstance && delete this.currentInstance` is a
  // no-op quirk on an instance field (delete + immediate reassign to null) —
  // assigning null to the closure let is behavior-identical.
  currentInstance = null
  delete instanceMap[instance.key!]
}

function getTemplateItems(template: unknown): unknown[] {
  return Array.isArray(template)
    ? template
    : [template]
}
</script>

<template>
  <template v-for="(instance, key) in instanceMap" :key="key">
    <DDialog v-model:visible="instance.visible" :_instance="instance" v-bind="instance.options.props" @hide="onDialogHide(instance)" @after-hide="onDialogAfterHide(instance)">
      <template v-if="instance.options.templates && instance.options.templates.header" #header>
        <component :is="header" v-for="(header, index) in getTemplateItems(instance.options.templates.header)" :key="`${index}_header`" v-bind="instance.options.emits" />
      </template>
      <component :is="instance.content" v-bind="instance.options.emits" />
      <template v-if="instance.options.templates && instance.options.templates.footer" #footer>
        <component :is="footer" v-for="(footer, index) in getTemplateItems(instance.options.templates.footer)" :key="`${index}_footer`" v-bind="instance.options.emits" />
      </template>
    </DDialog>
  </template>
</template>

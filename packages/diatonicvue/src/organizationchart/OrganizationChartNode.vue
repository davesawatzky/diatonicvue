<script setup lang="ts">
import type { OrganizationChartNode } from './OrganizationChart'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import ChevronDownIcon from '@diatonicvue/icons/chevrondown'
import ChevronUpIcon from '@diatonicvue/icons/chevronup'
import { isAttributeEquals } from 'diatonicuix/utils/dom'
import { computed } from 'vue'

defineOptions({
  name: 'OrganizationChartNode',
})

// Props: BaseComponent's props + the Node's own (verbatim from the original
// — <script setup> has no props inheritance; `type: null` shorthands are
// untyped-prop mirrors).
const props = defineProps({
  ...baseComponentProps,
  node: {
    type: null,
    default: null,
  },
  templates: {
    type: null,
    default: null,
  },
  collapsible: {
    type: Boolean,
    default: false,
  },
  collapsedKeys: {
    type: null,
    default: null,
  },
  selectionKeys: {
    type: null,
    default: null,
  },
  selectionMode: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['node-click', 'node-toggle'])

// Computeds in dependency order (childStyle/toggleable read leaf/expanded;
// selected reads selectable) — `no-use-before-define` is position-based.
const leaf = computed(() => props.node.leaf === false
  ? false
  : !(props.node.children && props.node.children.length))

const colspan = computed(() => props.node.children && props.node.children.length
  ? props.node.children.length * 2
  : null)

const expanded = computed(() => props.collapsedKeys[props.node.key] === undefined)

const childStyle = computed(() => {
  return {
    visibility: !leaf.value && expanded.value
      ? 'inherit'
      : 'hidden',
  }
})

// Style-read members (OrganizationChartStyle's node/nodeToggleButton entries
// read instance.selectable / instance.selected through the host-walked style)
// — declared BEFORE useBaseComponent (TDZ, ProgressBar precedent) and wired
// through `exposed`.
const selectable = computed(() => props.selectionMode && props.node.selectable !== false)

const selected = computed(() => selectable.value && props.selectionKeys && props.selectionKeys[props.node.key] === true)

const toggleable = computed(() => props.collapsible && props.node.collapsible !== false && !leaf.value)

// hostName: 'OrganizationChart' — the Node has no own style; the host-walk
// resolves OrganizationChartStyle (MeterGroupLabel precedent). The recursive
// <OrganizationChartNode> in the template resolves to itself via the compiled
// __name (resolveAsset self-reference check — verified against runtime-core).
const base = useBaseComponent(props, {
  hostName: 'OrganizationChart',
  exposed: { selectable, selected },
})

function getPTOptions(key: string) {
  return base.ptm(key, {
    context: {
      expanded: expanded.value,
      selectable: selectable.value,
      selected: selected.value,
      toggleable: toggleable.value,
      active: selected.value,
    },
  })
}

function getNodeOptions(lineTop: boolean, key: string) {
  return base.ptm(key, {
    context: {
      lineTop,
    },
  })
}

function onNodeClick(event: MouseEvent) {
  if (isAttributeEquals(event.target as Element, 'data-pc-section', 'nodetogglebutton') || isAttributeEquals(event.target as Element, 'data-pc-section', 'nodetogglebuttonicon')) {
    return
  }

  if (props.selectionMode) {
    emit('node-click', props.node)
  }
}

function onChildNodeClick(node: OrganizationChartNode) {
  emit('node-click', node)
}

function toggleNode() {
  emit('node-toggle', props.node)
}

function onChildNodeToggle(node: OrganizationChartNode) {
  emit('node-toggle', node)
}

function onKeydown(event: KeyboardEvent) {
  if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space') {
    toggleNode()
    event.preventDefault()
  }
}

// No provide() — the original Node extends BaseComponent directly (which
// provides nothing); mirrored.
</script>

<template>
  <table :class="base.cx('table')" v-bind="base.ptm('table')">
    <tbody v-bind="base.ptm('body')">
      <tr v-if="node" v-bind="base.ptm('row')">
        <td :colspan="colspan" v-bind="base.ptm('cell')">
          <div :class="[base.cx('node'), node.styleClass]" v-bind="getPTOptions('node')" @click="onNodeClick">
            <component :is="templates[node.type] || templates.default" :node="node" />
            <a v-if="toggleable" tabindex="0" :class="base.cx('nodeToggleButton')" v-bind="getPTOptions('nodeToggleButton')" @click="toggleNode" @keydown="onKeydown">
              <!-- TODO: togglericon deprecated since v4.0 -->
              <component :is="templates.toggleicon || templates.togglericon" v-if="templates.toggleicon || templates.togglericon" :expanded="expanded" :class="base.cx('nodeToggleButtonIcon')" v-bind="getPTOptions('nodeToggleButtonIcon')" />
              <!-- NB: 'ChevronDownIcon'/'ChevronUpIcon' were registered in the
                   original's components and used as strings in :is — passed as
                   setup bindings (Accordion precedent); identical components. -->
              <component :is="expanded ? ChevronDownIcon : ChevronUpIcon" v-else :class="base.cx('nodeToggleButtonIcon')" v-bind="getPTOptions('nodeToggleButtonIcon')" />
            </a>
          </div>
        </td>
      </tr>
      <tr :style="childStyle" :class="base.cx('connectors')" v-bind="base.ptm('connectors')">
        <td :colspan="colspan" v-bind="base.ptm('lineCell')">
          <div :class="base.cx('connectorDown')" v-bind="base.ptm('connectorDown')" />
        </td>
      </tr>
      <tr :style="childStyle" :class="base.cx('connectors')" v-bind="base.ptm('connectors')">
        <template v-if="node.children && node.children.length === 1">
          <td :colspan="colspan" v-bind="base.ptm('lineCell')">
            <div :class="base.cx('connectorDown')" v-bind="base.ptm('connectorDown')" />
          </td>
        </template>
        <template v-if="node.children && node.children.length > 1">
          <template v-for="(child, i) of node.children" :key="child.key">
            <td :class="base.cx('connectorLeft', { index: i })" v-bind="getNodeOptions(!(i === 0), 'connectorLeft')">
&nbsp;
            </td>
            <td :class="base.cx('connectorRight', { index: i })" v-bind="getNodeOptions(!(i === node.children.length - 1), 'connectorRight')">
&nbsp;
            </td>
          </template>
        </template>
      </tr>
      <tr :style="childStyle" :class="base.cx('nodeChildren')" v-bind="base.ptm('nodeChildren')">
        <td v-for="child of node.children" :key="child.key" colspan="2" v-bind="base.ptm('nodeCell')">
          <OrganizationChartNode
            :node="child"
            :templates="templates"
            :collapsed-keys="collapsedKeys"
            :collapsible="collapsible"
            :selection-mode="selectionMode"
            :selection-keys="selectionKeys"
            :pt="pt"
            :unstyled="unstyled"
            @node-toggle="onChildNodeToggle"
            @node-click="onChildNodeClick"
          />
        </td>
      </tr>
    </tbody>
  </table>
</template>

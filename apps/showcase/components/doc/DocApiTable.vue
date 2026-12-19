<script setup lang="ts">
import type { PropType } from 'vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface ApiTableOption {
  name: string
  type: string
}

interface ApiTableParam {
  name?: string
  type: string
}

interface ApiTableRow {
  id?: string
  name?: string
  type?: string
  label?: string
  description?: string
  relatedProp?: string
  deprecated?: string
  default?: string
  returnType?: string
  options?: ApiTableOption[]
  parameters?: ApiTableParam
  data?: ApiTableRow[]
  [key: string]: unknown
}

const props = defineProps({
  id: {
    type: String,
  },
  label: {
    type: String,
  },
  data: {
    type: Array as PropType<ApiTableRow[]>,
    default: () => [],
  },
  description: {
    type: String,
  },
  relatedProp: {
    type: String,
  },
  level: {
    type: Number,
    default: 1,
  },
  badge: null,
})
const router = useRouter()
const route = useRoute()

const componentLevel = computed(() => {
  if (props.label === 'Interfaces' || props.label === 'Events') {
    return 2
  }
  else if (props.level === 3) {
    return 3
  }
  return props.data[0]?.data ? 1 : 2
})

function entries(obj: ApiTableRow): [string, unknown][] {
  return Object.entries(obj)
}

function getType(value: string) {
  if (props.label === 'Slots') {
    return value?.startsWith('{')
      ? [value]
      : value?.split('|')
  }
  return value?.split('|').map((item) => {
    return item.replace(/(\|\|<).*$/gm, '').trim()
  })
}
function isLinkType(value: string) {
  if (props.label === 'Slots' || value.includes('SharedPassThroughOption') || value.includes('PassThrough<'))
    return false
  const validValues = ['confirmationoptions', 'toastmessageoptions']
  return value.toLowerCase().includes(props.id!.split('.')[1]!) || validValues.includes(value.toLowerCase())
}
function setLinkPath(value: string, type?: string) {
  const currentRoute = router.currentRoute.value.name as string
  let componentName = props.id!.split('.')[1]!
  const validValues = ['menuitem', 'confirmationoptions']
  const definationType = type || (value.includes('Type')
    ? 'types'
    : value.includes('Event')
      ? 'events'
      : validValues.includes(value.toLowerCase())
        ? 'options'
        : 'interfaces')
  if (componentName.includes('toast')) {
    componentName = 'toast'
  }
  return definationType === 'options'
    ? `/${currentRoute}/#api.${definationType}.${value}`
    : `/${currentRoute}/#api.${componentName}.${definationType}.${value}`
}
function relatedPropValue(value: string) {
  return findRelatedProps(value).secondPart
}
function setRelatedPropPath(value: string) {
  let {
    firstPart,
    secondPart,
  } = findRelatedProps(value)
  const docName = route.name as string
  firstPart = firstPart.toLowerCase().replace(docName, '')
  return setLinkPath(secondPart, firstPart)
}
function findRelatedProps(value: string) {
  let firstPart = ''
  let secondPart = ''
  if (value.includes('.')) {
    const parts = value.split('.')
    firstPart = parts[0]!.trim()
    secondPart = parts[1]!.trim()
  }
  else if (value.includes('[')) {
    const start = value.indexOf('[\'') + 2
    const end = value.indexOf('\']')
    firstPart = value.slice(0, start - 2).trim()
    secondPart = value.slice(start, end).trim()
  }
  return {
    firstPart,
    secondPart,
  }
}
</script>

<template>
  <DocSectionText :id="id" :label="label" :level="componentLevel" :badge="badge">
    <p v-html="description" />
    <p v-if="relatedProp" class="inline-block">
      See <NuxtLink :to="setRelatedPropPath(relatedProp)" class="doc-option-link"> {{ relatedPropValue(relatedProp) }} </NuxtLink>
    </p>
  </DocSectionText>

  <div v-if="!data[0]?.data" class="doc-tablewrapper mt-4">
    <table v-if="data[0]" class="doc-table">
      <thead>
        <tr>
          <th v-for="header in Object.keys(data[0])" :key="header">
            <template v-if="header !== 'readonly' && header !== 'optional' && header !== 'deprecated'">
              {{ header }}
            </template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(prop, propIndex) in data" :key="prop.name ?? prop.id ?? propIndex">
          <td v-for="[k, v] in entries(prop)" :key="k" :style="{ 'max-width': k === 'default' || k === 'returnType' ? '200px' : undefined }">
            <template v-if="k !== 'readonly' && k !== 'optional' && k !== 'deprecated'">
              <span v-if="k === 'name'" :id="`${id}.${v}`" class="doc-option-name" :class="{ 'line-through cursor-pointer': !!prop.deprecated }" :title="prop.deprecated">
                {{ v }}<NuxtLink :to="`/${String($router.currentRoute.value.name)}/#${id}.${v}`" class="doc-option-link"> <i class="di di-link" /> </NuxtLink>
              </span>

              <template v-else-if="k === 'type'">
                <template v-for="(value, i) in getType(String(v ?? ''))" :key="value">
                  <span v-if="i !== 0" class="doc-option-type">{{ ' | ' }}</span>
                  <NuxtLink v-if="isLinkType(value)" :to="setLinkPath(value)" class="doc-option-type doc-option-link">{{ value }}</NuxtLink><span v-else class="doc-option-type">{{ value === 'T' ? 'any' : value }}</span>
                </template>
              </template>

              <template v-else-if="k === 'options'">
                <template v-for="val in (prop.options ?? [])" :key="val.name">
                  <div class="doc-option-type-options-container">
                    {{ val.name }}: <span class="doc-option-type-options doc-option-type">{{ val.type === 'T' || (val.type.includes('\<T') && !val.type.includes('\<Tr')) ? 'any' : val.type }}</span>
                  </div>
                </template>
              </template>

              <template v-else-if="k === 'parameters'">
                <div class="doc-option-params">
                  <span v-if="prop.parameters?.name" class="doc-option-parameter-name"> {{ prop.parameters.name }}: </span>
                  <template v-for="(value, i) in getType(prop.parameters?.type ?? '')" :key="value">
                    {{ i !== 0 ? ' | ' : '' }}<NuxtLink v-if="isLinkType(value)" :to="setLinkPath(value)" class="doc-option-link doc-option-parameter-type"> {{ value }} </NuxtLink>
                    <span v-else :class="{ 'doc-option-parameter-type': label === 'Emits' }" v-html="value" />
                  </template>
                </div>
              </template>

              <div v-else-if="k === 'default'" :id="`${id}.${k}`" class="doc-option-default" :class="[$appState.darkTheme ? 'doc-option-dark' : 'doc-option-light']">
                {{ v === '' || v === undefined ? 'undefined' : v }}
              </div>

              <div v-else-if="k === 'returnType'" :id="`${id}.${k}`" class="doc-option-return-type" :class="[$appState.darkTheme ? 'doc-option-dark' : 'doc-option-light']">
                {{ v }}
              </div>

              <div v-else-if="k === 'CSS Variable'" :id="`${id}.${k}`" class="doc-option-css-variable" :class="[$appState.darkTheme ? 'doc-option-dark' : 'doc-option-light']">
                {{ v }}
              </div>

              <template v-else>
                <span v-if="typeof v === 'string' && v?.includes('<a')" :id="`${id}.${k}`" class="doc-option-description" v-html="v" />
                <span v-else :id="`${id}.${k}`" class="doc-option-description">{{ v }} </span>
              </template>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <template v-if="data[0]?.data && data[0].data.length > 0">
    <template v-for="(childData, childIndex) in data" :key="childData.id ?? childIndex">
      <DocApiTable :id="childData.id" :data="childData.data" :label="childData.label" :description="childData.description" :related-prop="childData.relatedProp" :level="3" />
    </template>
  </template>
</template>

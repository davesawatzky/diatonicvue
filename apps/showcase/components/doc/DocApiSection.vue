<script setup lang="ts">
import type { PropType } from 'vue'
import { computed, onMounted, ref } from 'vue'
import APIDocsJSON from '@/doc/common/apidoc/index.json'
import DocApiTable from './DocApiTable.vue'

const props = defineProps({
  header: {
    type: String,
    default: '',
  },
  doc: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
})

interface ApiProp {
  name: string
  type?: string
  default?: string
  description?: string
  deprecated?: string
}

interface ApiMethod {
  name: string
  parameters: Array<{ name?: string, type?: string }>
  returnType?: string
  description?: string
  deprecated?: string
}

interface ApiInterfaceValue {
  description?: string
  relatedProp?: string
  props: ApiProp[]
  methods: ApiMethod[]
}

interface ApiInterfaceEntry {
  key: string
  values: ApiInterfaceValue
}

interface ApiTypeValue {
  values: unknown
}

interface ApiServiceEntry {
  description?: string
  methods: {
    values: ApiMethod[]
  }
}

interface ApiModuleDoc {
  description: string
  interfaces?: {
    description?: string
    methodDescription?: string
    eventDescription?: string
    typeDescription?: string
    values?: Record<string, ApiInterfaceValue>
  }
  types?: {
    values: Record<string, ApiTypeValue>
  }
  model?: Record<string, ApiServiceEntry>
}

interface DocSectionChild {
  id: string
  label: string
  component: typeof DocApiTable
  data: unknown[]
  description?: string | null
  relatedProp?: string
}

interface DocSectionNode {
  id: string
  label: string
  description: string | null
  children: DocSectionChild[]
  docName: string
}

const APIDocs = APIDocsJSON as unknown as Record<string, ApiModuleDoc>

const docs = ref<DocSectionNode[] | undefined>([])

const description = computed(() => {
  return props.doc && props.doc.length > 0
    ? `API defines helper props, events and others for the DiatonicVue ${props.header} module.`
    : `${props.header} is a CSS feature so does not provide a Javascript API`
})

function createDocs(): DocSectionNode[] | undefined {
  const newDocs: DocSectionNode[] = []
  for (const docName of props.doc) {
    const moduleName = docName.toLowerCase()
    const regex = /\[Live Demo\][\s\S]*/g
    const newDoc: DocSectionNode = {
      id: `api.${moduleName}`,
      label: docName,
      description: APIDocs[moduleName]?.description.replace(regex, '') || null,
      children: [],
      docName,
    }
    const values = APIDocs[moduleName]?.interfaces?.values
    const modelValues = APIDocs[moduleName]?.model
    let props: ApiInterfaceValue | undefined
    let emits: ApiInterfaceValue | undefined
    let methods: ApiInterfaceValue | undefined
    let slots: ApiInterfaceValue | undefined
    let events: ApiInterfaceEntry[] = []
    let options: ApiInterfaceEntry[] | undefined
    let interfaces: ApiInterfaceEntry[] = []
    if (values) {
      props = values[`${docName}Props`]
      emits = values[`${docName}EmitsOptions`]
      methods = values[`${docName}Methods`]
      slots = values[`${docName}Slots`]
      events = findEvents(values)
      options = findOptions(values, docName) //  MenuItem && ConfirmationOptions
      interfaces = findOtherInterfaces(values, docName)
    }
    const types = APIDocs[moduleName]?.types
    const services = modelValues // (TerminalService && ConfirmationService && ToastService)

    if (props && props.props.length) {
      newDoc.children.push({
        id: `api.${moduleName}.props`,
        label: 'Props',
        component: DocApiTable,
        data: setPropsData(props.props),
        description: props.description,
      })
    }
    if (emits && emits.methods.length) {
      newDoc.children.push({
        id: `api.${moduleName}.emits`,
        label: 'Emits',
        component: DocApiTable,
        data: setEmitData(emits.methods),
        description: emits.description,
      })
    }
    if (slots && slots.methods.length > 0) {
      newDoc.children.push({
        id: `api.${moduleName}.slots`,
        label: 'Slots',
        component: DocApiTable,
        data: setEmitData(slots.methods),
        description: slots.description,
      })
    }
    if (methods && methods.methods.length > 0) {
      newDoc.children.push({
        id: `api.${moduleName}.methods`,
        label: 'Methods',
        component: DocApiTable,
        data: setEmitData(methods.methods),
        description: APIDocs[moduleName]?.interfaces?.methodDescription,
      })
    }
    if (events.length > 0) {
      newDoc.children.push({
        id: `api.${moduleName}.events`,
        label: 'Events',
        component: DocApiTable,
        data: setEventsData(moduleName, events),
        description: APIDocs[moduleName]?.interfaces?.eventDescription,
      })
    }
    if (interfaces.length > 0) {
      const isValidDirective = checkDirectiveInterfaces(interfaces)
      if (!isValidDirective)
        return
      newDoc.children.push({
        id: `api.${moduleName}.interfaces`,
        label: 'Interfaces',
        component: DocApiTable,
        data: setInterfacesData(moduleName, interfaces),
        description: APIDocs[moduleName]?.interfaces?.description || null,
      })
    }
    if (types) {
      newDoc.children.push({
        id: `api.${moduleName}.types`,
        label: 'Types',
        component: DocApiTable,
        data: setTypesData(moduleName, types.values),
        description: APIDocs[moduleName]?.interfaces?.typeDescription || null,
      })
    }
    if (options && options.length > 0) {
      newDoc.children.push({
        id: `api.options.${options[0]!.key}`,
        label: 'Options',
        component: DocApiTable,
        data: setPropsData(options[0]!.values.props),
      })
    }
    if (services) {
      newDoc.children.push({
        id: `api.${moduleName}.services`,
        label: 'Services',
        component: DocApiTable,
        data: setServicesData(services),
        description: Object.values(services)[0]?.description || null,
      })
    }
    newDocs.push(newDoc)
  }
  return newDocs
}
function setEmitData(emits: ApiMethod[]) {
  const data = []
  for (const emit of emits) {
    data.push({
      name: emit.name,
      parameters: {
        name: emit.parameters[0]?.name,
        type: emit.parameters[0]?.type,
      },
      returnType: emit.returnType,
      description: emit.description,
      deprecated: emit.deprecated,
    })
  }
  return data
}
function setPropsData(props: ApiProp[]) {
  const data = []
  for (const prop of props) {
    data.push({
      name: prop.name,
      type: prop.type,
      default: prop.default,
      description: prop.description,
      deprecated: prop.deprecated,
    })
  }
  return data
}
function setEventsData(moduleName: string, events: ApiInterfaceEntry[]) {
  const data: DocSectionChild[] = []
  for (const event of events) {
    const eventData: DocSectionChild = {
      id: `api.${moduleName}.events.${event.key}`,
      label: event.key,
      component: DocApiTable,
      description: event.values.description,
      relatedProp: event.values.relatedProp,
      data: [],
    }
    if (event.values.relatedProp) {
      eventData.relatedProp = event.values.relatedProp
    }
    event.values.props.forEach((prop) => {
      eventData.data.push({
        name: prop.name,
        type: prop.type,
        description: prop.description,
      })
    })
    data.push(eventData)
  }
  return data
}
function setInterfacesData(moduleName: string, interfaces: ApiInterfaceEntry[]) {
  const data: DocSectionChild[] = []
  for (const interfaceData of interfaces) {
    const interfaceDatas: DocSectionChild = {
      id: `api.${moduleName}.interfaces.${interfaceData.key}`,
      label: interfaceData.key,
      component: DocApiTable,
      description: interfaceData.values.description,
      data: [],
    }

    // Ignore *Methods Interface
    if (!interfaceData.key.includes('Methods')) {
      interfaceData.values.props.forEach((prop) => {
        interfaceDatas.data.push({
          name: prop.name,
          type: prop.type,
          default: prop.default,
          description: prop.description,
        })
      })
      data.push(interfaceDatas)
    }
  }
  return data
}
function setTypesData(moduleName: string, types: Record<string, ApiTypeValue>) {
  const data: DocSectionChild[] = []
  for (const key of Object.keys(types)) {
    const value = types[key]
    if (!value)
      continue
    const typeData: DocSectionChild = {
      id: `api.${moduleName}.types.${key}`,
      label: key,
      component: DocApiTable,
      data: [],
    }
    typeData.data.push({
      values: value.values,
    })
    data.push(typeData)
  }
  return data
}
function setServicesData(services: Record<string, ApiServiceEntry>) {
  const data: Array<{
    name: string
    parameters: { name?: string, type?: string }
    returnType?: string
    description?: string
  }> = []
  for (const key of Object.keys(services)) {
    const value = services[key]
    value?.methods.values.forEach((method) => {
      data.push({
        name: method.name,
        parameters: {
          name: method.parameters[0]?.name,
          type: method.parameters[0]?.type,
        },
        returnType: method.returnType,
        description: method.description,
      })
    })
  }
  return data
}
function findEvents(values: Record<string, ApiInterfaceValue>): ApiInterfaceEntry[] {
  const events: ApiInterfaceEntry[] = []
  for (const [key, val] of Object.entries(values)) {
    if (key.includes('Event')) {
      events.push({
        key,
        values: val,
      })
    }
  }
  return events
}
function findOtherInterfaces(values: Record<string, ApiInterfaceValue>, docName: string): ApiInterfaceEntry[] {
  const interfaces: ApiInterfaceEntry[] = []
  for (const [key, val] of Object.entries(values)) {
    if (!key.includes('Event') && !key.includes('Props') && !key.includes('Emits') && !key.includes('Slots') && key !== docName) {
      interfaces.push({
        key,
        values: val,
      })
    }
  }
  return interfaces
}
function findOptions(values: Record<string, ApiInterfaceValue>, docName: string): ApiInterfaceEntry[] | undefined {
  const validOptionsDocNames = ['MenuItem', 'ConfirmationOptions', 'TreeNode']
  if (!validOptionsDocNames.includes(docName))
    return
  const options: ApiInterfaceEntry[] = []
  for (const [key, val] of Object.entries(values)) {
    if (key === 'MenuItem' || key === 'ConfirmationOptions' || key === 'TreeNode') {
      options.push({
        key,
        values: val,
      })
    }
  }
  return options
}
function checkDirectiveInterfaces(interfaces: ApiInterfaceEntry[]) {
  const findMainInterface = interfaces.find(interfaceData => interfaceData.key.includes('DirectiveBinding'))
  return !findMainInterface || findMainInterface.values.props.length > 0
}

onMounted(() => {
  docs.value = createDocs()
})
</script>

<template>
  <div class="doc-main">
    <div class="doc-intro">
      <h1>{{ header }} API</h1>
      <p>{{ description }}</p>
    </div>
    <DocSections :docs="docs" />
  </div>
  <DocSectionNav :docs="docs" />
</template>

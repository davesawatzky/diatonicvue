<script setup lang="ts">
import type { FileUploadFile } from './FileUpload'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import PlusIcon from '@diatonicvue/icons/plus'
import TimesIcon from '@diatonicvue/icons/times'
import UploadIcon from '@diatonicvue/icons/upload'
import { addClass, removeClass } from 'diatonicuix/utils/dom'
import Button from 'diatonicvue/button'
import FileUploadStyle from 'diatonicvue/fileupload/style'
import Message from 'diatonicvue/message'
import ProgressBar from 'diatonicvue/progressbar'
import { computed, provide, reactive, ref } from 'vue'
import FileContent from './FileContent.vue'

// NB: icon bindings use component references (PlusIcon/UploadIcon/TimesIcon),
// NOT the original's string `:is="'PlusIcon'"` form — resolveAsset cannot
// resolve script-setup component names from raw strings (Paginator rule).

// NB: the original's `directives: { ripple: Ripple }` registration is dropped —
// `v-ripple` is used NOWHERE in the template (9a dead-import rule; OrderList/
// Carousel precedent).

defineOptions({
  name: 'FileUpload',
  inheritAttrs: false,
})

// Props verbatim from BaseFileUpload.vue (<script setup> has no props
// inheritance). NB: `style` and `class` ARE declared props on the original
// (type: null) — `chooseButtonClass` reads `this.class` = props.class.
const props = defineProps({
  ...baseComponentProps,
  name: {
    type: String,
    default: null,
  },
  url: {
    type: String,
    default: null,
  },
  mode: {
    type: String,
    default: 'advanced',
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  accept: {
    type: String,
    default: null,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  auto: {
    type: Boolean,
    default: false,
  },
  maxFileSize: {
    type: Number,
    default: null,
  },
  invalidFileSizeMessage: {
    type: String,
    default: '{0}: Invalid file size, file size should be smaller than {1}.',
  },
  invalidFileTypeMessage: {
    type: String,
    default: '{0}: Invalid file type, allowed file types: {1}.',
  },
  fileLimit: {
    type: Number,
    default: null,
  },
  invalidFileLimitMessage: {
    type: String,
    default: 'Maximum number of files exceeded, limit is {0} at most.',
  },
  withCredentials: {
    type: Boolean,
    default: false,
  },
  previewWidth: {
    type: Number,
    default: 50,
  },
  chooseLabel: {
    type: String,
    default: null,
  },
  uploadLabel: {
    type: String,
    default: null,
  },
  cancelLabel: {
    type: String,
    default: null,
  },
  customUpload: {
    type: Boolean,
    default: false,
  },
  showUploadButton: {
    type: Boolean,
    default: true,
  },
  showCancelButton: {
    type: Boolean,
    default: true,
  },
  chooseIcon: {
    type: String,
    default: undefined,
  },
  uploadIcon: {
    type: String,
    default: undefined,
  },
  cancelIcon: {
    type: String,
    default: undefined,
  },
  style: null,
  class: null,
  chooseButtonProps: {
    type: null,
    default: null,
  },
  uploadButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary' }
    },
  },
  cancelButtonProps: {
    type: Object,
    default() {
      return { severity: 'secondary' }
    },
  },
})

const emit = defineEmits([
  'select',
  'uploader',
  'before-upload',
  'progress',
  'upload',
  'error',
  'before-send',
  'clear',
  'remove',
  'remove-uploaded-file',
])

// The original's mutable non-reactive instance field (root-level custom
// option) → closure let (exact Options semantics). NB: NO initializer —
// component-level custom options are NOT seeded onto the instance (first read
// `undefined`, the declared `false` is dead; truthiness-equivalent). The
// clearIEInput write precedes the next onFileSelect read anyway.
let duplicateIEEvent: boolean | undefined

// Mirrors the original's `data()` state. Top-level refs so VTU's setData
// (`__isScriptSetup` → setupState merge) can write them.
const uploadedFileCount = ref(0)
const files = ref<FileUploadFile[]>([])
const messages = ref<string[] | null>([])
const focused = ref(false)
const progress = ref<number | null>(null)
const uploadedFiles = ref<FileUploadFile[]>([])

// The reactive mirror backs the `$params.state` / `$data` channel for PT
// callbacks. NB: the FileUploadState d.ts is stale — it lists 5 fields, the
// original's `$data` also carried `focused` (OrderListState NB precedent:
// mirror the original data(), not the d.ts).
const state = reactive({
  uploadedFileCount,
  files,
  messages,
  focused,
  progress,
  uploadedFiles,
})

// Template refs (the original's string refs `fileInput` — advanced AND basic
// branches, only one renders at a time — and `content`).
const fileInput = ref<HTMLInputElement | null>(null)
const content = ref<HTMLElement | null>(null)

// Public surface via the facade `exposed:` channel (never defineExpose — the
// composable assigns instance.exposed = hostInstance, so template refs and the
// $pcFileUpload inject channel see this). FileUploadMethods declares `upload`
// ONLY; the slot-callback-reachable methods (choose/uploader/clear/remove/
// removeUploadedFile — handed to user code via the header/content slot props)
// plus `upload` were Options-API-public (ref-reachable) in the original and
// stay exposed (Chart precedent). Everything else (onFileSelect, validate,
// isIE11, clearInputElement, ...) is template/internal-only → internal.
const exposed: Record<string, unknown> = {}

const base = useBaseComponent(props, { style: FileUploadStyle, exposed, state })

// Provide $pcFileUpload and $parentInstance (mirroring BaseFileUpload's
// provide topology) so child components and legacy $parentInstance consumers
// see this instance.
provide('$pcFileUpload', base.hostInstance)
provide('$parentInstance', base.hostInstance)

const isAdvanced = computed(() => props.mode === 'advanced')
const isBasic = computed(() => props.mode === 'basic')
const chooseButtonClass = computed(() => {
  return [
    base.cx('pcChooseButton'),
    props.class,
  ]
})
const basicFileChosenLabel = computed(() => {
  if (props.auto) {
    return chooseButtonLabel.value
  }
  else if (hasFiles.value) {
    if (files.value && files.value.length === 1)
      return files.value[0].name

    return base.hostInstance.$diatonicvue.config.locale?.fileChosenMessage?.replace('{0}', files.value.length)
  }

  return base.hostInstance.$diatonicvue.config.locale?.noFileChosenMessage || ''
})
const hasFiles = computed(() => {
  return files.value && files.value.length > 0
})
const hasUploadedFiles = computed(() => {
  return uploadedFiles.value && uploadedFiles.value.length > 0
})
const chooseDisabled = computed(() => {
  return props.disabled || (props.fileLimit && props.fileLimit <= files.value.length + uploadedFileCount.value)
})
const uploadDisabled = computed(() => {
  return !!(props.disabled || !hasFiles.value || (props.fileLimit && props.fileLimit < files.value.length))
})
const cancelDisabled = computed(() => {
  return props.disabled || !hasFiles.value
})
const chooseButtonLabel = computed(() => {
  return props.chooseLabel || base.hostInstance.$diatonicvue.config.locale.choose
})
const uploadButtonLabel = computed(() => {
  return props.uploadLabel || base.hostInstance.$diatonicvue.config.locale.upload
})
const cancelButtonLabel = computed(() => {
  return props.cancelLabel || base.hostInstance.$diatonicvue.config.locale.cancel
})
const completedLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.completed
})
const pendingLabel = computed(() => {
  return base.hostInstance.$diatonicvue.config.locale.pending
})

function upload() {
  if (hasFiles.value)
    uploader()
}

function onBasicUploaderClick(event: MouseEvent) {
  if (event.button === 0)
    fileInput.value!.click()
}

function onFileSelect(event: Event | DragEvent) {
  if (event.type !== 'drop' && isIE11() && duplicateIEEvent) {
    duplicateIEEvent = false

    return
  }

  if (isBasic.value && hasFiles.value) {
    files.value = []
  }

  messages.value = []
  files.value = files.value || []
  // NB: local renamed from `files` — the original's `const files` (event
  // FileList) shadowed nothing in Options API (data lives on `this`), but in
  // <script setup> it would shadow the `files` ref (TS + runtime break).
  const eventFiles = (event as DragEvent).dataTransfer ? (event as DragEvent).dataTransfer!.files : (event.target as HTMLInputElement).files

  for (const file of eventFiles!) {
    if (!isFileSelected(file) && !isFileLimitExceeded()) {
      if (validate(file)) {
        if (isImage(file)) {
          (file as FileUploadFile).objectURL = window.URL.createObjectURL(file)
        }

        files.value.push(file)
      }
    }
  }

  emit('select', { originalEvent: event, files: files.value })

  if (props.fileLimit) {
    checkFileLimit()
  }

  if (props.auto && hasFiles.value && !isFileLimitExceeded()) {
    uploader()
  }

  if (event.type !== 'drop' && isIE11()) {
    clearIEInput()
  }
  else {
    clearInputElement()
  }
}

function choose() {
  fileInput.value!.click()
}

function uploader() {
  if (props.customUpload) {
    if (props.fileLimit) {
      uploadedFileCount.value += files.value.length
    }

    emit('uploader', { files: files.value })
  }
  else {
    const xhr = new XMLHttpRequest()
    const formData = new FormData()

    emit('before-upload', {
      xhr,
      formData,
    })

    for (const file of files.value) {
      formData.append(props.name, file, file.name)
    }

    xhr.upload.addEventListener('progress', (event: ProgressEvent) => {
      if (event.lengthComputable) {
        progress.value = Math.round((event.loaded * 100) / event.total)
      }

      emit('progress', {
        originalEvent: event,
        progress: progress.value,
      })
    })

    xhr.onreadystatechange = () => {
      if (xhr.readyState === 4) {
        progress.value = 0

        if (xhr.status >= 200 && xhr.status < 300) {
          if (props.fileLimit) {
            uploadedFileCount.value += files.value.length
          }

          emit('upload', {
            xhr,
            files: files.value,
          })
          uploadedFiles.value.push(...files.value)
        }
        else {
          emit('error', {
            xhr,
            files: files.value,
          })
        }

        clear()
      }
    }

    if (props.url) {
      xhr.open('POST', props.url, true)

      emit('before-send', {
        xhr,
        formData,
      })

      xhr.withCredentials = props.withCredentials

      xhr.send(formData)
    }
  }
}

function clear() {
  files.value = []
  messages.value = null
  emit('clear')

  if (isAdvanced.value) {
    clearInputElement()
  }
}

function onFocus() {
  focused.value = true
}

function onBlur() {
  focused.value = false
}

function isFileSelected(file: File) {
  if (files.value && files.value.length) {
    for (const sFile of files.value) {
      if (sFile.name + sFile.type + sFile.size === file.name + file.type + file.size)
        return true
    }
  }

  return false
}

function isIE11() {
  return !!(window as unknown as { MSInputMethodContext?: unknown }).MSInputMethodContext && !!(document as unknown as { documentMode?: number }).documentMode
}

function validate(file: File) {
  if (props.accept && !isFileTypeValid(file)) {
    messages.value!.push(props.invalidFileTypeMessage.replace('{0}', file.name).replace('{1}', props.accept))

    return false
  }

  if (props.maxFileSize && file.size > props.maxFileSize) {
    messages.value!.push(props.invalidFileSizeMessage.replace('{0}', file.name).replace('{1}', formatSize(props.maxFileSize)))

    return false
  }

  return true
}

function isFileTypeValid(file: File) {
  const acceptableTypes = props.accept!.split(',').map((type: string) => type.trim())

  for (const type of acceptableTypes) {
    // NB: loose `==` kept verbatim (the original's comparison; eqeqeq is a
    // repo 'warn' — already in the baseline).
    const acceptable = isWildcard(type)
      ? getTypeClass(file.type) === getTypeClass(type)
      : file.type == type || getFileExtension(file).toLowerCase() === type.toLowerCase()

    if (acceptable) {
      return true
    }
  }

  return false
}

function getTypeClass(fileType: string) {
  return fileType.substring(0, fileType.indexOf('/'))
}

function isWildcard(fileType: string) {
  return fileType.includes('*')
}

function getFileExtension(file: File) {
  return `.${file.name.split('.').pop()}`
}

function isImage(file: File) {
  return /^image\//.test(file.type)
}

function onDragEnter(event: DragEvent) {
  if (!props.disabled && (!hasFiles.value || props.multiple)) {
    event.stopPropagation()
    event.preventDefault()
  }
}

function onDragOver(event: DragEvent) {
  if (!props.disabled && (!hasFiles.value || props.multiple)) {
    !base.isUnstyled.value && addClass(content.value!, 'p-fileupload-highlight')
    content.value && content.value.setAttribute('data-p-highlight', true as unknown as string)
    event.stopPropagation()
    event.preventDefault()
  }
}

function onDragLeave() {
  if (!props.disabled) {
    !base.isUnstyled.value && removeClass(content.value!, 'p-fileupload-highlight')
    content.value && content.value.setAttribute('data-p-highlight', false as unknown as string)
  }
}

function onDrop(event: DragEvent) {
  if (!props.disabled) {
    !base.isUnstyled.value && removeClass(content.value!, 'p-fileupload-highlight')
    content.value && content.value.setAttribute('data-p-highlight', false as unknown as string)
    event.stopPropagation()
    event.preventDefault()

    const files = event.dataTransfer ? event.dataTransfer.files : (event.target as HTMLInputElement).files
    const allowDrop = props.multiple || (files && files.length === 1)

    if (allowDrop) {
      onFileSelect(event)
    }
  }
}

function remove(index: number) {
  clearInputElement()
  const removedFile = files.value.splice(index, 1)[0]

  files.value = [...files.value]
  emit('remove', {
    file: removedFile,
    files: files.value,
  })
}

function removeUploadedFile(index: number) {
  const removedFile = uploadedFiles.value.splice(index, 1)[0]

  uploadedFiles.value = [...uploadedFiles.value]
  emit('remove-uploaded-file', {
    file: removedFile,
    files: uploadedFiles.value,
  })
}

function clearInputElement() {
  fileInput.value!.value = ''
}

function clearIEInput() {
  if (fileInput.value) {
    duplicateIEEvent = true // IE11 fix to prevent onFileChange trigger again
    fileInput.value.value = ''
  }
}

function formatSize(bytes: number) {
  const k = 1024
  const dm = 3
  const sizes = base.hostInstance.$diatonicvue.config.locale?.fileSizeTypes || [
    'B',
    'KB',
    'MB',
    'GB',
    'TB',
    'PB',
    'EB',
    'ZB',
    'YB',
  ]

  if (bytes === 0) {
    return `0 ${sizes[0]}`
  }

  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const formattedSize = parseFloat((bytes / k ** i).toFixed(dm))

  return `${formattedSize} ${sizes[i]}`
}

function isFileLimitExceeded() {
  if (props.fileLimit && props.fileLimit <= files.value.length + uploadedFileCount.value && focused.value) {
    focused.value = false
  }

  return props.fileLimit && props.fileLimit < files.value.length + uploadedFileCount.value
}

function checkFileLimit() {
  if (isFileLimitExceeded()) {
    messages.value!.push(props.invalidFileLimitMessage.replace('{0}', props.fileLimit!.toString()))
  }
}

function onMessageClose() {
  messages.value = null
}

Object.assign(exposed, {
  upload,
  choose,
  uploader,
  clear,
  remove,
  removeUploadedFile,
})
</script>

<template>
  <div v-if="isAdvanced" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <input ref="fileInput" type="file" :multiple="multiple" :accept="accept" :disabled="chooseDisabled" v-bind="base.ptm('input')" @change="onFileSelect">
    <div :class="base.cx('header')" v-bind="base.ptm('header')">
      <slot name="header" :files="files" :uploadedFiles="uploadedFiles" :chooseCallback="choose" :uploadCallback="uploader" :clearCallback="clear">
        <Button
          :label="chooseButtonLabel"
          :class="chooseButtonClass"
          :style="style"
          :disabled="disabled"
          :unstyled="unstyled"
          v-bind="chooseButtonProps"
          :pt="base.ptm('pcChooseButton')"
          @click="choose"
          @keydown.enter="choose"
          @focus="onFocus"
          @blur="onBlur"
        >
          <template #icon="iconProps">
            <slot name="chooseicon">
              <component :is="chooseIcon ? 'span' : PlusIcon" :class="[iconProps.class, chooseIcon]" aria-hidden="true" v-bind="base.ptm('pcChooseButton').icon" />
            </slot>
          </template>
        </Button>
        <Button v-if="showUploadButton" :class="base.cx('pcUploadButton')" :label="uploadButtonLabel" :disabled="uploadDisabled" :unstyled="unstyled" v-bind="uploadButtonProps" :pt="base.ptm('pcUploadButton')" @click="uploader">
          <template #icon="iconProps">
            <slot name="uploadicon">
              <component :is="uploadIcon ? 'span' : UploadIcon" :class="[iconProps.class, uploadIcon]" aria-hidden="true" v-bind="base.ptm('pcUploadButton').icon" data-pc-section="uploadbuttonicon" />
            </slot>
          </template>
        </Button>
        <Button v-if="showCancelButton" :class="base.cx('pcCancelButton')" :label="cancelButtonLabel" :disabled="cancelDisabled" :unstyled="unstyled" v-bind="cancelButtonProps" :pt="base.ptm('pcCancelButton')" @click="clear">
          <template #icon="iconProps">
            <slot name="cancelicon">
              <component :is="cancelIcon ? 'span' : TimesIcon" :class="[iconProps.class, cancelIcon]" aria-hidden="true" v-bind="base.ptm('pcCancelButton').icon" data-pc-section="cancelbuttonicon" />
            </slot>
          </template>
        </Button>
      </slot>
    </div>
    <div ref="content" :class="base.cx('content')" v-bind="base.ptm('content')" :data-p-highlight="false" @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">
      <slot name="content" :files="files" :uploadedFiles="uploadedFiles" :removeUploadedFileCallback="removeUploadedFile" :removeFileCallback="remove" :progress="progress" :messages="messages">
        <ProgressBar v-if="hasFiles" :value="progress" :show-value="false" :unstyled="unstyled" :pt="base.ptm('pcProgressbar')" />
        <Message v-for="msg of messages" :key="msg" severity="error" :unstyled="unstyled" :pt="base.ptm('pcMessage')" @close="onMessageClose">
          {{ msg }}
        </Message>
        <div v-if="hasFiles" :class="base.cx('fileList')">
          <FileContent :files="files" :badge-value="pendingLabel" :preview-width="previewWidth" :templates="$slots" :unstyled="unstyled" :pt="pt" @remove="remove" />
        </div>
        <div v-if="hasUploadedFiles" :class="base.cx('fileList')">
          <FileContent :files="uploadedFiles" :badge-value="completedLabel" badge-severity="success" :preview-width="previewWidth" :templates="$slots" :unstyled="unstyled" :pt="pt" @remove="removeUploadedFile" />
        </div>
      </slot>
      <div v-if="$slots.empty && !hasFiles && !hasUploadedFiles" v-bind="base.ptm('empty')">
        <slot name="empty" />
      </div>
    </div>
  </div>
  <div v-else-if="isBasic" :class="base.cx('root')" v-bind="base.ptmi('root')">
    <Message v-for="msg of messages" :key="msg" severity="error" :unstyled="unstyled" :pt="base.ptm('pcMessage')" @close="onMessageClose">
      {{ msg }}
    </Message>
    <div :class="base.cx('basicContent')" v-bind="base.ptm('basicContent')">
      <Button
        :label="chooseButtonLabel"
        :class="chooseButtonClass"
        :style="style"
        :disabled="disabled"
        :unstyled="unstyled"
        v-bind="chooseButtonProps"
        :pt="base.ptm('pcChooseButton')"
        @mouseup="onBasicUploaderClick"
        @keydown.enter="choose"
        @focus="onFocus"
        @blur="onBlur"
      >
        <template #icon="iconProps">
          <slot name="chooseicon">
            <component :is="chooseIcon ? 'span' : PlusIcon" :class="[iconProps.class, chooseIcon]" aria-hidden="true" v-bind="base.ptm('pcChooseButton').icon" />
          </slot>
        </template>
      </Button>
      <slot v-if="!auto" name="filelabel" :class="base.cx('filelabel')" :files="files">
        <span :class="base.cx('filelabel')">
          {{ basicFileChosenLabel }}
        </span>
      </slot>
      <input ref="fileInput" type="file" :accept="accept" :disabled="disabled" :multiple="multiple" v-bind="base.ptm('input')" @change="onFileSelect" @focus="onFocus" @blur="onBlur">
    </div>
  </div>
</template>

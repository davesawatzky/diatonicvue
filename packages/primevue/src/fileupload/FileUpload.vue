<script>
import { addClass, removeClass } from '@primeuix/utils/dom'
import PlusIcon from '@primevue/icons/plus'
import TimesIcon from '@primevue/icons/times'
import UploadIcon from '@primevue/icons/upload'
import Button from 'primevue/button'
import Message from 'primevue/message'
import ProgressBar from 'primevue/progressbar'
import Ripple from 'primevue/ripple'
import BaseFileUpload from './BaseFileUpload.vue'
import FileContent from './FileContent.vue'

export default {
  name: 'FileUpload',
  components: {
    Button,
    ProgressBar,
    Message,
    FileContent,
    PlusIcon,
    UploadIcon,
    TimesIcon,
  },
  directives: {
    ripple: Ripple,
  },
  extends: BaseFileUpload,
  inheritAttrs: false,
  emits: [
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
  ],
  duplicateIEEvent: false,
  data() {
    return {
      uploadedFileCount: 0,
      files: [],
      messages: [],
      focused: false,
      progress: null,
      uploadedFiles: [],
    }
  },
  computed: {
    isAdvanced() {
      return this.mode === 'advanced'
    },
    isBasic() {
      return this.mode === 'basic'
    },
    chooseButtonClass() {
      return [
        this.cx('pcChooseButton'),
        this.class,
      ]
    },
    basicFileChosenLabel() {
      if (this.auto) {
        return this.chooseButtonLabel
      }
      else if (this.hasFiles) {
        if (this.files && this.files.length === 1)
          return this.files[0].name

        return this.$primevue.config.locale?.fileChosenMessage?.replace('{0}', this.files.length)
      }

      return this.$primevue.config.locale?.noFileChosenMessage || ''
    },
    hasFiles() {
      return this.files && this.files.length > 0
    },
    hasUploadedFiles() {
      return this.uploadedFiles && this.uploadedFiles.length > 0
    },
    chooseDisabled() {
      return this.disabled || (this.fileLimit && this.fileLimit <= this.files.length + this.uploadedFileCount)
    },
    uploadDisabled() {
      return this.disabled || !this.hasFiles || (this.fileLimit && this.fileLimit < this.files.length)
    },
    cancelDisabled() {
      return this.disabled || !this.hasFiles
    },
    chooseButtonLabel() {
      return this.chooseLabel || this.$primevue.config.locale.choose
    },
    uploadButtonLabel() {
      return this.uploadLabel || this.$primevue.config.locale.upload
    },
    cancelButtonLabel() {
      return this.cancelLabel || this.$primevue.config.locale.cancel
    },
    completedLabel() {
      return this.$primevue.config.locale.completed
    },
    pendingLabel() {
      return this.$primevue.config.locale.pending
    },
  },
  methods: {
    upload() {
      if (this.hasFiles)
        this.uploader()
    },
    onBasicUploaderClick(event) {
      if (event.button === 0)
        this.$refs.fileInput.click()
    },
    onFileSelect(event) {
      if (event.type !== 'drop' && this.isIE11() && this.duplicateIEEvent) {
        this.duplicateIEEvent = false

        return
      }

      if (this.isBasic && this.hasFiles) {
        this.files = []
      }

      this.messages = []
      this.files = this.files || []
      const files = event.dataTransfer ? event.dataTransfer.files : event.target.files

      for (const file of files) {
        if (!this.isFileSelected(file) && !this.isFileLimitExceeded()) {
          if (this.validate(file)) {
            if (this.isImage(file)) {
              file.objectURL = window.URL.createObjectURL(file)
            }

            this.files.push(file)
          }
        }
      }

      this.$emit('select', { originalEvent: event, files: this.files })

      if (this.fileLimit) {
        this.checkFileLimit()
      }

      if (this.auto && this.hasFiles && !this.isFileLimitExceeded()) {
        this.uploader()
      }

      if (event.type !== 'drop' && this.isIE11()) {
        this.clearIEInput()
      }
      else {
        this.clearInputElement()
      }
    },
    choose() {
      this.$refs.fileInput.click()
    },
    uploader() {
      if (this.customUpload) {
        if (this.fileLimit) {
          this.uploadedFileCount += this.files.length
        }

        this.$emit('uploader', { files: this.files })
      }
      else {
        const xhr = new XMLHttpRequest()
        const formData = new FormData()

        this.$emit('before-upload', {
          xhr,
          formData,
        })

        for (const file of this.files) {
          formData.append(this.name, file, file.name)
        }

        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            this.progress = Math.round((event.loaded * 100) / event.total)
          }

          this.$emit('progress', {
            originalEvent: event,
            progress: this.progress,
          })
        })

        xhr.onreadystatechange = () => {
          if (xhr.readyState === 4) {
            this.progress = 0

            if (xhr.status >= 200 && xhr.status < 300) {
              if (this.fileLimit) {
                this.uploadedFileCount += this.files.length
              }

              this.$emit('upload', {
                xhr,
                files: this.files,
              })
              this.uploadedFiles.push(...this.files)
            }
            else {
              this.$emit('error', {
                xhr,
                files: this.files,
              })
            }

            this.clear()
          }
        }

        if (this.url) {
          xhr.open('POST', this.url, true)

          this.$emit('before-send', {
            xhr,
            formData,
          })

          xhr.withCredentials = this.withCredentials

          xhr.send(formData)
        }
      }
    },
    clear() {
      this.files = []
      this.messages = null
      this.$emit('clear')

      if (this.isAdvanced) {
        this.clearInputElement()
      }
    },
    onFocus() {
      this.focused = true
    },
    onBlur() {
      this.focused = false
    },
    isFileSelected(file) {
      if (this.files && this.files.length) {
        for (const sFile of this.files) {
          if (sFile.name + sFile.type + sFile.size === file.name + file.type + file.size)
            return true
        }
      }

      return false
    },
    isIE11() {
      return !!window.MSInputMethodContext && !!document.documentMode
    },
    validate(file) {
      if (this.accept && !this.isFileTypeValid(file)) {
        this.messages.push(this.invalidFileTypeMessage.replace('{0}', file.name).replace('{1}', this.accept))

        return false
      }

      if (this.maxFileSize && file.size > this.maxFileSize) {
        this.messages.push(this.invalidFileSizeMessage.replace('{0}', file.name).replace('{1}', this.formatSize(this.maxFileSize)))

        return false
      }

      return true
    },
    isFileTypeValid(file) {
      const acceptableTypes = this.accept.split(',').map(type => type.trim())

      for (const type of acceptableTypes) {
        const acceptable = this.isWildcard(type)
          ? this.getTypeClass(file.type) === this.getTypeClass(type)
          : file.type == type || this.getFileExtension(file).toLowerCase() === type.toLowerCase()

        if (acceptable) {
          return true
        }
      }

      return false
    },
    getTypeClass(fileType) {
      return fileType.substring(0, fileType.indexOf('/'))
    },
    isWildcard(fileType) {
      return fileType.includes('*')
    },
    getFileExtension(file) {
      return `.${file.name.split('.').pop()}`
    },
    isImage(file) {
      return /^image\//.test(file.type)
    },
    onDragEnter(event) {
      if (!this.disabled && (!this.hasFiles || this.multiple)) {
        event.stopPropagation()
        event.preventDefault()
      }
    },
    onDragOver(event) {
      if (!this.disabled && (!this.hasFiles || this.multiple)) {
        !this.isUnstyled && addClass(this.$refs.content, 'p-fileupload-highlight')
        this.$refs.content && this.$refs.content.setAttribute('data-p-highlight', true)
        event.stopPropagation()
        event.preventDefault()
      }
    },
    onDragLeave() {
      if (!this.disabled) {
        !this.isUnstyled && removeClass(this.$refs.content, 'p-fileupload-highlight')
        this.$refs.content && this.$refs.content.setAttribute('data-p-highlight', false)
      }
    },
    onDrop(event) {
      if (!this.disabled) {
        !this.isUnstyled && removeClass(this.$refs.content, 'p-fileupload-highlight')
        this.$refs.content && this.$refs.content.setAttribute('data-p-highlight', false)
        event.stopPropagation()
        event.preventDefault()

        const files = event.dataTransfer ? event.dataTransfer.files : event.target.files
        const allowDrop = this.multiple || (files && files.length === 1)

        if (allowDrop) {
          this.onFileSelect(event)
        }
      }
    },
    remove(index) {
      this.clearInputElement()
      const removedFile = this.files.splice(index, 1)[0]

      this.files = [...this.files]
      this.$emit('remove', {
        file: removedFile,
        files: this.files,
      })
    },
    removeUploadedFile(index) {
      const removedFile = this.uploadedFiles.splice(index, 1)[0]

      this.uploadedFiles = [...this.uploadedFiles]
      this.$emit('remove-uploaded-file', {
        file: removedFile,
        files: this.uploadedFiles,
      })
    },
    clearInputElement() {
      this.$refs.fileInput.value = ''
    },
    clearIEInput() {
      if (this.$refs.fileInput) {
        this.duplicateIEEvent = true // IE11 fix to prevent onFileChange trigger again
        this.$refs.fileInput.value = ''
      }
    },
    formatSize(bytes) {
      const k = 1024
      const dm = 3
      const sizes = this.$primevue.config.locale?.fileSizeTypes || [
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
    },
    isFileLimitExceeded() {
      if (this.fileLimit && this.fileLimit <= this.files.length + this.uploadedFileCount && this.focused) {
        this.focused = false
      }

      return this.fileLimit && this.fileLimit < this.files.length + this.uploadedFileCount
    },
    checkFileLimit() {
      if (this.isFileLimitExceeded()) {
        this.messages.push(this.invalidFileLimitMessage.replace('{0}', this.fileLimit.toString()))
      }
    },
    onMessageClose() {
      this.messages = null
    },
  },
}
</script>

<template>
  <div v-if="isAdvanced" :class="cx('root')" v-bind="ptmi('root')">
    <input ref="fileInput" type="file" :multiple="multiple" :accept="accept" :disabled="chooseDisabled" v-bind="ptm('input')" @change="onFileSelect">
    <div :class="cx('header')" v-bind="ptm('header')">
      <slot name="header" :files="files" :uploaded-files="uploadedFiles" :choose-callback="choose" :upload-callback="uploader" :clear-callback="clear">
        <Button
          :label="chooseButtonLabel"
          :class="chooseButtonClass"
          :style="style"
          :disabled="disabled"
          :unstyled="unstyled"
          v-bind="chooseButtonProps"
          :pt="ptm('pcChooseButton')"
          @click="choose"
          @keydown.enter="choose"
          @focus="onFocus"
          @blur="onBlur"
        >
          <template #icon="iconProps">
            <slot name="chooseicon">
              <component :is="chooseIcon ? 'span' : 'PlusIcon'" :class="[iconProps.class, chooseIcon]" aria-hidden="true" v-bind="ptm('pcChooseButton').icon" />
            </slot>
          </template>
        </Button>
        <Button v-if="showUploadButton" :class="cx('pcUploadButton')" :label="uploadButtonLabel" :disabled="uploadDisabled" :unstyled="unstyled" v-bind="uploadButtonProps" :pt="ptm('pcUploadButton')" @click="uploader">
          <template #icon="iconProps">
            <slot name="uploadicon">
              <component :is="uploadIcon ? 'span' : 'UploadIcon'" :class="[iconProps.class, uploadIcon]" aria-hidden="true" v-bind="ptm('pcUploadButton').icon" data-pc-section="uploadbuttonicon" />
            </slot>
          </template>
        </Button>
        <Button v-if="showCancelButton" :class="cx('pcCancelButton')" :label="cancelButtonLabel" :disabled="cancelDisabled" :unstyled="unstyled" v-bind="cancelButtonProps" :pt="ptm('pcCancelButton')" @click="clear">
          <template #icon="iconProps">
            <slot name="cancelicon">
              <component :is="cancelIcon ? 'span' : 'TimesIcon'" :class="[iconProps.class, cancelIcon]" aria-hidden="true" v-bind="ptm('pcCancelButton').icon" data-pc-section="cancelbuttonicon" />
            </slot>
          </template>
        </Button>
      </slot>
    </div>
    <div ref="content" :class="cx('content')" v-bind="ptm('content')" :data-p-highlight="false" @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop">
      <slot name="content" :files="files" :uploaded-files="uploadedFiles" :remove-uploaded-file-callback="removeUploadedFile" :remove-file-callback="remove" :progress="progress" :messages="messages">
        <ProgressBar v-if="hasFiles" :value="progress" :show-value="false" :unstyled="unstyled" :pt="ptm('pcProgressbar')" />
        <Message v-for="msg of messages" :key="msg" severity="error" :unstyled="unstyled" :pt="ptm('pcMessage')" @close="onMessageClose">
          {{ msg }}
        </Message>
        <div v-if="hasFiles" :class="cx('fileList')">
          <FileContent :files="files" :badge-value="pendingLabel" :preview-width="previewWidth" :templates="$slots" :unstyled="unstyled" :pt="pt" @remove="remove" />
        </div>
        <div v-if="hasUploadedFiles" :class="cx('fileList')">
          <FileContent :files="uploadedFiles" :badge-value="completedLabel" badge-severity="success" :preview-width="previewWidth" :templates="$slots" :unstyled="unstyled" :pt="pt" @remove="removeUploadedFile" />
        </div>
      </slot>
      <div v-if="$slots.empty && !hasFiles && !hasUploadedFiles" v-bind="ptm('empty')">
        <slot name="empty" />
      </div>
    </div>
  </div>
  <div v-else-if="isBasic" :class="cx('root')" v-bind="ptmi('root')">
    <Message v-for="msg of messages" :key="msg" severity="error" :unstyled="unstyled" :pt="ptm('pcMessage')" @close="onMessageClose">
      {{ msg }}
    </Message>
    <div :class="cx('basicContent')" v-bind="ptm('basicContent')">
      <Button
        :label="chooseButtonLabel"
        :class="chooseButtonClass"
        :style="style"
        :disabled="disabled"
        :unstyled="unstyled"
        v-bind="chooseButtonProps"
        :pt="ptm('pcChooseButton')"
        @mouseup="onBasicUploaderClick"
        @keydown.enter="choose"
        @focus="onFocus"
        @blur="onBlur"
      >
        <template #icon="iconProps">
          <slot name="chooseicon">
            <component :is="chooseIcon ? 'span' : 'PlusIcon'" :class="[iconProps.class, chooseIcon]" aria-hidden="true" v-bind="ptm('pcChooseButton').icon" />
          </slot>
        </template>
      </Button>
      <slot v-if="!auto" name="filelabel" :class="cx('filelabel')" :files="files">
        <span :class="cx('filelabel')">
          {{ basicFileChosenLabel }}
        </span>
      </slot>
      <input ref="fileInput" type="file" :accept="accept" :disabled="disabled" :multiple="multiple" v-bind="ptm('input')" @change="onFileSelect" @focus="onFocus" @blur="onBlur">
    </div>
  </div>
</template>

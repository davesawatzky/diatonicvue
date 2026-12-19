<script setup lang="ts">
import type { PropType } from 'vue'
import type { FileUploadFile } from './FileUpload'
import { baseComponentProps, useBaseComponent } from '@diatonicvue/core/usebase'
import TimesIcon from '@diatonicvue/icons/times'
import Badge from 'diatonicvue/badge'
import Button from 'diatonicvue/button'

defineOptions({
  name: 'FileContent',
})

// Props verbatim from the original (<script setup> has no props inheritance).
const props = defineProps({
  ...baseComponentProps,
  files: {
    type: Array as PropType<FileUploadFile[]>,
    default: () => [],
  },
  badgeSeverity: {
    type: String,
    default: 'warn',
  },
  badgeValue: {
    type: String,
    default: null,
  },
  previewWidth: {
    type: Number,
    default: 50,
  },
  templates: {
    type: null,
    default: null,
  },
})

const emit = defineEmits(['remove'])

// hostName: 'FileUpload' — no own style; host-walk resolves FileUploadStyle
// (StepperSeparator hostName precedent). NO `inheritAttrs: false` — the
// original BaseComponent inherits attrs; the v-for fragment root blocks
// fallthrough on BOTH sides identically.
const base = useBaseComponent(props, {
  hostName: 'FileUpload',
})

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
</script>

<template>
  <div v-for="(file, index) of files" :key="file.name + file.type + file.size" :class="base.cx('file')" v-bind="base.ptm('file')">
    <img role="presentation" :class="base.cx('fileThumbnail')" :alt="file.name" :src="file.objectURL" :width="previewWidth" v-bind="base.ptm('fileThumbnail')">
    <div :class="base.cx('fileInfo')" v-bind="base.ptm('fileInfo')">
      <div :class="base.cx('fileName')" v-bind="base.ptm('fileName')">
        {{ file.name }}
      </div>
      <span :class="base.cx('fileSize')" v-bind="base.ptm('fileSize')">{{ formatSize(file.size) }}</span>
    </div>
    <Badge :value="badgeValue" :class="base.cx('pcFileBadge')" :severity="badgeSeverity" :unstyled="unstyled" :pt="base.ptm('pcFileBadge')" />
    <div :class="base.cx('fileActions')" v-bind="base.ptm('fileActions')">
      <Button text rounded severity="danger" :class="base.cx('pcFileRemoveButton')" :unstyled="unstyled" :pt="base.ptm('pcFileRemoveButton')" @click="emit('remove', index)">
        <template #icon="iconProps">
          <component :is="templates.fileremoveicon" v-if="templates.fileremoveicon" :class="iconProps.class" :file="file" :index="index" />
          <TimesIcon v-else :class="iconProps.class" aria-hidden="true" v-bind="base.ptm('pcFileRemoveButton').icon" />
        </template>
      </Button>
    </div>
  </div>
</template>

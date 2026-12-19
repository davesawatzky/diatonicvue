<script setup lang="ts">
import AutoComplete from '@/volt/AutoComplete.vue'
import Button from '@/volt/Button.vue'
import DatePicker from '@/volt/DatePicker.vue'
import InputText from '@/volt/InputText.vue'
import Menu from '@/volt/Menu.vue'
import RadioButton from '@/volt/RadioButton.vue'
import SecondaryButton from '@/volt/SecondaryButton.vue'

const privacy = ref()
const tags = ref(['new'])
const menu = ref()
const items = ref([
  {
    label: 'Upload',
    icon: 'di di-upload',
  },
  {
    label: 'Clear',
    icon: 'di di-times',
  },
])

function toggle(event: Event) {
  menu.value.toggle(event)
}
</script>

<template>
  <div class="p-6 shadow-lg border border-transparent dark:border-surface-800 bg-surface-0 dark:bg-surface-900">
    <div class="flex items-center gap-2 mb-4">
      <i class="di di-cloud-upload text-muted-color" />
      <span class="font-medium text-surface-900 dark:text-surface-0">Publish Files</span>
      <div class="ms-auto">
        <SecondaryButton text icon="di di-ellipsis-v" aria-haspopup="true" aria-controls="overlay_menu" size="small" @click="toggle" />
        <Menu id="overlay_menu" ref="menu" :model="items" :popup="true" />
      </div>
    </div>
    <div class="flex flex-col gap-1 mb-4">
      <label for="input_name" class="font-medium block text-color">Document Name</label>
      <InputText id="input_name" fluid />
    </div>
    <div class="flex flex-col gap-1 mb-4">
      <label for="input_date" class="font-medium block text-color">Date</label>
      <DatePicker id="input_date" show-icon fluid icon-display="input" input-id="icondisplay" />
    </div>
    <div class="flex flex-col gap-1 mb-4">
      <label for="input_tags" class="font-medium block text-color">Tags</label>
      <AutoComplete v-model="tags" input-id="input_tags" multiple fluid :typeahead="false" size="small" :show-empty-message="false" />
    </div>
    <div class="flex flex-col gap-1 mb-4">
      <label for="input_tags" class="font-medium block text-color">Privacy</label>
      <div class="flex gap-2">
        <div class="flex items-center gap-2 grow border border-surface py-2 px-3 rounded-lg w-1/2">
          <i class="di di-globe text-muted-color" />
          <label for="privacy_public" class="text-color">Public</label>
          <RadioButton v-model="privacy" input-id="privacy_public" name="privacy" value="public" class="ms-auto" />
        </div>
        <div class="flex items-center gap-2 grow border border-surface py-2 px-3 rounded-lg w-1/2">
          <i class="di di-lock text-muted-color" />
          <label for="privacy_private" class="text-color">Private</label>
          <RadioButton v-model="privacy" input-id="privacy_private" name="privacy" value="private" class="ms-auto" />
        </div>
      </div>
    </div>
    <div class="flex gap-2 border-t border-surface pt-4">
      <SecondaryButton label="Cancel" outlined class="grow" />
      <Button label="Save" class="grow" />
    </div>
  </div>
</template>

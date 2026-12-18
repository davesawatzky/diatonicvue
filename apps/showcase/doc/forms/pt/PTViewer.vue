<script setup lang="ts">
import { zodResolver } from '@diatonicvue/forms/resolvers/zod'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import { z } from 'zod'
import { getPTOptions } from '@/components/doc/helpers'

const toast = useToast()

const docs = ref([
  {
    data: getPTOptions('Form'),
    key: 'Form',
  },
])
const initialValues = ref({
  username: '',
})
const resolver = ref(zodResolver(z.object({
  username: z.string().min(1, {
    message: 'Username is required.',
  }),
})))

function onFormSubmit({
  valid,
}: { valid: boolean }) {
  if (valid) {
    toast.add({
      severity: 'success',
      summary: 'Form is submitted.',
      life: 3000,
    })
  }
}
</script>

<template>
  <DocPTViewer :docs="docs">
    <Form v-slot="$form" :resolver="resolver" :initial-values="initialValues" class="flex flex-col gap-4 w-full sm:w-56" @submit="onFormSubmit">
      <div class="flex flex-col gap-2">
        <InputText name="username" type="text" placeholder="Username" fluid />
        <Message v-if="$form.username?.invalid" severity="error">
          {{ $form.username.error.message }}
        </Message>
      </div>
      <Button type="submit" severity="secondary" label="Submit" />
    </Form>
  </DocPTViewer>
</template>

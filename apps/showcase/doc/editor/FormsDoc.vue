<script setup lang="ts">
import { zodResolver } from '@diatonicvue/forms/resolvers/zod'
import { useToast } from 'diatonicvue/usetoast'
import { ref } from 'vue'
import { z } from 'zod'

const toast = useToast()

const initialValues = ref({
  content: '',
})
const resolver = ref(zodResolver(z.object({
  content: z.string().min(1, {
    message: 'Content is required.',
  }),
})))
const code = ref({
  basic: `
<Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="onFormSubmit" class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
        <Editor name="content" editorStyle="height: 320px" />
        <Message v-if="$form.content?.invalid" severity="error" size="small" variant="simple">{{ $form.content.error?.message }}</Message>
    </div>
    <Button type="submit" severity="secondary" label="Submit" />
</Form>
`,
  options: `
<template>
    <div class="card">
        <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="onFormSubmit" class="flex flex-col gap-4">
            <div class="flex flex-col gap-1">
                <Editor name="content" editorStyle="height: 320px" />
                <Message v-if="$form.content?.invalid" severity="error" size="small" variant="simple">{{ $form.content.error?.message }}</Message>
            </div>
            <Button type="submit" severity="secondary" label="Submit" />
        </Form>
    </div>
</template>

<script>
import { zodResolver } from '@diatonicvue/forms/resolvers/zod';
import { z } from 'zod';

export default {
    data() {
        return {
            initialValues: {
                content: ''
            },
            resolver: zodResolver(
                z.object({
                    content: z.string().min(1, { message: 'Content is required.' })
                })
            )
        }
    },
    methods: {
        onFormSubmit({ valid }) {
            if (valid) {
                this.$toast.add({ severity: 'success', summary: 'Form is submitted.', life: 3000 });
            }
        }
    }
}
<\/script>

`,
  composition: `
<template>
    <div class="card">
        <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="onFormSubmit" class="flex flex-col gap-4">
            <div class="flex flex-col gap-1">
                <Editor name="content" editorStyle="height: 320px" />
                <Message v-if="$form.content?.invalid" severity="error" size="small" variant="simple">{{ $form.content.error?.message }}</Message>
            </div>
            <Button type="submit" severity="secondary" label="Submit" />
        </Form>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { zodResolver } from '@diatonicvue/forms/resolvers/zod';
import { useToast } from "diatonicvue/usetoast";
import { z } from 'zod';

const toast = useToast();
const initialValues = ref({
    content: ''
});
const resolver = ref(zodResolver(
    z.object({
        content: z.string().min(1, { message: 'Content is required.' })
    })
));

const onFormSubmit = ({ valid }) => {
    if (valid) {
        toast.add({ severity: 'success', summary: 'Form is submitted.', life: 3000 });
    }
};
<\/script>
        `,
})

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
  <DocSectionText v-bind="$attrs">
    <p>Editor integrates seamlessly with the <NuxtLink to="/forms">DiatonicVue Forms</NuxtLink> library.</p>
  </DocSectionText>
  <div class="card">
    <Form v-slot="$form" :resolver="resolver" :initial-values="initialValues" class="flex flex-col gap-4" @submit="onFormSubmit">
      <div class="flex flex-col gap-1">
        <Editor name="content" editor-style="height: 320px" />
        <Message v-if="$form.content?.invalid" severity="error" size="small" variant="simple">
          {{ $form.content.error?.message }}
        </Message>
      </div>
      <Button type="submit" severity="secondary" label="Submit" />
    </Form>
  </div>
  <DocSectionCode :code="code" :dependencies="{ zod: '4.6.7' }" />
</template>

<script setup lang="ts">
import { palette } from 'diatonicuix/themes'
import { useAppState } from '@/composables/useAppState'
import { useDesignerService } from '@/composables/useDesignerService'

const appState = useAppState()

const designerService = useDesignerService()

function onColorChange(event: Event, color: string) {
  appState.designer.theme.preset!.primitive[color] = palette((event.target as HTMLInputElement).value)
}
function onBlur() {
  designerService.refreshACTokens()
}
</script>

<template>
  <Fieldset legend="Colors" :toggleable="true">
    <template v-for="(value, key) of $appState.designer.theme.preset?.primitive" :key="key">
      <section v-if="key !== 'borderRadius'" class="flex justify-between items-center mb-4 gap-8">
        <div class="flex gap-2 items-center">
          <span class="text-sm capitalize block w-20">{{ key }}</span>
          <input
            :value="designerService.resolveColor($appState.designer.theme.preset?.primitive[key]['500'])"
            type="color"
            :disabled="$appState.designer.theme.origin !== 'web'"
            :class="{ 'cursor-not-allowed!': $appState.designer.theme.origin !== 'web' }"
            @input="onColorChange($event, key)"
            @blur="onBlur"
          >
        </div>
        <DesignColorPalette :value="$appState.designer.theme.preset?.primitive[key]" />
      </section>
    </template>
  </Fieldset>
</template>

<style scoped>
[type='color'] {
    border: 0 none;
    padding: 0;
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    width: 28px;
    height: 28px;
    background-color: transparent;
    border: none;
    cursor: pointer;
}

[type='color']::-webkit-color-swatch {
    border-radius: 4px;
    width: 24px;
    height: 24px;
    border: 0 none;
}
</style>

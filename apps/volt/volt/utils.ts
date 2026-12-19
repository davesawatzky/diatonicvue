import { twMerge } from 'tailwind-merge'
import { mergeProps } from 'vue'

interface PTProps extends Record<string, unknown> {
  class?: string | string[] | Record<string, boolean>
}

export function ptViewMerge(globalPTProps: PTProps = {}, selfPTProps: PTProps = {}, datasets: Record<string, unknown> = {}) {
  const { class: globalClass, ...globalRest } = globalPTProps
  const { class: selfClass, ...selfRest } = selfPTProps

  return mergeProps({
    class: twMerge(globalClass as string, selfClass as string),
  }, globalRest, selfRest, datasets)
}

import type { ZodTypeAny } from 'zod'

// provide/inject contracts for the dynamic-form demo components (string keys,
// mirroring the runtime topology — see DynamicForm/DynamicFormField provide).
export interface DynamicFormFieldContext {
  groupId?: string
  name?: string
}

export interface DynamicFormContext {
  addField: (name: string, schema: ZodTypeAny | undefined, defaultValue: unknown) => void
}

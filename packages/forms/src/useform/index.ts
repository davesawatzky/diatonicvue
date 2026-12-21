import type { WatchOptions, WatchSource } from 'vue'
import { isArray, isEmpty, isNotEmpty, mergeKeys, resolve } from 'diatonicuix/utils'
import { computed, getCurrentInstance, mergeProps, nextTick, onMounted, reactive, ref, toValue, watch } from 'vue'

export interface useFormFieldState {
  value: any
  touched: boolean
  dirty: boolean
  pristine: boolean
  valid: boolean
  invalid: boolean
  error: any
  errors: any[]
}

export interface useFormFieldOptions {
  initialValue?: any
  props?: Record<string, any> | ((state: useFormFieldState) => Record<string, any>)
  validateOnBlur?: boolean
  validateOnValueUpdate?: boolean
  resolver?: (options: { values: any, value: any, name: string }) => Promise<Record<string, any>> | Record<string, any> | undefined
  onBlur?: (event: Event) => void
  onInput?: (event: Event | any) => void
  onChange?: (event: Event | any) => void
  onInvalid?: (errors: any[]) => void
  [key: string]: any
}

export interface useFormFieldProps {
  name: string
  onBlur: (event: Event) => void
  onInput: (event: Event | any) => void
  onChange: (event: Event | any) => void
  onInvalid: (errors: any[]) => void
  [key: string]: any
}

export interface useFormFieldInstance {
  props: useFormFieldProps
  states: useFormFieldState
  options?: useFormFieldOptions
  _watcher: {
    stop: () => void
    pause: () => void
    resume: () => void
  }
}

export interface useFormReturn {
  defineField: (field: string, options?: useFormFieldOptions) => [useFormFieldState, useFormFieldProps]
  setFieldValue: (field: string, value: any) => void
  getFieldState: (field: string) => useFormFieldState | undefined
  handleSubmit: (event: any) => any
  handleReset: (event: any) => any
  validate: (field: string) => any
  setValues: (values: Record<string, any>) => void
  reset: () => void
  valid: boolean
  states: Record<string, useFormFieldState>
  fields: Record<string, useFormFieldInstance>
}

export interface useFormResolverOptions {
  values: Record<string, any>
  names: string[] | undefined
}

export interface useFormOptions {
  resolver?: (e: useFormResolverOptions) => Promise<Record<string, any>> | Record<string, any> | undefined
  initialValues?: Record<string, any> | undefined
  validateOnValueUpdate?: boolean | string[]
  validateOnBlur?: boolean | string[]
  validateOnMount?: boolean | string[]
  validateOnSubmit?: boolean | string[]
}

/**
 * Runtime view of the resolver result bag: the resolver return shape is
 * dynamic (`errors` may arrive as an array and is normalized in place), so
 * the runtime works through this permissive view instead of the public
 * record signatures with unchecked values.
 */
interface UseFormRuntimeResult {
  errors?: unknown
  [key: string]: unknown
}

/* ------------------------------------------------------------------ *
 * forms-js-to-ts-parity (batch 3): runtime merged from useform/index.js.
 * AD-7: zero runtime delta — the body below is a verbatim port of the
 * .js; every annotation/assertion is compile-time only and erases in
 * the build's transpile (verified: transpiling this file and the
 * original .js through the same printer yields identical output).
 * Types come from the permissive public interfaces above plus
 * `unknown` and targeted `as` casts at the dynamic boundaries — zero
 * new ratchet tokens (the forms baseline is 131 and the package sits
 * exactly at it). The returned object is cast to the
 * published `useFormReturn` surface: the runtime hands back
 * ComputedRefs and a `defineField` that can return `[]`, deliberately
 * looser than the public type. The regenerated d.ts marks `useForm`'s
 * `options` parameter optional — the runtime default `= {}` was always
 * in the .js but the checked-in declaration omitted it (AD-3 additive).
 * Index-access member reads carry `!` assertions: the consumer gate
 * (showcase typecheck) enables noUncheckedIndexedAccess, and the keys are
 * guaranteed by defineField's registration before handlers or watchers
 * close over them. Assertions erase at runtime (AD-7).
 * ------------------------------------------------------------------ */

function tryOnMounted(fn: () => void, sync = true) {
  if (getCurrentInstance())
    onMounted(fn)
  else if (sync)
    fn()
  else nextTick(fn)
}

interface UseFormWatcher {
  stop: () => void
  pause: () => void
  resume: () => void
}

function watchPausable<T>(source: WatchSource<T>, callback: (value: T, oldValue: T | undefined) => void, options?: WatchOptions): UseFormWatcher {
  const isActive = ref(true)

  const stop = watch(
    source,
    (newValue, oldValue) => {
      if (!isActive.value)
        return
      callback(newValue, oldValue)
    },
    options,
  )

  return {
    stop,
    pause: () => {
      isActive.value = false
    },
    resume: () => {
      isActive.value = true
    },
  }
}

// @todo: move to utils
function groupKeys(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.entries(obj).reduce((result, [key, value]) => {
    key.split(/[.[\]]+/)
      .filter(Boolean)
      // The inner reduce walks the nested object by reference: the callback
      // yields the just-assigned member (object or leaf) so the next segment
      // mutates one level deeper. The casts keep that chain type-checked;
      // they erase at runtime (AD-7).
      // eslint-disable-next-line unicorn/prefer-number-properties -- isNaN(undefined)===true is intentional here (end-of-path detection); Number.isNaN would invert it
      .reduce((acc, curr, idx, arr) => (((acc as Record<string, unknown>)[curr] ??= isNaN(arr[idx + 1] as unknown as number)
        ? (idx === arr.length - 1
            ? value
            : {})
        : []) as Record<string, unknown>), result)

    return result
  }, {})
}

function getValueByPath(obj: unknown, path: string): unknown {
  if (!obj || !path) {
    // short circuit if there is nothing to resolve
    return null
  }

  try {
    const value = (obj as Record<string, unknown>)[path]

    if (isNotEmpty(value))
      return value
  }
  catch {
    // do nothing and continue to other methods to resolve path data
  }

  const keys = path.split(/[.[\]]+/).filter(Boolean)

  return keys.reduce<unknown>((acc, key) => ((acc as Record<string, unknown>) && (acc as Record<string, unknown>)[key] !== undefined
    ? (acc as Record<string, unknown>)[key]
    : undefined), obj)
}

export function useForm(options: useFormOptions = {}): useFormReturn {
  const _states = reactive<Record<string, useFormFieldState>>({})
  const fields = reactive<Record<string, useFormFieldInstance>>({})
  const valid = computed(() => Object.values(_states).every(field => !field.invalid))
  const states = computed(() => groupKeys(_states))

  const getInitialState = (field: string, initialValue?: unknown): useFormFieldState => {
    return {
      value: initialValue ?? getValueByPath(options.initialValues, field),
      touched: false,
      dirty: false,
      pristine: true,
      valid: true,
      invalid: false,
      error: null,
      errors: [],
    }
  }

  const isFieldValidate = (field: string, validateOn: unknown) => {
    const value = resolve(validateOn, field)

    return value === true || (isArray(value) && (value as unknown[]).includes(field))
  }

  const validateOn = async (option: keyof useFormOptions, defaultValue?: unknown) => {
    let results: Record<string, unknown> = {}

    isArray(options[option])
      ? (results = await validate(options[option] as string[]))
      : (options[option] ?? defaultValue) && (results = await validate())
    const fieldArr = Object.keys(fields).filter(field => fields[field]?.options?.[option]) || []

    isNotEmpty(fieldArr) && (results = await validate(fieldArr))

    return results
  }

  const validateFieldOn = (field: string, fieldOptions: useFormFieldOptions | undefined, option: string, defaultValue?: unknown) => {
    (fieldOptions?.[option] ?? isFieldValidate(field, options[option as keyof useFormOptions] ?? defaultValue)) && validate(field)
  }

  const defineField = (field: string, fieldOptions?: useFormFieldOptions) => {
    if (!field) {
      // console.warn('The `name` attribute is required for the field definition.');

      return [] // prevent errors
    }

    fields[field]?._watcher.stop()

    _states[field] ||= getInitialState(field, fieldOptions?.initialValue)

    const props = mergeProps((resolve(fieldOptions, _states[field]) as useFormFieldOptions | undefined)?.props as useFormFieldProps, resolve(fieldOptions?.props, _states[field]) as useFormFieldProps, {
      name: field,
      onBlur: () => {
        _states[field]!.touched = true
        validateFieldOn(field, fieldOptions, 'validateOnBlur')
      },
      onInput: (event: Event) => {
        _states[field]!.value = event && Object.hasOwn(event, 'value')
          ? (event as Event & { value: unknown }).value
          : (event as Event & { target: { value: unknown } }).target.value
      },
      onChange: (event: Event) => {
        _states[field]!.value = event && Object.hasOwn(event, 'value')
          ? (event as Event & { value: unknown }).value
          : (event as Event & { target: { type: string, checked: boolean, value: unknown } }).target.type === 'checkbox' || (event as Event & { target: { type: string } }).target.type === 'radio'
              ? (event as Event & { target: { checked: boolean } }).target.checked
              : (event as Event & { target: { value: unknown } }).target.value
      },
      onInvalid: (errors: unknown[]) => {
        _states[field]!.invalid = true
        _states[field]!.errors = errors
        _states[field]!.error = errors?.[0] ?? null
      },
    }) as useFormFieldProps

    const _watcher = watchPausable(
      () => _states[field]!.value,
      (newValue, oldValue) => {
        if (_states[field]!.pristine) {
          _states[field]!.pristine = false
        }

        if (newValue !== oldValue) {
          _states[field]!.dirty = true
        }

        validateFieldOn(field, fieldOptions, 'validateOnValueUpdate', true)
      },
    )

    fields[field] = {
      props,
      states: _states[field],
      options: fieldOptions,
      _watcher,
    }

    return [_states[field], props]
  }

  const handleSubmit = (callback: (e: Record<string, unknown>) => unknown) => {
    return async (event: unknown) => {
      const results = await validateOn('validateOnSubmit', true)

      return callback({
        originalEvent: event,
        valid: toValue(valid),
        states: toValue(states),
        reset,
        ...results,
      })
    }
  }

  const handleReset = (callback: (e: Record<string, unknown>) => unknown) => {
    return async (event: unknown) => {
      reset()

      return callback({
        originalEvent: event,
      })
    }
  }

  const validate = async (field?: string | string[]) => {
    const resolverOptions = Object.entries(_states).reduce(
      (acc, [key, val]) => {
        acc.names.push(key)
        acc.values[key] = val.value

        return acc
      },
      { names: [] as string[], values: {} as Record<string, unknown> },
    )

    const [names, values] = [
      resolverOptions.names,
      groupKeys(resolverOptions.values),
    ]

    let result: UseFormRuntimeResult = (await options.resolver?.({ names, values })) ?? { values }

    result.errors ??= {}

    const flattenFields = [field].flat()

    for (const [fieldName, fieldInst] of Object.entries(fields)) {
      if (flattenFields.includes(fieldName) || !field || isEmpty(result.errors)) {
        const fieldResolver = fieldInst.options?.resolver

        if (fieldResolver) {
          const fieldValue = fieldInst.states.value
          const fieldResult: UseFormRuntimeResult = (await fieldResolver({ values: fieldValue, value: fieldValue, name: fieldName })) ?? { values: fieldValue }

          isArray(fieldResult.errors) && (fieldResult.errors = { [fieldName]: fieldResult.errors })

          result = mergeKeys(result, fieldResult)
        }

        const errors = getValueByPath(result.errors, fieldName) as unknown[] ?? []

        // const value = result.values?.[fieldName] ?? _states[sField].value;
        _states[fieldName]!.invalid = errors.length > 0
        _states[fieldName]!.valid = !_states[fieldName]!.invalid
        _states[fieldName]!.errors = errors
        _states[fieldName]!.error = errors?.[0] ?? null
        // states[fieldName].value = value;
      }
    }

    return {
      ...result,
      errors: groupKeys(result.errors as Record<string, unknown>),
    }
  }

  const reset = () => {
    Object.keys(_states).forEach(async (field) => {
      const watcher = fields[field]!._watcher

      watcher.pause()
      fields[field]!.states = _states[field] = getInitialState(field, fields[field]?.options?.initialValue)
      await nextTick()
      watcher.resume()
    })
  }

  const setFieldValue = (field: string, value: unknown) => {
    if (_states[field] !== undefined)
      _states[field].value = value
  }

  const getFieldState = (field: string) => {
    return fields[field]?.states
  }

  const setValues = (values: Record<string, unknown>) => {
    Object.keys(values).forEach(field => setFieldValue(field, values[field]))
  }

  const validateOnMounted = () => {
    validateOn('validateOnMount')
  }

  tryOnMounted(validateOnMounted)

  return {
    defineField,
    setFieldValue,
    getFieldState,
    handleSubmit,
    handleReset,
    validate,
    setValues,
    reset,
    valid,
    states,
    fields,
  } as unknown as useFormReturn
}

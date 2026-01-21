import { inject, reactive, ref, toRef } from 'vue'
import type { InjectionKey, Plugin, Ref } from 'vue'

export interface VueroContext extends Record<string, any> {}

const injectionKey = Symbol('vuero-context') as InjectionKey<VueroContext>

export function useVueroContext<T>(
  key: string,
  defaultValue?: () => T,
): Ref<T | null> {
  const context = inject(injectionKey)

  if (!context) {
    if (import.meta.env.DEV) {
      console.warn(
        `useVueroContext("${key}") called without vuero context provider. Falling back to local ref.`,
      )
    }
    const fallback = ref<T | null>(defaultValue ? defaultValue() : null) as Ref<T | null>
    return fallback
  }

  const state = toRef(context, key)

  if (state.value === undefined) {
    const val = defaultValue?.()
    state.value = val
  }

  return state
}

export function createVueroContext(
  context = {} as VueroContext,
): Plugin {
  return {
    install(app) {
      app.provide(injectionKey, reactive(context))
    },
  }
}

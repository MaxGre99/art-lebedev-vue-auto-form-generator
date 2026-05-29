<template>
  <div class="relative">
    <select
      :id="id"
      :value="modelValue"
      class="w-full appearance-none bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm cursor-pointer focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/30 transition-colors duration-150"
      :class="[
        hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : '',
        modelValue ? 'text-zinc-100' : 'text-zinc-500',
      ]"
      @change="onChange"
      @blur="$emit('blur')"
    >
      <option value="" disabled>Выберите...</option>
      <option
        v-for="opt in normalizedOptions"
        :key="opt.value"
        :value="opt.value"
        class="text-zinc-100 bg-zinc-800"
      >
        {{ opt.label }}
      </option>
    </select>

    <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">
      <ChevronDown :size="15" :stroke-width="2.5" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { computed } from 'vue'

import type { SelectOption } from '@/types/form'

interface Props {
  id: string
  modelValue?: string
  options?: Array<string | SelectOption>
  hasError?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  options: () => [],
  hasError: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: []
}>()

const normalizedOptions = computed<SelectOption[]>(() =>
  props.options.map((o) =>
    typeof o === 'object'
      ? o
      : {
          value: o,
          label: o,
        },
  ),
)

const onChange = (event: Event) => {
  const target = event.target as HTMLSelectElement

  emit('update:modelValue', target.value)
}
</script>

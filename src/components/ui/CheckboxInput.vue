<template>
  <label :for="id" class="flex items-center gap-3 cursor-pointer group select-none">
    <input
      :id="id"
      type="checkbox"
      :checked="modelValue"
      class="sr-only"
      @change="onChange"
      @blur="$emit('blur')"
    />

    <!-- Кастомный чекбокс -->
    <span
      class="shrink-0 w-5 h-5 rounded border transition-all duration-150 flex items-center justify-center"
      :class="
        modelValue
          ? 'bg-yellow-400 border-yellow-400'
          : hasError
            ? 'border-red-500 bg-zinc-900'
            : 'border-zinc-600 bg-zinc-900 group-hover:border-zinc-400'
      "
    >
      <Check v-if="modelValue" :size="11" :stroke-width="3" color="black" />
    </span>

    <span class="text-sm" :class="hasError ? 'text-red-400' : 'text-zinc-300'">
      {{ label }}
    </span>
  </label>
</template>

<script setup lang="ts">
import { Check } from '@lucide/vue'

interface Props {
  id: string
  modelValue?: boolean
  label?: string
  hasError?: boolean
}

withDefaults(defineProps<Props>(), {
  modelValue: false,
  label: '',
  hasError: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  blur: []
}>()

const onChange = (event: Event) => {
  const target = event.target as HTMLInputElement

  emit('update:modelValue', target.checked)
}
</script>

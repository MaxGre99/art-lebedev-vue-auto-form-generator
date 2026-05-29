<template>
  <div class="relative">
    <input
      :id="id"
      :type="currentType"
      :value="modelValue"
      :placeholder="placeholder"
      :minlength="minLength"
      :maxlength="maxLength"
      :pattern="pattern"
      class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 pr-10 text-zinc-100 placeholder:text-zinc-500 text-sm focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/30 transition-colors duration-150"
      :class="hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''"
      @input="onInput"
      @blur="onBlur"
    />

    <button
      v-if="type === 'password'"
      type="button"
      tabindex="-1"
      class="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 transition-colors duration-150"
      @click="showPassword = !showPassword"
    >
      <EyeOff v-if="showPassword" :size="16" :stroke-width="2" />
      <Eye v-else :size="16" :stroke-width="2" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import { computed, ref } from 'vue'

type InputType = 'text' | 'email' | 'password'

interface Props {
  id: string
  type?: InputType
  modelValue?: string
  placeholder?: string
  minLength?: number
  maxLength?: number
  pattern?: string
  hasError?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  modelValue: '',
  placeholder: '',
  hasError: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [value: string]
}>()

const showPassword = ref(false)

const currentType = computed<InputType>(() => {
  if (props.type === 'password' && showPassword.value) {
    return 'text'
  }

  return props.type
})

const onInput = (event: Event) => {
  const target = event.target as HTMLInputElement

  emit('update:modelValue', target.value)
}

const onBlur = (event: Event) => {
  const target = event.target as HTMLInputElement

  emit('blur', target.value)
}
</script>

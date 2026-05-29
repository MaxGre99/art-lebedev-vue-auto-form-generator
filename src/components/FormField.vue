<!-- FormField -- обёртка одного поля: лейбл + слот для инпута + сообщение об ошибке -->

<template>
  <div class="flex flex-col gap-2">
    <!-- Лейбл (прячем для чекбокса -- там лейбл встроен в компонент) -->
    <label
      v-if="field.type !== 'checkbox'"
      :for="field.model"
      class="flex items-center gap-1 font-mono text-[11px] tracking-widest uppercase text-zinc-300"
    >
      {{ field.label }}
      <span v-if="field.required" class="text-yellow-400 text-sm leading-none">*</span>
    </label>

    <!-- Слот -- сюда прилетит нужный инпут из FormGenerator -->
    <slot />

    <!-- Ошибка -->
    <Transition
      enter-active-class="transition duration-150"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-100"
      leave-to-class="opacity-0"
    >
      <p v-if="error" class="flex items-center gap-1.5 font-mono text-[12px] text-red-400">
        <AlertCircle :size="12" :stroke-width="2.5" class="shrink-0" />
        {{ error }}
      </p>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle } from '@lucide/vue'

defineProps({
  field: { type: Object, required: true },
  error: { type: String, default: '' },
})
</script>

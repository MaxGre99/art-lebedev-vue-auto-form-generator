<!-- FormGenerator: принимает JSON-схему, строит форму из переиспользуемых компонентов. -->

<template>
  <form @submit.prevent="handleSubmit" novalidate class="flex flex-col gap-6">
    <FormField
      v-for="field in schema.fields"
      :key="field.model"
      :field="field"
      :error="errors[field.model]"
    >
      <!-- text / email / password -->
      <TextInput
        v-if="isTextField(field)"
        :id="field.model"
        :type="field.type"
        :modelValue="getStringValue(modelValue[field.model])"
        :placeholder="field.placeholder"
        :minLength="field.minLength"
        :maxLength="field.maxLength"
        :pattern="field.pattern"
        :hasError="!!errors[field.model]"
        @update:modelValue="onInput(field, $event)"
        @blur="validateField(field)"
      />

      <!-- select -->
      <SelectInput
        v-else-if="isSelectField(field)"
        :id="field.model"
        :modelValue="getStringValue(modelValue[field.model])"
        :options="field.options"
        :hasError="!!errors[field.model]"
        @update:modelValue="onInput(field, $event)"
        @blur="validateField(field)"
      />

      <!-- checkbox -->
      <CheckboxInput
        v-else-if="isCheckboxField(field)"
        :id="field.model"
        :modelValue="getBooleanValue(modelValue[field.model])"
        :label="field.label"
        :hasError="!!errors[field.model]"
        @update:modelValue="onInput(field, $event)"
        @blur="validateField(field)"
      />
    </FormField>

    <!-- Сабмит -->
    <div class="pt-2 flex items-center gap-4">
      <button
        type="submit"
        class="flex items-center gap-2.5 bg-yellow-400 hover:bg-yellow-300 text-black font-mono text-xs font-semibold tracking-widest uppercase px-6 py-3.5 rounded-lg transition-all duration-150 hover:shadow-lg hover:shadow-yellow-400/20 active:scale-[0.98]"
      >
        Отправить
        <MoveRight :size="12" :stroke-width="2.5" class="shrink-0" />
      </button>

      <!-- Успех -->
      <Transition
        enter-active-class="transition duration-300"
        enter-from-class="opacity-0 translate-x-2"
        leave-active-class="transition duration-200"
        leave-to-class="opacity-0"
      >
        <span v-if="submitted" class="flex items-center gap-2 text-emerald-400 font-mono text-xs">
          <Check :size="12" :stroke-width="2.5" class="shrink-0" />
          Отправлено!
        </span>
      </Transition>
    </div>
  </form>
</template>

<script setup lang="ts">
import { Check, MoveRight } from '@lucide/vue'
import { reactive, ref, watch } from 'vue'

import type { FieldSchema, FormData, FormErrors, FormSchema, FormValue } from '@/types/form'
import { isCheckboxField, isSelectField, isTextField } from '@/types/form'

import FormField from './FormField.vue'
import CheckboxInput from './ui/CheckboxInput.vue'
import SelectInput from './ui/SelectInput.vue'
import TextInput from './ui/TextInput.vue'

interface Props {
  schema: FormSchema
  modelValue: FormData
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: FormData]
  submit: [value: FormData]
}>()

const errors = reactive<FormErrors>({})

const submitted = ref(false)

watch(
  () => props.schema,
  () => {
    Object.keys(errors).forEach((key) => {
      delete errors[key]
    })
  },
)

const getStringValue = (value: FormValue | undefined): string => {
  return typeof value === 'string' ? value : ''
}

const getBooleanValue = (value: FormValue | undefined): boolean => {
  return typeof value === 'boolean' ? value : false
}

const isEmail = (value: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

const validateField = (field: FieldSchema, overrideValue?: FormValue): boolean => {
  const val = overrideValue !== undefined ? overrideValue : props.modelValue[field.model]

  let msg = ''

  if (field.type === 'checkbox') {
    if (field.required && !val) {
      msg = 'Необходимо подтвердить'
    }
  } else {
    const str = val == null ? '' : String(val)

    // 1. required
    if (field.required && !str.trim()) {
      msg = 'Обязательное поле'

      // 2. pattern -- ПЕРВЫЙ приоритет валидации формата
    } else if ('pattern' in field && field.pattern && str && !new RegExp(field.pattern).test(str)) {
      msg = field.patternMessage ?? 'Неверный формат'

      // 3. email (идёт после pattern)
    } else if (field.type === 'email') {
      if (str && !isEmail(str)) {
        msg = 'Некорректный email'
      }

      // 4. minLength
    } else if ('minLength' in field && field.minLength && str.length < field.minLength) {
      msg = `Минимум ${field.minLength} символов`

      // 5. maxLength
    } else if ('maxLength' in field && field.maxLength && str.length > field.maxLength) {
      msg = `Максимум ${field.maxLength} символов`
    }
  }

  errors[field.model] = msg

  return !msg
}

const validateAll = (): boolean => {
  return props.schema.fields.every((field) => validateField(field))
}

const onInput = (field: FieldSchema, value: FormValue): void => {
  emit('update:modelValue', {
    ...props.modelValue,
    [field.model]: value,
  })

  if (field.type === 'checkbox' || errors[field.model]) {
    validateField(field, value)
  }
}

const handleSubmit = (): void => {
  if (!validateAll()) {
    return
  }

  emit('submit', { ...props.modelValue })

  submitted.value = true

  setTimeout(() => {
    submitted.value = false
  }, 3000)
}
</script>

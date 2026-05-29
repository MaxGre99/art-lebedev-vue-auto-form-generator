<template>
  <div class="min-h-screen bg-zinc-950 px-6 py-16">
    <!-- Header -->
    <header class="max-w-5xl mx-auto mb-10">
      <p class="font-mono text-[11px] tracking-widest uppercase text-zinc-300 mb-3">
        Vue 3 · Tailwind v4 · Composition API
      </p>
      <h1 class="font-mono text-5xl font-semibold text-white tracking-tight">
        AutoForm<span class="text-yellow-400">.</span>
      </h1>
      <p class="mt-3 text-zinc-300 font-light">
        Вставьте JSON-схему — форма сгенерируется автоматически
      </p>
    </header>

    <main class="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
      <!-- Левая колонка: редактор схемы -->
      <section class="flex flex-col gap-3">
        <p class="font-mono text-[11px] tracking-widest uppercase text-zinc-300">JSON схема</p>

        <textarea
          v-model="rawSchema"
          spellcheck="false"
          class="w-full h-96 bg-zinc-900 border rounded-xl px-4 py-4 font-mono text-sm text-zinc-300 leading-relaxed resize-none focus:outline-none focus:ring-1 transition-colors duration-150"
          :class="
            parseError
              ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20'
              : 'border-zinc-700 focus:border-yellow-400 focus:ring-yellow-400/20'
          "
          placeholder='{ "fields": [ ... ] }'
        />

        <!-- Ошибка парсинга JSON -->
        <p v-if="parseError" class="flex items-start gap-2 font-mono text-xs text-red-400">
          <AlertCircle :size="12" :stroke-width="2.5" class="shrink-0" />
          {{ parseError }}
        </p>

        <!-- Быстрые пресеты -->
        <div class="flex flex-wrap gap-2 pt-1">
          <p class="w-full font-mono text-[11px] tracking-widest uppercase text-zinc-300">
            Пресеты:
          </p>
          <button
            v-for="preset in presets"
            :key="preset.name"
            class="px-3 py-1.5 rounded-md border border-zinc-700 bg-zinc-900 hover:border-zinc-500 font-mono text-[12px] text-zinc-300 hover:text-zinc-200 transition-colors"
            @click="rawSchema = preset.schema"
          >
            {{ preset.name }}
          </button>
        </div>
      </section>

      <!-- Правая колонка: сгенерированная форма + данные -->
      <section class="flex flex-col gap-8">
        <!-- Форма -->
        <div>
          <p class="font-mono text-[11px] tracking-widest uppercase text-zinc-300 mb-5">
            Сгенерированная форма
          </p>

          <div v-if="parsedSchema && !parseError">
            <FormGenerator :schema="parsedSchema" v-model="formData" @submit="onSubmit" />
          </div>

          <div
            v-else
            class="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-zinc-600 font-mono text-sm"
          >
            {{ parseError ? 'Исправьте JSON чтобы увидеть форму' : 'Введите схему слева...' }}
          </div>
        </div>

        <!-- Живые данные -->
        <div v-if="parsedSchema && !parseError">
          <p class="font-mono text-[11px] tracking-widest uppercase text-zinc-300 mb-3">
            Данные формы (live)
          </p>
          <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-5 overflow-auto">
            <pre class="font-mono text-sm text-zinc-300 leading-relaxed">{{ prettyData }}</pre>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle } from '@lucide/vue'
import { computed, ref, watch } from 'vue'

import type { FormData, FormSchema, Preset } from '@/types/form'

import FormGenerator from './components/FormGenerator.vue'

// Пресеты схем
const presets: Preset[] = [
  {
    name: 'Регистрация',
    schema: JSON.stringify(
      {
        fields: [
          {
            type: 'text',
            label: 'Имя',
            model: 'name',
            required: true,
            placeholder: 'Иван Иванов',
          },
          {
            type: 'email',
            label: 'Email',
            model: 'email',
            required: true,
            placeholder: 'ivan@example.com',
          },
          {
            type: 'password',
            label: 'Пароль',
            model: 'password',
            required: true,
            minLength: 6,
          },
          {
            type: 'select',
            label: 'Роль',
            model: 'role',
            required: true,
            options: ['Админ', 'Пользователь', 'Модератор'],
          },
          {
            type: 'checkbox',
            label: 'Согласен с условиями',
            model: 'terms',
            required: true,
          },
        ],
      },
      null,
      2,
    ),
  },
  {
    name: 'Обратная связь',
    schema: JSON.stringify(
      {
        fields: [
          { type: 'text', label: 'Имя', model: 'name', required: true },
          { type: 'email', label: 'Email', model: 'email', required: true },
          {
            type: 'text',
            label: 'Тема',
            model: 'subject',
            required: true,
            placeholder: 'О чём хотите написать?',
          },
          {
            type: 'select',
            label: 'Приоритет',
            model: 'priority',
            required: true,
            options: ['Низкий', 'Средний', 'Высокий'],
          },
        ],
      },
      null,
      2,
    ),
  },
  {
    name: 'Вход',
    schema: JSON.stringify(
      {
        fields: [
          { type: 'email', label: 'Email', model: 'email', required: true },
          {
            type: 'password',
            label: 'Пароль',
            model: 'password',
            required: true,
            minLength: 6,
          },
          { type: 'checkbox', label: 'Запомнить меня', model: 'remember' },
        ],
      },
      null,
      2,
    ),
  },
]

// Сост-е

// Сырой текст в textarea -- начинаем с пресета "Регистрация"
const rawSchema = ref(presets[0]?.schema ?? '')
const parseError = ref('')
const parsedSchema = ref<FormSchema | null>(null)

const formData = ref<FormData>({})

// Парсинг JSON при каждом изменении textarea
watch(
  rawSchema,
  (val) => {
    try {
      const parsed = JSON.parse(val)

      if (typeof parsed !== 'object' || parsed === null || !Array.isArray(parsed.fields)) {
        parseError.value = 'Объект должен содержать поле "fields" (массив)'

        return
      }

      const schema: FormSchema = parsed

      if (!Array.isArray(schema?.fields)) {
        parseError.value = 'Объект должен содержать поле "fields" (массив)'
        return
      }

      parseError.value = ''

      // Пересобираем formData под новую схему, сохраняя существующие значения
      const newData: FormData = {}
      for (const field of schema.fields) {
        newData[field.model] =
          formData.value[field.model] ?? (field.type === 'checkbox' ? false : '')
      }
      formData.value = newData
      parsedSchema.value = schema
    } catch (e) {
      const error = e as Error

      parseError.value = `JSON: ${error.message}`
    }
  },
  { immediate: true },
)

// Прочее
const prettyData = computed(() => JSON.stringify(formData.value, null, 2))

const onSubmit = (data: FormData): void => {
  console.log('[AutoForm] submitted:', data)
}
</script>

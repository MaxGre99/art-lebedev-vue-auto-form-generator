# Vue AutoForm

Интерактивный генератор форм по JSON-схеме. Вставляешь схему --> форма строится автоматически.

## Запуск

```bash
npm install
npm run dev   # http://localhost:5173
npm run build # production сборка
```

## Структура компонентов

```
src/
├── style.css                    @import "tailwindcss"
├── App.vue                      playground: редактор схемы + форма
└── components/
    ├── FormGenerator.vue        читает схему, управляет валидацией
    ├── FormField.vue            обёртка: лейбл + слот + ошибка
    └── ui/
        ├── TextInput.vue        text / email / password
        ├── SelectInput.vue      select
        └── CheckboxInput.vue    checkbox
├── types/
    ├── form.ts                  типы форм
```

## Использование компонента

```vue
<FormGenerator :schema="formSchema" v-model="formData" @submit="onSubmit" />
```

```js
const formSchema = {
  fields: [
    { type: 'text', label: 'Имя', model: 'name', required: true },
    { type: 'email', label: 'Email', model: 'email', required: true },
    {
      type: 'password',
      label: 'Пароль',
      model: 'pass',
      required: true,
      minLength: 6,
    },
    {
      type: 'select',
      label: 'Роль',
      model: 'role',
      required: true,
      options: ['Админ', 'Пользователь'],
    },
    { type: 'checkbox', label: 'Согласен', model: 'terms', required: true },
  ],
}

const formData = ref({})
```

## Параметры поля (schema.fields[n])

| Параметр         | Тип                                       | Описание                                                      |
| ---------------- | ----------------------------------------- | ------------------------------------------------------------- |
| `type`           | `text\|email\|password\|select\|checkbox` | Тип поля (email — включает встроенную проверку email формата) |
| `label`          | `string`                                  | Текст метки                                                   |
| `model`          | `string`                                  | Ключ в объекте `v-model`                                      |
| `required`       | `boolean`                                 | Поле обязательно                                              |
| `placeholder`    | `string`                                  | Плейсхолдер                                                   |
| `minLength`      | `number`                                  | Минимальная длина                                             |
| `maxLength`      | `number`                                  | Максимальная длина                                            |
| `pattern`        | `string`                                  | Регулярное выражение (строка, компилируется в RegExp)         |
| `patternMessage` | `string`                                  | Текст ошибки для `pattern`                                    |
| `options`        | `string[]` или `{value, label}[]`         | Варианты для `select`                                         |

## Приоритет валидации

1. required
2. pattern
3. type-specific (email)
4. minLength
5. maxLength

!! Если указан pattern, он имеет приоритет над email-валидацией. !!

## Props / Events

| Prop         | Тип      | Описание               |
| ------------ | -------- | ---------------------- |
| `schema`     | `Object` | JSON-схема формы       |
| `modelValue` | `Object` | Данные формы (v-model) |

| Event               | Payload  | Описание                      |
| ------------------- | -------- | ----------------------------- |
| `update:modelValue` | `Object` | Реактивное обновление данных  |
| `submit`            | `Object` | Данные при успешной валидации |

## Стек

- [Vue 3](https://vuejs.org/) + Composition API (`<script setup>`)
- [Tailwind CSS v4](https://tailwindcss.com/) (без конфига — только `@import "tailwindcss"`)
- [Vite 5](https://vitejs.dev/)
- [@lucide/vue](https://github.com/lucide-icons/lucide) — иконки

export type FieldType = 'text' | 'email' | 'password' | 'select' | 'checkbox'

export interface BaseField {
  type: FieldType
  label: string
  model: string
  required?: boolean
}

export interface TextField extends BaseField {
  type: 'text' | 'email' | 'password'
  placeholder?: string
  minLength?: number
  maxLength?: number
  pattern?: string
  patternMessage?: string
}

export interface SelectOption {
  value: string
  label: string
}

export interface SelectField extends BaseField {
  type: 'select'
  options: Array<string | SelectOption>
}

export interface CheckboxField extends BaseField {
  type: 'checkbox'
}

export type FieldSchema = TextField | SelectField | CheckboxField

export interface FormSchema {
  fields: FieldSchema[]
}

export type FormValue = string | boolean

export type FormData = Record<string, FormValue>

export type FormErrors = Record<string, string>

export interface Preset {
  name: string
  schema: string
}

export const isTextField = (field: FieldSchema): field is TextField => {
  return field.type === 'text' || field.type === 'email' || field.type === 'password'
}

export const isSelectField = (field: FieldSchema): field is SelectField => {
  return field.type === 'select'
}

export const isCheckboxField = (field: FieldSchema): field is CheckboxField => {
  return field.type === 'checkbox'
}

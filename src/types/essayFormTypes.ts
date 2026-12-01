export type EssayFormField = {
  id: string
  label: string
  context: string
  privateField: boolean
  options?: string[]
  multiple?: boolean
}

export type EssayFormRepeatTable = { id: string; headers: string[]; context: string }
export type EssayFormCell = string | { fieldId: string }
export type EssayFormBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'fields'; ids: string[] }
  | { kind: 'table'; rows: EssayFormCell[][]; hasHeader: boolean }
  | { kind: 'repeat'; id: string }
  | { kind: 'choices'; headers: string[]; ids: string[] }
  | { kind: 'care'; labels: string[] }

export type EssayFormTemplate = {
  sourceLabel: string
  title: string
  fields: EssayFormField[]
  repeatTables: EssayFormRepeatTable[]
  blocks: EssayFormBlock[]
}

export type EssayPreparedCarePlan = {
  title: string
  diagnosis: string
  goal: string
  plannedInterventions: string
  completedInterventions: string
  evaluation: string
}

export type EssayDiagnosisRange = { min: number; max: number }

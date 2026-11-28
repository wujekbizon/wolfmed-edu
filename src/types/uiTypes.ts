export type SelectOption = {
  value: string
  label: string
}

export type DropdownSelectProps = {
  id?: string
  options: SelectOption[]
  value: string | null
  onSelect: (value: string) => void
  placeholder?: string
  ariaLabel: string
  name?: string
  disabled?: boolean
  className?: string
}

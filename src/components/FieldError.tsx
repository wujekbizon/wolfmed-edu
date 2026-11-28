import { FormState } from '@/types/actionTypes'

type FieldErrorProps = {
  formState: FormState
  name: string
  collapseEmpty?: boolean
}

const FieldError = ({ formState, name, collapseEmpty }: FieldErrorProps) => {
  const message = formState.status === 'ERROR'
    ? formState.fieldErrors[name]?.[0]
    : undefined

  if (!message && collapseEmpty) return null
  return (
    <div className={`${message ? 'bg-black/5' : ''} flex min-h-5 w-full items-center bg-transparent`}>
      <p className="text-xs text-red-500">{message}</p>
    </div>
  )
}

export default FieldError

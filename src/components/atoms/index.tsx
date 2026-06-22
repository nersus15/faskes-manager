import type { ReactNode } from 'react'

interface StatusBadgeProps {
  status?: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const badgeClass = status === 'active' 
    ? 'bg-success' 
    : status === 'inactive' 
    ? 'bg-secondary' 
    : status === 'entered-in-error' 
    ? 'bg-warning' 
    : 'bg-light text-dark'
  
  return (
    <span className={`badge ${badgeClass}`}>
      {status || '-'}
    </span>
  )
}

interface ActionButtonProps {
  onClick: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'outline-primary' | 'outline-danger'
  size?: 'sm' | 'md'
  disabled?: boolean
  children: ReactNode
  type?: 'button' | 'submit'
}

export function ActionButton({ 
  onClick, 
  variant = 'primary', 
  size, 
  disabled, 
  children, 
  type = 'button' 
}: ActionButtonProps) {
  const btnClass = size === 'sm' ? `btn btn-sm btn-${variant}` : `btn btn-${variant}`
  return (
    <button type={type} className={btnClass} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

interface FormInputProps {
  label: string
  type?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  disabled?: boolean
}

export function FormInput({ label, type = 'text', value, onChange, placeholder, required, disabled }: FormInputProps) {
  return (
    <>
      <label className="form-label">{label}{required && ' *'}</label>
      <input
        type={type}
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
      />
    </>
  )
}

interface FormSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  required?: boolean
}

export function FormSelect({ label, value, onChange, options, required }: FormSelectProps) {
  return (
    <>
      <label className="form-label">{label}{required && ' *'}</label>
      <select
        className="form-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </>
  )
}
export type FieldProps = Readonly<{
  label: string
  value: string
  onChange: (next: string) => void
  type?: 'text' | 'email' | 'password'
  placeholder?: string
  autoComplete?: string
}>

export function Field(props: FieldProps) {
  const {
    label,
    value,
    onChange,
    type = 'text',
    placeholder,
    autoComplete,
  } = props

  return (
    <label className="field">
      <span className="label">{label}</span>
      <input
        className="input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </label>
  )
}

import type { ReactNode } from 'react'

export type ButtonProps = Readonly<{
  children: ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}>

export function Button(props: ButtonProps) {
  const { children, onClick, type = 'button', variant = 'primary', disabled } =
    props

  return (
    <button
      type={type}
      className={`btn ${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

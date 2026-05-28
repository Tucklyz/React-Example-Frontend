import type { ReactNode } from 'react'

export type AlertProps = Readonly<{
  kind: 'error' | 'success'
  title: string
  detail?: string
}>

export function Alert(props: AlertProps) {
  const { kind, title, detail } = props

  const content: ReactNode = (
    <>
      <div className="alert-title">{title}</div>
      {detail ? <div className="alert-detail">{detail}</div> : null}
    </>
  )

  if (kind === 'success') {
    return <output className={`alert ${kind}`}>{content}</output>
  }

  return (
    <div className={`alert ${kind}`} role="alert">
      {content}
    </div>
  )
}

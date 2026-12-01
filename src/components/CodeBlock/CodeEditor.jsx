import { useRef } from 'react'
import { CodeLines } from './CodeBlock'
import './CodeEditor.css'

/*
 * Editor de código con resaltado real, sin depender de CDNs ni de CodeMirror.
 * Superpone un <textarea> transparente sobre el mismo tokenizador que usa
 * CodeBlock, así el color es idéntico al de Sintaxis, Ejemplos y simuladores.
 */
export default function CodeEditor({
  value = '',
  onChange,
  onRun,
  readOnly = false,
  ariaLabel = 'Editor de código',
  minHeight = 180,
  className = '',
}) {
  const highlightRef = useRef(null)
  const textareaRef = useRef(null)

  const sincronizarScroll = () => {
    const pre = highlightRef.current
    const textarea = textareaRef.current
    if (!pre || !textarea) return
    pre.scrollTop = textarea.scrollTop
    pre.scrollLeft = textarea.scrollLeft
  }

  const manejarTecla = (evento) => {
    if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) {
      evento.preventDefault()
      onRun?.()
      return
    }

    if (evento.key === 'Tab') {
      evento.preventDefault()
      const textarea = evento.currentTarget
      const inicio = textarea.selectionStart
      const fin = textarea.selectionEnd
      const siguiente = `${value.slice(0, inicio)}  ${value.slice(fin)}`
      onChange?.(siguiente)
      requestAnimationFrame(() => {
        if (!textareaRef.current) return
        textareaRef.current.selectionStart = inicio + 2
        textareaRef.current.selectionEnd = inicio + 2
      })
    }
  }

  return (
    <div
      className={`code-editor ${className}`.trim()}
      style={{ '--code-editor-min': `${minHeight}px` }}
    >
      <pre
        ref={highlightRef}
        className="code-editor__highlight"
        aria-hidden="true"
      >
        <code>
          <CodeLines code={value} />
        </code>
      </pre>

      <textarea
        ref={textareaRef}
        className="code-editor__input"
        value={value}
        onChange={(evento) => onChange?.(evento.target.value)}
        onScroll={sincronizarScroll}
        onKeyDown={manejarTecla}
        readOnly={readOnly}
        spellCheck={false}
        aria-label={ariaLabel}
        wrap="off"
      />
    </div>
  )
}

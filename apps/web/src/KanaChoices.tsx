type KanaChoicesProps = {
  options: readonly string[]
  answer?: string
  onSelect: (option: string) => void
}

export function KanaChoices({ options, answer, onSelect }: KanaChoicesProps) {
  return (
    <div className="actions" role="group" aria-label="Answer options">
      {options.map(option => (
        <button key={option} aria-pressed={answer === option} disabled={answer !== undefined} onClick={() => onSelect(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}

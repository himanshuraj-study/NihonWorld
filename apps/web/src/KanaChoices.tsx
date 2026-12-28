type KanaChoicesProps = {
  options: readonly string[]
  answer?: string
  correctAnswer?: string
  locked?: boolean
  language?: string
  onSelect: (option: string) => void
}

export function KanaChoices({ options, answer, correctAnswer, locked, language, onSelect }: KanaChoicesProps) {
  return (
    <div className="actions" role="group" aria-label="Answer options">
      {options.map(option => (
        <button key={option} lang={language} aria-pressed={answer === option} disabled={locked || answer !== undefined}
          data-result={answer !== undefined && correctAnswer
            ? option === correctAnswer ? 'correct' : option === answer ? 'incorrect' : undefined
            : undefined}
          onClick={() => onSelect(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}

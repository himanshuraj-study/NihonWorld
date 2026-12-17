type KanaChoicesProps = {
  options: readonly string[]
  answer?: string
  correctAnswer?: string
  onSelect: (option: string) => void
}

export function KanaChoices({ options, answer, correctAnswer, onSelect }: KanaChoicesProps) {
  return (
    <div className="actions" role="group" aria-label="Answer options">
      {options.map(option => (
        <button key={option} aria-pressed={answer === option} disabled={answer !== undefined}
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

import { useState } from 'react'
import { computeGrade } from './grade.js'
import './App.css'

export default function App() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    // An empty box becomes NaN so computeGrade rejects it like any other bad input
    const score = input.trim() === '' ? Number.NaN : Number(input)
    try {
      setResult(computeGrade(score))
      setError('')
    } catch (err) {
      setResult(null)
      setError(err.message)
    }
  }

  return (
    <main className="card">
      <h1>Grade Calculator</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="score">Score (0-100)</label>
        <input
          id="score"
          type="text"
          inputMode="decimal"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Compute</button>
      </form>

      {error && <p role="alert" className="error">{error}</p>}

      {result && (
        <section aria-label="result" className={result.passed ? 'pass' : 'fail'}>
          <p className="letter">{result.letter}</p>
          <p>{result.remark}</p>
        </section>
      )}
    </main>
  )
}

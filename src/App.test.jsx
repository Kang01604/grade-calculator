import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App.jsx'

async function submitScore(value) {
  const user = userEvent.setup()
  render(<App />)
  if (value !== '') {
    await user.type(screen.getByLabelText(/score/i), value)
  }
  await user.click(screen.getByRole('button', { name: /compute/i }))
}

describe('App', () => {
  it('shows the letter grade for a valid score', async () => {
    await submitScore('92')
    expect(screen.getByLabelText('result')).toHaveTextContent('A')
    expect(screen.getByLabelText('result')).toHaveTextContent('Excellent')
  })

  it('shows Failed for a score below 75', async () => {
    await submitScore('60')
    expect(screen.getByLabelText('result')).toHaveTextContent('F')
    expect(screen.getByLabelText('result')).toHaveTextContent('Failed')
    expect(screen.getByLabelText('result')).toHaveClass('fail')
  })

  it('shows an error for a score above 100', async () => {
    await submitScore('150')
    expect(screen.getByRole('alert')).toHaveTextContent('between 0 and 100')
    expect(screen.queryByLabelText('result')).not.toBeInTheDocument()
  })

  it('shows an error when the box is empty', async () => {
    await submitScore('')
    expect(screen.getByRole('alert')).toHaveTextContent('must be a number')
  })
})

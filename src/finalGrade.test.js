import { describe, it, expect } from 'vitest'
import { computeFinalGrade } from './grade.js'

describe('computeFinalGrade', () => {
  // Valid input: weights 30/30/40 -> 80*0.3 + 85*0.3 + 90*0.4 = 85.5
  it('weights prelim 30%, midterm 30%, finals 40%', () => {
    expect(computeFinalGrade({ prelim: 80, midterm: 85, finals: 90 })).toEqual({
      finalScore: 85.5,
      letter: 'B',
      remark: 'Very Good',
      passed: true,
    })
  })

  // Alternative outcome: a weak finals score drags the final grade below 75
  it('fails the student when the weighted score is below 75', () => {
    const result = computeFinalGrade({ prelim: 80, midterm: 80, finals: 60 })
    expect(result.finalScore).toBe(72)
    expect(result.passed).toBe(false)
  })

  // Boundary: rounding keeps the score at exactly 75, which still passes
  it('passes a weighted score of exactly 75', () => {
    expect(computeFinalGrade({ prelim: 75, midterm: 75, finals: 75 }).passed).toBe(true)
  })

  // Invalid input: missing term, wrong type, out of range, not an object
  it('rejects missing or invalid term scores', () => {
    expect(() => computeFinalGrade({ prelim: 80, midterm: 80 })).toThrow('Missing finals score')
    expect(() => computeFinalGrade({ prelim: '80', midterm: 80, finals: 80 })).toThrow(TypeError)
    expect(() => computeFinalGrade({ prelim: 80, midterm: 120, finals: 80 })).toThrow(RangeError)
    expect(() => computeFinalGrade(null)).toThrow(TypeError)
  })
})

import { describe, it, expect } from 'vitest'
import { computeGrade } from './grade.js'

describe('computeGrade', () => {
  // Valid input: a normal passing score
  it('gives B / Very Good / passed for a score of 88', () => {
    expect(computeGrade(88)).toEqual({ letter: 'B', remark: 'Very Good', passed: true })
  })

  // Alternative outcome: a failing score
  it('gives F / Failed / not passed for a score of 60', () => {
    expect(computeGrade(60)).toEqual({ letter: 'F', remark: 'Failed', passed: false })
  })

  // Boundary: 75 is the lowest passing score, anything below it fails
  it('passes exactly 75 and fails 74.99', () => {
    expect(computeGrade(75).passed).toBe(true)
    expect(computeGrade(75).letter).toBe('C')
    expect(computeGrade(74.99).passed).toBe(false)
  })

  // Boundary: both ends of the valid range are accepted
  it('accepts 100 as A and 0 as F', () => {
    expect(computeGrade(100).letter).toBe('A')
    expect(computeGrade(0).letter).toBe('F')
  })

  // Invalid input: outside the range
  it('rejects scores below 0 or above 100', () => {
    expect(() => computeGrade(-5)).toThrow(RangeError)
    expect(() => computeGrade(101)).toThrow(RangeError)
  })

  // Invalid input: not a number at all
  it('rejects non-numbers', () => {
    expect(() => computeGrade('90')).toThrow(TypeError)
    expect(() => computeGrade(NaN)).toThrow(TypeError)
  })
})

// Grade bands, checked from highest to lowest. Passing mark is 75.
const BANDS = [
  { min: 90, letter: 'A', remark: 'Excellent' },
  { min: 80, letter: 'B', remark: 'Very Good' },
  { min: 75, letter: 'C', remark: 'Passed' },
]

export const PASSING_SCORE = 75

// Converts a 0-100 score into a letter grade, a remark and a pass/fail flag.
// Throws on anything that is not a real number between 0 and 100.
export function computeGrade(score) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    throw new TypeError('Score must be a number')
  }
  if (score < 0 || score > 100) {
    throw new RangeError('Score must be between 0 and 100')
  }

  const band = BANDS.find((b) => score >= b.min)
  if (band) {
    return { letter: band.letter, remark: band.remark, passed: true }
  }
  return { letter: 'F', remark: 'Failed', passed: false }
}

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

// Term weights for the final grade: prelim 30%, midterm 30%, finals 40%.
const TERM_WEIGHTS = { prelim: 0.3, midterm: 0.3, finals: 0.4 }

// Combines the three term scores into one weighted final score (rounded to 2 decimals)
// and grades it with computeGrade. Throws if a term is missing or not a valid score.
export function computeFinalGrade(terms) {
  if (terms === null || typeof terms !== 'object') {
    throw new TypeError('Terms must be an object with prelim, midterm and finals')
  }

  let total = 0
  for (const [term, weight] of Object.entries(TERM_WEIGHTS)) {
    const score = terms[term]
    if (score === undefined) {
      throw new TypeError(`Missing ${term} score`)
    }
    if (typeof score !== 'number' || Number.isNaN(score)) {
      throw new TypeError(`${term} score must be a number`)
    }
    if (score < 0 || score > 100) {
      throw new RangeError(`${term} score must be between 0 and 100`)
    }
    total += score * weight
  }

  const finalScore = Math.round(total * 100) / 100
  return { finalScore, ...computeGrade(finalScore) }
}

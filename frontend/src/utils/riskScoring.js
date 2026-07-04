// Pure JavaScript re-implementation of the backend RiskEngine.
// Used for client-side preview / validation before uploading a CSV.
// No AI or paid API involved — deterministic weighted-signal scoring.

export const RISK_COLORS = {
  Critical: { bg: 'bg-red-600', text: 'text-white', hex: '#DC2626' },
  High: { bg: 'bg-orange-500', text: 'text-white', hex: '#F97316' },
  Moderate: { bg: 'bg-amber-400', text: 'text-black', hex: '#FBBF24' },
  Low: { bg: 'bg-green-600', text: 'text-white', hex: '#16A34A' },
}

export function calculateRisk(student) {
  let score = 0
  const factors = []

  const att = student.attendancePercent ?? 100
  const prevAtt = student.previousAttendancePercent ?? att
  const attDrop = prevAtt - att

  if (att < 50) {
    score += 30
    factors.push('Attendance below 50%')
  } else if (att < 65) {
    score += 22
    factors.push('Attendance critically low')
  } else if (att < 75) {
    score += 15
    factors.push('Attendance below 75%')
  } else if (att < 85) {
    score += 8
  }

  if (attDrop > 20) {
    score += 10
    factors.push(`Attendance dropped ${Math.trunc(attDrop)}% this month`)
  } else if (attDrop > 10) {
    score += 5
    factors.push('Attendance declining')
  }

  if (student.currentMarks != null) {
    const marks = student.currentMarks
    const marksDrop = student.marksDropPercent ?? 0

    if (marks < 30) {
      score += 25
      factors.push('Failing in most subjects')
    } else if (marks < 45) {
      score += 18
      factors.push('Very low academic performance')
    } else if (marks < 60) {
      score += 10
    }

    if (marksDrop > 30) {
      score += 10
      factors.push(`Marks dropped ${Math.trunc(marksDrop)}% from last term`)
    } else if (marksDrop > 15) {
      score += 5
      factors.push('Academic performance declining')
    }
  }

  if (student.midDayMealCollecting === false) {
    score += 20
    factors.push('Not collecting mid-day meal')
  }

  if (student.feeStatus === 'Unpaid') {
    if ((student.monthsFeeDue ?? 0) >= 3) {
      score += 15
      factors.push(`Fee unpaid for ${student.monthsFeeDue} months`)
    } else {
      score += 8
      factors.push('Fee payment overdue')
    }
  } else if (student.feeStatus === 'Partial') {
    score += 4
  }

  if (student.firstGenerationLearner === true) {
    score += 3
  }
  if (student.distanceFromSchool != null && student.distanceFromSchool > 5) {
    score += 2
    factors.push('Lives far from school')
  }
  if (student.numberOfSiblings != null && student.numberOfSiblings > 3) {
    score += 2
  }
  if (student.gender === 'Female' && student.className) {
    const classNum = parseInt(String(student.className).replace(/[^0-9]/g, ''), 10)
    if (!isNaN(classNum) && classNum >= 8) {
      score += 3
      factors.push('Female student in higher class')
    }
  }
  if (student.community === 'ST') {
    score += 2
  }

  score = Math.min(100, score)

  let level
  if (score >= 75) level = 'Critical'
  else if (score >= 55) level = 'High'
  else if (score >= 30) level = 'Moderate'
  else level = 'Low'

  return { score, level, factors }
}

export function riskBadgeClasses(level) {
  const c = RISK_COLORS[level] || RISK_COLORS.Low
  return `${c.bg} ${c.text}`
}

export function riskColorHex(level) {
  return (RISK_COLORS[level] || RISK_COLORS.Low).hex
}

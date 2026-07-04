// Free WhatsApp deep link — no WhatsApp Business API needed, no cost.
export function openWhatsApp(message, phone) {
  const encoded = encodeURIComponent(message)
  if (phone) {
    const cleanPhone = String(phone).replace(/\D/g, '')
    window.open(`https://wa.me/91${cleanPhone}?text=${encoded}`, '_blank')
  } else {
    window.open(`https://wa.me/?text=${encoded}`, '_blank')
  }
}

export function generateWhatsAppMessage(student, school) {
  const displayName = student.studentNameTamil || student.studentName

  let msg = `அன்பான பெற்றோரே,\n\n`
  msg += `${school?.schoolName || ''} பள்ளியிலிருந்து செய்தி.\n\n`
  msg += `மாணவர்: ${displayName}\n`
  msg += `வகுப்பு: ${student.className}\n`
  msg += `வருகை: ${student.attendancePercent}%\n`

  if (student.riskLevel === 'Critical') {
    msg += `\n⚠️ உங்கள் மகன்/மகள் பள்ளியை விட்டு வெளியேறும் ஆபத்தில் உள்ளார். உடனடியாக பள்ளியை தொடர்பு கொள்ளவும்.\n`
  } else if (student.riskLevel === 'High') {
    msg += `\n⚠️ கவலைக்குரிய அறிகுறிகள் காணப்படுகின்றன. இந்த வாரம் பள்ளியை சந்திக்கவும்.\n`
  } else {
    msg += `\nசில அறிகுறிகள் கவனிக்கப்பட்டுள்ளன. கண்காணிக்கப்படுகிறார்.\n`
  }

  msg += `\nதொடர்பு: ${school?.phone || '-'}`
  msg += `\nதலைமை ஆசிரியர்: ${school?.headmasterName || '-'}`

  return msg
}

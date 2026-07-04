// Pure JavaScript re-implementation of the backend SchemesMatcher.
// Rule-based Tamil Nadu government scheme matching — no AI/paid API used.

function parseClassNum(className) {
  if (!className) return 0
  const n = parseInt(String(className).replace(/[^0-9]/g, ''), 10)
  return isNaN(n) ? 0 : n
}

export function matchSchemes(student) {
  const matched = []
  const classNum = parseClassNum(student.className)
  const isGirl = student.gender === 'Female'
  const isScSt = student.community === 'SC' || student.community === 'ST'

  if (isGirl && classNum >= 10) {
    matched.push({
      id: 'pudhumai-penn',
      name: 'Pudhumai Penn Scheme',
      nameTamil: 'புதுமை பெண் திட்டம்',
      benefit: 'Rs. 1000/month scholarship for girl students',
      eligibility: 'Girl students studying in Government/Government-aided schools, Class 10-12',
      priority: 'High',
      applyLink: 'https://tnschools.gov.in/',
    })
  }

  if (student.distanceFromSchool > 2 && classNum >= 8 && classNum <= 10) {
    matched.push({
      id: 'free-bicycle',
      name: 'Free Bicycle Scheme',
      nameTamil: 'இலவச மிதிவண்டி திட்டம்',
      benefit: 'Free bicycle to reduce dropout due to distance',
      eligibility: 'Class 8-10 students living more than 2km from school',
      priority: 'Medium',
      applyLink: 'https://tnschools.gov.in/',
    })
  }

  if (isScSt) {
    matched.push({
      id: 'sc-st-scholarship',
      name: 'SC/ST Post-Matric Scholarship',
      nameTamil: 'பட்டியல் இன/பழங்குடி மாணவர் உதவித்தொகை',
      benefit: 'Scholarship covering tuition fee + maintenance allowance',
      eligibility: 'SC/ST community students',
      priority: 'High',
      applyLink: 'https://www.tn.gov.in/scheme/data_view/6224',
    })
  }

  if (isGirl && student.firstGenerationLearner) {
    matched.push({
      id: 'moovalur-ramamirtham',
      name: 'Moovalur Ramamirtham Ammaiyar Ninaivu Scheme',
      nameTamil: 'மூவலூர் இராமாமிர்தம் அம்மையார் நினைவு திட்டம்',
      benefit: 'Financial assistance for higher education of girl children',
      eligibility: 'First-generation girl learners from government schools',
      priority: 'Medium',
      applyLink: 'https://tnschools.gov.in/',
    })
  }

  matched.push({
    id: 'free-textbooks-uniforms',
    name: 'Free Textbooks and Uniforms Scheme',
    nameTamil: 'இலவச பாடநூல் மற்றும் சீருடை திட்டம்',
    benefit: 'Free textbooks, notebooks and 2 sets of uniforms every year',
    eligibility: 'All students in Government schools',
    priority: 'Low',
    applyLink: 'https://tnschools.gov.in/',
  })

  if (student.midDayMealCollecting === false) {
    matched.push({
      id: 'mid-day-meal',
      name: "Chief Minister's Nutritious Meal Scheme",
      nameTamil: 'முதலமைச்சரின் ஊட்டச்சத்து சத்துணவுத் திட்டம்',
      benefit: 'Free nutritious daily meal at school',
      eligibility: 'All students; especially at-risk students not currently availing it',
      priority: 'High',
      applyLink: 'https://tnschools.gov.in/',
    })
  }

  if (student.feeStatus === 'Unpaid' && !student.scholarshipStatus) {
    matched.push({
      id: 'fee-waiver-scholarship',
      name: 'State Government Fee Waiver Scholarship',
      nameTamil: 'கல்விக் கட்டண தள்ளுபடி உதவித்தொகை',
      benefit: 'Fee waiver for economically weaker students',
      eligibility: 'Students with pending fee dues and no existing scholarship',
      priority: 'High',
      applyLink: 'https://tnschools.gov.in/',
    })
  }

  if (classNum >= 8 && classNum <= 10 && student.currentMarks >= 55) {
    matched.push({
      id: 'nmms',
      name: 'National Means-cum-Merit Scholarship (NMMS)',
      nameTamil: 'தேசிய தகுதி அடிப்படையிலான உதவித்தொகை',
      benefit: 'Rs. 12,000/year scholarship',
      eligibility: 'Class 8-10 students with good academic performance from low-income families',
      priority: 'Medium',
      applyLink: 'https://scholarships.gov.in/',
    })
  }

  if (student.distanceFromSchool > 5) {
    matched.push({
      id: 'free-bus-pass',
      name: 'Free Bus Pass for Students',
      nameTamil: 'மாணவர் இலவச பேருந்து பயணச்சீட்டு',
      benefit: 'Free daily bus travel pass',
      eligibility: 'Students travelling more than 5km to school',
      priority: 'Medium',
      applyLink: 'https://tnschools.gov.in/',
    })
  }

  return matched
}

export const ALL_SCHEMES = [
  { id: 'pudhumai-penn', name: 'Pudhumai Penn Scheme', nameTamil: 'புதுமை பெண் திட்டம்', priority: 'High', benefit: 'Rs. 1000/month scholarship for girl students', eligibility: 'Girl students studying in Government/Government-aided schools, Class 10-12', applyLink: 'https://tnschools.gov.in/' },
  { id: 'free-bicycle', name: 'Free Bicycle Scheme', nameTamil: 'இலவச மிதிவண்டி திட்டம்', priority: 'Medium', benefit: 'Free bicycle to reduce dropout due to distance', eligibility: 'Class 8-10 students living more than 2km from school', applyLink: 'https://tnschools.gov.in/' },
  { id: 'sc-st-scholarship', name: 'SC/ST Post-Matric Scholarship', nameTamil: 'பட்டியல் இன/பழங்குடி மாணவர் உதவித்தொகை', priority: 'High', benefit: 'Scholarship covering tuition fee + maintenance allowance', eligibility: 'SC/ST community students', applyLink: 'https://www.tn.gov.in/scheme/data_view/6224' },
  { id: 'moovalur-ramamirtham', name: 'Moovalur Ramamirtham Ammaiyar Ninaivu Scheme', nameTamil: 'மூவலூர் இராமாமிர்தம் அம்மையார் நினைவு திட்டம்', priority: 'Medium', benefit: 'Financial assistance for higher education of girl children', eligibility: 'First-generation girl learners from government schools', applyLink: 'https://tnschools.gov.in/' },
  { id: 'free-textbooks-uniforms', name: 'Free Textbooks and Uniforms Scheme', nameTamil: 'இலவச பாடநூல் மற்றும் சீருடை திட்டம்', priority: 'Low', benefit: 'Free textbooks, notebooks and 2 sets of uniforms every year', eligibility: 'All students in Government schools', applyLink: 'https://tnschools.gov.in/' },
  { id: 'mid-day-meal', name: "Chief Minister's Nutritious Meal Scheme", nameTamil: 'முதலமைச்சரின் ஊட்டச்சத்து சத்துணவுத் திட்டம்', priority: 'High', benefit: 'Free nutritious daily meal at school', eligibility: 'All students; especially at-risk students not currently availing it', applyLink: 'https://tnschools.gov.in/' },
  { id: 'fee-waiver-scholarship', name: 'State Government Fee Waiver Scholarship', nameTamil: 'கல்விக் கட்டண தள்ளுபடி உதவித்தொகை', priority: 'High', benefit: 'Fee waiver for economically weaker students', eligibility: 'Students with pending fee dues and no existing scholarship', applyLink: 'https://tnschools.gov.in/' },
  { id: 'nmms', name: 'National Means-cum-Merit Scholarship (NMMS)', nameTamil: 'தேசிய தகுதி அடிப்படையிலான உதவித்தொகை', priority: 'Medium', benefit: 'Rs. 12,000/year scholarship', eligibility: 'Class 8-10 students with good academic performance from low-income families', applyLink: 'https://scholarships.gov.in/' },
  { id: 'free-bus-pass', name: 'Free Bus Pass for Students', nameTamil: 'மாணவர் இலவச பேருந்து பயணச்சீட்டு', priority: 'Medium', benefit: 'Free daily bus travel pass', eligibility: 'Students travelling more than 5km to school', applyLink: 'https://tnschools.gov.in/' },
]

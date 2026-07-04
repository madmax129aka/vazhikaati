package com.vazhikaatti.service;

import com.vazhikaatti.dto.SchemeDTO;
import com.vazhikaatti.model.Student;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Matches students to Tamil Nadu government welfare schemes using
 * pure rule-based logic (no AI/paid API involved).
 */
@Service
public class SchemesMatcher {

    public List<SchemeDTO> matchSchemes(Student s) {
        List<SchemeDTO> matched = new ArrayList<>();

        int classNum = parseClassNum(s.getClassName());
        boolean isGirl = s.getGender() == Student.Gender.Female;
        boolean isScSt = s.getCommunity() == Student.Community.SC || s.getCommunity() == Student.Community.ST;

        // 1. Pudhumai Penn Scheme — for girl students Class 10-12
        if (isGirl && classNum >= 10) {
            matched.add(new SchemeDTO(
                    "pudhumai-penn",
                    "Pudhumai Penn Scheme",
                    "புதுமை பெண் திட்டம்",
                    "Rs. 1000/month scholarship for girl students",
                    "Girl students studying in Government/Government-aided schools, Class 10-12",
                    "High",
                    "https://tnschools.gov.in/",
                    "Financial support for girl students to continue education after Class 10"
            ));
        }

        // 2. Free Bicycle Scheme — students far from school, Class 9-10
        if (s.getDistanceFromSchool() != null && s.getDistanceFromSchool() > 2 && classNum >= 8 && classNum <= 10) {
            matched.add(new SchemeDTO(
                    "free-bicycle",
                    "Free Bicycle Scheme",
                    "இலவச மிதிவண்டி திட்டம்",
                    "Free bicycle to reduce dropout due to distance",
                    "Class 8-10 students living more than 2km from school",
                    "Medium",
                    "https://tnschools.gov.in/",
                    "Reduces travel burden and improves attendance for students living far from school"
            ));
        }

        // 3. SC/ST Scholarship
        if (isScSt) {
            matched.add(new SchemeDTO(
                    "sc-st-scholarship",
                    "SC/ST Post-Matric Scholarship",
                    "பட்டியல் இன/பழங்குடி மாணவர் உதவித்தொகை",
                    "Scholarship covering tuition fee + maintenance allowance",
                    "SC/ST community students",
                    "High",
                    "https://www.tn.gov.in/scheme/data_view/6224",
                    "Financial assistance to SC/ST students to prevent dropout due to poverty"
            ));
        }

        // 4. Moovalur Ramamirtham Ammaiyar Ninaivu Higher Education Assistance Scheme (girls, first gen learner)
        if (isGirl && Boolean.TRUE.equals(s.getFirstGenerationLearner())) {
            matched.add(new SchemeDTO(
                    "moovalur-ramamirtham",
                    "Moovalur Ramamirtham Ammaiyar Ninaivu Scheme",
                    "மூவலூர் இராமாமிர்தம் அம்மையார் நினைவு திட்டம்",
                    "Financial assistance for higher education of girl children",
                    "First-generation girl learners from government schools",
                    "Medium",
                    "https://tnschools.gov.in/",
                    "Encourages first-generation girl learners to continue education"
            ));
        }

        // 5. Free Textbooks and Uniforms — all government school students (universal)
        matched.add(new SchemeDTO(
                "free-textbooks-uniforms",
                "Free Textbooks and Uniforms Scheme",
                "இலவச பாடநூல் மற்றும் சீருடை திட்டம்",
                "Free textbooks, notebooks and 2 sets of uniforms every year",
                "All students in Government schools",
                "Low",
                "https://tnschools.gov.in/",
                "Universal scheme reducing indirect cost of schooling"
        ));

        // 6. Mid-Day Meal Scheme — if not currently collecting
        if (Boolean.FALSE.equals(s.getMidDayMealCollecting())) {
            matched.add(new SchemeDTO(
                    "mid-day-meal",
                    "Chief Minister's Nutritious Meal Scheme",
                    "முதலமைச்சரின் ஊட்டச்சத்து சத்துணவுத் திட்டம்",
                    "Free nutritious daily meal at school",
                    "All students; especially at-risk students not currently availing it",
                    "High",
                    "https://tnschools.gov.in/",
                    "Encourages regular attendance through nutrition support; student is not currently availing this benefit"
            ));
        }

        // 7. Fee waiver / Scholarship for fee due students
        if (s.getFeeStatus() == Student.FeeStatus.Unpaid && !Boolean.TRUE.equals(s.getScholarshipStatus())) {
            matched.add(new SchemeDTO(
                    "fee-waiver-scholarship",
                    "State Government Fee Waiver Scholarship",
                    "கல்விக் கட்டண தள்ளுபடி உதவித்தொகை",
                    "Fee waiver for economically weaker students",
                    "Students with pending fee dues and no existing scholarship",
                    "High",
                    "https://tnschools.gov.in/",
                    "Prevents dropout due to financial stress from unpaid fees"
            ));
        }

        // 8. National Means-cum-Merit Scholarship — Class 8-9-10, decent marks despite risk
        if (classNum >= 8 && classNum <= 10 && s.getCurrentMarks() != null && s.getCurrentMarks() >= 55) {
            matched.add(new SchemeDTO(
                    "nmms",
                    "National Means-cum-Merit Scholarship (NMMS)",
                    "தேசிய தகுதி அடிப்படையிலான உதவித்தொகை",
                    "Rs. 12,000/year scholarship",
                    "Class 8-10 students with good academic performance from low-income families",
                    "Medium",
                    "https://scholarships.gov.in/",
                    "Merit-based scholarship supporting continued education"
            ));
        }

        // 9. Ilaignar Payanam / free bus pass for higher class students living far
        if (s.getDistanceFromSchool() != null && s.getDistanceFromSchool() > 5) {
            matched.add(new SchemeDTO(
                    "free-bus-pass",
                    "Free Bus Pass for Students",
                    "மாணவர் இலவச பேருந்து பயணச்சீட்டு",
                    "Free daily bus travel pass",
                    "Students travelling more than 5km to school",
                    "Medium",
                    "https://tnschools.gov.in/",
                    "Reduces cost and effort of long-distance commuting to school"
            ));
        }

        return matched;
    }

    private int parseClassNum(String className) {
        if (className == null) return 0;
        try {
            return Integer.parseInt(className.replaceAll("[^0-9]", ""));
        } catch (Exception e) {
            return 0;
        }
    }
}

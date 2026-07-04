package com.vazhikaatti.service;

import com.vazhikaatti.dto.RiskResult;
import com.vazhikaatti.model.Student;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Pure Java rule-based risk scoring engine.
 * No AI API used — deterministic weighted-signal scoring model.
 */
@Service
public class RiskEngine {

    public RiskResult calculateRisk(Student s) {
        int score = 0;
        List<String> factors = new ArrayList<>();

        // ===== Signal 1: Attendance (30 pts max) =====
        double att = s.getAttendancePercent() != null ? s.getAttendancePercent() : 100.0;
        double prevAtt = s.getPreviousAttendancePercent() != null ? s.getPreviousAttendancePercent() : att;
        double attDrop = prevAtt - att;

        if (att < 50) {
            score += 30;
            factors.add("Attendance below 50%");
        } else if (att < 65) {
            score += 22;
            factors.add("Attendance critically low");
        } else if (att < 75) {
            score += 15;
            factors.add("Attendance below 75%");
        } else if (att < 85) {
            score += 8;
        }

        if (attDrop > 20) {
            score += 10;
            factors.add("Attendance dropped " + (int) attDrop + "% this month");
        } else if (attDrop > 10) {
            score += 5;
            factors.add("Attendance declining");
        }

        // ===== Signal 2: Academic Performance (25 pts max) =====
        if (s.getCurrentMarks() != null) {
            double marks = s.getCurrentMarks();
            double marksDrop = s.getMarksDropPercent() != null ? s.getMarksDropPercent() : 0;

            if (marks < 30) {
                score += 25;
                factors.add("Failing in most subjects");
            } else if (marks < 45) {
                score += 18;
                factors.add("Very low academic performance");
            } else if (marks < 60) {
                score += 10;
            }

            if (marksDrop > 30) {
                score += 10;
                factors.add("Marks dropped " + (int) marksDrop + "% from last term");
            } else if (marksDrop > 15) {
                score += 5;
                factors.add("Academic performance declining");
            }
        }

        // ===== Signal 3: Mid-Day Meal (20 pts) =====
        if (Boolean.FALSE.equals(s.getMidDayMealCollecting())) {
            score += 20;
            factors.add("Not collecting mid-day meal");
        }

        // ===== Signal 4: Financial Stress (15 pts) =====
        if (s.getFeeStatus() == Student.FeeStatus.Unpaid) {
            if (s.getMonthsFeeDue() != null && s.getMonthsFeeDue() >= 3) {
                score += 15;
                factors.add("Fee unpaid for " + s.getMonthsFeeDue() + " months");
            } else {
                score += 8;
                factors.add("Fee payment overdue");
            }
        } else if (s.getFeeStatus() == Student.FeeStatus.Partial) {
            score += 4;
        }

        // ===== Signal 5: Demographics (10 pts) =====
        if (Boolean.TRUE.equals(s.getFirstGenerationLearner())) {
            score += 3;
        }
        if (s.getDistanceFromSchool() != null && s.getDistanceFromSchool() > 5) {
            score += 2;
            factors.add("Lives far from school");
        }
        if (s.getNumberOfSiblings() != null && s.getNumberOfSiblings() > 3) {
            score += 2;
        }
        if (s.getGender() == Student.Gender.Female && s.getClassName() != null) {
            try {
                int classNum = Integer.parseInt(s.getClassName().replaceAll("[^0-9]", ""));
                if (classNum >= 8) {
                    score += 3;
                    factors.add("Female student in higher class");
                }
            } catch (Exception ignored) {
            }
        }
        if (s.getCommunity() == Student.Community.ST) {
            score += 2;
        }

        score = Math.min(100, score);

        String level;
        if (score >= 75) level = "Critical";
        else if (score >= 55) level = "High";
        else if (score >= 30) level = "Moderate";
        else level = "Low";

        return new RiskResult(score, level, factors);
    }
}

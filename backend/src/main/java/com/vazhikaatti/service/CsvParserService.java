package com.vazhikaatti.service;

import com.opencsv.CSVReader;
import com.opencsv.CSVReaderBuilder;
import com.vazhikaatti.model.School;
import com.vazhikaatti.model.Student;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Parses the Tamil Nadu EMIS-style CSV export using OpenCSV.
 * Expected column order (0-indexed):
 * 0 RollNo, 1 StudentName, 2 StudentNameTamil, 3 Gender, 4 Class, 5 Section,
 * 6 Age, 7 Community, 8 FirstGenLearner, 9 DistanceKm, 10 Siblings,
 * 11 AttendancePercent, 12 PrevAttendancePercent, 13 Term1Marks, 14 Term2Marks,
 * 15 CurrentMarks, 16 FeeStatus, 17 MonthsFeeDue, 18 Scholarship, 19 MidDayMeal,
 * 20 ParentOccupation
 */
@Service
public class CsvParserService {

    public List<Student> parseEmisCSV(MultipartFile file, School school) {
        try {
            return parseEmisCSV(file.getInputStream(), school);
        } catch (Exception e) {
            throw new RuntimeException("CSV parsing failed: " + e.getMessage(), e);
        }
    }

    public List<Student> parseEmisCSV(InputStream inputStream, School school) {
        List<Student> students = new ArrayList<>();

        try (Reader reader = new InputStreamReader(inputStream, StandardCharsets.UTF_8)) {

            CSVReader csvReader = new CSVReaderBuilder(reader)
                    .withSkipLines(1)
                    .build();

            String[] line;
            while ((line = csvReader.readNext()) != null) {

                if (line.length < 10) continue;
                if (isBlankRow(line)) continue;

                Student s = new Student();
                s.setSchool(school);

                s.setRollNumber(getCol(line, 0));
                s.setStudentName(getCol(line, 1));
                s.setStudentNameTamil(getCol(line, 2));
                s.setGender(parseGender(getCol(line, 3)));
                s.setClassName(getCol(line, 4));
                s.setSection(getCol(line, 5));
                s.setAge(parseInt(getCol(line, 6)));
                s.setCommunity(parseCommunity(getCol(line, 7)));
                s.setFirstGenerationLearner(parseBoolean(getCol(line, 8)));
                s.setDistanceFromSchool(parseDouble(getCol(line, 9)));
                s.setNumberOfSiblings(parseInt(getCol(line, 10)));
                s.setAttendancePercent(parseDouble(getCol(line, 11)));
                s.setPreviousAttendancePercent(parseDouble(getCol(line, 12)));
                s.setTerm1Marks(parseDouble(getCol(line, 13)));
                s.setTerm2Marks(parseDouble(getCol(line, 14)));
                s.setCurrentMarks(parseDouble(getCol(line, 15)));
                s.setFeeStatus(parseFeeStatus(getCol(line, 16)));
                s.setMonthsFeeDue(parseInt(getCol(line, 17)));
                s.setScholarshipStatus(parseBoolean(getCol(line, 18)));
                s.setMidDayMealCollecting(parseBoolean(getCol(line, 19)));
                s.setParentOccupation(getCol(line, 20));

                if (s.getTerm1Marks() != null && s.getCurrentMarks() != null) {
                    double drop = s.getTerm1Marks() - s.getCurrentMarks();
                    s.setMarksDropPercent(Math.max(0, drop));
                }

                s.setLastUpdated(LocalDateTime.now());
                students.add(s);
            }
            csvReader.close();
        } catch (Exception e) {
            throw new RuntimeException("CSV parsing failed: " + e.getMessage(), e);
        }

        return students;
    }

    private boolean isBlankRow(String[] line) {
        for (String col : line) {
            if (col != null && !col.trim().isEmpty()) return false;
        }
        return true;
    }

    private String getCol(String[] line, int i) {
        return i < line.length ? line[i].trim() : "";
    }

    private Integer parseInt(String val) {
        try {
            return Integer.parseInt(val.trim());
        } catch (Exception e) {
            return null;
        }
    }

    private Double parseDouble(String val) {
        try {
            return Double.parseDouble(val.trim());
        } catch (Exception e) {
            return null;
        }
    }

    private Boolean parseBoolean(String val) {
        if (val == null) return false;
        return val.equalsIgnoreCase("Yes")
                || val.equals("1")
                || val.equalsIgnoreCase("true");
    }

    private Student.Gender parseGender(String val) {
        if (val == null) return Student.Gender.Male;
        if (val.equalsIgnoreCase("Female") || val.equalsIgnoreCase("F"))
            return Student.Gender.Female;
        if (val.equalsIgnoreCase("Other"))
            return Student.Gender.Other;
        return Student.Gender.Male;
    }

    private Student.Community parseCommunity(String val) {
        try {
            return Student.Community.valueOf(val.toUpperCase());
        } catch (Exception e) {
            return Student.Community.General;
        }
    }

    private Student.FeeStatus parseFeeStatus(String val) {
        try {
            return Student.FeeStatus.valueOf(capitalize(val));
        } catch (Exception e) {
            return Student.FeeStatus.Unpaid;
        }
    }

    private String capitalize(String val) {
        if (val == null || val.isEmpty()) return val;
        return val.substring(0, 1).toUpperCase() + val.substring(1).toLowerCase();
    }
}

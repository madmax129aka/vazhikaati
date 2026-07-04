package com.vazhikaatti.service;

import com.vazhikaatti.model.School;
import com.vazhikaatti.model.Student;
import org.springframework.stereotype.Service;

/**
 * Generates a Tamil WhatsApp message for a student's parent.
 * Message is opened via the free wa.me deep link on the frontend
 * — no WhatsApp Business API required.
 */
@Service
public class WhatsAppMessageService {

    public String generateWhatsAppMessage(Student student, School school) {

        String studentDisplayName = student.getStudentNameTamil() != null && !student.getStudentNameTamil().isBlank()
                ? student.getStudentNameTamil()
                : student.getStudentName();

        StringBuilder msg = new StringBuilder();
        msg.append("அன்பான பெற்றோரே,\n\n");
        msg.append(school.getSchoolName()).append(" பள்ளியிலிருந்து செய்தி.\n\n");
        msg.append("மாணவர்: ").append(studentDisplayName).append("\n");
        msg.append("வகுப்பு: ").append(student.getClassName()).append("\n");
        msg.append("வருகை: ").append(student.getAttendancePercent()).append("%\n");

        String riskLevel = student.getRiskLevel() != null ? student.getRiskLevel() : "Low";

        if (riskLevel.equals("Critical")) {
            msg.append("\n\u26A0\uFE0F உங்கள் மகன்/மகள் பள்ளியை விட்டு வெளியேறும் ஆபத்தில் உள்ளார். " +
                    "உடனடியாக பள்ளியை தொடர்பு கொள்ளவும்.\n");
        } else if (riskLevel.equals("High")) {
            msg.append("\n\u26A0\uFE0F கவலைக்குரிய அறிகுறிகள் காணப்படுகின்றன. " +
                    "இந்த வாரம் பள்ளியை சந்திக்கவும்.\n");
        } else {
            msg.append("\nசில அறிகுறிகள் கவனிக்கப்பட்டுள்ளன. கண்காணிக்கப்படுகிறார்.\n");
        }

        msg.append("\nதொடர்பு: ").append(school.getPhone() != null ? school.getPhone() : "-");
        msg.append("\nதலைமை ஆசிரியர்: ").append(school.getHeadmasterName() != null ? school.getHeadmasterName() : "-");

        return msg.toString();
    }
}

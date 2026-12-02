package com.project.back_end.services;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Appointment;
import com.project.back_end.models.Doctor;
import com.project.back_end.repo.AppointmentRepository;
import com.project.back_end.repo.DoctorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final TokenService tokenService;

    // 2. Constructor Injection
    public DoctorService(DoctorRepository doctorRepository,
                         AppointmentRepository appointmentRepository,
                         TokenService tokenService) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.tokenService = tokenService;
    }

    // 4. getDoctorAvailability Method
    @Transactional(readOnly = true)
    public List<String> getDoctorAvailability(Long doctorId, LocalDate date) {
        Optional<Doctor> doctorOpt = doctorRepository.findById(doctorId);
        if (doctorOpt.isEmpty()) {
            return List.of();
        }

        Doctor doctor = doctorOpt.get();
        List<String> availableSlots = doctor.getAvailableTimes();
        if (availableSlots == null || availableSlots.isEmpty()) {
            return List.of();
        }

        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);

        List<Appointment> bookedAppointments =
                appointmentRepository.findByDoctorIdAndAppointmentTimeBetween(doctorId, startOfDay, endOfDay);

        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");
        Set<String> bookedTimes = bookedAppointments.stream()
                .map(app -> app.getAppointmentTime().toLocalTime().format(timeFormatter))
                .collect(Collectors.toSet());

        return availableSlots.stream()
                .filter(slot -> {
                    String slotStart = slot.contains("-") ? slot.split("-")[0].trim() : slot.trim();
                    return !bookedTimes.contains(slotStart);
                })
                .collect(Collectors.toList());
    }

    // 5. saveDoctor Method
    @Transactional
    public int saveDoctor(Doctor doctor) {
        try {
            if (doctorRepository.findByEmail(doctor.getEmail()) != null) {
                return -1;
            }
            doctorRepository.save(doctor);
            return 1;
        } catch (Exception e) {
            return 0;
        }
    }

    // 6. updateDoctor Method
    @Transactional
    public int updateDoctor(Doctor doctor) {
        try {
            if (doctor.getId() == null || !doctorRepository.existsById(doctor.getId())) {
                return -1;
            }
            doctorRepository.save(doctor);
            return 1;
        } catch (Exception e) {
            return 0;
        }
    }

    // 7. getDoctors Method
    @Transactional(readOnly = true)
    public List<Doctor> getDoctors() {
        List<Doctor> doctors = doctorRepository.findAll();
        initializeAvailableTimes(doctors);
        return doctors;
    }

    // 8. deleteDoctor Method
    @Transactional
    public int deleteDoctor(long id) {
        try {
            Optional<Doctor> doctorOpt = doctorRepository.findById(id);
            if (doctorOpt.isEmpty()) {
                return -1;
            }
            appointmentRepository.deleteAllByDoctorId(id);
            doctorRepository.delete(doctorOpt.get());
            return 1;
        } catch (Exception e) {
            return 0;
        }
    }

    // 9. validateDoctor Method
    public ResponseEntity<Map<String, String>> validateDoctor(Login login) {
        Map<String, String> response = new HashMap<>();
        Doctor doctor = doctorRepository.findByEmail(login.getIdentifier());

        if (doctor == null || !doctor.getPassword().equals(login.getPassword())) {
            response.put("message", "Invalid email or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        String token = tokenService.generateToken(doctor.getEmail());
        response.put("token", token);
        return ResponseEntity.ok(response);
    }

    // 10. findDoctorByName Method
    @Transactional(readOnly = true)
    public Map<String, Object> findDoctorByName(String name) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> doctors = doctorRepository.findByNameLike(name);
        initializeAvailableTimes(doctors);
        response.put("doctors", doctors);
        return response;
    }

    // 11. filterDoctorsByNameSpecilityandTime Method
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorsByNameSpecilityandTime(String name, String specialty, String amOrPm) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> doctors = doctorRepository.findByNameContainingIgnoreCaseAndSpecialtyIgnoreCase(name, specialty);
        List<Doctor> filteredDoctors = filterDoctorByTime(doctors, amOrPm);
        response.put("doctors", filteredDoctors);
        return response;
    }

    // 12. filterDoctorByTime Method (Hilfsmethode für eine bestehende Liste)
    public List<Doctor> filterDoctorByTime(List<Doctor> doctors, String amOrPm) {
        initializeAvailableTimes(doctors);
        if (amOrPm == null || amOrPm.trim().isEmpty()) {
            return doctors;
        }

        return doctors.stream()
                .filter(doctor -> {
                    List<String> times = doctor.getAvailableTimes();
                    if (times == null || times.isEmpty()) {
                        return false;
                    }
                    return times.stream().anyMatch(slot -> isSlotInPeriod(slot, amOrPm));
                })
                .collect(Collectors.toList());
    }

    // 13. filterDoctorByNameAndTime Method
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorByNameAndTime(String name, String amOrPm) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> doctors = doctorRepository.findByNameLike(name);
        List<Doctor> filteredDoctors = filterDoctorByTime(doctors, amOrPm);
        response.put("doctors", filteredDoctors);
        return response;
    }

    // 14. filterDoctorByNameAndSpecility Method
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorByNameAndSpecility(String name, String specialty) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> doctors = doctorRepository.findByNameContainingIgnoreCaseAndSpecialtyIgnoreCase(name, specialty);
        initializeAvailableTimes(doctors);
        response.put("doctors", doctors);
        return response;
    }

    // 15. filterDoctorByTimeAndSpecility Method
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorByTimeAndSpecility(String specialty, String amOrPm) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> doctors = doctorRepository.findBySpecialtyIgnoreCase(specialty);
        List<Doctor> filteredDoctors = filterDoctorByTime(doctors, amOrPm);
        response.put("doctors", filteredDoctors);
        return response;
    }

    // 16. filterDoctorBySpecility Method
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorBySpecility(String specialty) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> doctors = doctorRepository.findBySpecialtyIgnoreCase(specialty);
        initializeAvailableTimes(doctors);
        response.put("doctors", doctors);
        return response;
    }

    // 17. filterDoctorsByTime Method (filtert alle Ärzte nach AM/PM)
    @Transactional(readOnly = true)
    public Map<String, Object> filterDoctorsByTime(String amOrPm) {
        Map<String, Object> response = new HashMap<>();
        List<Doctor> allDoctors = doctorRepository.findAll();
        List<Doctor> filteredDoctors = filterDoctorByTime(allDoctors, amOrPm);
        response.put("doctors", filteredDoctors);
        return response;
    }

    // Hilfsmethode zum sicheren Laden der Lazy-Collection innerhalb der Transaktion
    private void initializeAvailableTimes(List<Doctor> doctors) {
        doctors.forEach(doctor -> {
            if (doctor.getAvailableTimes() != null) {
                doctor.getAvailableTimes().size();
            }
        });
    }

    // Hilfsmethode zum Prüfen von AM/PM-Zeitslots
    private boolean isSlotInPeriod(String slot, String amOrPm) {
        if (slot == null || slot.isBlank()) {
            return false;
        }
        String normalizedSlot = slot.trim().toUpperCase();
        String targetPeriod = amOrPm.trim().toUpperCase();

        if (normalizedSlot.contains("AM") || normalizedSlot.contains("PM")) {
            return normalizedSlot.contains(targetPeriod);
        }

        try {
            String startPart = normalizedSlot.contains("-") ? normalizedSlot.split("-")[0].trim() : normalizedSlot;
            int hour = Integer.parseInt(startPart.split(":")[0]);
            if ("AM".equals(targetPeriod)) {
                return hour < 12;
            } else if ("PM".equals(targetPeriod)) {
                return hour >= 12;
            }
        } catch (Exception ignored) {
            return false;
        }
        return false;
    }
}

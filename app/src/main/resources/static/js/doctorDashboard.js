/**
 * doctorDashboard.js
 * This script handles the doctor dashboard functionality for viewing and filtering patient appointments:
 * - Loads appointments for a selected date (default: today)
 * - Filters appointments by patient name in real time
 * - Dynamically renders patient appointment rows in a table
 */

// 1. Import Required Modules
// Import getAllAppointments to fetch appointments from the backend
import { getAllAppointments } from "./services/appointmentRecordService.js";
// Import createPatientRow to generate a table row for each patient appointment
import { createPatientRow } from "./components/patientRows.js";

// 2. Initialize Global Variables
// Get the table body where patient rows will be added
const patientTableBody = document.getElementById("patientTableBody");

// Initialize selectedDate with today's date in 'YYYY-MM-DD' format
let selectedDate = new Date().toISOString().split("T")[0];

// Get the saved token from localStorage (used for authenticated API calls)
const token = localStorage.getItem("token");

// Initialize patientName to null (used for filtering by name)
let patientName = "null";

// 3. Setup Search Bar Functionality
// Add an 'input' event listener to the search bar
const searchBar = document.getElementById("searchBar");
if (searchBar) {
  searchBar.addEventListener("input", (event) => {
    // Trim and check the input value on each keystroke
    const query = event.target.value.trim();

    // If not empty, use it as the patientName for filtering; else reset to "null" (as expected by backend)
    patientName = query !== "" ? query : "null";

    // Reload the appointments list with the updated filter
    loadAppointments();
  });
}

// 4. Bind Event Listeners to Filter Controls
// Add a click listener to the "Today" button
const todayButton = document.getElementById("todayButton");
const datePicker = document.getElementById("datePicker");

if (todayButton) {
  todayButton.addEventListener("click", () => {
    // Set selectedDate to today's date
    selectedDate = new Date().toISOString().split("T")[0];

    // Update the date picker UI to match
    if (datePicker) {
      datePicker.value = selectedDate;
    }

    // Reload the appointments for today
    loadAppointments();
  });
}

// Add a change event listener to the date picker
if (datePicker) {
  // Set initial date picker value to today
  datePicker.value = selectedDate;

  datePicker.addEventListener("change", (event) => {
    // Update selectedDate with the new value
    selectedDate = event.target.value;

    // Reload the appointments for that specific date
    loadAppointments();
  });
}

/**
 * Function: loadAppointments
 * Purpose: Fetch and display appointments based on selected date and optional patient name.
 */
async function loadAppointments() {
  try {
    // Step 1: Call getAllAppointments with selectedDate, patientName, and token
    const response = await getAllAppointments(selectedDate, patientName, token);
    const appointments = response?.appointments || response || [];

    // Step 2: Clear the table body content before rendering new rows
    patientTableBody.innerHTML = "";

    // Step 3: If no appointments are returned, display a message row
    if (!appointments || appointments.length === 0) {
      patientTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="no-appointments">No Appointments found for today.</td>
        </tr>
      `;
      return;
    }

    // Step 4: If appointments exist, loop through each appointment and render a table row
    appointments.forEach((appointment) => {
      // Construct a 'patient' object with id, name, phone, and email
      const patient = {
        id: appointment.patientId || appointment.patient?.id || appointment.id,
        name: appointment.patientName || appointment.patient?.name || "N/A",
        phone: appointment.patientPhone || appointment.patient?.phone || "N/A",
        email: appointment.patientEmail || appointment.patient?.email || "N/A",
      };

      // Call createPatientRow to generate a table row for the appointment
      const row = createPatientRow(patient, appointment);

      // Append each row to the table body
      patientTableBody.appendChild(row);
    });
  } catch (error) {
    // Step 5: Catch and handle any errors during fetch
    console.error("Error loading appointments:", error);
    if (patientTableBody) {
      patientTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="error-message">Error loading appointments. Try again later.</td>
        </tr>
      `;
    }
  }
}

// 5. Initial Render on Page Load
// When the page is fully loaded (DOMContentLoaded):
document.addEventListener("DOMContentLoaded", () => {
  // Call renderContent() if defined (assumes it sets up the UI layout)
  if (typeof renderContent === "function") {
    renderContent();
  }

  // Call loadAppointments() to display today's appointments by default
  loadAppointments();
});

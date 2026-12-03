/**
 * adminDashboard.js
 * This script handles the admin dashboard functionality for managing doctors:
 * - Loads all doctor cards
 * - Filters doctors by name, time, or specialty
 * - Adds a new doctor via modal form
 */

// 1. Import Required Modules
import { openModal } from "../components/modals.js";
import { getDoctors, filterDoctors, saveDoctor } from "./services/doctorServices.js";
import { createDoctorCard } from "./components/doctorCard.js";


// 2. Event Binding for "Add Doctor" button
// When clicked, it opens a modal form using openModal('addDoctor')
const addDocBtn = document.getElementById("addDocBtn");
if (addDocBtn) {
  addDocBtn.addEventListener("click", () => {
    openModal("addDoctor");
  });
}

// 3. Load Doctor Cards on Page Load
// When the DOM is fully loaded, call loadDoctorCards() to fetch and display all doctors
document.addEventListener("DOMContentLoaded", () => {
  loadDoctorCards();
});

/**
 * Function: loadDoctorCards
 * Purpose: Fetch all doctors from the service layer and display them as cards in the dashboard.
 */
async function loadDoctorCards() {
  try {
    // Call getDoctors() from the service layer
    const doctors = await getDoctors();

    // Render the fetched doctors
    renderDoctorCards(doctors);
  } catch (error) {
    // Handle any fetch errors by logging them
    console.error("Error loading doctor cards:", error);
  }
}

// 4. Implement Search and Filter Logic
// Attach 'input' and 'change' event listeners to the search bar and filter dropdowns
const searchBar = document.getElementById("searchBar");
const filterTime = document.getElementById("filterTime");
const filterSpecialty = document.getElementById("filterSpecialty");

if (searchBar) searchBar.addEventListener("input", filterDoctorsOnChange);
if (filterTime) filterTime.addEventListener("change", filterDoctorsOnChange);
if (filterSpecialty) filterSpecialty.addEventListener("change", filterDoctorsOnChange);

/**
 * Function: filterDoctorsOnChange
 * Purpose: Filter doctors based on name, available time, and specialty on any input change.
 */
async function filterDoctorsOnChange() {
  try {
    // Read values from the search bar and filters, and normalize empty values to null
    const name = searchBar?.value.trim() || null;
    const time = filterTime?.value || null;
    const specialty = filterSpecialty?.value || null;

    // Call filterDoctors(name, time, specialty) from the service layer
    const response = await filterDoctors(name, time, specialty);
    const doctors = response.doctors || [];

    // Check if doctors are found
    if (doctors.length > 0) {
      renderDoctorCards(doctors);
    } else {
      // If no doctors match the filter, show a message
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = `<p class="no-results">No doctors found with the given filters.</p>`;
    }
  } catch (error) {
    // Catch and display any errors with an alert
    console.error("Error filtering doctors:", error);
    alert("An error occurred while filtering doctors. Please try again.");
  }
}

/**
 * Function: renderDoctorCards
 * Purpose: A helper/utility function to render a list of doctors passed to it.
 * @param {Array} doctors - List of doctor objects to render.
 */
function renderDoctorCards(doctors) {
  // Clear the current content area
  const contentDiv = document.getElementById("content");
  contentDiv.innerHTML = "";

  // Loop through the doctors and append each card to the content area
  doctors.forEach((doctor) => {
    const card = createDoctorCard(doctor);
    contentDiv.appendChild(card);
  });
}

/**
 * Function: adminAddDoctor
 * Purpose: Collect form data from the modal and add a new doctor to the system.
 * Note: Attached to window so it can be triggered by the modal form's submit handler.
 * @param {Event} [event] - Optional form submit event.
 */
window.adminAddDoctor = async function (event) {
  if (event) event.preventDefault();

  try {
    // Collect input values from the modal form
    const name = document.getElementById("doctorName")?.value.trim();
    const email = document.getElementById("doctorEmail")?.value.trim();
    const phone = document.getElementById("doctorPhone")?.value.trim();
    const password = document.getElementById("doctorPassword")?.value;
    const specialty = document.getElementById("doctorSpecialty")?.value;

    // Collect any checked checkbox values for doctor availability
    const availabilityCheckboxes = document.querySelectorAll('input[name="availability"]:checked');
    const availableTimes = Array.from(availabilityCheckboxes).map((cb) => cb.value);

    // Retrieve the authentication token from localStorage
    const token = localStorage.getItem("token");

    // If no token is found, show an alert and stop execution
    if (!token) {
      alert("Authentication token missing. Please log in again as Admin.");
      return;
    }

    // Build a doctor object with the form values
    const doctor = {
      name,
      email,
      phone,
      password,
      specialty,
      availableTimes,
    };

    // Call saveDoctor(doctor, token) from the service layer
    const result = await saveDoctor(doctor, token);

    // Handle the response
    if (result.success) {
      // Show a success message
      alert(result.message || "Doctor added successfully!");

      // Close the modal (if a closeModal helper or modal element exists) and reload the page/list
      const modal = document.getElementById("modal");
      if (modal) modal.style.display = "none";

      window.location.reload();
    } else {
      // If saving fails, show an error message
      alert(result.message || "Failed to add doctor.");
    }
  } catch (error) {
    console.error("Error in adminAddDoctor:", error);
    alert("An unexpected error occurred while adding the doctor.");
  }
};

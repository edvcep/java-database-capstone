/**
 * adminDashboard.js
 * This script handles the admin dashboard functionality for managing doctors:
 * - Loads all doctor cards
 * - Filters doctors by name, time, or specialty
 * - Adds a new doctor via modal form
 */

// 1. Import Required Modules (Absolute paths from /static prevent token-URL path issues)
import { openModal } from './components/modals.js';
import { getDoctors, filterDoctors, saveDoctor } from './services/doctorServices.js';
import { createDoctorCard } from './components/doctorCard.js';

// Make openModal globally accessible for inline onclick attributes (e.g., in header.js)
window.openModal = openModal;

// 2. Event Binding for "Add Doctor" button
const addDocBtn = document.getElementById("addDocBtn");
if (addDocBtn) {
  addDocBtn.addEventListener("click", () => {
    openModal("addDoctor");
  });
}

// 3. Load Doctor Cards & Bind Search/Filter Listeners on Page Load
// 3. Load Doctor Cards & Bind Search/Filter Listeners via Event Delegation
document.addEventListener("DOMContentLoaded", () => {
    loadDoctorCards();
  });
  
  document.addEventListener("input", (e) => {
    if (e.target && e.target.id === "searchBar") {
      filterDoctorsOnChange();
    }
  });
  
  document.addEventListener("change", (e) => {
    if (e.target && (e.target.id === "timeFilter" || e.target.id === "specialtyFilter")) {
      filterDoctorsOnChange();
    }
  });

/**
 * Function: loadDoctorCards
 * Purpose: Fetch all doctors from the service layer and display them as cards in the dashboard.
 */
async function loadDoctorCards() {
  try {
    const doctors = await getDoctors();
    renderDoctorCards(Array.isArray(doctors) ? doctors : (doctors?.doctors || []));
  } catch (error) {
    console.error("Error loading doctor cards:", error);
  }
}

/**
 * Function: filterDoctorsOnChange
 * Purpose: Filter doctors based on name, available time, and specialty on any input change.
 */
async function filterDoctorsOnChange() {
  try {
    const name = document.getElementById("searchBar")?.value.trim() || null;
    const time = document.getElementById("timeFilter")?.value || null;
    const specialty = document.getElementById("specialtyFilter")?.value || null;

    const response = await filterDoctors(name, time, specialty);
    const doctors = Array.isArray(response) ? response : (response?.doctors || []);

    if (doctors.length > 0) {
      renderDoctorCards(doctors);
    } else {
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = `<p class="no-results">No doctors found with the given filters.</p>`;
    }
  } catch (error) {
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
  const contentDiv = document.getElementById("content");
  contentDiv.innerHTML = "";

  doctors.forEach((doctor) => {
    const card = createDoctorCard(doctor);
    contentDiv.appendChild(card);
  });
}

/**
 * Function: adminAddDoctor
 * Purpose: Collect form data from the modal and add a new doctor to the system.
 */
window.adminAddDoctor = async function (event) {
  if (event) event.preventDefault();

  try {
    const name = document.getElementById("doctorName")?.value.trim();
    const email = document.getElementById("doctorEmail")?.value.trim();
    const phone = document.getElementById("doctorPhone")?.value.trim();
    const password = document.getElementById("doctorPassword")?.value;
    const specialty = document.getElementById("specialization")?.value;

    const availabilityCheckboxes = document.querySelectorAll('input[name="availability"]:checked');
    const availableTimes = Array.from(availabilityCheckboxes).map((cb) => cb.value);

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Authentication token missing. Please log in again as Admin.");
      return;
    }

    const doctor = {
      name,
      email,
      phone,
      password,
      specialty,
      availableTimes,
    };

    const result = await saveDoctor(doctor, token);

    if (result.success) {
      alert(result.message || "Doctor added successfully!");

      const modal = document.getElementById("modal");
      if (modal) modal.style.display = "none";

      window.location.reload();
    } else {
      alert(result.message || "Failed to add doctor.");
    }
  } catch (error) {
    console.error("Error in adminAddDoctor:", error);
    alert("An unexpected error occurred while adding the doctor.");
  }
};

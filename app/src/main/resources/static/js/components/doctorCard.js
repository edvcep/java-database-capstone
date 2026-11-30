// Import the overlay function for booking appointments from loggedPatient.js
import { showBookingOverlay } from "../loggedPatient.js";

// Import the deleteDoctor API function to remove doctors (admin role) from doctorServices.js
import { deleteDoctor } from "../services/doctorServices.js";

// Import function to fetch patient details (used during booking) from patientServices.js
import { getPatientData } from "../services/patientServices.js";

// Function to create and return a DOM element for a single doctor card
export function createDoctorCard(doctor) {
  // Create the main container for the doctor card
  const card = document.createElement("div");
  card.classList.add("doctor-card");

  // Retrieve the current user role from localStorage
  const role = localStorage.getItem("userRole");

  // Create a div to hold doctor information
  const infoDiv = document.createElement("div");
  infoDiv.classList.add("doctor-info");

  // Create and set the doctor’s name
  const name = document.createElement("h3");
  name.textContent = doctor.name;

  // Create and set the doctor's specialization
  const specialization = document.createElement("p");
  specialization.textContent = `Specialization: ${doctor.specialty || doctor.specialization}`;

  // Create and set the doctor's email
  const email = document.createElement("p");
  email.textContent = `Email: ${doctor.email}`;

  // Create and list available appointment times
  const availability = document.createElement("p");
  const times = Array.isArray(doctor.availability)
    ? doctor.availability.join(", ")
    : doctor.availability || "Not specified";
  availability.textContent = `Available Times: ${times}`;

  // Append all info elements to the doctor info container
  infoDiv.appendChild(name);
  infoDiv.appendChild(specialization);
  infoDiv.appendChild(email);
  infoDiv.appendChild(availability);

  // Create a container for card action buttons
  const actionsDiv = document.createElement("div");
  actionsDiv.classList.add("card-actions");

  // === ADMIN ROLE ACTIONS ===
  if (role === "admin") {
    // Create a delete button
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Delete";
    removeBtn.classList.add("delete-btn");

    // Add click handler for delete button
    removeBtn.addEventListener("click", async () => {
      // 1. Confirm deletion
      const confirmed = confirm(`Are you sure you want to delete Dr. ${doctor.name}?`);
      if (!confirmed) return;

      // 2. Get the admin token from localStorage
      const token = localStorage.getItem("token");

      try {
        // 3. Call API to delete the doctor
        const result = await deleteDoctor(doctor.id, token);

        // 4. Show result and remove card if successful
        if (result && result.success !== false) {
          alert("Doctor deleted successfully.");
          card.remove();
        } else {
          alert(result?.message || "Failed to delete doctor.");
        }
      } catch (error) {
        console.error("Error deleting doctor:", error);
        alert("An error occurred while deleting the doctor.");
      }
    });

    // Add delete button to actions container
    actionsDiv.appendChild(removeBtn);
  }

  // === PATIENT (NOT LOGGED-IN) ROLE ACTIONS ===
  else if (role === "patient") {
    // Create a book now button
    const bookNow = document.createElement("button");
    bookNow.textContent = "Book Now";
    bookNow.classList.add("book-btn");

    // Alert patient to log in before booking
    bookNow.addEventListener("click", () => {
      alert("Patient needs to login first.");
    });

    // Add button to actions container
    actionsDiv.appendChild(bookNow);
  }

  // === LOGGED-IN PATIENT ROLE ACTIONS ===
  else if (role === "loggedPatient") {
    // Create a book now button
    const bookNow = document.createElement("button");
    bookNow.textContent = "Book Now";
    bookNow.classList.add("book-btn");

    // Handle booking logic for logged-in patient
    bookNow.addEventListener("click", async (e) => {
      const token = localStorage.getItem("token");

      // Redirect if token not available
      if (!token) {
        alert("Session expired. Please log in again.");
        window.location.href = "/login.html";
        return;
      }

      try {
        // Fetch patient data with token
        const patientData = await getPatientData(token);

        // Show booking overlay UI with doctor and patient info
        showBookingOverlay(e, doctor, patientData);
      } catch (error) {
        console.error("Error fetching patient data:", error);
        alert("Could not load patient details for booking.");
      }
    });

    // Add button to actions container
    actionsDiv.appendChild(bookNow);
  }

  // Append doctor info and action buttons to the card
  card.appendChild(infoDiv);
  card.appendChild(actionsDiv);

  // Return the complete doctor card element
  return card;
}

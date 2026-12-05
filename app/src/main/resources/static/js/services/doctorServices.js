/**
 * doctorServices.js
 * Service layer for all doctor-related API requests.
 * Keeps communication logic cleanly separated from the UI logic.
 */

// 1. Import API Base URL
// Centralizes the base URL to avoid hardcoding it across multiple files
import { API_BASE_URL } from "../config/config.js";

// 2. Set Doctor API Endpoint
// Base endpoint for all doctor-related actions
const DOCTOR_API = API_BASE_URL + '/doctor';

/**
 * Function: getDoctors
 * Purpose: Fetch the list of all doctors from the API (used in Admin & Patient dashboards).
 * @returns {Promise<Array>} An array of all doctors, or an empty array if an error occurs.
 */
export async function getDoctors() {
  try {
    // Send a GET request to the DOCTOR_API endpoint
    const response = await fetch(DOCTOR_API, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Convert the response to JSON
    const data = await response.json();

    // Return the 'doctors' array from the response (fallback to an empty array)
    return data.doctors || [];
  } catch (error) {
    // Log the error and return an empty array to prevent breaking the frontend
    console.error("Error fetching doctors (getDoctors):", error);
    return [];
  }
}

/**
 * Function: deleteDoctor
 * Purpose: Delete a specific doctor using their ID and an authentication token.
 * @param {string|number} id - The doctor's unique ID.
 * @param {string} token - The Admin authentication token.
 * @returns {Promise<{success: boolean, message: string}>} Deletion status and server message.
 */
export async function deleteDoctor(id, token) {
  try {
    // Construct the full endpoint URL including the doctor ID and token as path parameters
    const url = `${DOCTOR_API}/${id}/${token}`;

    // Send a DELETE request to the endpoint
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Convert the response to JSON
    const data = await response.json();

    // Return a structured response with success status and message
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Doctor deleted successfully." : "Failed to delete doctor.")
    };
  } catch (error) {
    // Log any errors and return a default failure response to prevent frontend crashes
    console.error("Error deleting doctor (deleteDoctor):", error);
    return {
      success: false,
      message: "A network or server error occurred while deleting the doctor."
    };
  }
}

/**
 * Function: saveDoctor
 * Purpose: Save (create) a new doctor using a POST request (powers the "Add Doctor" modal).
 * @param {Object} doctor - The doctor object containing all details (name, email, availability, etc.).
 * @param {string} token - The Admin authentication token.
 * @returns {Promise<{success: boolean, message: string}>} Creation status and server message.
 */
export async function saveDoctor(doctor, token) {
  try {
    // Construct the endpoint URL including the token in the path
    const url = `${DOCTOR_API}/${token}`;

    // Send a POST request with JSON content-type headers and serialized doctor data in the body
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(doctor)
    });

    // Parse the JSON response
    const data = await response.json();

    // Return a structured response with success status and message from the server
    return {
      success: response.ok,
      message: data.message || (response.ok ? "Doctor saved successfully." : "Failed to save doctor.")
    };
  } catch (error) {
    // Catch and log errors for debugging, then return a failure response
    console.error("Error saving doctor (saveDoctor):", error);
    return {
      success: false,
      message: "An error occurred while saving the doctor."
    };
  }
}

/**
 * Function: filterDoctors
 * Purpose: Fetch doctors based on filtering criteria (name, time, and specialty) for real-time search.
 * @param {string|null} name - Doctor's name (or null/empty string).
 * @param {string|null} time - Availability time (or null/empty string).
 * @param {string|null} specialty - Medical specialty (or null/empty string).
 * @returns {Promise<{doctors: Array}>} An object containing the filtered 'doctors' array.
 */
export async function filterDoctors(name, time, specialty) {
  try {
    // Handle cases where no filters are applied by passing 'null' safely
    const filterName = name ? encodeURIComponent(name) : 'null';
    const today = new Date().toLocaleDateString('en-CA'); // Ergibt z. B. "2026-12-05"
    const filterTime = time ? encodeURIComponent(time) : 'null';
    const filterSpecialty = specialty ? encodeURIComponent(specialty) : 'null';

    // Construct the GET request URL with name, time, and specialty as path parameters
    const url = `${DOCTOR_API}/filter/${filterName}/${filterTime}/${filterSpecialty}`;

    // Send the GET request
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Check if the response is OK
    if (response.ok) {
      // Parse and return the doctor data
      const data = await response.json();
      return data;
    } else {
      // Log the error and return an object with an empty 'doctors' array
      console.error(`Server error while filtering doctors: Status ${response.status}`);
      return { doctors: [] };
    }
  } catch (error) {
    // Catch any other errors, alert the user, and return a default empty result
    console.error("Error filtering doctors (filterDoctors):", error);
    alert("An error occurred while filtering doctors. Please try again later.");
    return { doctors: [] };
  }
}

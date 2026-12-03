// Import the openModal function to handle showing login popups/modals
import { openModal } from "../components/modals.js";

// Import the base API URL from the config file
import { API_BASE_URL } from "../config/config.js";

// Define constants for the admin and doctor login API endpoints using the base URL
const ADMIN_API = API_BASE_URL + "/admin";
const DOCTOR_API = API_BASE_URL + "/doctor/login";

// Use the window.onload event to ensure DOM elements are available after page load
window.onload = function () {
  // Select the "adminLogin" and "doctorLogin" buttons using getElementById
  const adminBtn = document.getElementById("adminBtn");
  const doctorBtn = document.getElementById("doctorBtn");

  // If the admin login button exists, add a click event listener
  if (adminBtn) {
    adminBtn.addEventListener("click", () => {
      openModal("adminLogin");
    });
  }

  // If the doctor login button exists, add a click event listener
  if (doctorBtn) {
    doctorBtn.addEventListener("click", () => {
      openModal("doctorLogin");
    });
  }
};

// Define a function named adminLoginHandler on the global window object
window.adminLoginHandler = async function () {
  try {
    // Step 1: Get the entered username and password from the input fields
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    // Step 2: Create an admin object with these credentials
    const admin = { identifier: username, password };


    // Step 3: Use fetch() to send a POST request to the ADMIN_API endpoint
    const response = await fetch(ADMIN_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(admin),
    });

    // Step 4: If the response is successful
    if (response.ok) {
      const data = await response.json();
      localStorage.setItem("token", data.token);
      selectRole("admin");
    } 
    // Step 5: If login fails or credentials are invalid
    else {
      alert("Invalid credentials!");
    }
  } catch (error) {
    // Step 6: Handle network or server errors
    console.error("Admin login error:", error);
    alert("An unexpected error occurred during login. Please try again.");
  }
};

// Define a function named doctorLoginHandler on the global window object
window.doctorLoginHandler = async function () {
  try {
    // Step 1: Get the entered email and password from the input fields
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Step 2: Create a doctor object with these credentials
    const doctor = { identifier: email, password };

    // Step 3: Use fetch() to send a POST request to the DOCTOR_API endpoint
    const response = await fetch(DOCTOR_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doctor),
    });

    // Step 4: If login is successful
    if (response.ok) {
      const data = await response.json();
      localStorage.setItem("token", data.token);
      selectRole("doctor");
    } 
    // Step 5: If login fails
    else {
      alert("Invalid credentials!");
    }
  } catch (error) {
    // Step 6: Log the error to the console and show a generic error message
    console.error("Doctor login error:", error);
    alert("An unexpected error occurred during login. Please try again.");
  }
};

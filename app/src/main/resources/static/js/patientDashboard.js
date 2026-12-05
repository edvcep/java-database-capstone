// patientDashboard.js
import { getDoctors, filterDoctors } from './services/doctorServices.js';
import { openModal } from './components/modals.js';
import { createDoctorCard } from './components/doctorCard.js';
import { patientSignup, patientLogin } from './services/patientServices.js';

// openModal global verfügbar machen, damit header.js die Modals öffnen kann
window.openModal = openModal;

document.addEventListener("DOMContentLoaded", () => {
  loadDoctorCards();

  const btn = document.getElementById("patientSignup");
  if (btn) {
    btn.addEventListener("click", () => openModal("patientSignup"));
  }

  const loginBtn = document.getElementById("patientLogin");
  if (loginBtn) {
    loginBtn.addEventListener("click", () => openModal("patientLogin"));
  }
});

// Event-Delegation für Suchleiste und Filter-Dropdowns (funktioniert auch nach DOM-Updates)
document.addEventListener("input", (e) => {
  if (e.target && e.target.id === "searchBar") {
    filterDoctorsOnChange();
  }
});

document.addEventListener("change", (e) => {
  if (e.target && (e.target.id === "filterTime" || e.target.id === "filterSpecialty")) {
    filterDoctorsOnChange();
  }
});

function loadDoctorCards() {
  getDoctors()
    .then(doctors => {
      const contentDiv = document.getElementById("content");
      if (!contentDiv) return;
      contentDiv.innerHTML = "";

      const doctorList = Array.isArray(doctors) ? doctors : (doctors?.doctors || []);
      doctorList.forEach(doctor => {
        const card = createDoctorCard(doctor);
        contentDiv.appendChild(card);
      });
    })
    .catch(error => {
      console.error("Failed to load doctors:", error);
    });
}

function filterDoctorsOnChange() {
  const searchBarVal = document.getElementById("searchBar")?.value.trim() || "";
  const filterTimeVal = document.getElementById("filterTime")?.value || "";
  const filterSpecialtyVal = document.getElementById("filterSpecialty")?.value || "";

  const name = searchBarVal.length > 0 ? searchBarVal : null;
  const time = filterTimeVal.length > 0 ? filterTimeVal : null;
  const specialty = filterSpecialtyVal.length > 0 ? filterSpecialtyVal : null;

  filterDoctors(name, time, specialty)
    .then(response => {
      const doctors = Array.isArray(response) ? response : (response?.doctors || []);
      const contentDiv = document.getElementById("content");
      if (!contentDiv) return;
      contentDiv.innerHTML = "";

      if (doctors.length > 0) {
        doctors.forEach(doctor => {
          const card = createDoctorCard(doctor);
          contentDiv.appendChild(card);
        });
      } else {
        contentDiv.innerHTML = "<p>No doctors found with the given filters.</p>";
      }
    })
    .catch(error => {
      console.error("Failed to filter doctors:", error);
      alert("❌ An error occurred while filtering doctors.");
    });
}

window.signupPatient = async function () {
  try {
    const name = document.getElementById("name")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;
    const phone = document.getElementById("phone")?.value.trim();
    const address = document.getElementById("address")?.value.trim();

    const data = { name, email, password, phone, address };
    const { success, message } = await patientSignup(data);
    if (success) {
      alert(message);
      const modal = document.getElementById("modal");
      if (modal) {
        modal.classList.remove("show");
        modal.style.display = "none";
      }
      window.location.reload();
    } else {
      alert(message);
    }
  } catch (error) {
    console.error("Signup failed:", error);
    alert("❌ An error occurred while signing up.");
  }
};

window.loginPatient = async function () {
  try {
    const email = document.getElementById("email")?.value.trim();
    const password = document.getElementById("password")?.value;

    const data = {
      identifier: email, // Passend zum Login.java DTO im Backend
      password
    };

    const response = await patientLogin(data);

    if (response.ok) {
      const result = await response.json();
      localStorage.setItem('token', result.token); // Zuerst Token speichern
      selectRole('loggedPatient'); // Danach weiterleiten
    } else {
      alert('❌ Invalid credentials!');
    }
  } catch (error) {
    alert("❌ Failed to Login");
    console.log("Error :: loginPatient :: ", error);
  }
};

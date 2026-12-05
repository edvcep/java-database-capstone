// modals.js
export function openModal(type) {
  let modalContent = '';

  if (type === 'addDoctor') {
    modalContent = `
      <h2>Add Doctor</h2>
      <form onsubmit="return false;">
        <input type="text" id="doctorName" placeholder="Doctor Name" class="input-field">
        <select id="specialization" class="input-field select-dropdown">
          <option value="">Specialization</option>
          <option value="cardiologist">Cardiologist</option>
          <option value="dermatologist">Dermatologist</option>
          <option value="neurologist">Neurologist</option>
          <option value="pediatrician">Pediatrician</option>
          <option value="orthopedic">Orthopedic</option>
          <option value="gynecologist">Gynecologist</option>
          <option value="psychiatrist">Psychiatrist</option>
          <option value="dentist">Dentist</option>
          <option value="ophthalmologist">Ophthalmologist</option>
          <option value="ent">ENT Specialist</option>
          <option value="urologist">Urologist</option>
          <option value="oncologist">Oncologist</option>
          <option value="gastroenterologist">Gastroenterologist</option>
          <option value="general">General Physician</option>
        </select>
        <input type="email" id="doctorEmail" placeholder="Email" autocomplete="email" class="input-field">
        <input type="password" id="doctorPassword" placeholder="Password" autocomplete="new-password" class="input-field">
        <input type="tel" id="doctorPhone" placeholder="Mobile No." class="input-field">
        <div class="availability-container">
          <label class="availabilityLabel">Select Availability:</label>
          <div class="checkbox-group">
            <label><input type="checkbox" name="availability" value="09:00-10:00"> 9:00 AM - 10:00 AM</label>
            <label><input type="checkbox" name="availability" value="10:00-11:00"> 10:00 AM - 11:00 AM</label>
            <label><input type="checkbox" name="availability" value="11:00-12:00"> 11:00 AM - 12:00 PM</label>
            <label><input type="checkbox" name="availability" value="12:00-13:00"> 12:00 PM - 1:00 PM</label>
          </div>
        </div>
        <button type="button" class="dashboard-btn" id="saveDoctorBtn">Save</button>
      </form>
    `;
  } else if (type === 'patientLogin') {
    modalContent = `
      <h2>Patient Login</h2>
      <form onsubmit="return false;">
        <input type="email" id="email" placeholder="Email" autocomplete="username" class="input-field">
        <input type="password" id="password" placeholder="Password" autocomplete="current-password" class="input-field">
        <button type="button" class="dashboard-btn" id="loginBtn">Login</button>
      </form>
    `;
  } else if (type === 'patientSignup') {
    modalContent = `
      <h2>Patient Signup</h2>
      <form onsubmit="return false;">
        <input type="text" id="name" placeholder="Name" autocomplete="name" class="input-field">
        <input type="email" id="email" placeholder="Email" autocomplete="username" class="input-field">
        <input type="password" id="password" placeholder="Password" autocomplete="new-password" class="input-field">
        <input type="tel" id="phone" placeholder="Phone" autocomplete="tel" class="input-field">
        <input type="text" id="address" placeholder="Address" autocomplete="street-address" class="input-field">
        <button type="button" class="dashboard-btn" id="signupBtn">Signup</button>
      </form>
    `;
  } else if (type === 'adminLogin') {
    modalContent = `
      <h2>Admin Login</h2>
      <form onsubmit="return false;">
        <input type="text" id="username" name="username" placeholder="Username" autocomplete="username" class="input-field">
        <input type="password" id="password" name="password" placeholder="Password" autocomplete="current-password" class="input-field">
        <button type="button" class="dashboard-btn" id="adminLoginBtn">Login</button>
      </form>
    `;
  } else if (type === 'doctorLogin') {
    modalContent = `
      <h2>Doctor Login</h2>
      <form onsubmit="return false;">
        <input type="email" id="email" placeholder="Email" autocomplete="username" class="input-field">
        <input type="password" id="password" placeholder="Password" autocomplete="current-password" class="input-field">
        <button type="button" class="dashboard-btn" id="doctorLoginBtn">Login</button>
      </form>
    `;
  } else {
    console.error(`Unbekannter Modal-Typ: ${type}`);
    return;
  }

  const modal = document.getElementById('modal');
  document.getElementById('modal-body').innerHTML = modalContent;
  modal.style.display = 'flex';
  modal.classList.add('show');

  document.getElementById('closeModal').onclick = () => {
    modal.classList.remove('show');
    modal.style.display = 'none';
  };

  

  if (type === 'patientSignup') {
    document.getElementById('signupBtn').addEventListener('click', signupPatient);
  } else if (type === 'patientLogin') {
    document.getElementById('loginBtn').addEventListener('click', loginPatient);
  } else if (type === 'addDoctor') {
    document.getElementById('saveDoctorBtn').addEventListener('click', window.adminAddDoctor);
  } else if (type === 'adminLogin') {
    document.getElementById('adminLoginBtn').addEventListener('click', adminLoginHandler);
  } else if (type === 'doctorLogin') {
    document.getElementById('doctorLoginBtn').addEventListener('click', doctorLoginHandler);
  }
}


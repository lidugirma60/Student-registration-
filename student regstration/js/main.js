// main.js - render login/register UI, use auth.js helpers
import { registerStudent, authenticateStudent, getCurrentUser } from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
    const authArea = document.getElementById('auth-area');
    const goLogin = document.getElementById('go-login');
    const goRegister = document.getElementById('go-register');

    // Redirect if already logged in
    if(getCurrentUser()){
        window.location.href = 'portal.html';
        return;
    }

    goLogin.addEventListener('click', () => renderLogin());
    goRegister.addEventListener('click', () => renderRegister());

    function renderLogin(){
        authArea.classList.remove('hidden');
        authArea.innerHTML = `
            <div class="card auth-container">
                <h2>Student Login</h2>
                <form id="login-form">
                    <div class="form-group"><label>Username</label><input type="text" name="username" required></div>
                    <div class="form-group"><label>Password</label><input type="password" name="password" required></div>
                    <div class="form-actions">
                        <button class="btn" type="submit">Login</button>
                        <button class="btn-outline" type="button" id="to-register">Register</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('to-register').addEventListener('click', renderRegister);

        document.getElementById('login-form').addEventListener('submit', e=>{
            e.preventDefault();
            const formData = Object.fromEntries(new FormData(e.target).entries());
            const user = authenticateStudent(formData);
            if(user){
                window.location.href = 'portal.html';
            } else alert('Invalid credentials!');
        });
    }

    function renderRegister(){
        authArea.classList.remove('hidden');
        authArea.innerHTML = `
            <div class="card auth-container">
                <h2>Student Registration</h2>
                <form id="register-form">

                    <h3>Basic Info</h3>
                    <div class="form-group"><label>Full Name</label><input type="text" name="fullName" required></div>
                    <div class="form-group"><label>Age</label><input type="number" name="age" required></div>
                    <div class="form-group"><label>Date of Birth</label><input type="date" name="dob" required></div>
                    <div class="form-group"><label>Gender</label>
                        <select name="gender" required>
                            <option value="">Select</option>
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div class="form-group"><label>Nationality</label><input type="text" name="nationality" required></div>

                    <h3>Contact Info</h3>
                    <div class="form-group"><label>Email</label><input type="email" name="email" required></div>
                    <div class="form-group"><label>Phone Number</label><input type="text" name="phone" required></div>

                    <h3>Family Info</h3>
                    <div class="form-group"><label>Father's Name</label><input type="text" name="fatherName" required></div>
                    <div class="form-group"><label>Mother's Name</label><input type="text" name="motherName" required></div>

                    <h3>Academic Info</h3>
                    <div class="form-group"><label>Department</label>
                        <select name="department" required>
                            <option value="">Select Department</option>
                            <option>Computer Science</option>
                            <option>IT</option>
                            <option>Software Engineering</option>
                            <option>Electrical Engineering</option>
                            <option>Law</option>
                            <option>Medicine</option>
                            <option>Business Management</option>
                        </select>
                    </div>
                    <div class="form-group"><label>Year</label>
                        <select name="year" required><option value="">Select Year</option><option>1</option><option>2</option><option>3</option><option>4</option></select>
                    </div>
                    <div class="form-group"><label>Semester</label>
                        <select name="semester" required><option value="">Select Semester</option><option>1</option><option>2</option></select>
                    </div>

                    <h3>Account Security</h3>
                    <div class="form-group"><label>Username</label><input type="text" name="username" required></div>
                    <div class="form-group"><label>Password</label><input type="password" name="password" required></div>
                    <div class="form-group"><label>Confirm Password</label><input type="password" name="confirmPassword" required></div>

                    <div class="form-actions">
                        <button type="submit" class="btn">Register</button>
                        <button type="button" id="cancel-register" class="btn-outline">Cancel</button>
                    </div>

                </form>
            </div>
        `;

        document.getElementById('cancel-register').addEventListener('click', renderLogin);

        document.getElementById('register-form').addEventListener('submit', e=>{
            e.preventDefault();
            const formData = Object.fromEntries(new FormData(e.target).entries());
            if(formData.password !== formData.confirmPassword){
                alert("Passwords do not match!");
                return;
            }
            registerStudent(formData);
            alert("Registration successful!");
            location.href = "portal.html";
        });
    }
});

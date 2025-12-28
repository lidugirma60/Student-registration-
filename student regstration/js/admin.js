// admin.js - simple admin auth + manage courses + view students
import { getStudents, saveStudents } from './auth.js'; // note: auth.js exports getStudents in module; if not, use localStorage directly
import { getCourses, saveCourses, addCourse } from './courses.js';

const ADMIN_KEY = 'hu_admin_logged';

// simple admin credentials (demo)
const ADMIN_CRED = { username: 'admin', password: 'password123' };

function setAdminLogged(v){
    localStorage.setItem(ADMIN_KEY, v ? '1' : '0');
}

function adminIsLogged(){
    return localStorage.getItem(ADMIN_KEY) === '1';
}

document.addEventListener('DOMContentLoaded', () => {
    const adminApp = document.getElementById('admin-app');
    const path = location.pathname.split('/').pop();

    if(path === 'admin-login.html'){
        // login page
        const form = document.getElementById('admin-login-form');
        form && form.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('admin-username').value.trim();
            const p = document.getElementById('admin-password').value.trim();
            if(u === ADMIN_CRED.username && p === ADMIN_CRED.password){
                setAdminLogged(true);
                window.location.href = 'admin-dashboard.html';
            } else {
                alert('Admin credentials incorrect.');
            }
        });
        return;
    }

    // admin-dashboard.html
    if(!adminIsLogged()){
        window.location.href = 'admin-login.html';
        return;
    }

    renderAdminDashboard();

    const logout = document.getElementById('admin-logout');
    if(logout) logout.addEventListener('click', (e)=>{ e.preventDefault(); setAdminLogged(false); window.location.href='index.html'; });
});

function renderAdminDashboard(){
    const app = document.getElementById('admin-app');
    const students = JSON.parse(localStorage.getItem('hu_students') || '[]');
    const courses = getCourses();

    app.innerHTML = `
        <div class="card">
            <h2>Admin Dashboard</h2>
            <p>Students registered: <strong>${students.length}</strong></p>
        </div>

        <div class="card" style="margin-top:0.8rem">
            <h3>Add Course</h3>
            <form id="add-course-form">
                <div style="display:flex;gap:0.6rem">
                    <input id="course-code" placeholder="Code (e.g. CSC 501)" required>
                    <input id="course-title" placeholder="Course title" required>
                    <input id="course-credits" placeholder="Credits" type="number" required style="width:80px">
                    <input id="course-instructor" placeholder="Instructor" required>
                    <button class="btn" type="submit">Add</button>
                </div>
            </form>
        </div>

        <div class="card" style="margin-top:0.8rem">
            <h3>Courses</h3>
            <div id="courses-list">
                ${courses.map(c => `<div style="display:flex;justify-content:space-between;padding:0.5rem;border-bottom:1px solid #eef2f6"><div><strong>${c.code}</strong> — ${c.title} (${c.credits})<br><small>${c.instructor}</small></div><div><button class="btn-outline btn-sm" data-id="${c.id}" data-action="delete">Delete</button></div></div>`).join('')}
            </div>
        </div>

        <div class="card" style="margin-top:0.8rem">
            <h3>Students</h3>
            <div id="students-list">
                ${students.map(s => `<div style="padding:0.5rem;border-bottom:1px solid #eef2f6"><strong>${s.fullName}</strong> — ${s.studentId} — ${s.email}<br><small>Courses: ${(s.registeredCourses||[]).length} — Documents: ${(s.documents||[]).length}</small></div>`).join('')}
            </div>
        </div>
    `;

    document.getElementById('add-course-form').addEventListener('submit', (e)=>{
        e.preventDefault();
        const code = document.getElementById('course-code').value.trim();
        const title = document.getElementById('course-title').value.trim();
        const credits = parseInt(document.getElementById('course-credits').value, 10) || 3;
        const instructor = document.getElementById('course-instructor').value.trim();
        if(!code || !title) { alert('Provide code & title'); return; }
        addCourse({ code, title, credits, instructor });
        alert('Course added.');
        renderAdminDashboard();
    });

    document.querySelectorAll('button[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const current = getCourses().filter(c => c.id !== id);
            saveCourses(current);
            renderAdminDashboard();
        });
    });
}

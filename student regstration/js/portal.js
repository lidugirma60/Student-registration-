// portal.js - Student Portal with all features
import { getCurrentUser, clearCurrentUser, getStudents } from './auth.js';
import { getCourses, ensureDefaultCourses, registerCourseForStudent } from './courses.js';

document.addEventListener('DOMContentLoaded', () => {
    ensureDefaultCourses();

    const app = document.getElementById('portal-app');
    const logoutLink = document.getElementById('logout-link');

    const user = getCurrentUser();
    if(!user){
        window.location.href = 'index.html';
        return;
    }

    // Render main layout
    function renderLayout(contentHtml){
        app.innerHTML = `
            <div class="dashboard-sidebar-layout">
                <aside class="dashboard-sidebar">
                    <div class="sidebar-header"><h3>Student Portal</h3></div>
                    <nav class="sidebar-nav">
                        <a class="sidebar-nav-item active" data-section="home">Dashboard</a>
                        <a class="sidebar-nav-item" data-section="profile">Profile</a>
                        <a class="sidebar-nav-item" data-section="course-registration">Course Registration</a>
                        <a class="sidebar-nav-item" data-section="registered-courses">Registered Courses</a>
                        <a class="sidebar-nav-item" data-section="documents">Documents</a>
                        <a class="sidebar-nav-item" data-section="exam-results">Exam Results</a>
                        <a class="sidebar-nav-item" data-section="financial">Financial</a>
                        <a class="sidebar-nav-item logout-item" data-section="logout">Logout</a>
                    </nav>
                </aside>
                <div class="dashboard-main">
                    ${contentHtml}
                </div>
            </div>
        `;

        // Sidebar event listeners
        document.querySelectorAll('.sidebar-nav-item').forEach(a => {
            a.addEventListener('click', () => {
                document.querySelectorAll('.sidebar-nav-item').forEach(x => x.classList.remove('active'));
                a.classList.add('active');
                const section = a.getAttribute('data-section');
                if(section === 'logout'){
                    clearCurrentUser();
                    window.location.href = 'index.html';
                } else {
                    renderSection(section);
                }
            });
        });
    }

    // Dashboard
    function renderDashboard(){
        const count = (user.registeredCourses || []).length;
        const html = `
            <div class="dashboard-header card">
                <h1>Welcome, ${user.fullName}</h1>
                <p>Student ID: ${user.studentId} — Program: ${user.department || user.profile?.intendedProgram || 'N/A'}</p>
            </div>

            <div class="dashboard-content">
                <div class="dashboard-stats card">
                    <div style="display:flex;gap:1rem;flex-wrap:wrap">
                        <div class="stat-card card" style="padding:0.8rem">
                            <h4>Registered Courses</h4>
                            <p style="font-size:1.4rem;font-weight:700">${count}</p>
                        </div>
                        <div class="stat-card card" style="padding:0.8rem">
                            <h4>Quick Actions</h4>
                            <div style="display:flex;gap:0.6rem;margin-top:0.6rem">
                                <button class="btn" id="quick-register">Course Registration</button>
                                <button class="btn-outline" id="quick-docs">Upload Document</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div id="section-container" class="card" style="margin-top:1rem">
                    <h3>Recent Activity</h3>
                    <ul>
                        <li>Welcome to the portal — ${new Date().toLocaleDateString()}</li>
                        <li>Registered courses: ${count}</li>
                    </ul>
                </div>
            </div>
        `;
        renderLayout(html);
        document.getElementById('quick-register').addEventListener('click', ()=> renderSection('course-registration'));
        document.getElementById('quick-docs').addEventListener('click', ()=> renderSection('documents'));
    }

    // Profile with course registration inside
    function renderProfile(){
        const html = `
            <div class="dashboard-header card">
                <h2>Profile</h2>
                <p>Manage your personal and academic info</p>
            </div>
            <div class="card">
                <h4>Basic Info</h4>
                <div><strong>Full Name:</strong> ${user.fullName}</div>
                <div><strong>Age:</strong> ${user.profile?.age || ''}</div>
                <div><strong>DOB:</strong> ${user.profile?.dob || ''}</div>
                <div><strong>Gender:</strong> ${user.profile?.gender || ''}</div>
                <div><strong>Nationality:</strong> ${user.profile?.nationality || ''}</div>
            </div>
            <div class="card" style="margin-top:1rem">
                <h4>Contact Info</h4>
                <div><strong>Email:</strong> ${user.email}</div>
                <div><strong>Phone:</strong> ${user.profile?.phone || ''}</div>
            </div>
            <div class="card" style="margin-top:1rem">
                <h4>Family Info</h4>
                <div><strong>Father's Name:</strong> ${user.profile?.fatherName || ''}</div>
                <div><strong>Mother's Name:</strong> ${user.profile?.motherName || ''}</div>
            </div>
            <div class="card" style="margin-top:1rem">
                <h4>Academic Info</h4>
                <div><strong>Department:</strong> ${user.department || ''}</div>
                <div><strong>Year:</strong> ${user.year || ''}</div>
                <div><strong>Semester:</strong> ${user.semester || ''}</div>
            </div>
        `;
        renderLayout(html);

        // Course registration box inside profile
        const container = document.querySelector('.dashboard-main');
        const courseBox = document.createElement('div');
        courseBox.className = 'card';
        courseBox.style.marginTop = '1rem';
        container.appendChild(courseBox);

        updateCourseBox(courseBox);
    }

    function updateCourseBox(el){
        const courses = getCourses();
        const registered = user.registeredCourses || [];
        el.innerHTML = `<h4>Available Courses</h4>
            <div style="display:flex;flex-direction:column;gap:0.6rem">
            ${courses.map(c => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:0.6rem;border:1px solid #eef2f6;border-radius:8px">
                    <div>
                        <strong>${c.code}</strong> — ${c.title}<br><small>${c.credits} credits | ${c.instructor}</small>
                    </div>
                    <div>
                        ${registered.includes(c.id) ? '<span class="status-badge success">Registered</span>' : `<button class="btn btn-sm" data-id="${c.id}">Add Course</button>`}
                    </div>
                </div>
            `).join('')}
            </div>
        `;
        el.querySelectorAll('button[data-id]').forEach(b => {
            b.addEventListener('click', () => {
                registerCourseForStudent(user, b.getAttribute('data-id'));
                alert('Course added.');
                renderSection('profile');
            });
        });
    }

    function renderCourseRegistration(){
        const courses = getCourses();
        const html = `
            <div class="dashboard-header card"><h2>Course Registration</h2></div>
            <div class="card">
                <h4>Available Courses</h4>
                <div style="display:flex;flex-direction:column;gap:0.6rem">
                ${courses.map(c => `
                    <div style="display:flex;align-items:center;justify-content:space-between;padding:0.6rem;border:1px solid #eef2f6;border-radius:8px">
                        <div><strong>${c.code}</strong> — ${c.title}<br><small>${c.credits} credits | ${c.instructor}</small></div>
                        <div>${(user.registeredCourses || []).includes(c.id) ? '<span class="status-badge success">Registered</span>' : `<button class="btn btn-sm" data-id="${c.id}">Add Course</button>`}</div>
                    </div>
                `).join('')}
                </div>
            </div>
        `;
        renderLayout(html);
        document.querySelectorAll('button[data-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                registerCourseForStudent(user, btn.getAttribute('data-id'));
                alert('Course added.');
                renderSection('course-registration');
            });
        });
    }

    function renderRegisteredCourses(){
        const courses = getCourses();
        const reg = (user.registeredCourses || []).map(id => courses.find(c=>c.id===id)).filter(Boolean);
        const html = `
            <div class="dashboard-header card"><h2>Registered Courses</h2></div>
            <div class="card">
                ${reg.length === 0 ? '<p>No courses registered yet.</p>' : ''}
                <div style="display:flex;flex-direction:column;gap:0.6rem">
                    ${reg.map(c => `
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem;border:1px solid #eef2f6;border-radius:8px">
                            <div><strong>${c.code}</strong> — ${c.title}<br><small>${c.credits} credits</small></div>
                            <button class="btn-outline btn-sm" data-id="${c.id}">Remove</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        renderLayout(html);
        document.querySelectorAll('button[data-id]').forEach(btn => {
            btn.addEventListener('click', ()=>{
                const cid = btn.getAttribute('data-id');
                user.registeredCourses = (user.registeredCourses||[]).filter(x=>x!==cid);
                // update storage
                const students = JSON.parse(localStorage.getItem('hu_students')||'[]');
                const idx = students.findIndex(s=>s.studentId===user.studentId);
                if(idx>-1){ students[idx]=user; localStorage.setItem('hu_students',JSON.stringify(students)); localStorage.setItem('hu_current_user', JSON.stringify(user)); }
                renderSection('registered-courses');
            });
        });
    }

    function renderDocuments(){
        const html = `
            <div class="dashboard-header card"><h2>Documents</h2></div>
            <div class="card">
                <h4>Upload Documents</h4>
                <input type="file" id="doc-upload" accept=".pdf,.doc,.docx,.jpg,.png" />
                <div id="docs-list" style="margin-top:0.6rem"></div>
            </div>
        `;
        renderLayout(html);

        document.getElementById('doc-upload').addEventListener('change',(e)=>{
            const f = e.target.files[0];
            if(!f) return;
            const meta = {name:f.name,size:f.size,uploadedAt:new Date().toISOString()};
            user.documents = user.documents || [];
            user.documents.push(meta);
            const students = JSON.parse(localStorage.getItem('hu_students')||'[]');
            const idx = students.findIndex(s=>s.studentId===user.studentId);
            if(idx>-1){students[idx]=user; localStorage.setItem('hu_students',JSON.stringify(students)); localStorage.setItem('hu_current_user',JSON.stringify(user));}
            renderSection('documents');
        });

        const list = user.documents||[];
        const container = document.getElementById('docs-list');
        if(list.length===0) container.innerHTML='<p>No documents uploaded yet.</p>';
        else container.innerHTML = list.map(d=>`<div style="padding:0.4rem;border:1px solid #eef2f6;border-radius:6px;margin-bottom:0.4rem"><strong>${d.name}</strong> — ${(d.size/1024).toFixed(1)} KB — ${new Date(d.uploadedAt).toLocaleString()}</div>`).join('');
    }

    function renderExamResults(){
        renderLayout(`<div class="dashboard-header card"><h2>Exam Results</h2></div><div class="card"><p>Exam results demo content here.</p></div>`);
    }

    function renderFinancial(){
        renderLayout(`<div class="dashboard-header card"><h2>Financial</h2></div><div class="card"><p>Account balance demo: ETB 2,500.00</p></div>`);
    }

    function renderSection(section){
        switch(section){
            case 'home': renderDashboard(); break;
            case 'profile': renderProfile(); break;
            case 'course-registration': renderCourseRegistration(); break;
            case 'registered-courses': renderRegisteredCourses(); break;
            case 'documents': renderDocuments(); break;
            case 'exam-results': renderExamResults(); break;
            case 'financial': renderFinancial(); break;
            default: renderDashboard();
        }
    }

    renderDashboard();

    logoutLink.addEventListener('click',(e)=>{
        e.preventDefault();
        clearCurrentUser();
        window.location.href='index.html';
    });
});

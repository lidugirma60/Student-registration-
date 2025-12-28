// auth.js - student registration and authentication helpers (uses localStorage)

const STORAGE_KEYS = {
    STUDENTS: 'hu_students',
    CURRENT: 'hu_current_user'
};

// return array
export function getStudents(){
    try{
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.STUDENTS) || '[]');
    }catch(e){
        return [];
    }
}

export function saveStudents(arr){
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(arr));
}

export function saveCurrentUser(student){
    localStorage.setItem(STORAGE_KEYS.CURRENT, JSON.stringify(student));
}

export function getCurrentUser(){
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT) || 'null');
}

export function clearCurrentUser(){
    localStorage.removeItem(STORAGE_KEYS.CURRENT);
}

// generate a simple student id HU + year + sequence
export function generateStudentId(){
    const base = 'HU' + new Date().getFullYear().toString().slice(-2);
    const students = getStudents();
    const seq = (students.length + 1).toString().padStart(4,'0');
    return `${base}${seq}`;
}

// create and save student object
export function registerStudent(data){
    const students = getStudents();
    const studentId = generateStudentId();

    const student = {
        studentId,

        // BASIC INFORMATION
        fullName: data.fullName || "",
        age: data.age || "",
        dob: data.dob || "",
        gender: data.gender || "",
        nationality: data.nationality || "",

        // CONTACT INFORMATION
        email: data.email || "",
        phone: data.phone || "",

        // FAMILY INFORMATION
        fatherName: data.fatherName || "",
        motherName: data.motherName || "",

        // ACADEMIC INFO
        department: data.department || "",
        year: data.year || "",
        semester: data.semester || "",

        // ACCOUNT SECURITY
        username: data.username || "",
        password: data.password || "",

        createdAt: new Date().toISOString(),
        registeredCourses: [],
        documents: []
    };

    students.push(student);
    saveStudents(students);
    saveCurrentUser(student);

    return student;
}

// authenticate by studentId or username + password
export function authenticateStudent({studentId, username, password}){
    const students = getStudents();
    const found = students.find(s => 
        (studentId ? s.studentId === studentId : true) &&
        (username ? s.username === username : true) &&
        (password ? s.password === password : true)
    );
    if(found){
        saveCurrentUser(found);
        return found;
    }
    return null;
}

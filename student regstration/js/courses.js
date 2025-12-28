// courses.js - course storage and manipulation (simple localStorage)
const COURSES_KEY = 'hu_courses';

export function getCourses(){
    try{
        return JSON.parse(localStorage.getItem(COURSES_KEY) || '[]');
    }catch(e){
        return [];
    }
}

export function saveCourses(arr){
    localStorage.setItem(COURSES_KEY, JSON.stringify(arr));
}

export function addCourse(course){
    const list = getCourses();
    course.id = (Date.now()+Math.floor(Math.random()*999)).toString(36);
    list.push(course);
    saveCourses(list);
    return course;
}

export function findCourseById(id){
    return getCourses().find(c => c.id === id);
}

export function ensureDefaultCourses(){
    const existing = getCourses();
    if(existing.length === 0){
        const defaults = [
            { id: 'csc405', code:'CSC 405', title:'Machine Learning', credits:3, instructor:'Dr. David Wilson' },
            { id: 'csc407', code:'CSC 407', title:'Web Development', credits:3, instructor:'Prof. Lisa Anderson' },
            { id: 'csc401', code:'CSC 401', title:'Advanced Algorithms', credits:3, instructor:'Dr. Sarah Johnson' },
            { id: 'mth401', code:'MTH 401', title:'Advanced Calculus', credits:3, instructor:'Dr. Emily Davis' }
        ];
        saveCourses(defaults);
    }
}

// register a course for a student object and update storage (student = object)
export function registerCourseForStudent(student, courseId){
    if(!student.registeredCourses) student.registeredCourses = [];
    if(!student.registeredCourses.includes(courseId)) {
        student.registeredCourses.push(courseId);
    }
    // update in students list
    const students = JSON.parse(localStorage.getItem('hu_students') || '[]');
    const idx = students.findIndex(s => s.studentId === student.studentId);
    if(idx > -1){
        students[idx] = student;
        localStorage.setItem('hu_students', JSON.stringify(students));
        localStorage.setItem('hu_current_user', JSON.stringify(student));
    }
}

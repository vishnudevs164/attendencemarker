document.addEventListener('DOMContentLoaded', () => {
    const studentNameInput = document.getElementById('student-name');
    const addStudentBtn = document.getElementById('add-student-btn');
    const studentList = document.getElementById('students');
    const saveBtn = document.getElementById('save-btn');
    const resetBtn = document.getElementById('reset-btn');
    const historyList = document.getElementById('history');
    const percentagePara = document.getElementById('percentage');

    let students = JSON.parse(localStorage.getItem('students')) || [];
    let attendance = JSON.parse(localStorage.getItem('attendance')) || {};

    const renderStudents = () => {
        studentList.innerHTML = '';
        students.forEach((student, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${student}</span>
                <div class="attendance-buttons">
                    <button class="present-btn" data-index="${index}">Present</button>
                    <button class="absent-btn" data-index="${index}">Absent</button>
                </div>
            `;
            studentList.appendChild(li);
        });
    };

    const renderHistory = () => {
        historyList.innerHTML = '';
        for (const date in attendance) {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${date}:</strong> ${attendance[date].join(', ')}`;
            historyList.appendChild(li);
        }
    };

    const calculatePercentage = () => {
        const totalDays = Object.keys(attendance).length;
        if (totalDays === 0) {
            percentagePara.textContent = '0%';
            return;
        }

        const totalPresent = students.map(student => {
            let presentCount = 0;
            for (const date in attendance) {
                if (attendance[date][students.indexOf(student)] === 'Present') {
                    presentCount++;
                }
            }
            return presentCount;
        });

        const overallPercentage = (totalPresent.reduce((a, b) => a + b, 0) / (students.length * totalDays)) * 100;
        percentagePara.textContent = `${overallPercentage.toFixed(2)}%`;
    };

    addStudentBtn.addEventListener('click', () => {
        const newStudentName = studentNameInput.value.trim();
        if (newStudentName && !students.includes(newStudentName)) {
            students.push(newStudentName);
            localStorage.setItem('students', JSON.stringify(students));
            renderStudents();
            studentNameInput.value = '';
        }
    });

    studentList.addEventListener('click', (e) => {
        if (e.target.classList.contains('present-btn')) {
            const index = e.target.dataset.index;
            markAttendance(index, 'Present');
        } else if (e.target.classList.contains('absent-btn')) {
            const index = e.target.dataset.index;
            markAttendance(index, 'Absent');
        }
    });

    const markAttendance = (index, status) => {
        const today = new Date().toISOString().slice(0, 10);
        if (!attendance[today]) {
            attendance[today] = new Array(students.length).fill('Absent');
        }
        attendance[today][index] = status;
        const button = studentList.querySelector(`[data-index="${index}"]`).parentElement;
        button.parentElement.style.backgroundColor = status === 'Present' ? '#c8e6c9' : '#ffcdd2';
    };

    saveBtn.addEventListener('click', () => {
        localStorage.setItem('attendance', JSON.stringify(attendance));
        renderHistory();
        calculatePercentage();
    });

    resetBtn.addEventListener('click', () => {
        const today = new Date().toISOString().slice(0, 10);
        delete attendance[today];
        localStorage.setItem('attendance', JSON.stringify(attendance));
        studentList.querySelectorAll('li').forEach(li => {
            li.style.backgroundColor = 'transparent';
        });
        renderHistory();
        calculatePercentage();
    });

    renderStudents();
    renderHistory();
    calculatePercentage();
});
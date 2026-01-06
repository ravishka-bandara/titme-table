// Initialize subjects array
let subjects = [];

// DOM Elements
const subjectNameInput = document.getElementById('subjectName');
const daySelect = document.getElementById('day');
const startTimeInput = document.getElementById('startTime');
const endTimeInput = document.getElementById('endTime');
const locationInput = document.getElementById('location');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const generatePdfBtn = document.getElementById('generatePdfBtn');
const timetablePreview = document.getElementById('timetablePreview');
const subjectsContainer = document.getElementById('subjectsContainer');

// Days of the week
const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Add subject event listener
addSubjectBtn.addEventListener('click', addSubject);

// Generate PDF event listener
generatePdfBtn.addEventListener('click', generatePdf);

// Add subject function
function addSubject() {
    const subjectName = subjectNameInput.value.trim();
    const day = daySelect.value;
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;
    const location = locationInput.value.trim();

    // Validation
    if (!subjectName) {
        alert('Please enter a subject name');
        return;
    }

    if (startTime >= endTime) {
        alert('End time must be after start time');
        return;
    }

    // Create subject object
    const subject = {
        id: Date.now(), // Unique ID
        name: subjectName,
        day: day,
        startTime: startTime,
        endTime: endTime,
        location: location || 'N/A'
    };

    // Add to subjects array
    subjects.push(subject);

    // Clear inputs
    subjectNameInput.value = '';
    locationInput.value = '';
    
    // Update UI
    updateSubjectsList();
    updateTimetablePreview();
}

// Update subjects list
function updateSubjectsList() {
    if (subjects.length === 0) {
        subjectsContainer.innerHTML = '<div class="empty-list">No subjects added</div>';
        return;
    }

    subjectsContainer.innerHTML = subjects.map(subject => `
        <div class="subject-item ${subject.day.toLowerCase()}">
            <div class="subject-info">
                <h4>${subject.name}</h4>
                <p><strong>Day:</strong> ${subject.day}</p>
                <p><strong>Time:</strong> ${formatTime(subject.startTime)} - ${formatTime(subject.endTime)}</p>
                <p><strong>Location:</strong> ${subject.location}</p>
            </div>
            <button class="delete-btn" onclick="deleteSubject(${subject.id})">
                <i class="fas fa-trash"></i> Remove
            </button>
        </div>
    `).join('');
}

// Delete subject function
function deleteSubject(id) {
    subjects = subjects.filter(subject => subject.id !== id);
    updateSubjectsList();
    updateTimetablePreview();
}

// Format time from 24h to 12h
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

// Update timetable preview
function updateTimetablePreview() {
    if (subjects.length === 0) {
        timetablePreview.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-plus"></i>
                <p>No subjects added yet. Add your first subject to see the timetable preview.</p>
            </div>
        `;
        return;
    }

    // Create day headers
    let timetableHTML = daysOfWeek.map(day => `
        <div class="day-header">${day}</div>
    `).join('');

    // Group subjects by day
    const subjectsByDay = {};
    daysOfWeek.forEach(day => {
        subjectsByDay[day] = subjects.filter(subject => subject.day === day);
    });

    // Find the maximum number of subjects in any day
    const maxSubjects = Math.max(...Object.values(subjectsByDay).map(arr => arr.length));

    // Create timetable grid
    for (let i = 0; i < maxSubjects; i++) {
        daysOfWeek.forEach(day => {
            if (subjectsByDay[day][i]) {
                const subject = subjectsByDay[day][i];
                timetableHTML += `
                    <div class="subject-slot ${day.toLowerCase()}">
                        <h4>${subject.name}</h4>
                        <p>${formatTime(subject.startTime)} - ${formatTime(subject.endTime)}</p>
                        <p>${subject.location}</p>
                    </div>
                `;
            } else {
                timetableHTML += `<div class="subject-slot empty"></div>`;
            }
        });
    }

    timetablePreview.innerHTML = timetableHTML;
}

// Generate PDF function
function generatePdf() {
    if (subjects.length === 0) {
        alert('Please add at least one subject before generating PDF');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
    });

    // Title
    doc.setFontSize(20);
    doc.setTextColor(75, 108, 183);
    doc.text('Weekly Timetable', 140, 20, null, null, 'center');

    // Date
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 140, 30, null, null, 'center');

    // Create table data
    const tableData = [];
    
    // Group subjects by day
    const groupedByDay = {};
    daysOfWeek.forEach(day => {
        groupedByDay[day] = subjects.filter(s => s.day === day);
    });

    // Find maximum subjects per day for rows
    const maxRows = Math.max(...Object.values(groupedByDay).map(arr => arr.length));

    // Create table rows
    for (let i = 0; i < maxRows; i++) {
        const row = [];
        daysOfWeek.forEach(day => {
            if (groupedByDay[day][i]) {
                const subject = groupedByDay[day][i];
                row.push(`${subject.name}\n${formatTime(subject.startTime)} - ${formatTime(subject.endTime)}\n${subject.location}`);
            } else {
                row.push('');
            }
        });
        tableData.push(row);
    }

    // Add table headers
    tableData.unshift(daysOfWeek);

    // Create the table
    doc.autoTable({
        head: [tableData[0]],
        body: tableData.slice(1),
        startY: 40,
        theme: 'grid',
        headStyles: {
            fillColor: [75, 108, 183],
            textColor: [255, 255, 255],
            fontStyle: 'bold'
        },
        alternateRowStyles: {
            fillColor: [240, 240, 255]
        },
        styles: {
            fontSize: 10,
            cellPadding: 3,
            lineColor: [200, 200, 200],
            lineWidth: 0.1
        },
        columnStyles: {
            0: { cellWidth: 'auto', fillColor: [255, 240, 240] },
            1: { cellWidth: 'auto', fillColor: [240, 255, 255] },
            2: { cellWidth: 'auto', fillColor: [255, 255, 240] },
            3: { cellWidth: 'auto', fillColor: [240, 255, 240] },
            4: { cellWidth: 'auto', fillColor: [240, 240, 255] },
            5: { cellWidth: 'auto', fillColor: [240, 240, 240] },
            6: { cellWidth: 'auto', fillColor: [255, 240, 255] }
        },
        didDrawPage: function(data) {
            // Footer
            doc.setFontSize(10);
            doc.setTextColor(150, 150, 150);
            doc.text('Timetable Generator - www.example.com', 140, 200, null, null, 'center');
        }
    });

    // Save the PDF
    doc.save(`Timetable_${new Date().toISOString().slice(0, 10)}.pdf`);
}

// Initialize the app
updateSubjectsList();
updateTimetablePreview();
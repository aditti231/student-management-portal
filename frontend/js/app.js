const API = '/api';

// ---------- State ----------
let students = [];
let courses = [];
let enrollments = [];

// ---------- Small helpers ----------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showBanner(message, type = 'success') {
  const el = $('#banner');
  el.textContent = message;
  el.className = `banner ${type}`;
  el.hidden = false;
  clearTimeout(showBanner._t);
  showBanner._t = setTimeout(() => (el.hidden = true), 3500);
}

async function api(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ---------- Tabs ----------
$$('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    $$('.tab').forEach((t) => t.classList.remove('active'));
    $$('.panel').forEach((p) => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.target).classList.add('active');
  });
});

// ================= STUDENTS =================
async function loadStudents() {
  const params = new URLSearchParams();
  const search = $('#studentSearch').value.trim();
  const status = $('#studentStatusFilter').value;
  if (search) params.set('search', search);
  if (status) params.set('status', status);

  students = await api(`/students?${params.toString()}`);
  renderStudents();
}

function renderStudents() {
  const list = $('#studentList');
  if (!students.length) {
    list.innerHTML = `<div class="empty-state">No records found. Add the first student card.</div>`;
    return;
  }
  list.innerHTML = students
    .map(
      (s) => `
    <div class="record-card">
      <span class="rec-id">${s.studentId}</span>
      <h3>${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</h3>
      <p>${escapeHtml(s.email)}</p>
      <p>Year ${s.year || 1}</p>
      <span class="tag status-${s.status}">${s.status}</span>
      <div class="record-actions">
        <button class="btn btn-sm btn-ghost" onclick="editStudent('${s._id}')">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteStudent('${s._id}')">Delete</button>
      </div>
    </div>`
    )
    .join('');
}

function studentFormFields(s = {}) {
  return `
    <label>Student ID
      <input name="studentId" value="${s.studentId || ''}" required />
    </label>
    <label>First name
      <input name="firstName" value="${s.firstName || ''}" required />
    </label>
    <label>Last name
      <input name="lastName" value="${s.lastName || ''}" required />
    </label>
    <label>Email
      <input type="email" name="email" value="${s.email || ''}" required />
    </label>
    <label>Year
      <input type="number" name="year" min="1" max="6" value="${s.year || 1}" />
    </label>
    <label>Status
      <select name="status">
        ${['active', 'inactive', 'graduated']
          .map((opt) => `<option value="${opt}" ${s.status === opt ? 'selected' : ''}>${opt}</option>`)
          .join('')}
      </select>
    </label>
  `;
}

$('#newStudentBtn').addEventListener('click', () => {
  openModal('New Student Card', studentFormFields(), async (data) => {
    await api('/students', { method: 'POST', body: JSON.stringify(data) });
    showBanner('Student added to the ledger.');
    await loadStudents();
  });
});

window.editStudent = (id) => {
  const s = students.find((x) => x._id === id);
  openModal('Edit Student Card', studentFormFields(s), async (data) => {
    await api(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    showBanner('Student record updated.');
    await loadStudents();
  });
};

window.deleteStudent = async (id) => {
  if (!confirm('Remove this student and all their enrollments?')) return;
  try {
    await api(`/students/${id}`, { method: 'DELETE' });
    showBanner('Student removed.', 'success');
    await Promise.all([loadStudents(), loadEnrollments()]);
  } catch (err) {
    showBanner(err.message, 'error');
  }
};

$('#studentSearch').addEventListener('input', debounce(loadStudents, 300));
$('#studentStatusFilter').addEventListener('change', loadStudents);

// ================= COURSES =================
async function loadCourses() {
  const dept = $('#courseDeptFilter').value.trim();
  const params = new URLSearchParams();
  if (dept) params.set('department', dept);
  courses = await api(`/courses?${params.toString()}`);
  renderCourses();
  populateCourseSelectCache();
}

function renderCourses() {
  const list = $('#courseList');
  if (!courses.length) {
    list.innerHTML = `<div class="empty-state">No courses on file yet. Add the first one.</div>`;
    return;
  }
  list.innerHTML = courses
    .map(
      (c) => `
    <div class="record-card">
      <span class="rec-id">${c.courseCode}</span>
      <h3>${escapeHtml(c.title)}</h3>
      <p>${escapeHtml(c.department)} &middot; ${c.credits} credits</p>
      <p>Instructor: ${escapeHtml(c.instructor || 'TBA')}</p>
      <span class="tag">cap ${c.capacity}</span>
      <div class="record-actions">
        <button class="btn btn-sm btn-ghost" onclick="editCourse('${c._id}')">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteCourse('${c._id}')">Delete</button>
      </div>
    </div>`
    )
    .join('');
}

function courseFormFields(c = {}) {
  return `
    <label>Course code
      <input name="courseCode" value="${c.courseCode || ''}" required />
    </label>
    <label>Title
      <input name="title" value="${c.title || ''}" required />
    </label>
    <label>Department
      <input name="department" value="${c.department || ''}" required />
    </label>
    <label>Credits
      <input type="number" name="credits" min="1" max="6" value="${c.credits || 3}" required />
    </label>
    <label>Capacity
      <input type="number" name="capacity" min="1" value="${c.capacity || 30}" required />
    </label>
    <label>Instructor
      <input name="instructor" value="${c.instructor || ''}" />
    </label>
  `;
}

$('#newCourseBtn').addEventListener('click', () => {
  openModal('New Course Card', courseFormFields(), async (data) => {
    data.credits = Number(data.credits);
    data.capacity = Number(data.capacity);
    await api('/courses', { method: 'POST', body: JSON.stringify(data) });
    showBanner('Course added to the catalog.');
    await loadCourses();
  });
});

window.editCourse = (id) => {
  const c = courses.find((x) => x._id === id);
  openModal('Edit Course Card', courseFormFields(c), async (data) => {
    data.credits = Number(data.credits);
    data.capacity = Number(data.capacity);
    await api(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    showBanner('Course updated.');
    await loadCourses();
  });
};

window.deleteCourse = async (id) => {
  if (!confirm('Remove this course and all its enrollments?')) return;
  try {
    await api(`/courses/${id}`, { method: 'DELETE' });
    showBanner('Course removed.');
    await Promise.all([loadCourses(), loadEnrollments()]);
  } catch (err) {
    showBanner(err.message, 'error');
  }
};

$('#courseDeptFilter').addEventListener('input', debounce(loadCourses, 300));

// ================= ENROLLMENTS =================
async function loadEnrollments() {
  enrollments = await api('/enrollments');
  renderEnrollments();
}

function renderEnrollments() {
  const body = $('#enrollmentBody');
  if (!enrollments.length) {
    body.innerHTML = `<tr><td colspan="5" class="empty-state">No enrollments recorded yet.</td></tr>`;
    return;
  }
  body.innerHTML = enrollments
    .map((e) => {
      const studentLabel = e.student ? `${e.student.firstName} ${e.student.lastName}` : '(removed)';
      const courseLabel = e.course ? `${e.course.courseCode} &middot; ${e.course.title}` : '(removed)';
      return `
      <tr>
        <td>${escapeHtml(studentLabel)}</td>
        <td>${courseLabel}</td>
        <td>${escapeHtml(e.semester)}</td>
        <td><span class="grade-pill">${e.grade || 'IP'}</span></td>
        <td>
          <button class="btn btn-sm btn-ghost" onclick="editGrade('${e._id}')">Grade</button>
          <button class="btn btn-sm btn-danger" onclick="deleteEnrollment('${e._id}')">Withdraw</button>
        </td>
      </tr>`;
    })
    .join('');
}

function populateCourseSelectCache() {
  // no-op placeholder kept for clarity of data flow; select options are
  // built fresh each time the enrollment modal opens (see below)
}

$('#newEnrollmentBtn').addEventListener('click', () => {
  const studentOptions = students
    .map((s) => `<option value="${s._id}">${s.studentId} &mdash; ${s.firstName} ${s.lastName}</option>`)
    .join('');
  const courseOptions = courses
    .map((c) => `<option value="${c._id}">${c.courseCode} &mdash; ${c.title}</option>`)
    .join('');

  if (!students.length || !courses.length) {
    showBanner('Add at least one student and one course before enrolling.', 'error');
    return;
  }

  openModal(
    'Enroll Student in Course',
    `
    <label>Student
      <select name="student" required>${studentOptions}</select>
    </label>
    <label>Course
      <select name="course" required>${courseOptions}</select>
    </label>
    <label>Semester
      <input name="semester" placeholder="e.g. Fall 2024" required />
    </label>
  `,
    async (data) => {
      await api('/enrollments', { method: 'POST', body: JSON.stringify(data) });
      showBanner('Enrollment recorded.');
      await loadEnrollments();
    }
  );
});

window.editGrade = (id) => {
  const e = enrollments.find((x) => x._id === id);
  openModal(
    'Record Grade',
    `
    <label>Grade
      <select name="grade">
        ${['IP', 'A', 'B', 'C', 'D', 'F', 'W']
          .map((g) => `<option value="${g}" ${e.grade === g ? 'selected' : ''}>${g}</option>`)
          .join('')}
      </select>
    </label>
  `,
    async (data) => {
      await api(`/enrollments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
      showBanner('Grade recorded.');
      await loadEnrollments();
    }
  );
};

window.deleteEnrollment = async (id) => {
  if (!confirm('Withdraw this student from the course?')) return;
  try {
    await api(`/enrollments/${id}`, { method: 'DELETE' });
    showBanner('Enrollment withdrawn.');
    await loadEnrollments();
  } catch (err) {
    showBanner(err.message, 'error');
  }
};

// ================= MODAL =================
function openModal(title, fieldsHtml, onSubmit) {
  $('#modalTitle').textContent = title;
  const form = $('#modalForm');
  form.innerHTML = `
    ${fieldsHtml}
    <div class="field-error" id="modalError" hidden></div>
    <div class="form-actions">
      <button type="button" class="btn btn-ghost" id="modalCancel">Cancel</button>
      <button type="submit" class="btn btn-primary">Save</button>
    </div>
  `;
  $('#modalBackdrop').hidden = false;
  $('#modalCancel').addEventListener('click', closeModal);

  form.onsubmit = async (evt) => {
    evt.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await onSubmit(data);
      closeModal();
    } catch (err) {
      const errEl = $('#modalError');
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  };
}

function closeModal() {
  $('#modalBackdrop').hidden = true;
}
$('#modalClose').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modalBackdrop') closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#modalBackdrop').hidden) closeModal();
});

// ================= Utilities =================
function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ================= Init =================
(async function init() {
  try {
    await Promise.all([loadStudents(), loadCourses()]);
    await loadEnrollments();
  } catch (err) {
    showBanner(`Could not reach the API: ${err.message}`, 'error');
  }
})();

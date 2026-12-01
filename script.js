const $ = id => document.getElementById(id);
const STORAGE_KEY = "studentAttendanceManager_v1";
let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && Array.isArray(saved.students) && Array.isArray(saved.records)
      ? saved : { students: [], records: [] };
  } catch { return { students: [], records: [] }; }
}
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function setMessage(id, text, isError=false) {
  const el = $(id); el.textContent = text; el.classList.toggle("error", isError);
}
function render() {
  renderAttendanceTable(); renderRecords(); renderStats(); renderReport();
}
function renderAttendanceTable() {
  const date = $("attendanceDate").value;
  if (!state.students.length) { $("attendanceBody").innerHTML = '<tr><td colspan="4" class="empty">No students added yet.</td></tr>'; return; }
  $("attendanceBody").innerHTML = state.students.map(s => {
    const saved = state.records.find(r => r.rollNumber === s.rollNumber && r.date === date);
    const status = saved ? saved.status : "";
    return `<tr><td>${escapeHTML(s.rollNumber)}</td><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.studentClass)}</td>
      <td><select class="status-select" data-roll="${escapeHTML(s.rollNumber)}" aria-label="Attendance for ${escapeHTML(s.name)}">
      <option value="">Select status</option><option value="Present" ${status==="Present"?"selected":""}>Present</option>
      <option value="Absent" ${status==="Absent"?"selected":""}>Absent</option></select></td></tr>`;
  }).join("");
}
function renderRecords() {
  const q = $("searchStudent").value.trim().toLowerCase();
  const list = state.students.filter(s => `${s.rollNumber} ${s.name} ${s.studentClass}`.toLowerCase().includes(q));
  if (!list.length) { $("recordsBody").innerHTML = `<tr><td colspan="7" class="empty">${state.students.length ? "No matching students." : "Attendance records will appear here."}</td></tr>`; return; }
  $("recordsBody").innerHTML = list.map(s => {
    const sum = AttendanceCore.summarizeStudent(s, state.records);
    const pct = sum.total ? `${sum.percentage.toFixed(2)}%` : "—";
    return `<tr><td>${escapeHTML(s.rollNumber)}</td><td>${escapeHTML(s.name)}</td><td>${escapeHTML(s.studentClass)}</td>
      <td>${sum.present}</td><td>${sum.absent}</td><td><span class="pill ${sum.lowAttendance?"low":"good"}">${pct}${sum.lowAttendance?" · Low":""}</span></td>
      <td><button class="delete-btn" data-delete="${escapeHTML(s.rollNumber)}">Delete</button></td></tr>`;
  }).join("");
}
function renderStats() {
  const date = $("attendanceDate").value;
  const todays = state.records.filter(r => r.date === date);
  const present = todays.filter(r => r.status === "Present").length;
  const absent = todays.filter(r => r.status === "Absent").length;
  const marked = present + absent;
  $("totalStudents").textContent = state.students.length;
  $("presentToday").textContent = present;
  $("absentToday").textContent = absent;
  $("classPercentage").textContent = marked ? `${(present/marked*100).toFixed(0)}%` : "0%";
}
function renderReport() {
  if (!state.students.length) { $("reportSummary").textContent = "Add students and save attendance to generate a report."; return; }
  const totals = state.records.reduce((a,r) => { a[r.status.toLowerCase()]++; return a; }, {present:0,absent:0});
  const flagged = state.students.filter(s => AttendanceCore.summarizeStudent(s,state.records).lowAttendance).length;
  $("reportSummary").textContent = `${state.students.length} student(s) · ${totals.present} present record(s) · ${totals.absent} absent record(s) · ${flagged} student(s) below 75% attendance.`;
}
$("studentForm").addEventListener("submit", e => {
  e.preventDefault();
  const student = { rollNumber:$("rollNumber").value.trim(), name:$("studentName").value.trim(), studentClass:$("studentClass").value.trim() };
  if (!student.rollNumber || !student.name || !student.studentClass) { setMessage("studentMessage","Please complete all fields.",true); return; }
  if (!AttendanceCore.isValidStudent(student,state.students)) { setMessage("studentMessage","Roll number already exists. Use a unique roll number.",true); return; }
  state.students.push(student); persist(); e.target.reset(); setMessage("studentMessage","Student added successfully."); render();
});
$("saveAttendance").addEventListener("click", () => {
  const date = $("attendanceDate").value;
  if (!date || date > todayISO()) { setMessage("attendanceMessage","Choose today or an earlier date.",true); return; }
  const selects = [...document.querySelectorAll("#attendanceBody select")];
  if (!selects.length) { setMessage("attendanceMessage","Add students before marking attendance.",true); return; }
  if (selects.some(s => !s.value)) { setMessage("attendanceMessage","Select Present or Absent for every student.",true); return; }
  selects.forEach(s => { state.records = AttendanceCore.upsertAttendance(state.records,{rollNumber:s.dataset.roll,date,status:s.value}); });
  persist(); setMessage("attendanceMessage","Attendance saved successfully."); render();
});
$("attendanceDate").addEventListener("change", render);
$("searchStudent").addEventListener("input", renderRecords);
$("recordsBody").addEventListener("click", e => {
  const roll = e.target.dataset.delete; if (!roll) return;
  if (!confirm(`Delete student ${roll} and all attendance records?`)) return;
  state.students = state.students.filter(s => s.rollNumber !== roll);
  state.records = state.records.filter(r => r.rollNumber !== roll);
  persist(); render();
});
$("downloadCsv").addEventListener("click", () => {
  const rows = [["Roll Number","Student Name","Class","Present","Absent","Attendance Percentage","Remark"]];
  state.students.forEach(s => {
    const x = AttendanceCore.summarizeStudent(s,state.records);
    rows.push([s.rollNumber,s.name,s.studentClass,x.present,x.absent,x.total?x.percentage.toFixed(2):"0.00",x.lowAttendance?"Below 75%":"Satisfactory"]);
  });
  const csv = rows.map(row => row.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"}));
  const a = document.createElement("a"); a.href=url; a.download="student-attendance-report.csv"; a.click(); URL.revokeObjectURL(url);
});
$("printReport").addEventListener("click", () => window.print());
$("attendanceDate").value = todayISO();
render();

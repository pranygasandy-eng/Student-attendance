// Core attendance functions. Kept separate so they can be tested with Node.js.
(function (root) {
  function attendancePercentage(present, absent) {
    const p = Number(present) || 0;
    const a = Number(absent) || 0;
    const total = p + a;
    return total === 0 ? 0 : (p / total) * 100;
  }

  function summarizeStudent(student, records) {
    const ownRecords = records.filter(r => r.rollNumber === student.rollNumber);
    const present = ownRecords.filter(r => r.status === "Present").length;
    const absent = ownRecords.filter(r => r.status === "Absent").length;
    return { present, absent, total: present + absent,
      percentage: attendancePercentage(present, absent),
      lowAttendance: present + absent > 0 && attendancePercentage(present, absent) < 75 };
  }

  function isValidStudent(student, students) {
    if (!student || !student.rollNumber || !student.name || !student.studentClass) return false;
    return !students.some(s => s.rollNumber.toLowerCase() === student.rollNumber.toLowerCase());
  }

  function upsertAttendance(records, entry) {
    const next = records.filter(r => !(r.rollNumber === entry.rollNumber && r.date === entry.date));
    next.push(entry);
    return next;
  }

  const api = { attendancePercentage, summarizeStudent, isValidStudent, upsertAttendance };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.AttendanceCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

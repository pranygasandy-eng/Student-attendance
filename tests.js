const test = require("node:test");
const assert = require("node:assert/strict");
const { attendancePercentage, summarizeStudent, isValidStudent, upsertAttendance } = require("./attendance.js");

test("attendance percentage is calculated correctly", () => {
  assert.equal(attendancePercentage(8,2),80);
  assert.equal(attendancePercentage(3,1),75);
});
test("percentage is zero when no attendance is recorded", () => {
  assert.equal(attendancePercentage(0,0),0);
});
test("student summary counts present and absent records", () => {
  const student = {rollNumber:"101"};
  const records = [{rollNumber:"101",status:"Present"},{rollNumber:"101",status:"Absent"},{rollNumber:"102",status:"Present"}];
  const result = summarizeStudent(student,records);
  assert.equal(result.present,1); assert.equal(result.absent,1); assert.equal(result.percentage,50); assert.equal(result.lowAttendance,true);
});
test("duplicate roll numbers are rejected", () => {
  const students=[{rollNumber:"101",name:"A",studentClass:"I"}];
  assert.equal(isValidStudent({rollNumber:"101",name:"B",studentClass:"I"},students),false);
  assert.equal(isValidStudent({rollNumber:"102",name:"B",studentClass:"I"},students),true);
});
test("saving the same student's date replaces the earlier status", () => {
  const records=[{rollNumber:"101",date:"2026-12-01",status:"Absent"}];
  const next=upsertAttendance(records,{rollNumber:"101",date:"2026-12-01",status:"Present"});
  assert.equal(next.length,1); assert.equal(next[0].status,"Present");
});

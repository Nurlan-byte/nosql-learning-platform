// Question: What grades and feedback did the student get in one course?
// Workload operation 7: Student reads own grades and feedback in one course.
// $and, $gt on a field of the embedded grade, newest grade first.

const student = db.students.findOne({ studentNumber: "250417" });
const enrollment = db.enrollments.findOne({
  "student.studentId": student._id,
  "course.code": "WEB2210",
  "course.term": { year: 2026, trimester: 1 }
});

const grades = db.submissions.find(
  {
    $and: [
      { "student.studentId": student._id, courseId: enrollment.course.courseId },
      { status: "graded", "grade.points": { $gt: 0 } }
    ]
  },
  { _id: 0, "assignment.title": 1, "assignment.maxPoints": 1, "grade.points": 1, "grade.feedback": 1 }
).sort({ "grade.gradedAt": -1 }).toArray();

print(grades);

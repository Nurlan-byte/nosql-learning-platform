// Question: Which courses does a student take now, and what are the progress and points in each?
// Workload operation 1: Student opens the dashboard.
// Filter on a field of an embedded document, projection, sort with limit.

const student = db.students.findOne({ studentNumber: "250417" });

const dashboard = db.enrollments.find(
  { "student.studentId": student._id, status: "active" },
  {
    _id: 0,
    "course.title": 1,
    "course.instructorName": 1,
    "course.lessonCount": 1,
    "progress.completedCount": 1,
    grades: 1
  }
).sort({ "progress.lastActivityAt": -1 }).limit(10).toArray();

print(dashboard);

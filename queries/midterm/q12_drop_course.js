// Question: How does a student drop a course?
// Workload operation 12: Student drops a course.
// deleteOne for the enrollment, deleteMany for the works, then the seat is free again.

const student = db.students.findOne({ studentNumber: "250417" });
const course = db.courses.findOne(
  { code: "SEC2301", "term.year": 2026, "term.trimester": 3, section: 1 },
  { title: 1 }
);

const works = db.submissions.deleteMany({ "student.studentId": student._id, courseId: course._id });
const enrollment = db.enrollments.deleteOne({
  "student.studentId": student._id, "course.courseId": course._id
});

// The seat is returned only if the enrollment existed
if (enrollment.deletedCount === 1) {
  db.courses.updateOne({ _id: course._id }, { $inc: { enrolledCount: -1 } });
}

print("Deleted enrollments: " + enrollment.deletedCount + ", deleted works: " + works.deletedCount);
print(db.courses.findOne({ _id: course._id }, { _id: 0, title: 1, enrolledCount: 1 }));

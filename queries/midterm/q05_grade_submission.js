// Question: How does an instructor grade the oldest work in the queue?
// Workload operation 5: Instructor grades a submission.
// $set writes the grade, $inc updates the totals in the enrollment.

const course = db.courses.findOne(
  { code: "WEB2210", "term.year": 2026, "term.trimester": 2, section: 1 },
  { instructor: 1 }
);
const work = db.submissions.find({ courseId: course._id, status: "submitted" })
  .sort({ lastSubmittedAt: 1 }).limit(1).toArray()[0];
const points = Math.round(work.assignment.maxPoints * 0.9);

// Step 1. The filter on status protects from grading the same work twice
const graded = db.submissions.updateOne(
  { _id: work._id, status: "submitted" },
  {
    $set: {
      status: "graded",
      grade: {
        points,
        feedback: "Good work, add tests next time.",
        gradedBy: course.instructor.instructorId,
        gradedAt: new Date()
      }
    }
  }
);

// Step 2. The totals change only if step 1 changed the submission
if (graded.modifiedCount === 1) {
  db.enrollments.updateOne(
    { "student.studentId": work.student.studentId, "course.courseId": course._id },
    {
      $inc: {
        "grades.gradedCount": 1,
        "grades.pointsEarned": points,
        "grades.pointsPossible": work.assignment.maxPoints
      }
    }
  );
}

print(db.submissions.findOne({ _id: work._id }, { _id: 0, "student.fullName": 1, status: 1, "grade.points": 1 }));
print(db.enrollments.findOne(
  { "student.studentId": work.student.studentId, "course.courseId": course._id },
  { _id: 0, grades: 1 }
));

// Question: How does a student send the first attempt for an assignment?
// Workload operation 3: Student sends an attempt for an assignment.
// insertOne. The unique index rejects a second document for the same assignment.

const student = db.students.findOne({ studentNumber: "250417" });

const course = db.courses.findOne(
  { code: "DBN2217", "term.year": 2026, "term.trimester": 2, section: 1 },
  { assignments: 1 }
);
const assignment = course.assignments.find((item) => item.title === "Final database project");
const now = new Date();

const result = db.submissions.insertOne(
  {
    courseId: course._id,
    assignment: {
      assignmentId: assignment.assignmentId,
      title: assignment.title,
      maxPoints: assignment.maxPoints
    },
    student: { studentId: student._id, fullName: student.fullName, group: student.group },
    status: "submitted",
    attemptCount: 1,
    attempts: [
      {
        submittedAt: now,
        isLate: now > assignment.dueAt,
        comment: "First version.",
        files: [
          { fileName: "project.zip", url: "https://files.uni.example/s/a4470/project.zip", sizeKb: 412 }
        ]
      }
    ],
    lastSubmittedAt: now
  },
  { writeConcern: { w: "majority" } }
);

print(result);
print(db.submissions.findOne(
  { _id: result.insertedId },
  { _id: 0, "assignment.title": 1, "student.fullName": 1, status: 1, attemptCount: 1 }
));

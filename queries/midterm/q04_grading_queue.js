// Question: Which works for one assignment wait for a grade, oldest first?
// Workload operation 4: Instructor opens the queue of ungraded work.
// $lte hides works sent after the deadline, sort with limit gives the next five.

const course = db.courses.findOne(
  { code: "WEB2210", "term.year": 2026, "term.trimester": 2, section: 1 },
  { title: 1, assignments: 1 }
);
const assignment = course.assignments[1]; // Login with sessions

const queue = db.submissions.find(
  {
    courseId: course._id,
    "assignment.assignmentId": assignment.assignmentId,
    status: "submitted",
    lastSubmittedAt: { $lte: assignment.dueAt }
  },
  { _id: 0, "student.fullName": 1, "student.group": 1, attemptCount: 1, lastSubmittedAt: 1 }
).sort({ lastSubmittedAt: 1 }).limit(5).toArray();

print(course.title + ", " + assignment.title);
print(queue);

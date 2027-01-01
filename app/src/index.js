// Shows the dashboard of a student, completes one lesson and shows the dashboard again.
// Usage: npm start            student 250417
//        npm start 240431     another student number

const { withDatabase } = require("./db");
const { findStudent, getDashboard, findNextLesson, completeLesson } = require("./enrollments");

function printDashboard(courses) {
  console.table(courses.map(({ course, progress, grades }) => ({
    course: course.title,
    instructor: course.instructorName,
    lessons: progress.completedCount + "/" + course.lessonCount,
    points: grades.pointsEarned + "/" + grades.pointsPossible
  })));
}

async function main(db) {
  const student = await findStudent(db, process.argv[2] || "250417");
  console.log("Dashboard of " + student.fullName + ", " + student.group);

  const before = await getDashboard(db, student._id);
  printDashboard(before);
  if (before.length === 0) return;

  // The course where the student was active last and has already started
  const current = before.find(({ progress }) => progress.completedCount > 0) || before[0];
  const { courseId, title } = current.course;
  const lesson = await findNextLesson(db, student._id, courseId);
  if (!lesson) {
    console.log("All lessons of " + title + " are completed");
    return;
  }

  const changed = await completeLesson(db, student._id, courseId, lesson.lessonId);
  console.log("Completed: " + lesson.title + " (" + (changed ? "saved" : "already done") + ")");
  printDashboard(await getDashboard(db, student._id));
}

withDatabase(main).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

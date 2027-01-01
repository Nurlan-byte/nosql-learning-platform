// Generates the data set: node data/generate.js
// Random numbers start from a fixed seed, so every run writes the same files.
// Output: data/generated/<collection>.json, one document per line, Extended JSON.

const fs = require("fs");
const path = require("path");
const catalog = require("./catalog");

const SEED = 2526;
const STUDENTS = 150;
const INSTRUCTORS = 16;
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;
const NOW = Date.parse("2026-12-31T20:00:00+05:00"); // the data stops at this moment
const OUT = path.join(__dirname, "generated");

// ---------- random helpers ----------

let state = SEED;
function random() { // mulberry32
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min, max) => min + Math.floor(random() * (max - min + 1));
const chance = (p) => random() < p;
const pick = (list) => list[Math.floor(random() * list.length)];
const limit = (value, min, max) => Math.min(max, Math.max(min, value));

function pickWeighted(list) {
  let rest = random() * list.reduce((sum, item) => sum + item.weight, 0);
  return list.find((item) => (rest -= item.weight) < 0) || list[list.length - 1];
}

// ---------- Extended JSON helpers ----------

// The first digits show the collection, the rest is a counter
const prefixes = { student: "a", instructor: "b", course: "c", lesson: "d", enrollment: "e", submission: "f", assignment: "9" };
const counters = {};
function newId(kind) {
  counters[kind] = (counters[kind] || 0) + 1;
  return { $oid: "66f1a000000000000" + prefixes[kind] + String(counters[kind]).padStart(6, "0") };
}
const date = (ms) => ({ $date: new Date(Math.floor(ms / 1000) * 1000).toISOString().replace(".000Z", "Z") });
const time = (value) => Date.parse(value.$date);

// Random second of the given day. Most people work in the evening.
function momentOfDay(ms) {
  const hour = pickWeighted([
    { value: between(8, 12), weight: 2 }, { value: between(13, 17), weight: 3 }, { value: between(18, 23), weight: 6 }
  ]).value;
  const midnight = Math.floor((ms + 5 * HOUR) / DAY) * DAY - 5 * HOUR;
  return midnight + hour * HOUR + between(0, 3599) * 1000;
}

// ---------- people ----------

const usedNames = new Set(["Dana Serikova", "Marat Ospanov"]);
function newName() {
  let name;
  do name = pick(catalog.firstNames) + " " + pick(catalog.lastNames); while (usedNames.has(name));
  usedNames.add(name);
  return name;
}

const students = [];
const skills = new Map(); // student id -> how strong and careful the student is, 0..1

function addStudent(fullName, entryYear, programme, groupNo, status) {
  const yearOfStudy = 2027 - entryYear;
  const number = String(entryYear).slice(2) + String(417 + students.length * 7).padStart(4, "0");
  const student = {
    _id: newId("student"),
    studentNumber: number,
    fullName,
    email: number + "@uni.example",
    group: programme.code + "-" + String(entryYear).slice(2) + String(groupNo).padStart(2, "0"),
    programme: programme.name,
    yearOfStudy,
    status,
    createdAt: date(momentOfDay(Date.parse("2026-08-17T00:00:00+05:00") + between(0, 11) * DAY))
  };
  students.push(student);
  // The average of two numbers gives many middle students and few extreme ones
  skills.set(student._id.$oid, 0.25 + 0.75 * (random() + random()) / 2);
}

addStudent("Dana Serikova", 2025, catalog.programmes[0], 26, "active");
skills.set(students[0]._id.$oid, 0.8);
while (students.length < STUDENTS) {
  const entryYear = pickWeighted([{ value: 2026, weight: 5 }, { value: 2025, weight: 4 }, { value: 2024, weight: 3 }]).value;
  const programme = pickWeighted(catalog.programmes);
  const groupNo = between(1, programme.weight);
  addStudent(newName(), entryYear, programme, groupNo, chance(0.05) ? "academic_leave" : "active");
}

const positions = [
  { value: "lecturer", weight: 4 }, { value: "senior_lecturer", weight: 5 },
  { value: "associate_professor", weight: 2 }, { value: "professor", weight: 1 }
];
const departments = [...new Set(catalog.courses.map((course) => course.department))];
const instructors = [];
for (let i = 0; i < INSTRUCTORS; i++) {
  const fullName = i === 0 ? "Marat Ospanov" : newName();
  const [first, last] = fullName.toLowerCase().split(" ");
  instructors.push({
    _id: newId("instructor"),
    fullName,
    email: first[0] + "." + last + (i + 1) + "@uni.example",
    department: i % 3 === 0 ? "Computer Engineering" : departments[i % departments.length],
    position: i === 0 ? "senior_lecturer" : pickWeighted(positions).value,
    isActive: i !== INSTRUCTORS - 1,
    createdAt: date(momentOfDay(Date.parse("2026-06-01T00:00:00+05:00") + between(0, 9) * DAY))
  });
}

// ---------- courses ----------

const trimesters = [
  { trimester: 1, start: Date.parse("2026-09-07T00:00:00+05:00"), term: { year: 2026, trimester: 1 }, status: "finished" },
  { trimester: 2, start: Date.parse("2026-11-30T00:00:00+05:00"), term: { year: 2026, trimester: 2 }, status: "running" },
  { trimester: 3, start: Date.parse("2027-03-08T00:00:00+05:00"), term: { year: 2026, trimester: 3 }, status: "open" }
];

const courses = [];
const starts = new Map(); // course id -> first day of its trimester

function addCourse(info, period, section) {
  const modules = info.topics.map((title, index) => {
    const lessons = [];
    const count = between(3, 5);
    for (let n = 1; n <= count; n++) {
      const type = pickWeighted(catalog.lessonTypes);
      lessons.push({
        lessonId: newId("lesson"),
        title: type.prefix + " " + (index + 1) + "." + n + ": " + title,
        type: type.value,
        durationMin: between(type.minutes[0], type.minutes[1])
      });
    }
    return { moduleNo: index + 1, title, lessons };
  });
  // Deadlines are spread over weeks 2-10, always on Sunday at 23:59
  const gap = 8 / (info.assignments.length - 1);
  const assignments = info.assignments.map((title, index) => ({
    assignmentId: newId("assignment"),
    title,
    description: "Task file and criteria are attached to module " + Math.min(info.topics.length, index + 2) + ".",
    maxPoints: index === info.assignments.length - 1 ? 100 : pick([20, 50, 50, 100]),
    maxAttempts: pick([1, 2, 2, 3]),
    dueAt: date(period.start + (2 + Math.round(index * gap)) * 7 * DAY - 60 * 1000)
  }));
  const own = instructors.filter((person) => person.department === info.department && person.isActive);
  const teacher = info.code === "DBN2217" && section === 1 ? instructors[0] : pick(own.length ? own : instructors.slice(0, 15));
  const created = momentOfDay(period.start - between(40, 69) * DAY);
  const course = {
    _id: newId("course"),
    code: info.code,
    section,
    title: info.title,
    term: period.term,
    department: info.department,
    credits: info.credits,
    language: info.code === "HIS1101" ? pick(["kk", "ru"]) : pickWeighted([
      { value: "en", weight: 6 }, { value: "kk", weight: 1 }, { value: "ru", weight: 1 }]).value,
    instructor: { instructorId: teacher._id, fullName: teacher.fullName },
    status: period.status === "open" && info.weight < 2 ? "draft" : period.status,
    capacity: info.weight >= 8 ? 60 : pick([25, 30, 40]),
    enrolledCount: 0,
    lessonCount: modules.reduce((sum, module) => sum + module.lessons.length, 0),
    modules,
    assignments,
    createdAt: date(Math.min(created, NOW - 5 * DAY)),
    updatedAt: date(Math.min(created + between(1, 30) * DAY, NOW - 2 * DAY))
  };
  courses.push(course);
  starts.set(course._id.$oid, period.start);
  course.weight = info.weight ** 2; // popular courses fill up first, removed before writing
}

for (const period of trimesters) {
  for (const info of catalog.courses) {
    addCourse(info, period, 1);
    if (info.weight >= 8 && period.trimester !== 3) addCourse(info, period, 2);
  }
}

// ---------- enrollments and submissions ----------

const enrollments = [];
const submissions = [];

function addSubmission(course, assignment, enrollment, skill) {
  const due = time(assignment.dueAt);
  if (due - NOW > 14 * DAY) return; // nobody starts that early
  if (due > NOW && !chance(due - NOW < 7 * DAY ? 0.5 : 0.2)) return; // only some students send the work early
  if (!chance(0.55 + 0.45 * skill)) return; // work that was never sent

  const late = due < NOW && chance(0.22 - 0.18 * skill);
  const count = Math.min(assignment.maxAttempts, pickWeighted([
    { value: 1, weight: 75 }, { value: 2, weight: 18 }, { value: 3, weight: 7 }]).value);
  const last = late
    ? due + between(1, 48) * HOUR + between(0, 3599) * 1000
    : Math.min(due, NOW) - Math.floor(random() * random() * 6 * DAY) - between(5, 3000) * 1000;
  if (last > NOW) return;

  const moments = [last];
  while (moments.length < count) moments.unshift(moments[0] - between(3, 40) * HOUR - between(0, 3599) * 1000);
  const base = assignment.title.toLowerCase().replace(/[^a-z]+/g, "_");
  const attempts = moments.map((moment, index) => {
    const files = [];
    const fileCount = pickWeighted([{ value: 1, weight: 8 }, { value: 2, weight: 2 }, { value: 3, weight: 1 }]).value;
    for (let n = 1; n <= fileCount; n++) {
      const fileName = base + "_v" + (index + 1) + (n > 1 ? "_part" + n : "") + pick([".pdf", ".zip", ".zip", ".docx"]);
      files.push({
        fileName,
        url: "https://files.uni.example/s/" + Math.floor(random() * 0xfffff).toString(16).padStart(5, "0") + "/" + fileName,
        sizeKb: Math.round(20 * Math.exp(random() * 5))
      });
    }
    const attempt = { submittedAt: date(moment), isLate: moment > due, files };
    if (index > 0) attempt.comment = pick(["Fixed the comments.", "Added the missing part.", "New version."]);
    return attempt;
  });

  const submission = {
    _id: newId("submission"),
    courseId: course._id,
    assignment: { assignmentId: assignment.assignmentId, title: assignment.title, maxPoints: assignment.maxPoints },
    student: enrollment.student,
    status: "submitted",
    attemptCount: attempts.length,
    attempts,
    lastSubmittedAt: date(last)
  };

  // Work is graded after the deadline, in one to nine days
  const gradedAt = momentOfDay(Math.max(due, last) + between(1, 9) * DAY);
  if (gradedAt < NOW) {
    const share = limit(0.35 + 0.6 * skill + (random() - 0.5) * 0.3 - (late ? 0.15 : 0), 0.1, 1);
    const points = Math.round(assignment.maxPoints * share);
    const level = share >= 0.8 ? "high" : share >= 0.55 ? "middle" : "low";
    submission.status = "graded";
    submission.grade = { points, gradedBy: course.instructor.instructorId, gradedAt: date(gradedAt) };
    if (chance(0.7)) submission.grade.feedback = pick(catalog.feedback[level]);
    enrollment.grades.gradedCount += 1;
    enrollment.grades.pointsEarned += points;
    enrollment.grades.pointsPossible += assignment.maxPoints;
  }
  submissions.push(submission);
  enrollment.progress.lastActivityAt = date(Math.max(last, time(enrollment.progress.lastActivityAt)));
}

function addEnrollment(student, course) {
  const start = starts.get(course._id.$oid);
  const skill = skills.get(student._id.$oid);
  const finished = course.status === "finished";
  const withdrawn = chance(0.05);
  const enrolledAt = momentOfDay(start - between(3, 9) * DAY);

  // Lessons are completed in order. Weak students stop earlier.
  const passed = finished ? 1 : (NOW - start) / (70 * DAY);
  const share = withdrawn ? random() * 0.3 : limit(passed * (0.4 + 0.75 * skill) + (random() - 0.5) * 0.15, 0, 1);
  const lessonIds = course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.lessonId));
  const completed = lessonIds.slice(0, Math.round(lessonIds.length * share));
  const lastDay = finished ? start + 69 * DAY : NOW - Math.floor((1 - skill) * random() * 20 + 1) * DAY;
  const lastActivity = completed.length === 0 ? enrolledAt
    : withdrawn ? momentOfDay(start + between(15, 25) * DAY) : momentOfDay(lastDay);

  const enrollment = {
    _id: newId("enrollment"),
    student: { studentId: student._id, fullName: student.fullName, group: student.group },
    course: {
      courseId: course._id, code: course.code, title: course.title, term: course.term,
      instructorName: course.instructor.fullName, lessonCount: course.lessonCount
    },
    status: withdrawn ? "withdrawn" : finished ? "completed" : "active",
    enrolledAt: date(enrolledAt),
    progress: { completedLessonIds: completed, completedCount: completed.length, lastActivityAt: date(lastActivity) },
    grades: { gradedCount: 0, pointsEarned: 0, pointsPossible: 0 }
  };
  enrollments.push(enrollment);
  course.enrolledCount += 1;
  if (!withdrawn) {
    for (const assignment of course.assignments) addSubmission(course, assignment, enrollment, skill);
  }
}

for (const student of students) {
  if (student.status !== "active") continue;
  const taken = new Set(); // nobody takes the same course twice
  for (const period of trimesters.slice(0, 2)) {
    const count = student === students[0] ? 4 : pickWeighted([
      { value: 1, weight: 1 }, { value: 2, weight: 3 }, { value: 3, weight: 5 }, { value: 4, weight: 2 }]).value;
    for (let i = 0; i < count; i++) {
      const free = courses.filter((course) => course.term === period.term
        && course.enrolledCount < course.capacity && !taken.has(course.code));
      const isDanaFirst = student === students[0] && period.trimester === 2 && i === 0;
      const course = isDanaFirst ? free.find((item) => item.code === "DBN2217")
        : pickWeighted(student === students[0] ? free.filter((item) => item.code !== "DBN2217") : free);
      taken.add(course.code);
      addEnrollment(student, course);
    }
  }
}

// ---------- files ----------

courses.forEach((course) => delete course.weight);
fs.mkdirSync(OUT, { recursive: true });
for (const [name, documents] of Object.entries({ students, instructors, courses, enrollments, submissions })) {
  const lines = documents.map((document) => JSON.stringify(document)).join("\n") + "\n";
  fs.writeFileSync(path.join(OUT, name + ".json"), lines);
  console.log(name + ": " + documents.length);
}

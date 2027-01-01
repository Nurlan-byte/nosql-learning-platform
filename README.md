# University learning platform

Semester project for Advanced Databases (NoSQL), topic 3.
Team: Yussupov Nurlan, Amangeldi Assylzhan (SE-2526).

Students take courses, read lessons and send assignments. Instructors publish content and grade the work. The data is stored in MongoDB.

## Collections

| Collection | What is inside |
| --- | --- |
| `students` | student profiles |
| `instructors` | instructor profiles |
| `courses` | one section of a course in one trimester, with modules, lessons and assignments |
| `enrollments` | a student in a course, with progress and points |
| `submissions` | work of a student for one assignment, up to 3 attempts, with the grade |

## Folders

- `docs/a3/`: ERD and CRD of Assignment 3. The `.drawio` files open in draw.io.
- `data/samples/`: one sample document per collection, in Extended JSON.

![ERD](docs/a3/erd.png)

![CRD](docs/a3/crd.png)

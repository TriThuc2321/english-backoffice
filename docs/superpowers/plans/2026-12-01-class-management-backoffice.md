# Class Management (Backoffice) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let staff manage the course catalogue (program → level → course), open classes with schedules and teachers, and enroll/transfer/drop students from the backoffice, against the class-management API that is already live.

**Architecture:** Programs, levels and students already have BO pages, but they were written against an older API shape (`displayOrder`, `ageMin`, `studentCode`, `segment`, flat `parent*` fields) that the service never shipped. Tasks 2 and 4 migrate them to the real DTOs; Tasks 3, 5 and 6 add `courses`, `classes` and enrollments as new resources following the existing pattern: `src/types/<r>.ts` → `src/services/apis/<r>.ts` → `src/hooks/apis/<r>/` → `src/schemas/<r>.ts` + `src/hooks/forms/useCreateEdit<R>.tsx` → `src/components/<r>/` → `src/pages/<r>/{list,create,detail,edit}.tsx` registered in `src/routes.ts`. Overlap/capacity warnings come back in 2xx responses and are shown as warning toasts, never as errors.

**Tech Stack:** React Router v7 (SPA), React Query v5, axios, react-hook-form (+ `useFieldArray`) + yup, HeroUI v3, Tailwind v4, i18next, Vitest + RTL + MSW.

**Spec:** `../english-service/docs/superpowers/specs/2026-12-01-class-management-design.md`. The contract is `../english-service/openapi.json` (schemas `ProgramDto`, `LevelDto`, `CourseDto`, `ClassDto`, `ClassMutationResultDto`, `EnrollmentDto`, `EnrollmentResultDto`, `StudentDto`, `GuardianInputDto` and their `Create*`/`Update*` DTOs). When this plan and `openapi.json` disagree, `openapi.json` wins.

## Global Constraints

- New CASL subjects, verbatim: `course`, `class` (`SubjectName.Courses`, `SubjectName.Classes`). Reuse `program`, `level`, `student`. Routes are gated by `read` on their subject; create/edit/delete buttons by `create`/`update`/`delete`. Enrollment actions (enroll, transfer, drop/complete) and schedule/teacher edits are `update` on `class`.
- Endpoints (under `/api`): CRUD `/programs`, `/levels`, `/courses`, `/classes`, `/students` (list returns `{ data, meta: { page, take, totalCount } }`; `DELETE /<r>` body `{ ids: string[] }` returns `{ deleted: number }`); `PUT /classes/:id/schedules { schedules }`, `PUT /classes/:id/teachers { teachers }`, `GET /classes/:id/enrollments?state=`, `POST /classes/:id/enrollments { studentId, enrolledAt?, note? }`, `PATCH /enrollments/:id { state: 'DROPPED'|'COMPLETED', endedAt?, note? }`, `POST /enrollments/:id/transfer { classId, date? }`, `GET /students/:id/enrollments`.
- List filters: levels `programId`; courses `levelId`, `programId`; classes `campusId`, `courseId`, `teacherId`, `state`, `from`, `to`, `search`; students `search` (code, name, phone, guardian phone), `homeCampusId`, `classId`. All lists also take `page`, `take` (≤ 1000), `search`, `status` (`ACTIVE`|`INACTIVE`).
- Status on every resource is `Status` from `@/types/common`; edit forms only offer `EditableStatus` (`ACTIVE`, `INACTIVE`). Drop the per-resource `ProgramStatus`/`LevelStatus`/`StudentStatus` enums.
- Dates are `YYYY-MM-DD` strings; schedule input times are `HH:MM`, but `ClassScheduleDto` returns `HH:MM:SS`. Weekday `1` = Monday … `7` = Sunday.
- Enums, verbatim: `DeliveryMode` `OFFLINE|ONLINE`; `ClassState` `PLANNED|ONGOING|FINISHED|CANCELLED`; `ClassTeacherRole` `MAIN|ASSISTANT`; `EnrollmentState` `ACTIVE|TRANSFERRED|DROPPED|COMPLETED`; `ClassWarningCode` `CLASS_FULL|TEACHER_OVERLAP`; `GuardianRelationship` `FATHER|MOTHER|OTHER`; `Gender` `MALE|FEMALE|OTHER`.
- Error codes to map to translated toasts: 409 `PROGRAM_IN_USE`, `LEVEL_IN_USE`, `COURSE_IN_USE`, `CLASS_IN_USE`, `STUDENT_IN_USE`, `*_CODE_TAKEN` (`PROGRAM`, `LEVEL`, `COURSE`, `CLASS`, `STUDENT`), `CLASS_NOT_OPEN`, `ALREADY_ENROLLED`, `SAME_CLASS`, `ENROLLMENT_NOT_ACTIVE`; 400 on a non-TEACHER teacher ("Every teacher must be an active TEACHER"). Any other code falls back to `err.message`.
- Teachers are `users` whose role code is `TEACHER`. There is no teacher endpoint in the new API: pick them with `GET /roles` (find `code === 'TEACHER'`) then `GET /users?roleId=<id>&status=ACTIVE&search=`. `ClassTeacherInputDto.teacherId` is the **user** id.
- Validation mirrors the server: codes `^[A-Z0-9_]+$`, ≤ 50; names ≤ 255; notes ≤ 5000; phone ≤ 20; `delivery_mode = OFFLINE` requires `campusId`; at most one `MAIN` teacher; at most one primary guardian; schedule `endTime > startTime`; `endDate ≥ startDate`; `maxAge ≥ minAge`.
- Out of scope (spec): attendance, sessions, tuition, student/parent app, placement, assigning tests. The `/teachers` feature and every `/cms-teachers` call are removed (Task 0); teachers are managed as users with the `TEACHER` role on `/users`.
- Every new user-facing string goes in both `src/i18n/locales/en.ts` and `vi.ts`. Comments only for non-obvious constraints (CLAUDE.md). Run `pnpm typecheck` after any `src/routes.ts` change.

## Review Focus

1. **Editing a student with existing guardians** — the server deletes all links and re-links from the array, and creates a new guardian for any entry without `guardianId`. The edit form must send `guardianId` for every guardian already linked (and not their name/phone, which the server ignores for linked rows), or every save duplicates the parents. Test: Task 4 `keeps guardianId for linked guardians on edit`.
2. **Schedule times round-trip** — the class comes back with `18:00:00`; prefilling the edit form must trim to `18:00`, or the `HH:MM` check fails on save. Test: Task 5 `trims schedule seconds when prefilling`.
3. **Warnings on success** — `CLASS_FULL` / `TEACHER_OVERLAP` arrive with a 201/200; the mutation must succeed, navigate/close as normal, and still show every warning's `message`. Test: Task 1 `shows one warning toast per warning` and Task 6 `enrolls and warns when the class is full`.
4. **Setting a class to `FINISHED`** — the server completes its active enrollments, so the roster and each student's history must refetch, and the user should confirm first. Test: Task 5 `invalidates enrollments when the class state changes`.
5. **Delete blocked by children** — deleting a program/level/course/class/student in use returns 409 `*_IN_USE`; the user sees a translated reason, not a generic failure, and the row stays. Test: Task 1 `maps a known error code to its message`.

---

### Task 0: Remove the `/cms-teachers` teacher feature

The API has no `/cms-teachers`; the whole `/teachers` feature exists only to call it.

**Files:**

- Delete: `src/services/apis/teacher.ts`, `src/types/teacher.ts`, `src/schemas/teacher.ts`, `src/hooks/forms/useCreateEditTeacher.tsx`, `src/hooks/apis/teachers/`, `src/components/teachers/`, `src/pages/teachers/`
- Modify: `src/services/apis/index.ts` (drop `teacherApi`), `src/hooks/forms/index.ts`, `src/routes.ts` (drop `...prefix('teachers', …)`), `src/configs/menu.ts` (drop the `teachers` item and the now-empty `sidebar.group.hr` group), `src/constants/reactQuery.ts` (drop `TEACHER`), `src/i18n/locales/en.ts` + `vi.ts` (drop the `teachers` block, `sidebar.teachers`, `sidebar.group.hr`)
- Keep: `SubjectName.Teachers` (the server still has the `teacher` subject in role permissions).

- [ ] **Step 1:** Delete and edit the files above.
- [ ] **Step 2: Run** `grep -rn "cms-teachers\|teacherApi\|types/teacher\|components/teachers\|hooks/apis/teachers" src` — Expected: no output. Then `pnpm typecheck && pnpm test:run` — Expected: PASS.
- [ ] **Step 3: Commit** `refactor(teachers): remove the cms-teachers feature`

---

### Task 1: Subjects, warnings and error messages

**Files:**

- Modify: `src/types/auth.ts` (`SubjectName`), `src/types/common.ts`
- Create: `src/utils/apiFeedback.ts`
- Modify: `src/configs/menu.ts`, `src/i18n/locales/en.ts`, `vi.ts`
- Test: `src/utils/apiFeedback.test.ts`

**Interfaces:**

- Produces: `SubjectName.Courses = 'course'`, `SubjectName.Classes = 'class'`; in `common.ts`: `export type DeleteResult = { deleted: number }`, `export enum WarningCode { CLASS_FULL = 'CLASS_FULL', TEACHER_OVERLAP = 'TEACHER_OVERLAP' }`, `export type ApiWarning = { code: WarningCode; message: string }`.
- Produces in `apiFeedback.ts`: `showWarnings(warnings: ApiWarning[]): void` (one `toast.warning(t('warnings.<code>'), { description: w.message })` per entry) and `errorMessage(err: ApiError, fallbackKey: string): string` (returns `t('apiErrors.<code>')` when that key exists, else `err.message` joined if an array, else `t(fallbackKey)`).
- Menu: under `sidebar.group.academic` add `courses` (`/courses`, `LuLibrary`, `SubjectName.Courses`) and `classes` (`/classes`, `LuCalendarDays`, `SubjectName.Classes`) after `programs`. Unique `id`s.

- [ ] **Step 1: Write the failing tests**

```ts
describe('showWarnings', () => {
  it('shows one warning toast per warning', () => {
    showWarnings([
      { code: WarningCode.CLASS_FULL, message: 'Class is over capacity (9/8)' },
      { code: WarningCode.TEACHER_OVERLAP, message: 'Overlaps Q1-PET4' },
    ]);
    expect(toast.warning).toHaveBeenCalledTimes(2);
    expect(toast.warning).toHaveBeenCalledWith(i18n.t('warnings.CLASS_FULL'), {
      description: 'Class is over capacity (9/8)',
    });
  });
  it('does nothing for an empty list', () => {
    showWarnings([]);
    expect(toast.warning).not.toHaveBeenCalled();
  });
});

describe('errorMessage', () => {
  it('maps a known error code to its message', () => {
    expect(
      errorMessage(
        { code: 'CLASS_IN_USE', message: 'x' },
        'classes.toast.deleteError',
      ),
    ).toBe(i18n.t('apiErrors.CLASS_IN_USE'));
  });
  it('falls back to the server message for an unknown code', () => {
    expect(errorMessage({ code: 'NOPE', message: ['a', 'b'] }, 'k')).toBe(
      'a, b',
    );
  });
  it('falls back to the key when there is no message', () => {
    expect(errorMessage({}, 'classes.toast.deleteError')).toBe(
      i18n.t('classes.toast.deleteError'),
    );
  });
});
```

- [ ] **Step 2: Run** `pnpm test:run src/utils/apiFeedback.test.ts` — Expected: FAIL, module not found.
- [ ] **Step 3: Implement** the types, `apiFeedback.ts`, menu entries, and i18n keys `sidebar.courses`, `sidebar.classes`, `warnings.{CLASS_FULL,TEACHER_OVERLAP}`, `apiErrors.<every code in Global Constraints>` in en and vi. Use `i18n.exists` for the lookup.
- [ ] **Step 4: Run** the test file and `pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(classes): add course/class subjects and api feedback helpers`

---

### Task 2: Migrate programs and levels to the live API

**Files:**

- Modify: `src/types/program.ts`, `src/types/level.ts`, `src/schemas/program.ts`, `src/schemas/level.ts`
- Modify: `src/components/programs/{ProgramForm,ProgramsTable,ViewProgram,CreateProgram,EditProgram}.tsx`, `src/components/levels/{LevelForm,LevelsCards,CreateLevel,EditLevel,constants}.ts(x)`
- Modify: `src/hooks/apis/programs/useDeleteProgram.tsx`, `src/hooks/apis/levels/useDeleteLevel.tsx` (+ create/edit hooks' `onError`), i18n
- Test: `src/schemas/program.test.ts`, `src/schemas/level.test.ts` (new)

**Interfaces:**

- Consumes: `errorMessage` (Task 1).
- Produces: `Program = { id; code; name; description: string | null; sortOrder: number; status: Status; auditMetadata? }` (no `levels`); `Level = { id; code; name; programId; minAge: number | null; maxAge: number | null; sortOrder: number; status: Status; program: { id; code; name }; auditMetadata? }`; `CreateLevelPayload = { programId; code; name; minAge?: number | null; maxAge?: number | null; sortOrder?: number }`; `EditLevelPayload = Partial<Omit<CreateLevelPayload,'programId'>> & { id: string; status?: EditableStatus }` (programId is not editable). Same shape rule for programs. `LevelSummary` is removed; `LevelsCards` takes `Level[]`. `Get*Params.status` is `EditableStatus`.
- `LevelsCards`: sort by `sortOrder`, show `minAge–maxAge`, and add a "Courses" link to `/courses?levelId=<id>` (Task 3 serves it).

- [ ] **Step 1: Write the failing schema tests** — `createEditLevelSchema`: accepts `{ code: 'MOVERS', name: 'Movers', sortOrder: 2, minAge: 7, maxAge: 9 }`; rejects `code: 'movers'`; rejects `{ minAge: 10, maxAge: 8 }` with a `maxAge` error; accepts `minAge`/`maxAge` null; rejects `status: 'DELETED'`. `createEditProgramSchema`: accepts `{ code: 'KIDS', name: 'Kids', sortOrder: 0 }`; rejects negative `sortOrder`.
- [ ] **Step 2: Run** `pnpm test:run src/schemas/program.test.ts src/schemas/level.test.ts` — Expected: FAIL (`sortOrder`/`minAge` unknown, no maxAge ≥ minAge rule).
- [ ] **Step 3: Implement** the types, schemas (`sortOrder` int ≥ 0, `minAge`/`maxAge` int 0–99 nullable, `maxAge` `min(ref('minAge'))` when both set, `status` oneOf `EditableStatus`), then fix every compile error in the components, renaming fields and i18n keys (`levels.table.sortOrder`, `levels.table.ages`). Edit pages send only changed fields plus `id`; create omits `status`. Mutation `onError` uses `errorMessage(err, '<r>.toast.<op>Error')`.
- [ ] **Step 4: Run** the tests and `pnpm typecheck` — Expected: PASS, no type errors.
- [ ] **Step 5: Commit** `refactor(programs): align programs and levels with the live api`

---

### Task 3: Courses

**Files:**

- Create: `src/types/course.ts`, `src/services/apis/course.ts`, `src/hooks/apis/courses/{index,useGetCourses,useGetCourseById,useCreateCourse,useEditCourse,useDeleteCourse}.tsx`, `src/schemas/course.ts`, `src/hooks/forms/useCreateEditCourse.tsx`, `src/components/courses/{CoursesTable,CourseForm,CreateCourse,EditCourse,ViewCourse,Skeleton,index}.tsx`, `src/pages/courses/{list,create,detail,edit}.tsx`
- Modify: `src/services/apis/index.ts`, `src/constants/reactQuery.ts` (`COURSE: { LIST: 'course.list', BY_ID: 'course.byId' }`), `src/hooks/forms/index.ts`, `src/routes.ts` (`...prefix('courses', [...])` in the main layout), i18n
- Test: `src/schemas/course.test.ts`, `src/hooks/apis/courses/queries.test.tsx`

**Interfaces:**

- Consumes: `Level`, `useGetPrograms`, `useGetLevels` (Task 2), `errorMessage`.
- Produces: `Course = { id; code; name; levelId; totalSessions: number | null; sessionsPerWeek: number | null; sessionMinutes: number | null; sortOrder: number; status: Status; level: { id; code; name; program: { id; code; name } }; auditMetadata? }`; `GetCoursesParams = Params & Partial<{ levelId: string; programId: string; status: EditableStatus }>`; `CreateCoursePayload = { levelId; code; name; totalSessions?: number | null; sessionsPerWeek?: number | null; sessionMinutes?: number | null; sortOrder?: number }`; `EditCoursePayload = Partial<Omit<CreateCoursePayload,'levelId'>> & { id; status?: EditableStatus }`; `courseApi` with `getAll/getById/create/edit/delete` like `programApi`; hooks `useGetCourses(params)`, `useGetCourseById(id)`, `useCreateCourse()`, `useEditCourse()`, `useDeleteCourse()`.
- List page: search + program and level `FilterSelect`s (level options filtered by chosen program, reset when program changes) synced to `?programId=&levelId=` search params. Table columns: code, name, program › level, sessions (`totalSessions ?? t('courses.flexible')`), minutes, status, actions.
- Create page reads `?levelId=` to preselect the level; the level picker is a program select + level select. Level is read-only on edit.

- [ ] **Step 1: Write the failing tests** — schema: accepts `{ levelId: uuid, code: 'MOVERS_3', name: 'Movers 3', totalSessions: 48, sessionsPerWeek: 2, sessionMinutes: 90, sortOrder: 3 }`; accepts all three session fields null (flexible 1:1); rejects `totalSessions: 0`; requires `levelId`. Query hook (MSW): `useGetCourses({ levelId: 'l1', page: 1, take: 10 })` requests `GET /courses?levelId=l1&page=1&take=10` and returns `data`.
- [ ] **Step 2: Run** `pnpm test:run src/schemas/course.test.ts src/hooks/apis/courses` — Expected: FAIL, modules not found.
- [ ] **Step 3: Implement** the files above following the programs feature file-for-file (session fields: int ≥ 1, nullable; empty input → `null`).
- [ ] **Step 4: Run** the tests and `pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(courses): add course catalogue pages`

---

### Task 4: Migrate students to the live API (guardians)

**Files:**

- Modify: `src/types/student.ts`, `src/schemas/student.ts`, `src/hooks/forms/useCreateEditStudent.tsx`, `src/components/students/{StudentForm,StudentsTable,ViewStudent,CreateStudent,EditStudent,constants}.tsx`, student hooks' `onError`, i18n
- Create: `src/components/students/GuardiansField.tsx`, `src/components/students/toStudentPayload.ts`
- Test: `src/schemas/student.test.ts`, `src/components/students/toStudentPayload.test.ts`

**Interfaces:**

- Consumes: `useGetCampuses`, `errorMessage`.
- Produces: `GuardianRelationship` enum; `StudentGuardian = { id; fullName; phone; email: string | null; relationship: GuardianRelationship; isPrimary: boolean }`; `Student = { id; code; firstName; lastName: string | null; dateOfBirth: string | null; gender: Gender | null; phone: string | null; email: string | null; note: string | null; status: Status; hasAccount: boolean; homeCampus: { id; code; name } | null; guardians: StudentGuardian[]; auditMetadata? }`; `GuardianInput = { guardianId?: string; fullName?: string; phone?: string; email?: string | null; relationship: GuardianRelationship; isPrimary?: boolean }`; `CreateStudentPayload = { code?; firstName; lastName?; dateOfBirth?; gender?; phone?; email?; homeCampusId?; note?; guardians?: GuardianInput[] }` (nullable where the DTO is); `EditStudentPayload = Partial<CreateStudentPayload> & { id; status?: EditableStatus }`; `GetStudentsParams = Params & Partial<{ homeCampusId: string; classId: string; status: EditableStatus }>`.
- `toStudentPayload(form: CreateEditStudentFormData): CreateStudentPayload` — empty strings → `null` (omit on create), guardians with a `guardianId` become `{ guardianId, relationship, isPrimary }` only; new ones carry `fullName`, `phone`, `email`.
- Linking a sibling's parent (no `/guardians` route exists): "Link existing guardian" opens a phone search that calls `useGetStudents({ search: phone, take: 10 })` and lists the distinct `guardians` of the results whose `phone` contains the query; picking one appends a linked row `{ guardianId, fullName, phone, relationship, isPrimary: false }`. A guardian already in the array is not offered again. Pure helper: `findGuardiansByPhone(students: Student[], phone: string): StudentGuardian[]` in `toStudentPayload.ts`, tested with two siblings sharing a guardian (returned once) and a non-matching phone (excluded).
- Form guardian row (`useFieldArray` `guardians`): linked rows show name/phone read-only with relationship + primary editable and a remove button; "Add guardian" appends an empty new row. Remove `segment`, `entryLevelCode`, `parent*` fields everywhere. `code` optional on create (placeholder `t('students.codeAuto')`).
- Table: code, name, date of birth, primary guardian name + phone, home campus, status. Search placeholder mentions guardian phone.

- [ ] **Step 1: Write the failing tests**

```ts
it('keeps guardianId for linked guardians on edit', () => {
  const payload = toStudentPayload({
    ...base,
    guardians: [
      {
        guardianId: 'g1',
        fullName: 'Lan',
        phone: '0901',
        email: '',
        relationship: GuardianRelationship.MOTHER,
        isPrimary: true,
      },
      {
        guardianId: '',
        fullName: 'Minh',
        phone: '0902',
        email: '',
        relationship: GuardianRelationship.FATHER,
        isPrimary: false,
      },
    ],
  });
  expect(payload.guardians).toEqual([
    { guardianId: 'g1', relationship: 'MOTHER', isPrimary: true },
    {
      fullName: 'Minh',
      phone: '0902',
      email: null,
      relationship: 'FATHER',
      isPrimary: false,
    },
  ]);
});
it('sends empty optional fields as null', () => {
  expect(
    toStudentPayload({ ...base, phone: '', dateOfBirth: '' }),
  ).toMatchObject({ phone: null, dateOfBirth: null });
});
```

Schema tests: requires `firstName`; a new guardian requires `fullName` and `phone` (≤ 20); a linked guardian (with `guardianId`) does not; rejects two `isPrimary: true` guardians; accepts zero guardians; rejects a malformed `email`.

- [ ] **Step 2: Run** `pnpm test:run src/schemas/student.test.ts src/components/students` — Expected: FAIL.
- [ ] **Step 3: Implement** types, schema, `toStudentPayload`, `GuardiansField`, and update the form/table/view/pages until `pnpm typecheck` is clean. `ViewStudent` shows guardians and a `hasAccount` badge; enrollment history is added in Task 6.
- [ ] **Step 4: Run** the tests and `pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `refactor(students): align students with the live api and add guardians`

---

### Task 5: Classes (CRUD, schedules, teachers)

**Files:**

- Create: `src/types/class.ts`, `src/services/apis/class.ts`, `src/hooks/apis/classes/{index,useGetClasses,useGetClassById,useCreateClass,useEditClass,useDeleteClass,useReplaceClassSchedules,useReplaceClassTeachers,useGetTeacherUsers}.tsx`, `src/schemas/class.ts`, `src/hooks/forms/useCreateEditClass.tsx`, `src/components/classes/{ClassesTable,ClassForm,SchedulesField,TeachersField,ClassStateChip,CreateClass,EditClass,ViewClass,Skeleton,index}.tsx`, `src/components/classes/classForm.ts`, `src/pages/classes/{list,create,detail,edit}.tsx`
- Modify: `src/services/apis/index.ts`, `src/constants/reactQuery.ts` (`CLASS: { LIST, BY_ID }`, `ENROLLMENT: { BY_CLASS: 'enrollment.byClass', BY_STUDENT: 'enrollment.byStudent' }`), `src/routes.ts`, i18n
- Test: `src/schemas/class.test.ts`, `src/components/classes/classForm.test.ts`, `src/hooks/apis/classes/mutations.test.tsx`

**Interfaces:**

- Consumes: `showWarnings`, `errorMessage`, `ApiWarning` (Task 1); `useGetCourses` (Task 3); `useGetCampuses`; `roleApi.getAll`, `userApi.getAll`.
- Produces: enums `DeliveryMode`, `ClassState`, `ClassTeacherRole`; `ClassSchedule = { weekday: number; startTime: string; endTime: string }`; `ClassTeacher = { id; firstName; lastName: string | null; email: string | null; role: ClassTeacherRole }`; `ClassItem = { id; code; name; deliveryMode; startDate; endDate: string | null; capacity: number | null; state: ClassState; note: string | null; status: Status; course: { id; code; name; totalSessions: number | null }; campus: { id; code; name } | null; schedules: ClassSchedule[]; teachers: ClassTeacher[]; activeEnrollmentCount: number; auditMetadata? }` (named `ClassItem` because `Class` reads badly); `ClassMutationResult = { class: ClassItem; warnings: ApiWarning[] }`; `CreateClassPayload` / `EditClassPayload` per `CreateClassDto` / `UpdateClassDto`; `GetClassesParams = Params & Partial<{ campusId; courseId; teacherId; state: ClassState; from: string; to: string; status: EditableStatus }>`.
- `classApi`: `getAll`, `getById`, `create(payload): Promise<ClassMutationResult>`, `edit(payload): Promise<ClassItem>`, `delete(ids)`, `replaceSchedules({ id, schedules }): Promise<ClassMutationResult>`, `replaceTeachers({ id, teachers }): Promise<ClassMutationResult>`.
- `useCreateClass`, `useReplaceClassSchedules`, `useReplaceClassTeachers` call `showWarnings(result.warnings)` in `onSuccess`. `useEditClass` invalidates `CLASS.LIST`, `CLASS.BY_ID` and, when the payload has `state`, both `ENROLLMENT` keys.
- `useGetTeacherUsers(search: string)`: query 1 `roleApi.getAll({ search: 'TEACHER', take: 50 })` → role with `code === 'TEACHER'`; query 2 (enabled when found) `userApi.getAll({ roleId, status: ACTIVE, search, take: 20 })`. Returns `{ data: User[], isLoading }`.
- `classForm.ts`: `toClassFormValues(c: ClassItem): CreateEditClassFormData` (times sliced to `HH:MM`, teachers mapped to `{ teacherId: t.id, role, label }`) and `toClassPayload(form)`; on edit, `EditClass` sends `PATCH` with changed scalar fields, then `PUT schedules` only if the schedules field is dirty, then `PUT teachers` only if teachers are dirty, and navigates to the detail page after all succeed.
- Form: code, name, course (`ComboBox` over `useGetCourses({ search })`), delivery mode (radio; `ONLINE` hides and clears campus), campus, start/end date, capacity (empty = unlimited), state (edit only; choosing `FINISHED` opens a `ConfirmWrapper` saying active students will be marked completed), note, `SchedulesField` (rows: weekday select Mon–Sun, start, end; add/remove), `TeachersField` (teacher `ComboBox` from `useGetTeacherUsers`, role select; add/remove).
- List: search, campus / course / state filters and a teacher filter, all synced to search params; columns code, name, course, campus (or "Online"), schedule summary (`T2 18:00–19:30`), main teacher, `activeEnrollmentCount / capacity` (`∞` when null, danger colour when over), start date, `ClassStateChip`, actions.
- Detail (`ViewClass`): header fields, schedules, teachers; the roster section is a placeholder filled by Task 6.

- [ ] **Step 1: Write the failing tests**

```ts
it('trims schedule seconds when prefilling', () => {
  const values = toClassFormValues({
    ...classFixture,
    schedules: [{ weekday: 2, startTime: '18:00:00', endTime: '19:30:00' }],
  });
  expect(values.schedules).toEqual([
    { weekday: 2, startTime: '18:00', endTime: '19:30' },
  ]);
});
it('drops the campus for online classes', () => {
  expect(
    toClassPayload({
      ...form,
      deliveryMode: DeliveryMode.ONLINE,
      campusId: 'c1',
    }).campusId,
  ).toBeNull();
});
```

Schema: requires `campusId` when `OFFLINE`, not when `ONLINE`; rejects `endTime <= startTime` on a row; rejects `endDate` before `startDate`; rejects two `MAIN` teachers; rejects the same teacher twice; accepts `capacity` null; rejects `capacity: 0`; rejects `weekday: 8`.
Mutations (MSW): `useCreateClass` resolves and calls `toast.warning` once when the 201 body has one `TEACHER_OVERLAP` warning; `invalidates enrollments when the class state changes` — `useEditClass().mutateAsync({ id, state: ClassState.FINISHED })` invalidates `[REACT_QUERY_KEYS.ENROLLMENT.BY_CLASS]`; `useDeleteClass` on 409 `CLASS_IN_USE` calls `toast.danger` with `i18n.t('apiErrors.CLASS_IN_USE')` in the description.

- [ ] **Step 2: Run** `pnpm test:run src/schemas/class.test.ts src/components/classes src/hooks/apis/classes` — Expected: FAIL.
- [ ] **Step 3: Implement** the files above. Register `...prefix('classes', [index list, create, ':id' detail, ':id/edit'])`.
- [ ] **Step 4: Run** the tests and `pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(classes): add class pages with schedules and teachers`

---

### Task 6: Enrollments (roster, enroll, transfer, drop/complete, history)

**Files:**

- Create: `src/types/enrollment.ts`, `src/services/apis/enrollment.ts`, `src/hooks/apis/enrollments/{index,useGetClassEnrollments,useGetStudentEnrollments,useEnrollStudent,useTransferEnrollment,useCloseEnrollment}.tsx`, `src/components/enrollments/{ClassRoster,EnrollStudentModal,TransferModal,CloseEnrollmentModal,EnrollmentStateChip,StudentEnrollmentHistory,index}.tsx`
- Modify: `src/services/apis/index.ts`, `src/components/classes/ViewClass.tsx`, `src/components/students/ViewStudent.tsx`, i18n
- Test: `src/hooks/apis/enrollments/mutations.test.tsx`, `src/components/enrollments/ClassRoster.test.tsx`

**Interfaces:**

- Consumes: `ApiWarning`, `showWarnings`, `errorMessage`; `ClassItem`, `useGetClasses`, `ENROLLMENT` query keys (Task 5); `useGetStudents` (Task 4).
- Produces: `EnrollmentState` enum; `Enrollment = { id; state: EnrollmentState; enrolledAt: string; endedAt: string | null; transferredToId: string | null; note: string | null; class: { id; code; name; course: { id; code; name } }; student: { id; code; firstName; lastName: string | null } }`; `EnrollmentResult = { enrollment: Enrollment; warnings: ApiWarning[] }`; `enrollmentApi = { listByClass(classId, state?): Promise<Enrollment[]>, listByStudent(studentId): Promise<Enrollment[]>, enroll({ classId, studentId, enrolledAt?, note? }): Promise<EnrollmentResult>, transfer({ id, classId, date? }): Promise<EnrollmentResult>, close({ id, state: 'DROPPED'|'COMPLETED', endedAt?, note? }): Promise<Enrollment> }`.
- Every enrollment mutation invalidates `ENROLLMENT.BY_CLASS`, `ENROLLMENT.BY_STUDENT`, `CLASS.LIST`, `CLASS.BY_ID` (counts change); enroll/transfer call `showWarnings`.
- `ClassRoster({ classItem })`: state filter (default `ACTIVE`, plus "All"), table of student code/name (link to `/students/:id`), enrolled at, ended at, state chip; row actions on `ACTIVE` rows only: Transfer, Drop, Complete. "Enroll student" button is hidden (`<Can>` `update` `class`) and disabled with a tooltip when the class is `FINISHED`/`CANCELLED`.
- `EnrollStudentModal`: student `ComboBox` over `useGetStudents({ search })` showing code, name and primary guardian phone; date defaulting to today; note.
- `TransferModal`: target class `ComboBox` over `useGetClasses({ search, courseId?, state })` restricted client-side to `PLANNED`/`ONGOING` and excluding the current class; date defaults to today.
- `StudentEnrollmentHistory({ studentId })`: chronological list of class code/name, course, dates, state; `TRANSFERRED` rows show "→" the class of the row whose `id === transferredToId`.

- [ ] **Step 1: Write the failing tests** — Mutations (MSW): `enrolls and warns when the class is full` (201 with a `CLASS_FULL` warning → resolves, one `toast.warning`, invalidates `ENROLLMENT.BY_CLASS` and `CLASS.BY_ID`); `useEnrollStudent` on 409 `ALREADY_ENROLLED` → `toast.danger` with `apiErrors.ALREADY_ENROLLED`; `useTransferEnrollment` posts `{ classId: 'c2', date: '2026-12-15' }` to `/enrollments/e1/transfer`; `useCloseEnrollment` patches `{ state: 'DROPPED', endedAt: '2026-12-10' }` to `/enrollments/e1`. Component: `ClassRoster` with permission `update class` shows Transfer/Drop/Complete only on the `ACTIVE` row of a mixed list; without the permission shows no row actions and no Enroll button; with a `FINISHED` class the Enroll button is disabled.
- [ ] **Step 2: Run** `pnpm test:run src/hooks/apis/enrollments src/components/enrollments` — Expected: FAIL.
- [ ] **Step 3: Implement** the files above and mount `ClassRoster` in `ViewClass` and `StudentEnrollmentHistory` in `ViewStudent`.
- [ ] **Step 4: Run** the tests and `pnpm typecheck` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(classes): manage class enrollments and student history`

---

### Task 7: Full verification

- [ ] **Step 1:** `pnpm lint:check && pnpm test:run && pnpm build` — Expected: all pass.
- [ ] **Step 2:** `pnpm dev` against the local service and walk through as an ADMIN: create program → level → course (flexible 1:1 too) → offline class with a schedule and a main teacher → second class overlapping the same teacher (warning toast, saved) → create a student with a new parent, then a sibling linking the same parent → enroll both (second over capacity 1 → `CLASS_FULL` warning) → transfer one → drop one → set class `FINISHED` (confirm; roster shows `COMPLETED`) → student history shows the transfer path → try deleting the course (409 message). Log in as a TEACHER: classes/students/courses visible read-only, no create/edit buttons.
- [ ] **Step 3:** Fix anything found, commit `fix(classes): …` per issue.

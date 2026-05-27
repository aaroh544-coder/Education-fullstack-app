import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  addDoc,
  Firestore,
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  Auth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if Firebase is configured
const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId
);

// Initialize Firebase only if configured
let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
}

// Demo mode check
export const isDemoMode = !isFirebaseConfigured;

// Types
export type UserRole = "student" | "teacher" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
  updatedAt: Timestamp | { seconds: number; nanoseconds: number };
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  teacherName: string;
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
  updatedAt: Timestamp | { seconds: number; nanoseconds: number };
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  questions: Question[];
  timeLimit: number; // in minutes
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
  updatedAt: Timestamp | { seconds: number; nanoseconds: number };
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  points: number;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: Timestamp | { seconds: number; nanoseconds: number };
  totalPoints: number;
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
}

export interface Submission {
  id: string;
  assignmentId?: string;
  quizId?: string;
  studentId: string;
  studentName: string;
  answers?: number[];
  content?: string;
  score?: number;
  feedback?: string;
  submittedAt: Timestamp | { seconds: number; nanoseconds: number };
  gradedAt?: Timestamp | { seconds: number; nanoseconds: number };
}

export interface Progress {
  id: string;
  studentId: string;
  courseId: string;
  completedQuizzes: string[];
  completedAssignments: string[];
  totalScore: number;
  averageScore: number;
  lastActivity: Timestamp | { seconds: number; nanoseconds: number };
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: Timestamp | { seconds: number; nanoseconds: number };
}

// Demo data
const demoUsers: UserProfile[] = [
  {
    uid: "demo-student-1",
    email: "student@demo.com",
    displayName: "Demo Student",
    role: "student",
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
  {
    uid: "demo-teacher-1",
    email: "teacher@demo.com",
    displayName: "Demo Teacher",
    role: "teacher",
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
  {
    uid: "demo-admin-1",
    email: "admin@demo.com",
    displayName: "Demo Admin",
    role: "admin",
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
];

const demoCourses: Course[] = [
  {
    id: "course-1",
    title: "Introduction to Web Development",
    description: "Learn the fundamentals of HTML, CSS, and JavaScript to build modern websites.",
    teacherId: "demo-teacher-1",
    teacherName: "Demo Teacher",
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
  {
    id: "course-2",
    title: "Advanced React Patterns",
    description: "Master advanced React concepts including hooks, context, and performance optimization.",
    teacherId: "demo-teacher-1",
    teacherName: "Demo Teacher",
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
  {
    id: "course-3",
    title: "Database Design Fundamentals",
    description: "Learn how to design efficient and scalable database schemas.",
    teacherId: "demo-teacher-1",
    teacherName: "Demo Teacher",
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
];

const demoQuizzes: Quiz[] = [
  {
    id: "quiz-1",
    courseId: "course-1",
    title: "HTML Basics Quiz",
    description: "Test your knowledge of HTML fundamentals",
    questions: [
      {
        id: "q1",
        text: "What does HTML stand for?",
        options: [
          "Hyper Text Markup Language",
          "High Tech Modern Language",
          "Hyper Transfer Markup Language",
          "Home Tool Markup Language",
        ],
        correctAnswer: 0,
        points: 10,
      },
      {
        id: "q2",
        text: "Which tag is used for the largest heading?",
        options: ["<h6>", "<heading>", "<h1>", "<head>"],
        correctAnswer: 2,
        points: 10,
      },
      {
        id: "q3",
        text: "Which attribute specifies an alternate text for an image?",
        options: ["title", "src", "alt", "href"],
        correctAnswer: 2,
        points: 10,
      },
    ],
    timeLimit: 15,
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
  {
    id: "quiz-2",
    courseId: "course-2",
    title: "React Hooks Quiz",
    description: "Test your understanding of React hooks",
    questions: [
      {
        id: "q1",
        text: "Which hook is used for side effects in React?",
        options: ["useState", "useEffect", "useContext", "useReducer"],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: "q2",
        text: "What does useState return?",
        options: [
          "Just the state value",
          "Just the setter function",
          "An array with state and setter",
          "An object with state and setter",
        ],
        correctAnswer: 2,
        points: 10,
      },
    ],
    timeLimit: 10,
    createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
  },
];

const demoSubmissions: Submission[] = [
  {
    id: "sub-1",
    quizId: "quiz-1",
    studentId: "demo-student-1",
    studentName: "Demo Student",
    answers: [0, 2, 2],
    score: 30,
    submittedAt: { seconds: Date.now() / 1000 - 86400, nanoseconds: 0 },
  },
];

const demoEnrollments: Enrollment[] = [
  {
    id: "enroll-1",
    studentId: "demo-student-1",
    courseId: "course-1",
    enrolledAt: { seconds: Date.now() / 1000 - 604800, nanoseconds: 0 },
  },
  {
    id: "enroll-2",
    studentId: "demo-student-1",
    courseId: "course-2",
    enrolledAt: { seconds: Date.now() / 1000 - 432000, nanoseconds: 0 },
  },
];

const demoProgress: Progress[] = [
  {
    id: "progress-1",
    studentId: "demo-student-1",
    courseId: "course-1",
    completedQuizzes: ["quiz-1"],
    completedAssignments: [],
    totalScore: 30,
    averageScore: 100,
    lastActivity: { seconds: Date.now() / 1000 - 3600, nanoseconds: 0 },
  },
];

// Auth functions
export const registerUser = async (
  email: string,
  password: string,
  displayName: string,
  role: UserRole
): Promise<UserProfile> => {
  if (isDemoMode) {
    const userProfile: UserProfile = {
      uid: `demo-${role}-${Date.now()}`,
      email,
      displayName,
      role,
      createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
      updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
    };
    return userProfile;
  }
  
  const userCredential = await createUserWithEmailAndPassword(auth!, email, password);
  const user = userCredential.user;

  const userProfile: UserProfile = {
    uid: user.uid,
    email: email,
    displayName: displayName,
    role: role,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(doc(db!, "users", user.uid), userProfile);
  return userProfile;
};

export const loginUser = async (email: string, password: string) => {
  if (isDemoMode) {
    // Find demo user by email
    const demoUser = demoUsers.find(u => u.email === email);
    if (demoUser) {
      return { user: { uid: demoUser.uid, email: demoUser.email } };
    }
    // Allow any login in demo mode
    const role = email.includes("admin") ? "admin" : email.includes("teacher") ? "teacher" : "student";
    return { 
      user: { 
        uid: `demo-${role}-${Date.now()}`, 
        email 
      } 
    };
  }
  return signInWithEmailAndPassword(auth!, email, password);
};

export const logoutUser = async () => {
  if (isDemoMode) {
    return;
  }
  return signOut(auth!);
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  if (isDemoMode) {
    return demoUsers.find(u => u.uid === uid) || null;
  }
  const docRef = doc(db!, "users", uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
};

export const updateUserRole = async (uid: string, role: UserRole) => {
  if (isDemoMode) return;
  const docRef = doc(db!, "users", uid);
  await updateDoc(docRef, { role, updatedAt: Timestamp.now() });
};

// Course functions
export const createCourse = async (
  title: string,
  description: string,
  teacherId: string,
  teacherName: string
): Promise<string> => {
  if (isDemoMode) {
    return `course-${Date.now()}`;
  }
  const courseRef = await addDoc(collection(db!, "courses"), {
    title,
    description,
    teacherId,
    teacherName,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return courseRef.id;
};

export const getCourses = async (): Promise<Course[]> => {
  if (isDemoMode) {
    return demoCourses;
  }
  const q = query(collection(db!, "courses"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Course));
};

export const getCoursesByTeacher = async (teacherId: string): Promise<Course[]> => {
  if (isDemoMode) {
    return demoCourses.filter(c => c.teacherId === teacherId);
  }
  const q = query(
    collection(db!, "courses"),
    where("teacherId", "==", teacherId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Course));
};

export const getCourse = async (courseId: string): Promise<Course | null> => {
  if (isDemoMode) {
    return demoCourses.find(c => c.id === courseId) || null;
  }
  const docRef = doc(db!, "courses", courseId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Course;
  }
  return null;
};

export const updateCourse = async (courseId: string, data: Partial<Course>) => {
  if (isDemoMode) return;
  const docRef = doc(db!, "courses", courseId);
  await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
};

export const deleteCourse = async (courseId: string) => {
  if (isDemoMode) return;
  await deleteDoc(doc(db!, "courses", courseId));
};

// Quiz functions
export const createQuiz = async (
  courseId: string,
  title: string,
  description: string,
  questions: Question[],
  timeLimit: number
): Promise<string> => {
  if (isDemoMode) {
    return `quiz-${Date.now()}`;
  }
  const quizRef = await addDoc(collection(db!, "quizzes"), {
    courseId,
    title,
    description,
    questions,
    timeLimit,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return quizRef.id;
};

export const getQuizzesByCourse = async (courseId: string): Promise<Quiz[]> => {
  if (isDemoMode) {
    return demoQuizzes.filter(q => q.courseId === courseId);
  }
  const q = query(
    collection(db!, "quizzes"),
    where("courseId", "==", courseId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Quiz));
};

export const getAllQuizzes = async (): Promise<Quiz[]> => {
  if (isDemoMode) {
    return demoQuizzes;
  }
  const q = query(collection(db!, "quizzes"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Quiz));
};

export const getQuiz = async (quizId: string): Promise<Quiz | null> => {
  if (isDemoMode) {
    return demoQuizzes.find(q => q.id === quizId) || null;
  }
  const docRef = doc(db!, "quizzes", quizId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Quiz;
  }
  return null;
};

export const updateQuiz = async (quizId: string, data: Partial<Quiz>) => {
  if (isDemoMode) return;
  const docRef = doc(db!, "quizzes", quizId);
  await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
};

export const deleteQuiz = async (quizId: string) => {
  if (isDemoMode) return;
  await deleteDoc(doc(db!, "quizzes", quizId));
};

// Assignment functions
export const createAssignment = async (
  courseId: string,
  title: string,
  description: string,
  dueDate: Date,
  totalPoints: number
): Promise<string> => {
  if (isDemoMode) {
    return `assignment-${Date.now()}`;
  }
  const assignmentRef = await addDoc(collection(db!, "assignments"), {
    courseId,
    title,
    description,
    dueDate: Timestamp.fromDate(dueDate),
    totalPoints,
    createdAt: Timestamp.now(),
  });
  return assignmentRef.id;
};

export const getAssignmentsByCourse = async (courseId: string): Promise<Assignment[]> => {
  if (isDemoMode) {
    return [];
  }
  const q = query(
    collection(db!, "assignments"),
    where("courseId", "==", courseId),
    orderBy("dueDate", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Assignment));
};

export const getAssignment = async (assignmentId: string): Promise<Assignment | null> => {
  if (isDemoMode) return null;
  const docRef = doc(db!, "assignments", assignmentId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Assignment;
  }
  return null;
};

export const deleteAssignment = async (assignmentId: string) => {
  if (isDemoMode) return;
  await deleteDoc(doc(db!, "assignments", assignmentId));
};

// Submission functions
export const submitQuiz = async (
  quizId: string,
  studentId: string,
  studentName: string,
  answers: number[],
  score: number
): Promise<string> => {
  if (isDemoMode) {
    return `submission-${Date.now()}`;
  }
  const submissionRef = await addDoc(collection(db!, "submissions"), {
    quizId,
    studentId,
    studentName,
    answers,
    score,
    submittedAt: Timestamp.now(),
  });
  return submissionRef.id;
};

export const submitAssignment = async (
  assignmentId: string,
  studentId: string,
  studentName: string,
  content: string
): Promise<string> => {
  if (isDemoMode) {
    return `submission-${Date.now()}`;
  }
  const submissionRef = await addDoc(collection(db!, "submissions"), {
    assignmentId,
    studentId,
    studentName,
    content,
    submittedAt: Timestamp.now(),
  });
  return submissionRef.id;
};

export const getSubmissionsByStudent = async (studentId: string): Promise<Submission[]> => {
  if (isDemoMode) {
    return demoSubmissions.filter(s => s.studentId === studentId);
  }
  const q = query(
    collection(db!, "submissions"),
    where("studentId", "==", studentId),
    orderBy("submittedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Submission));
};

export const getSubmissionsByQuiz = async (quizId: string): Promise<Submission[]> => {
  if (isDemoMode) {
    return demoSubmissions.filter(s => s.quizId === quizId);
  }
  const q = query(
    collection(db!, "submissions"),
    where("quizId", "==", quizId),
    orderBy("submittedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Submission));
};

export const getSubmissionsByAssignment = async (assignmentId: string): Promise<Submission[]> => {
  if (isDemoMode) return [];
  const q = query(
    collection(db!, "submissions"),
    where("assignmentId", "==", assignmentId),
    orderBy("submittedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Submission));
};

export const gradeSubmission = async (submissionId: string, score: number, feedback: string) => {
  if (isDemoMode) return;
  const docRef = doc(db!, "submissions", submissionId);
  await updateDoc(docRef, {
    score,
    feedback,
    gradedAt: Timestamp.now(),
  });
};

// Enrollment functions
export const enrollStudent = async (studentId: string, courseId: string): Promise<string> => {
  if (isDemoMode) {
    return `enrollment-${Date.now()}`;
  }
  const enrollmentRef = await addDoc(collection(db!, "enrollments"), {
    studentId,
    courseId,
    enrolledAt: Timestamp.now(),
  });
  return enrollmentRef.id;
};

export const getEnrollmentsByStudent = async (studentId: string): Promise<Enrollment[]> => {
  if (isDemoMode) {
    return demoEnrollments.filter(e => e.studentId === studentId);
  }
  const q = query(collection(db!, "enrollments"), where("studentId", "==", studentId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Enrollment));
};

export const getEnrollmentsByCourse = async (courseId: string): Promise<Enrollment[]> => {
  if (isDemoMode) {
    return demoEnrollments.filter(e => e.courseId === courseId);
  }
  const q = query(collection(db!, "enrollments"), where("courseId", "==", courseId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Enrollment));
};

export const isEnrolled = async (studentId: string, courseId: string): Promise<boolean> => {
  if (isDemoMode) {
    return demoEnrollments.some(e => e.studentId === studentId && e.courseId === courseId);
  }
  const q = query(
    collection(db!, "enrollments"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
};

export const unenrollStudent = async (studentId: string, courseId: string) => {
  if (isDemoMode) return;
  const q = query(
    collection(db!, "enrollments"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  for (const docSnap of snapshot.docs) {
    await deleteDoc(docSnap.ref);
  }
};

// Progress functions
export const getProgress = async (studentId: string, courseId: string): Promise<Progress | null> => {
  if (isDemoMode) {
    return demoProgress.find(p => p.studentId === studentId && p.courseId === courseId) || null;
  }
  const q = query(
    collection(db!, "progress"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    const progressDoc = snapshot.docs[0];
    return { id: progressDoc.id, ...progressDoc.data() } as Progress;
  }
  return null;
};

export const updateProgress = async (
  studentId: string,
  courseId: string,
  data: Partial<Progress>
) => {
  if (isDemoMode) return;
  const q = query(
    collection(db!, "progress"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    await addDoc(collection(db!, "progress"), {
      studentId,
      courseId,
      completedQuizzes: [],
      completedAssignments: [],
      totalScore: 0,
      averageScore: 0,
      lastActivity: Timestamp.now(),
      ...data,
    });
  } else {
    const docRef = snapshot.docs[0].ref;
    await updateDoc(docRef, { ...data, lastActivity: Timestamp.now() });
  }
};

export const getAllProgressByStudent = async (studentId: string): Promise<Progress[]> => {
  if (isDemoMode) {
    return demoProgress.filter(p => p.studentId === studentId);
  }
  const q = query(collection(db!, "progress"), where("studentId", "==", studentId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Progress));
};

// Admin functions
export const getAllUsers = async (): Promise<UserProfile[]> => {
  if (isDemoMode) {
    return demoUsers;
  }
  const snapshot = await getDocs(collection(db!, "users"));
  return snapshot.docs.map((doc) => doc.data() as UserProfile);
};

export const deleteUser = async (uid: string) => {
  if (isDemoMode) return;
  await deleteDoc(doc(db!, "users", uid));
};

export const getStats = async () => {
  if (isDemoMode) {
    return {
      totalUsers: demoUsers.length,
      students: demoUsers.filter(u => u.role === "student").length,
      teachers: demoUsers.filter(u => u.role === "teacher").length,
      admins: demoUsers.filter(u => u.role === "admin").length,
      totalCourses: demoCourses.length,
      totalQuizzes: demoQuizzes.length,
      totalSubmissions: demoSubmissions.length,
    };
  }
  const usersSnapshot = await getDocs(collection(db!, "users"));
  const coursesSnapshot = await getDocs(collection(db!, "courses"));
  const quizzesSnapshot = await getDocs(collection(db!, "quizzes"));
  const submissionsSnapshot = await getDocs(collection(db!, "submissions"));

  const users = usersSnapshot.docs.map((doc) => doc.data() as UserProfile);
  const students = users.filter((u) => u.role === "student").length;
  const teachers = users.filter((u) => u.role === "teacher").length;
  const admins = users.filter((u) => u.role === "admin").length;

  return {
    totalUsers: users.length,
    students,
    teachers,
    admins,
    totalCourses: coursesSnapshot.size,
    totalQuizzes: quizzesSnapshot.size,
    totalSubmissions: submissionsSnapshot.size,
  };
};

export { app, db, auth, onAuthStateChanged };
export type { User };

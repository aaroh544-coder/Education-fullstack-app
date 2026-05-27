import { initializeApp, getApps, getApp } from "firebase/app";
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
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Types
export type UserRole = "student" | "teacher" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  teacherName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  questions: Question[];
  timeLimit: number; // in minutes
  createdAt: Timestamp;
  updatedAt: Timestamp;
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
  dueDate: Timestamp;
  totalPoints: number;
  createdAt: Timestamp;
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
  submittedAt: Timestamp;
  gradedAt?: Timestamp;
}

export interface Progress {
  id: string;
  studentId: string;
  courseId: string;
  completedQuizzes: string[];
  completedAssignments: string[];
  totalScore: number;
  averageScore: number;
  lastActivity: Timestamp;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: Timestamp;
}

// Auth functions
export const registerUser = async (
  email: string,
  password: string,
  displayName: string,
  role: UserRole
): Promise<UserProfile> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  const userProfile: UserProfile = {
    uid: user.uid,
    email: email,
    displayName: displayName,
    role: role,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(doc(db, "users", user.uid), userProfile);
  return userProfile;
};

export const loginUser = async (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const logoutUser = async () => {
  return signOut(auth);
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
};

export const updateUserRole = async (uid: string, role: UserRole) => {
  const docRef = doc(db, "users", uid);
  await updateDoc(docRef, { role, updatedAt: Timestamp.now() });
};

// Course functions
export const createCourse = async (
  title: string,
  description: string,
  teacherId: string,
  teacherName: string
): Promise<string> => {
  const courseRef = await addDoc(collection(db, "courses"), {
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
  const q = query(collection(db, "courses"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Course));
};

export const getCoursesByTeacher = async (teacherId: string): Promise<Course[]> => {
  const q = query(
    collection(db, "courses"),
    where("teacherId", "==", teacherId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Course));
};

export const getCourse = async (courseId: string): Promise<Course | null> => {
  const docRef = doc(db, "courses", courseId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Course;
  }
  return null;
};

export const updateCourse = async (courseId: string, data: Partial<Course>) => {
  const docRef = doc(db, "courses", courseId);
  await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
};

export const deleteCourse = async (courseId: string) => {
  await deleteDoc(doc(db, "courses", courseId));
};

// Quiz functions
export const createQuiz = async (
  courseId: string,
  title: string,
  description: string,
  questions: Question[],
  timeLimit: number
): Promise<string> => {
  const quizRef = await addDoc(collection(db, "quizzes"), {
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
  const q = query(
    collection(db, "quizzes"),
    where("courseId", "==", courseId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Quiz));
};

export const getQuiz = async (quizId: string): Promise<Quiz | null> => {
  const docRef = doc(db, "quizzes", quizId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Quiz;
  }
  return null;
};

export const updateQuiz = async (quizId: string, data: Partial<Quiz>) => {
  const docRef = doc(db, "quizzes", quizId);
  await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
};

export const deleteQuiz = async (quizId: string) => {
  await deleteDoc(doc(db, "quizzes", quizId));
};

// Assignment functions
export const createAssignment = async (
  courseId: string,
  title: string,
  description: string,
  dueDate: Date,
  totalPoints: number
): Promise<string> => {
  const assignmentRef = await addDoc(collection(db, "assignments"), {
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
  const q = query(
    collection(db, "assignments"),
    where("courseId", "==", courseId),
    orderBy("dueDate", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Assignment));
};

export const getAssignment = async (assignmentId: string): Promise<Assignment | null> => {
  const docRef = doc(db, "assignments", assignmentId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Assignment;
  }
  return null;
};

export const deleteAssignment = async (assignmentId: string) => {
  await deleteDoc(doc(db, "assignments", assignmentId));
};

// Submission functions
export const submitQuiz = async (
  quizId: string,
  studentId: string,
  studentName: string,
  answers: number[],
  score: number
): Promise<string> => {
  const submissionRef = await addDoc(collection(db, "submissions"), {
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
  const submissionRef = await addDoc(collection(db, "submissions"), {
    assignmentId,
    studentId,
    studentName,
    content,
    submittedAt: Timestamp.now(),
  });
  return submissionRef.id;
};

export const getSubmissionsByStudent = async (studentId: string): Promise<Submission[]> => {
  const q = query(
    collection(db, "submissions"),
    where("studentId", "==", studentId),
    orderBy("submittedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Submission));
};

export const getSubmissionsByQuiz = async (quizId: string): Promise<Submission[]> => {
  const q = query(
    collection(db, "submissions"),
    where("quizId", "==", quizId),
    orderBy("submittedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Submission));
};

export const getSubmissionsByAssignment = async (assignmentId: string): Promise<Submission[]> => {
  const q = query(
    collection(db, "submissions"),
    where("assignmentId", "==", assignmentId),
    orderBy("submittedAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Submission));
};

export const gradeSubmission = async (submissionId: string, score: number, feedback: string) => {
  const docRef = doc(db, "submissions", submissionId);
  await updateDoc(docRef, {
    score,
    feedback,
    gradedAt: Timestamp.now(),
  });
};

// Enrollment functions
export const enrollStudent = async (studentId: string, courseId: string): Promise<string> => {
  const enrollmentRef = await addDoc(collection(db, "enrollments"), {
    studentId,
    courseId,
    enrolledAt: Timestamp.now(),
  });
  return enrollmentRef.id;
};

export const getEnrollmentsByStudent = async (studentId: string): Promise<Enrollment[]> => {
  const q = query(collection(db, "enrollments"), where("studentId", "==", studentId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Enrollment));
};

export const getEnrollmentsByCourse = async (courseId: string): Promise<Enrollment[]> => {
  const q = query(collection(db, "enrollments"), where("courseId", "==", courseId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Enrollment));
};

export const isEnrolled = async (studentId: string, courseId: string): Promise<boolean> => {
  const q = query(
    collection(db, "enrollments"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
};

export const unenrollStudent = async (studentId: string, courseId: string) => {
  const q = query(
    collection(db, "enrollments"),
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
  const q = query(
    collection(db, "progress"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Progress;
  }
  return null;
};

export const updateProgress = async (
  studentId: string,
  courseId: string,
  data: Partial<Progress>
) => {
  const q = query(
    collection(db, "progress"),
    where("studentId", "==", studentId),
    where("courseId", "==", courseId)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    await addDoc(collection(db, "progress"), {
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
  const q = query(collection(db, "progress"), where("studentId", "==", studentId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Progress));
};

// Admin functions
export const getAllUsers = async (): Promise<UserProfile[]> => {
  const snapshot = await getDocs(collection(db, "users"));
  return snapshot.docs.map((doc) => doc.data() as UserProfile);
};

export const deleteUser = async (uid: string) => {
  await deleteDoc(doc(db, "users", uid));
};

export const getStats = async () => {
  const usersSnapshot = await getDocs(collection(db, "users"));
  const coursesSnapshot = await getDocs(collection(db, "courses"));
  const quizzesSnapshot = await getDocs(collection(db, "quizzes"));
  const submissionsSnapshot = await getDocs(collection(db, "submissions"));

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

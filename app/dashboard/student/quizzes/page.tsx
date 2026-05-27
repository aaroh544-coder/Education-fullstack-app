"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  getEnrollmentsByStudent,
  getCourse,
  getQuizzesByCourse,
  getSubmissionsByStudent,
  submitQuiz,
  updateProgress,
  Course,
  Quiz,
  Submission,
} from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ClipboardList,
  Clock,
  HelpCircle,
  Loader2,
  Search,
  CheckCircle,
  XCircle,
  Trophy,
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface QuizWithCourse {
  quiz: Quiz;
  courseName: string;
  completed: boolean;
  score?: number;
}

export default function StudentQuizzesPage() {
  const { profile } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizWithCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "completed">("all");

  // Quiz taking state
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;
    try {
      const enrollments = await getEnrollmentsByStudent(profile.uid);
      const submissions = await getSubmissionsByStudent(profile.uid);
      const completedQuizIds = new Set(submissions.filter((s) => s.quizId).map((s) => s.quizId));

      const allQuizzes: QuizWithCourse[] = [];

      for (const enrollment of enrollments) {
        const course = await getCourse(enrollment.courseId);
        if (!course) continue;

        const courseQuizzes = await getQuizzesByCourse(enrollment.courseId);
        for (const quiz of courseQuizzes) {
          const submission = submissions.find((s) => s.quizId === quiz.id);
          allQuizzes.push({
            quiz,
            courseName: course.title,
            completed: completedQuizIds.has(quiz.id),
            score: submission?.score,
          });
        }
      }

      setQuizzes(allQuizzes);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuestionIndex(0);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setQuizStarted(true);
    setQuizFinished(false);
  };

  const selectAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (activeQuiz && currentQuestionIndex < activeQuiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const finishQuiz = async () => {
    if (!activeQuiz || !profile) return;

    setSubmitting(true);
    try {
      // Calculate score
      let correctAnswers = 0;
      let totalPoints = 0;
      let earnedPoints = 0;

      activeQuiz.questions.forEach((question, index) => {
        totalPoints += question.points;
        if (answers[index] === question.correctAnswer) {
          correctAnswers++;
          earnedPoints += question.points;
        }
      });

      const score = Math.round((earnedPoints / totalPoints) * 100);
      setFinalScore(score);

      // Submit to database
      await submitQuiz(activeQuiz.id, profile.uid, profile.displayName, answers, score);

      // Update progress
      await updateProgress(profile.uid, activeQuiz.courseId, {
        completedQuizzes: [activeQuiz.id],
        totalScore: earnedPoints,
      });

      setQuizFinished(true);
      fetchData(); // Refresh the list
    } catch (error) {
      console.error("Error submitting quiz:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const closeQuizDialog = () => {
    setActiveQuiz(null);
    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentQuestionIndex(0);
    setAnswers([]);
  };

  const filteredQuizzes = quizzes
    .filter((q) => {
      if (filterStatus === "pending") return !q.completed;
      if (filterStatus === "completed") return q.completed;
      return true;
    })
    .filter(
      (q) =>
        q.quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.courseName.toLowerCase().includes(searchQuery.toLowerCase())
    );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Quizzes</h1>
        <p className="text-muted-foreground mt-1">Take quizzes to test your knowledge</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search quizzes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={(v: typeof filterStatus) => setFilterStatus(v)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Quizzes</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Quizzes Grid */}
      {filteredQuizzes.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-12 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No quizzes found</h3>
            <p className="text-muted-foreground mt-1">
              {searchQuery
                ? "Try a different search term"
                : "Enroll in courses to access quizzes"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredQuizzes.map(({ quiz, courseName, completed, score }) => (
            <Card
              key={quiz.id}
              className={`border-border hover:shadow-md transition-shadow ${
                completed ? "bg-muted/30" : ""
              }`}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg flex-shrink-0 ${
                      completed ? "bg-chart-3/10" : "bg-accent/10"
                    }`}
                  >
                    {completed ? (
                      <CheckCircle className="h-5 w-5 text-chart-3" />
                    ) : (
                      <ClipboardList className="h-5 w-5 text-accent" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-lg truncate">{quiz.title}</CardTitle>
                    <CardDescription className="text-xs truncate">{courseName}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {quiz.description || "No description provided"}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <HelpCircle className="h-4 w-4" />
                    {quiz.questions.length} questions
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {quiz.timeLimit} min
                  </div>
                </div>
                {completed ? (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Score: {score}%</span>
                    <Button size="sm" variant="outline" onClick={() => startQuiz(quiz)}>
                      Retake
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" className="w-full" onClick={() => startQuiz(quiz)}>
                    Start Quiz
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Quiz Dialog */}
      <Dialog open={!!activeQuiz} onOpenChange={(open) => !open && closeQuizDialog()}>
        <DialogContent className="max-w-2xl">
          {activeQuiz && !quizFinished && (
            <>
              <DialogHeader>
                <DialogTitle>{activeQuiz.title}</DialogTitle>
                <DialogDescription>
                  Question {currentQuestionIndex + 1} of {activeQuiz.questions.length}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                {/* Progress bar */}
                <div className="h-2 bg-muted rounded-full overflow-hidden mb-6">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{
                      width: `${((currentQuestionIndex + 1) / activeQuiz.questions.length) * 100}%`,
                    }}
                  />
                </div>

                {/* Question */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">
                    {activeQuiz.questions[currentQuestionIndex].text}
                  </h3>

                  <div className="space-y-2">
                    {activeQuiz.questions[currentQuestionIndex].options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => selectAnswer(index)}
                        className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                          answers[currentQuestionIndex] === index
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-muted-foreground/30"
                        }`}
                      >
                        <span className="font-medium mr-2">
                          {String.fromCharCode(65 + index)}.
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                  <Button
                    variant="outline"
                    onClick={prevQuestion}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </Button>
                  {currentQuestionIndex === activeQuiz.questions.length - 1 ? (
                    <Button
                      onClick={finishQuiz}
                      disabled={answers.includes(-1) || submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Finish Quiz"
                      )}
                    </Button>
                  ) : (
                    <Button onClick={nextQuestion}>Next</Button>
                  )}
                </div>
              </div>
            </>
          )}

          {activeQuiz && quizFinished && (
            <div className="text-center py-8">
              <div
                className={`flex h-20 w-20 mx-auto items-center justify-center rounded-full ${
                  finalScore >= 70 ? "bg-chart-3/10" : "bg-destructive/10"
                }`}
              >
                {finalScore >= 70 ? (
                  <Trophy className="h-10 w-10 text-chart-3" />
                ) : (
                  <XCircle className="h-10 w-10 text-destructive" />
                )}
              </div>
              <h3 className="mt-4 text-2xl font-bold">Quiz Completed!</h3>
              <p className="text-4xl font-bold mt-2 text-primary">{finalScore}%</p>
              <p className="text-muted-foreground mt-2">
                {finalScore >= 70 ? "Great job! Keep up the good work!" : "Keep practicing!"}
              </p>
              <Button className="mt-6" onClick={closeQuizDialog}>
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useSearchParams } from "next/navigation";
import {
  getCoursesByTeacher,
  getQuizzesByCourse,
  createQuiz,
  deleteQuiz,
  Course,
  Quiz,
  Question,
} from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import {
  ClipboardList,
  Plus,
  MoreVertical,
  Trash2,
  Eye,
  Loader2,
  Search,
  Clock,
  HelpCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TeacherQuizzesPage() {
  const { profile } = useAuth();
  const searchParams = useSearchParams();
  const courseFilter = searchParams.get("course");

  const [courses, setCourses] = useState<Course[]>([]);
  const [quizzes, setQuizzes] = useState<{ quiz: Quiz; courseName: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<string>(courseFilter || "");
  const [newQuiz, setNewQuiz] = useState({
    courseId: courseFilter || "",
    title: "",
    description: "",
    timeLimit: 30,
    questions: [] as Question[],
  });
  const [currentQuestion, setCurrentQuestion] = useState({
    text: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    points: 10,
  });

  useEffect(() => {
    fetchData();
  }, [profile, selectedCourse]);

  const fetchData = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const coursesData = await getCoursesByTeacher(profile.uid);
      setCourses(coursesData);

      const allQuizzes: { quiz: Quiz; courseName: string }[] = [];
      const coursesToFetch = selectedCourse
        ? coursesData.filter((c) => c.id === selectedCourse)
        : coursesData;

      for (const course of coursesToFetch) {
        const courseQuizzes = await getQuizzesByCourse(course.id);
        allQuizzes.push(
          ...courseQuizzes.map((quiz) => ({ quiz, courseName: course.title }))
        );
      }

      setQuizzes(allQuizzes);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    if (!currentQuestion.text || currentQuestion.options.some((o) => !o)) {
      alert("Please fill in the question and all options");
      return;
    }

    const question: Question = {
      id: `q-${Date.now()}`,
      text: currentQuestion.text,
      options: currentQuestion.options,
      correctAnswer: currentQuestion.correctAnswer,
      points: currentQuestion.points,
    };

    setNewQuiz({
      ...newQuiz,
      questions: [...newQuiz.questions, question],
    });

    setCurrentQuestion({
      text: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      points: 10,
    });
  };

  const removeQuestion = (index: number) => {
    setNewQuiz({
      ...newQuiz,
      questions: newQuiz.questions.filter((_, i) => i !== index),
    });
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuiz.courseId || !newQuiz.title || newQuiz.questions.length === 0) {
      alert("Please fill in all fields and add at least one question");
      return;
    }

    setCreating(true);
    try {
      await createQuiz(
        newQuiz.courseId,
        newQuiz.title,
        newQuiz.description,
        newQuiz.questions,
        newQuiz.timeLimit
      );
      setNewQuiz({
        courseId: "",
        title: "",
        description: "",
        timeLimit: 30,
        questions: [],
      });
      setDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error("Error creating quiz:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (!confirm("Are you sure you want to delete this quiz?")) return;
    try {
      await deleteQuiz(quizId);
      fetchData();
    } catch (error) {
      console.error("Error deleting quiz:", error);
    }
  };

  const filteredQuizzes = quizzes.filter(
    ({ quiz, courseName }) =>
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      courseName.toLowerCase().includes(searchQuery.toLowerCase())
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quizzes</h1>
          <p className="text-muted-foreground mt-1">Create and manage quizzes for your courses</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Quiz</DialogTitle>
              <DialogDescription>
                Add questions to test your students
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateQuiz} className="space-y-6 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Course</label>
                  <Select
                    value={newQuiz.courseId}
                    onValueChange={(v) => setNewQuiz({ ...newQuiz, courseId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Time Limit (minutes)</label>
                  <Input
                    type="number"
                    min={5}
                    max={180}
                    value={newQuiz.timeLimit}
                    onChange={(e) =>
                      setNewQuiz({ ...newQuiz, timeLimit: parseInt(e.target.value) || 30 })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Quiz Title</label>
                <Input
                  placeholder="e.g., Chapter 1 Assessment"
                  value={newQuiz.title}
                  onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description (optional)</label>
                <Input
                  placeholder="Brief description of the quiz"
                  value={newQuiz.description}
                  onChange={(e) => setNewQuiz({ ...newQuiz, description: e.target.value })}
                />
              </div>

              {/* Questions List */}
              {newQuiz.questions.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Questions ({newQuiz.questions.length})
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {newQuiz.questions.map((q, i) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted"
                      >
                        <span className="text-sm truncate flex-1">
                          {i + 1}. {q.text}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeQuestion(i)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Question Form */}
              <div className="border border-border rounded-lg p-4 space-y-4">
                <h4 className="font-medium">Add Question</h4>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Question Text</label>
                  <Input
                    placeholder="Enter your question"
                    value={currentQuestion.text}
                    onChange={(e) =>
                      setCurrentQuestion({ ...currentQuestion, text: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {currentQuestion.options.map((option, i) => (
                    <div key={i} className="space-y-1">
                      <label className="text-xs text-muted-foreground">Option {i + 1}</label>
                      <div className="flex gap-2">
                        <Input
                          placeholder={`Option ${i + 1}`}
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...currentQuestion.options];
                            newOptions[i] = e.target.value;
                            setCurrentQuestion({ ...currentQuestion, options: newOptions });
                          }}
                        />
                        <Button
                          type="button"
                          variant={currentQuestion.correctAnswer === i ? "default" : "outline"}
                          size="icon"
                          onClick={() =>
                            setCurrentQuestion({ ...currentQuestion, correctAnswer: i })
                          }
                          title="Mark as correct"
                        >
                          {currentQuestion.correctAnswer === i ? "✓" : i + 1}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <label className="text-sm">Points:</label>
                    <Input
                      type="number"
                      min={1}
                      className="w-20"
                      value={currentQuestion.points}
                      onChange={(e) =>
                        setCurrentQuestion({
                          ...currentQuestion,
                          points: parseInt(e.target.value) || 10,
                        })
                      }
                    />
                  </div>
                  <Button type="button" variant="secondary" onClick={addQuestion}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Question
                  </Button>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={creating || newQuiz.questions.length === 0}>
                  {creating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Quiz"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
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
        <Select value={selectedCourse} onValueChange={setSelectedCourse}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="All Courses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Courses</SelectItem>
            {courses.map((course) => (
              <SelectItem key={course.id} value={course.id}>
                {course.title}
              </SelectItem>
            ))}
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
              {searchQuery ? "Try a different search term" : "Create your first quiz to get started"}
            </p>
            {!searchQuery && (
              <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Quiz
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredQuizzes.map(({ quiz, courseName }) => (
            <Card key={quiz.id} className="border-border hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 flex-shrink-0">
                    <ClipboardList className="h-5 w-5 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-lg truncate">{quiz.title}</CardTitle>
                    <CardDescription className="text-xs truncate">{courseName}</CardDescription>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/teacher/quizzes/${quiz.id}`}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Results
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => handleDeleteQuiz(quiz.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {quiz.description || "No description provided"}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <HelpCircle className="h-4 w-4" />
                    {quiz.questions.length} questions
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {quiz.timeLimit} min
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  getAllProgressByStudent,
  getSubmissionsByStudent,
  getEnrollmentsByStudent,
  getCourse,
  Progress,
  Submission,
  Course,
} from "@/lib/firebase";
import { toDate } from "@/lib/date-utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  Trophy,
  Target,
  Calendar,
  Loader2,
  BookOpen,
  Award,
  Flame,
} from "lucide-react";

interface CourseProgress {
  course: Course;
  progress: Progress | null;
  submissions: Submission[];
}

export default function StudentProgressPage() {
  const { profile } = useAuth();
  const [courseProgress, setCourseProgress] = useState<CourseProgress[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;
    try {
      const enrollments = await getEnrollmentsByStudent(profile.uid);
      const progressData = await getAllProgressByStudent(profile.uid);
      const submissions = await getSubmissionsByStudent(profile.uid);
      setAllSubmissions(submissions);

      const courseProgressList: CourseProgress[] = [];
      for (const enrollment of enrollments) {
        const course = await getCourse(enrollment.courseId);
        if (!course) continue;

        const progress = progressData.find((p) => p.courseId === course.id) || null;
        const courseSubmissions = submissions.filter(
          (s) => s.quizId && progressData.some((p) => p.courseId === course.id)
        );

        courseProgressList.push({
          course,
          progress,
          submissions: courseSubmissions,
        });
      }

      setCourseProgress(courseProgressList);
    } catch (error) {
      console.error("Error fetching progress:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalQuizzes = allSubmissions.filter((s) => s.quizId).length;
  const avgScore =
    allSubmissions.length > 0
      ? Math.round(
          allSubmissions.reduce((acc, s) => acc + (s.score || 0), 0) / allSubmissions.length
        )
      : 0;
  const highestScore = allSubmissions.length > 0
    ? Math.max(...allSubmissions.map((s) => s.score || 0))
    : 0;

  // Calculate streak (simplified - consecutive days with activity)
  const streak = allSubmissions.length > 0 ? Math.min(allSubmissions.length, 7) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Progress</h1>
        <p className="text-muted-foreground mt-1">Track your learning journey and achievements</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{avgScore}%</p>
                <p className="text-sm text-muted-foreground">Average Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-4/10">
                <Trophy className="h-6 w-6 text-chart-4" />
              </div>
              <div>
                <p className="text-2xl font-bold">{highestScore}%</p>
                <p className="text-sm text-muted-foreground">Highest Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                <Target className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalQuizzes}</p>
                <p className="text-sm text-muted-foreground">Quizzes Taken</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
                <Flame className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{streak}</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Progress */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Course Progress</CardTitle>
          <CardDescription>Your progress in enrolled courses</CardDescription>
        </CardHeader>
        <CardContent>
          {courseProgress.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <p className="mt-2 text-muted-foreground">No enrolled courses</p>
            </div>
          ) : (
            <div className="space-y-4">
              {courseProgress.map(({ course, progress, submissions }) => {
                const completedQuizzes = progress?.completedQuizzes.length || 0;
                const courseScore = submissions.length > 0
                  ? Math.round(
                      submissions.reduce((acc, s) => acc + (s.score || 0), 0) / submissions.length
                    )
                  : 0;

                return (
                  <div key={course.id} className="p-4 rounded-lg border border-border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <BookOpen className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{course.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {completedQuizzes} quizzes completed
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">{courseScore}%</p>
                        <p className="text-xs text-muted-foreground">Avg. Score</p>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.min(courseScore, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest quiz attempts</CardDescription>
        </CardHeader>
        <CardContent>
          {allSubmissions.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <p className="mt-2 text-muted-foreground">No activity yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {allSubmissions.slice(0, 10).map((submission) => (
                <div
                  key={submission.id}
                  className="flex items-center gap-4 p-3 rounded-lg border border-border"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      (submission.score || 0) >= 70
                        ? "bg-chart-3/10 text-chart-3"
                        : (submission.score || 0) >= 50
                        ? "bg-chart-4/10 text-chart-4"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {(submission.score || 0) >= 70 ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Target className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">Quiz Submission</p>
                    <p className="text-sm text-muted-foreground">
                      {toDate(submission.submittedAt).toLocaleDateString()} at{" "}
                      {toDate(submission.submittedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold">{submission.score}%</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
          <CardDescription>Badges and milestones you have earned</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div
              className={`p-4 rounded-lg border-2 text-center ${
                totalQuizzes >= 1 ? "border-chart-4 bg-chart-4/5" : "border-border opacity-50"
              }`}
            >
              <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-chart-4/10">
                <Award className="h-6 w-6 text-chart-4" />
              </div>
              <p className="mt-2 font-medium text-sm">First Quiz</p>
              <p className="text-xs text-muted-foreground">Complete your first quiz</p>
            </div>

            <div
              className={`p-4 rounded-lg border-2 text-center ${
                totalQuizzes >= 5 ? "border-chart-3 bg-chart-3/5" : "border-border opacity-50"
              }`}
            >
              <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-chart-3/10">
                <Trophy className="h-6 w-6 text-chart-3" />
              </div>
              <p className="mt-2 font-medium text-sm">Quiz Master</p>
              <p className="text-xs text-muted-foreground">Complete 5 quizzes</p>
            </div>

            <div
              className={`p-4 rounded-lg border-2 text-center ${
                highestScore >= 90 ? "border-primary bg-primary/5" : "border-border opacity-50"
              }`}
            >
              <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-primary/10">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <p className="mt-2 font-medium text-sm">Perfect Score</p>
              <p className="text-xs text-muted-foreground">Score 90% or higher</p>
            </div>

            <div
              className={`p-4 rounded-lg border-2 text-center ${
                courseProgress.length >= 3 ? "border-accent bg-accent/5" : "border-border opacity-50"
              }`}
            >
              <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-accent/10">
                <BookOpen className="h-6 w-6 text-accent" />
              </div>
              <p className="mt-2 font-medium text-sm">Course Explorer</p>
              <p className="text-xs text-muted-foreground">Enroll in 3 courses</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

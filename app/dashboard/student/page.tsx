"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  getEnrollmentsByStudent,
  getCourse,
  getAllProgressByStudent,
  getSubmissionsByStudent,
  Course,
  Progress,
  Submission,
} from "@/lib/firebase";
import { formatDate } from "@/lib/date-utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  BookOpen,
  ClipboardList,
  Trophy,
  TrendingUp,
  ArrowRight,
  Loader2,
  Calendar,
} from "lucide-react";

interface DashboardStats {
  enrolledCourses: number;
  completedQuizzes: number;
  averageScore: number;
  totalPoints: number;
}

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    enrolledCourses: 0,
    completedQuizzes: 0,
    averageScore: 0,
    totalPoints: 0,
  });
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!profile) return;

      try {
        // Fetch enrollments and courses
        const enrollments = await getEnrollmentsByStudent(profile.uid);
        const courses: Course[] = [];
        for (const enrollment of enrollments) {
          const course = await getCourse(enrollment.courseId);
          if (course) courses.push(course);
        }
        setEnrolledCourses(courses.slice(0, 3));

        // Fetch progress
        const progressData = await getAllProgressByStudent(profile.uid);
        setProgress(progressData);

        // Fetch submissions
        const submissions = await getSubmissionsByStudent(profile.uid);
        setRecentSubmissions(submissions.slice(0, 5));

        // Calculate stats
        const completedQuizzes = progressData.reduce(
          (acc, p) => acc + p.completedQuizzes.length,
          0
        );
        const totalScore = submissions.reduce((acc, s) => acc + (s.score || 0), 0);
        const avgScore = submissions.length > 0 ? totalScore / submissions.length : 0;

        setStats({
          enrolledCourses: enrollments.length,
          completedQuizzes,
          averageScore: Math.round(avgScore),
          totalPoints: totalScore,
        });
      } catch (error) {
        console.error("Error fetching student data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {profile?.displayName?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your learning progress and achievements
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/student/courses">
            Browse Courses
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.enrolledCourses}</p>
                <p className="text-sm text-muted-foreground">Enrolled Courses</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                <ClipboardList className="h-6 w-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.completedQuizzes}</p>
                <p className="text-sm text-muted-foreground">Quizzes Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-3/10">
                <TrendingUp className="h-6 w-6 text-chart-3" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.averageScore}%</p>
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
                <p className="text-2xl font-bold">{stats.totalPoints}</p>
                <p className="text-sm text-muted-foreground">Total Points</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrolled Courses */}
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>My Courses</CardTitle>
              <CardDescription>Courses you are enrolled in</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/student/courses">
                View all <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {enrolledCourses.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <p className="mt-2 text-muted-foreground">No courses enrolled</p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/dashboard/student/courses">Browse available courses</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {enrolledCourses.map((course) => {
                  const courseProgress = progress.find((p) => p.courseId === course.id);
                  const progressPercent = courseProgress
                    ? Math.round(
                        (courseProgress.completedQuizzes.length /
                          Math.max(courseProgress.completedQuizzes.length, 1)) *
                          100
                      )
                    : 0;

                  return (
                    <Link
                      key={course.id}
                      href={`/dashboard/student/courses/${course.id}`}
                      className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{course.title}</p>
                        <div className="mt-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">{progressPercent}%</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest quiz submissions</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {recentSubmissions.length === 0 ? (
              <div className="text-center py-8">
                <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <p className="mt-2 text-muted-foreground">No submissions yet</p>
                <Button asChild className="mt-4" size="sm">
                  <Link href="/dashboard/student/quizzes">Take a quiz</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSubmissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="flex items-center gap-4 p-3 rounded-lg border border-border"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        (submission.score || 0) >= 70
                          ? "bg-chart-3/10 text-chart-3"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {submission.score}%
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">Quiz Submission</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(submission.submittedAt)}
                      </div>
                    </div>
                    {submission.feedback && (
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                        Graded
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Progress Chart Placeholder */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Learning Progress</CardTitle>
          <CardDescription>Your performance over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-lg">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <p className="mt-2 text-muted-foreground">
                Complete more quizzes to see your progress chart
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

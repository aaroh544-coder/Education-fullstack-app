import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BookOpen,
  GraduationCap,
  Users,
  Shield,
  ClipboardList,
  BarChart3,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">EduLearn</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 lg:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Now with Firebase Integration
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground text-balance">
            Transform the way you{" "}
            <span className="text-primary">learn and teach</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            A comprehensive education platform with interactive quizzes, progress tracking, and
            role-based dashboards for students, teachers, and administrators.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="h-12 px-8">
              <Link href="/register">
                Start Learning Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 px-8">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 border-t border-border">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-foreground">
            Everything you need for modern education
          </h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed to enhance learning outcomes and streamline teaching
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-4">
                <ClipboardList className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Interactive Quizzes</h3>
              <p className="text-muted-foreground text-sm">
                Create engaging quizzes with multiple choice questions, time limits, and instant
                scoring for immediate feedback.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 mb-4">
                <BarChart3 className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Progress Tracking</h3>
              <p className="text-muted-foreground text-sm">
                Monitor learning progress with detailed analytics, achievement badges, and
                performance insights.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-3/10 mb-4">
                <BookOpen className="h-6 w-6 text-chart-3" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Course Management</h3>
              <p className="text-muted-foreground text-sm">
                Organize courses with ease. Create, edit, and manage curriculum content all in one
                place.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-4/10 mb-4">
                <GraduationCap className="h-6 w-6 text-chart-4" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Student Dashboard</h3>
              <p className="text-muted-foreground text-sm">
                Students get a personalized dashboard to track enrolled courses, upcoming quizzes,
                and achievements.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 mb-4">
                <Users className="h-6 w-6 text-destructive" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Teacher Tools</h3>
              <p className="text-muted-foreground text-sm">
                Powerful tools for teachers to create courses, design quizzes, and monitor student
                performance.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-chart-5/10 mb-4">
                <Shield className="h-6 w-6 text-chart-5" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Admin Control</h3>
              <p className="text-muted-foreground text-sm">
                Full administrative control over users, courses, and platform settings with
                comprehensive analytics.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-20 border-t border-border">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-foreground">How it works</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Get started in minutes with our simple onboarding process
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
              1
            </div>
            <h3 className="text-lg font-semibold mb-2">Create an Account</h3>
            <p className="text-muted-foreground text-sm">
              Sign up as a student, teacher, or admin with just your email and password.
            </p>
          </div>

          <div className="text-center">
            <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
              2
            </div>
            <h3 className="text-lg font-semibold mb-2">Explore Courses</h3>
            <p className="text-muted-foreground text-sm">
              Browse available courses and enroll in the ones that interest you.
            </p>
          </div>

          <div className="text-center">
            <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
              3
            </div>
            <h3 className="text-lg font-semibold mb-2">Start Learning</h3>
            <p className="text-muted-foreground text-sm">
              Take quizzes, track your progress, and earn achievements as you learn.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 border-t border-border">
        <div className="max-w-3xl mx-auto text-center bg-primary/5 rounded-2xl p-10 border border-primary/20">
          <h2 className="text-3xl font-bold text-foreground">Ready to get started?</h2>
          <p className="mt-4 text-muted-foreground">
            Join thousands of learners and educators on our platform today.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild className="h-12 px-8">
              <Link href="/register">Create Free Account</Link>
            </Button>
          </div>
          <div className="mt-6 flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-chart-3" />
              Free forever
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-chart-3" />
              No credit card required
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-chart-3" />
              Unlimited courses
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <BookOpen className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">EduLearn</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with Firebase and Next.js
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

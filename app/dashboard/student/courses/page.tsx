"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  getCourses,
  getEnrollmentsByStudent,
  enrollStudent,
  unenrollStudent,
  isEnrolled,
  Course,
} from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import {
  BookOpen,
  Search,
  Loader2,
  UserPlus,
  UserMinus,
  Users,
} from "lucide-react";

export default function StudentCoursesPage() {
  const { profile } = useAuth();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("enrolled");

  useEffect(() => {
    fetchData();
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;
    try {
      const courses = await getCourses();
      setAllCourses(courses);

      const enrollments = await getEnrollmentsByStudent(profile.uid);
      setEnrolledCourseIds(new Set(enrollments.map((e) => e.courseId)));
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId: string) => {
    if (!profile) return;
    setEnrollingId(courseId);
    try {
      await enrollStudent(profile.uid, courseId);
      setEnrolledCourseIds((prev) => new Set([...prev, courseId]));
    } catch (error) {
      console.error("Error enrolling:", error);
    } finally {
      setEnrollingId(null);
    }
  };

  const handleUnenroll = async (courseId: string) => {
    if (!profile || !confirm("Are you sure you want to unenroll from this course?")) return;
    setEnrollingId(courseId);
    try {
      await unenrollStudent(profile.uid, courseId);
      setEnrolledCourseIds((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });
    } catch (error) {
      console.error("Error unenrolling:", error);
    } finally {
      setEnrollingId(null);
    }
  };

  const enrolledCourses = allCourses.filter((c) => enrolledCourseIds.has(c.id));
  const availableCourses = allCourses.filter((c) => !enrolledCourseIds.has(c.id));

  const filterCourses = (courses: Course[]) =>
    courses.filter(
      (course) =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase())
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
        <h1 className="text-3xl font-bold text-foreground">Courses</h1>
        <p className="text-muted-foreground mt-1">Browse and enroll in available courses</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search courses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="enrolled">
            My Courses ({enrolledCourses.length})
          </TabsTrigger>
          <TabsTrigger value="available">
            Available ({availableCourses.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="enrolled" className="mt-6">
          {filterCourses(enrolledCourses).length === 0 ? (
            <Card className="border-border">
              <CardContent className="py-12 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">
                  {searchQuery ? "No courses found" : "No enrolled courses"}
                </h3>
                <p className="text-muted-foreground mt-1">
                  {searchQuery
                    ? "Try a different search term"
                    : "Browse available courses to get started"}
                </p>
                {!searchQuery && (
                  <Button className="mt-4" onClick={() => setActiveTab("available")}>
                    Browse Courses
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterCourses(enrolledCourses).map((course) => (
                <Card key={course.id} className="border-border hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-lg truncate">{course.title}</CardTitle>
                        <CardDescription className="text-xs flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {course.teacherName}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {course.description || "No description provided"}
                    </p>
                    <div className="flex gap-2">
                      <Button asChild size="sm" className="flex-1">
                        <Link href={`/dashboard/student/courses/${course.id}`}>Continue</Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnenroll(course.id)}
                        disabled={enrollingId === course.id}
                      >
                        {enrollingId === course.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <UserMinus className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="available" className="mt-6">
          {filterCourses(availableCourses).length === 0 ? (
            <Card className="border-border">
              <CardContent className="py-12 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">
                  {searchQuery ? "No courses found" : "No available courses"}
                </h3>
                <p className="text-muted-foreground mt-1">
                  {searchQuery
                    ? "Try a different search term"
                    : "Check back later for new courses"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filterCourses(availableCourses).map((course) => (
                <Card key={course.id} className="border-border hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted flex-shrink-0">
                        <BookOpen className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-lg truncate">{course.title}</CardTitle>
                        <CardDescription className="text-xs flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {course.teacherName}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {course.description || "No description provided"}
                    </p>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => handleEnroll(course.id)}
                      disabled={enrollingId === course.id}
                    >
                      {enrollingId === course.id ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Enrolling...
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4 mr-2" />
                          Enroll Now
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

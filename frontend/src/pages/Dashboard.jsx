import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [courses, setCourses] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch all courses
      const coursesResponse = await axios.get('/api/courses');
      setCourses(coursesResponse.data.courses);

      // Fetch my enrolled courses if student
      if (user.role === 'student') {
        const myCoursesResponse = await axios.get('/api/enrollments/my-courses');
        setMyCourses(myCoursesResponse.data.courses);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await axios.post(`/api/enrollments/${courseId}/enroll`);
      toast.success('Successfully enrolled in the course!');
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error enrolling in course:', error);
      toast.error(error.response?.data?.message || 'Failed to enroll in course');
    }
  };

  const handleViewCourse = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Welcome to LMS Dashboard
      </Typography>

      {user.role === 'student' && myCourses.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" gutterBottom>
            My Enrolled Courses
          </Typography>
          <Grid container spacing={3}>
            {myCourses.map((course) => (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {course.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Instructor: {course.instructor_name}
                    </Typography>
                    <Typography variant="body2">
                      {course.description.substring(0, 100)}...
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button size="small" onClick={() => handleViewCourse(course.id)}>
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Typography variant="h5" gutterBottom>
        {user.role === 'instructor' ? 'All Courses' : 'Available Courses'}
      </Typography>

      <Grid container spacing={3}>
        {courses.map((course) => {
          const isEnrolled = myCourses.some(mc => mc.id === course.id);
          const isOwnCourse = user.role === 'instructor' && course.instructor_id === user.id;

          return (
            <Grid item xs={12} sm={6} md={4} key={course.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {course.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Instructor: {course.instructor_name}
                  </Typography>
                  <Typography variant="body2">
                    {course.description.substring(0, 100)}...
                  </Typography>
                  {isOwnCourse && (
                    <Chip label="Your Course" color="primary" size="small" sx={{ mt: 1 }} />
                  )}
                  {isEnrolled && (
                    <Chip label="Enrolled" color="success" size="small" sx={{ mt: 1 }} />
                  )}
                </CardContent>
                <CardActions>
                  <Button size="small" onClick={() => handleViewCourse(course.id)}>
                    View Details
                  </Button>
                  {user.role === 'student' && !isEnrolled && !isOwnCourse && (
                    <Button size="small" color="primary" onClick={() => handleEnroll(course.id)}>
                      Enroll
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
};

export default Dashboard;
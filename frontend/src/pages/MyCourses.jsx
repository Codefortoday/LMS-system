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
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);

      if (user.role === 'student') {
        // Fetch enrolled courses for students
        const response = await axios.get('/api/enrollments/my-courses');
        setCourses(response.data.courses);
      } else if (user.role === 'instructor') {
        // Fetch created courses for instructors
        const response = await axios.get('/api/courses/instructor/my-courses');
        setCourses(response.data.courses);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCourse = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  const handleUnenroll = async (courseId) => {
    try {
      await axios.delete(`/api/enrollments/${courseId}/unenroll`);
      toast.success('Successfully unenrolled from the course!');
      fetchCourses(); // Refresh the list
    } catch (error) {
      console.error('Error unenrolling from course:', error);
      toast.error(error.response?.data?.message || 'Failed to unenroll from course');
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Loading your courses...</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        {user.role === 'student' ? 'My Enrolled Courses' : 'My Created Courses'}
      </Typography>

      {courses.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          {user.role === 'student'
            ? 'You haven\'t enrolled in any courses yet. Browse available courses to get started!'
            : 'You haven\'t created any courses yet. Create your first course to get started!'
          }
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {courses.map((course) => (
            <Grid item xs={12} sm={6} md={4} key={course.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {course.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {user.role === 'student'
                      ? `Instructor: ${course.instructor_name}`
                      : `Created: ${new Date(course.created_at).toLocaleDateString()}`
                    }
                  </Typography>
                  <Typography variant="body2">
                    {course.description.substring(0, 100)}...
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button size="small" onClick={() => handleViewCourse(course.id)}>
                    View Details
                  </Button>
                  {user.role === 'student' && (
                    <Button
                      size="small"
                      color="secondary"
                      onClick={() => handleUnenroll(course.id)}
                    >
                      Unenroll
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default MyCourses;
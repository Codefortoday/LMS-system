import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Alert
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const CourseDetail = () => {
  const [course, setCourse] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourseData();
  }, [id]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);

      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${id}`);
      setCourse(courseResponse.data.course);

      // Check if user is enrolled (for students)
      if (user.role === 'student') {
        const myCoursesResponse = await axios.get('/api/enrollments/my-courses');
        const enrolled = myCoursesResponse.data.courses.some(c => c.id === parseInt(id));
        setIsEnrolled(enrolled);
      }

      // Fetch enrollments if instructor owns the course
      if (user.role === 'instructor' && courseResponse.data.course.instructor_id === user.id) {
        const enrollmentsResponse = await axios.get(`/api/enrollments/${id}/students`);
        setEnrollments(enrollmentsResponse.data.students);
      }
    } catch (error) {
      console.error('Error fetching course data:', error);
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    try {
      await axios.post(`/api/enrollments/${id}/enroll`);
      toast.success('Successfully enrolled in the course!');
      setIsEnrolled(true);
    } catch (error) {
      console.error('Error enrolling in course:', error);
      toast.error(error.response?.data?.message || 'Failed to enroll in course');
    }
  };

  const handleUnenroll = async () => {
    try {
      await axios.delete(`/api/enrollments/${id}/unenroll`);
      toast.success('Successfully unenrolled from the course!');
      setIsEnrolled(false);
    } catch (error) {
      console.error('Error unenrolling from course:', error);
      toast.error(error.response?.data?.message || 'Failed to unenroll from course');
    }
  };

  const handleDownloadFile = () => {
    if (course.file_path) {
      try {
        const downloadUrl = `http://localhost:5000${course.file_path}`;
        // Create a temporary link element for download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', '');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Download started!');
      } catch (error) {
        console.error('Error downloading file:', error);
        toast.error('Failed to download file');
      }
    } else {
      toast.warning('No file available for download');
    }
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Loading course details...</Typography>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">Course not found</Alert>
      </Container>
    );
  }

  const isOwnCourse = user.role === 'instructor' && course.instructor_id === user.id;

  return (
    <Container sx={{ mt: 4 }}>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            {course.title}
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Chip
              label={`Instructor: ${course.instructor_name}`}
              variant="outlined"
              sx={{ mr: 1 }}
            />
            {isOwnCourse && (
              <Chip label="Your Course" color="primary" />
            )}
            {isEnrolled && (
              <Chip label="Enrolled" color="success" />
            )}
          </Box>

          <Typography variant="body1" paragraph>
            {course.description}
          </Typography>

          {course.file_path && (
            <Box sx={{ mb: 2 }}>
              <Button
                variant="outlined"
                onClick={handleDownloadFile}
                sx={{ mr: 1 }}
              >
                Download Course Material
              </Button>
            </Box>
          )}

          <Box sx={{ mt: 3 }}>
            {user.role === 'student' && !isEnrolled && !isOwnCourse && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleEnroll}
                sx={{ mr: 1 }}
              >
                Enroll in Course
              </Button>
            )}

            {user.role === 'student' && isEnrolled && (
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleUnenroll}
                sx={{ mr: 1 }}
              >
                Unenroll from Course
              </Button>
            )}

            {isOwnCourse && (
              <Button
                variant="outlined"
                onClick={() => navigate('/create-course')}
              >
                Create New Course
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Show enrolled students for instructors */}
      {isOwnCourse && enrollments.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Enrolled Students ({enrollments.length})
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              {enrollments.map((student) => (
                <ListItem key={student.id}>
                  <ListItemText
                    primary={student.name}
                    secondary={student.email}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {isOwnCourse && enrollments.length === 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" color="text.secondary">
              No students enrolled yet.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default CourseDetail;
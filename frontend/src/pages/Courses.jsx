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
  Chip,
  TextField,
  InputAdornment
} from '@mui/material';
import { Search } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Filter courses based on search term
    const filtered = courses.filter(course =>
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.instructor_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCourses(filtered);
  }, [courses, searchTerm]);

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
      console.error('Error fetching courses:', error);
      toast.error('Failed to load courses');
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
        <Typography>Loading courses...</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        All Courses
      </Typography>

      {/* Search Bar */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search courses by title, description, or instructor..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Grid container spacing={3}>
        {filteredCourses.map((course) => {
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
                    {course.description.substring(0, 150)}...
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

      {filteredCourses.length === 0 && !loading && (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            {searchTerm ? 'No courses found matching your search.' : 'No courses available.'}
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default Courses;
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { Provider } from 'react-redux';
import CssBaseline from '@mui/material/CssBaseline';

// Store & Theme & Sockets
import store from './store';
import theme from './theme';
import { SocketProvider } from './context/SocketContext';

// Route Guards & Layout
import { PrivateRoute, RoleRoute } from './components/routeGuards';
import MainLayout from './components/MainLayout';

// Views
import Landing from './views/Landing';
import Login from './views/Login';
import Register from './views/Register';

// Dashboard Views
import KidDashboard from './views/kid/KidDashboard';
import CourseCatalog from './views/kid/CourseCatalog';
import CoursePlayer from './views/kid/CoursePlayer';
import ParentDashboard from './views/parent/ParentDashboard';
import InstructorDashboard from './views/instructor/InstructorDashboard';
import CourseBuilder from './views/instructor/CourseBuilder';
import AdminDashboard from './views/admin/AdminDashboard';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SocketProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Private Routes Wrapper */}
              <Route element={<PrivateRoute />}>
                <Route element={<MainLayout />}>
                  {/* Kid Only Routes */}
                  <Route element={<RoleRoute allowedRoles={['kid']} />}>
                    <Route path="/kid" element={<KidDashboard />} />
                    <Route path="/kid/courses" element={<CourseCatalog />} />
                    <Route path="/kid/course/:courseId" element={<CoursePlayer />} />
                  </Route>

                  {/* Parent Only Routes */}
                  <Route element={<RoleRoute allowedRoles={['parent']} />}>
                    <Route path="/parent" element={<ParentDashboard />} />
                  </Route>

                  {/* Instructor Only Routes */}
                  <Route element={<RoleRoute allowedRoles={['formateur']} />}>
                    <Route path="/instructor" element={<InstructorDashboard />} />
                    <Route path="/instructor/course/:courseId/builder" element={<CourseBuilder />} />
                  </Route>

                  {/* Admin Only Routes */}
                  <Route element={<RoleRoute allowedRoles={['admin']} />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                  </Route>
                </Route>
              </Route>

              {/* Fallback redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SocketProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default App;

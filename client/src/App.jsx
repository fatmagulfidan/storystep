import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './lib/auth.jsx';
import Layout from './components/Layout.jsx';
import Loading from './components/Loading.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import KidLogin from './pages/KidLogin.jsx';
import StudentHome from './pages/StudentHome.jsx';
import Library from './pages/Library.jsx';
import Reader from './pages/Reader.jsx';
import Quiz from './pages/Quiz.jsx';
import Words from './pages/Words.jsx';
import Progress from './pages/Progress.jsx';
import TeacherHome from './pages/TeacherHome.jsx';
import ClassDetail from './pages/ClassDetail.jsx';
import StudentDetail from './pages/StudentDetail.jsx';

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'student' ? '/app' : '/teacher'} replace />;
  }
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            loading ? <Loading /> : user ? (
              <Navigate to={user.role === 'student' ? '/app' : '/teacher'} replace />
            ) : (
              <Landing />
            )
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/kid" element={<KidLogin />} />

        <Route path="/app" element={<Protected roles={['student']}><StudentHome /></Protected>} />
        <Route path="/app/library" element={<Protected roles={['student']}><Library /></Protected>} />
        <Route path="/app/read/:slug" element={<Protected roles={['student']}><Reader /></Protected>} />
        <Route path="/app/quiz/:slug" element={<Protected roles={['student']}><Quiz /></Protected>} />
        <Route path="/app/words" element={<Protected roles={['student']}><Words /></Protected>} />
        <Route path="/app/progress" element={<Protected roles={['student']}><Progress /></Protected>} />

        <Route path="/teacher" element={<Protected roles={['owner', 'teacher']}><TeacherHome /></Protected>} />
        <Route path="/teacher/class/:id" element={<Protected roles={['owner', 'teacher']}><ClassDetail /></Protected>} />
        <Route path="/teacher/student/:id" element={<Protected roles={['owner', 'teacher']}><StudentDetail /></Protected>} />

        <Route path="*" element={<p className="center muted">Bu sayfa yok.</p>} />
      </Routes>
    </Layout>
  );
}

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import BackgroundScene from './components/BackgroundScene';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginRegister from './pages/LoginRegister';
import NovelDetail from './pages/NovelDetail';
import ReadChapter from './pages/ReadChapter';
import StudioDashboard from './pages/StudioDashboard';
import LibraryPage from './pages/LibraryPage';
import MyBookshelfPage from './pages/MyBookshelfPage';
import UserProfilePage from './pages/UserProfilePage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <BackgroundScene />
          <div className="relative z-10 min-h-screen flex flex-col">
            <Navbar />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/bookshelf" element={<MyBookshelfPage />} />
              <Route path="/auth" element={<LoginRegister />} />
              <Route path="/novels/:id" element={<NovelDetail />} />
              <Route path="/chapters/:id" element={<ReadChapter />} />
              <Route path="/studio" element={<StudioDashboard />} />
              <Route path="/profile" element={<UserProfilePage />} />
              <Route path="/users/:id" element={<UserProfilePage />} />
            </Routes>
            <Footer />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
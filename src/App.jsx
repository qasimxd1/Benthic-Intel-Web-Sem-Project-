import { HashRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import GroupPage from './pages/GroupPage.jsx';
import ModulePage from './pages/ModulePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// HashRouter keeps every deep link working on GitHub Pages, which has no server-side rewrites.
// Example deep link: https://<user>.github.io/<repo>/#/module/13
export default function App() {
  return (
    <HashRouter>
      <a className="visually-hidden-focusable bi-skip" href="#main">Skip to main content</a>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />
        <main id="main" className="flex-grow-1" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/explore" element={<GroupPage group="Explore" />} />
            <Route path="/act" element={<GroupPage group="Act" />} />
            <Route path="/engage" element={<GroupPage group="Engage" />} />
            <Route path="/module/:id" element={<ModulePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
}

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Report from './pages/Report';
import Dashboard from './pages/Dashboard';
import Officer from './pages/Officer';

function App() {
  return (
    <div className="min-h-screen bg-[#0A0E12] text-white">
      <Router>
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<Report />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/officer" element={<Officer />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;

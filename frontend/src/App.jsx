import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import RouteAnalyzer from './pages/RouteAnalyzer';
import Prototypes from './pages/Prototypes';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans text-slate-100 selection:bg-sky-500/30">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/city/:cityName" element={<Dashboard />} />
            <Route path="/route" element={<RouteAnalyzer />} />
            <Route path="/prototypes" element={<Prototypes />} />
          </Routes>
        </main>
        <footer className="text-center py-6 text-slate-500 text-sm">
          <p>© 2026 RARI Platform. Road Accident Risk Intelligence.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;

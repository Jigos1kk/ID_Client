import './css/App.css';
import { Routes, Route } from 'react-router-dom';
import Auth from './pages/AuthPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={
        <div className="App">
          Привет
        </div>
      } />
      <Route path="/auth" element={<Auth />} />
    </Routes>
  );
}

export default App;

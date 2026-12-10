import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MediGuardianProvider } from './context/MediGuardianContext';
import ReminderModal from './components/ReminderModal';
import LoginPage from './pages/LoginPage';
import OwnerDashboard from './pages/OwnerDashboard';
import PatientDashboard from './pages/PatientDashboard';

export default function App() {
  return (
    <MediGuardianProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/owner" element={<OwnerDashboard />} />
          <Route path="/user" element={<PatientDashboard />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <ReminderModal />
      </BrowserRouter>
    </MediGuardianProvider>
  );
}

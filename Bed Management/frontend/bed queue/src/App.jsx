import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Staff from "./pages/Staff";
import Departments from "./pages/Departments";
import Beds from "./pages/Beds";
import Appointments from "./pages/Appointments";
import Queue from "./pages/Queue";
import Admissions from "./pages/Admissions";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/beds" element={<Beds />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/admissions" element={<Admissions />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
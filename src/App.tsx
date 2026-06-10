import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/Layout/AppLayout";
import CaseList from "@/pages/CaseList/CaseList";
import CaseForm from "@/pages/CaseForm/CaseForm";
import CaseDetail from "@/pages/CaseDetail/CaseDetail";
import EvidenceCenter from "@/pages/EvidenceCenter/EvidenceCenter";
import Liability from "@/pages/Liability/Liability";
import CostAccounting from "@/pages/CostAccounting/CostAccounting";
import Communication from "@/pages/Communication/Communication";
import Statistics from "@/pages/Statistics/Statistics";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<CaseList />} />
          <Route path="/cases/new" element={<CaseForm />} />
          <Route path="/cases/:id" element={<CaseDetail />}>
            <Route index element={<Navigate to="evidence" replace />} />
            <Route path="evidence" element={<EvidenceCenter />} />
            <Route path="liability" element={<Liability />} />
            <Route path="cost" element={<CostAccounting />} />
            <Route path="communication" element={<Communication />} />
          </Route>
          <Route path="/statistics" element={<Statistics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

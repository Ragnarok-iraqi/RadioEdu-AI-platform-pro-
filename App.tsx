
import React, { useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Dashboard } from './pages/Dashboard';
import { PACSViewerPage } from './pages/PACSViewerPage';
import { ExamCenter } from './pages/ExamCenter';
import { CaseSimulation } from './pages/CaseSimulation';
import { Portfolio } from './pages/Portfolio';
import { VendorHub } from './pages/VendorHub';
import { PositioningGuide } from './pages/PositioningGuide';
import { PositionDetail } from './pages/PositionDetail';
import { VirtualXRayRoom } from './pages/VirtualXRayRoom';
import { BoneFractureExam } from './pages/BoneFractureExam';
import { ProtocolMatrix } from './pages/ProtocolMatrix';
import { Academy } from './pages/Academy';
import { Certificate } from './pages/Certificate';
import { Auth } from './pages/Auth';
import { AIMentorPanel } from './components/ai/AIMentorPanel';
import { AnimatePresence, motion } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Analytics } from "@vercel/analytics/react";

// Fix: Casting motion components to any to bypass environment-specific TypeScript errors
const MotionDiv = motion.div as any;

const AppContent: React.FC = () => {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMentorOpen, setMentorOpen] = useState(false);
  const location = useLocation();
  const { user, loading } = useAuth();

  const pageVariants = {
    initial: { opacity: 0, x: -20 },
    enter: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 }
  };

  // If we are on the auth page, don't show sidebar/topbar
  if (location.pathname === '/auth') {
    return (
      <AnimatePresence mode="wait">
        <MotionDiv
          key={location.pathname}
          initial="initial"
          animate="enter"
          exit="exit"
          variants={pageVariants}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          <Routes>
            <Route path="/auth" element={!user ? <Auth /> : <Navigate to="/" replace />} />
          </Routes>
        </MotionDiv>
      </AnimatePresence>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#0D1117] text-white">
      <Sidebar 
        collapsed={isSidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!isSidebarCollapsed)} 
      />
      
      <div className="flex flex-col flex-1 relative min-w-0">
        <TopBar onToggleMentor={() => setMentorOpen(!isMentorOpen)} />
        
        <main className="flex-1 overflow-y-auto p-0 relative">
          <AnimatePresence mode="wait">
            <MotionDiv
              key={location.pathname}
              initial="initial"
              animate="enter"
              exit="exit"
              variants={pageVariants}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <Routes>
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/viewer" element={<ProtectedRoute><PACSViewerPage /></ProtectedRoute>} />
                <Route path="/cases" element={<ProtectedRoute><ExamCenter /></ProtectedRoute>} />
                <Route path="/case/:id" element={<ProtectedRoute><CaseSimulation /></ProtectedRoute>} />
                <Route path="/portfolio" element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
                <Route path="/vendor" element={<ProtectedRoute><VendorHub /></ProtectedRoute>} />
                <Route path="/guide" element={<ProtectedRoute><PositioningGuide /></ProtectedRoute>} />
                <Route path="/position/:id" element={<ProtectedRoute><PositionDetail /></ProtectedRoute>} />
                <Route path="/virtual-xray-room" element={<ProtectedRoute><VirtualXRayRoom /></ProtectedRoute>} />
                <Route path="/exam/bone-fracture" element={<ProtectedRoute><BoneFractureExam /></ProtectedRoute>} />
                <Route path="/exam/protocol-matrix" element={<ProtectedRoute><ProtocolMatrix /></ProtectedRoute>} />
                <Route path="/academy" element={<ProtectedRoute><Academy /></ProtectedRoute>} />
                <Route path="/certificate/:userId/:timestamp" element={<Certificate />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </MotionDiv>
          </AnimatePresence>

          <AIMentorPanel 
            isOpen={isMentorOpen} 
            onClose={() => setMentorOpen(false)} 
          />
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
      <Analytics />
    </AuthProvider>
  );
};

export default App;

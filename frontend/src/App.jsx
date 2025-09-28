import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import ResourceListingPage from './pages/resources/ResourceListingPage'
import ResourceViewPage from './pages/resources/ResourceViewPage'
import ResourceUploadPage from './pages/resources/ResourceUploadPage'
import ForumPage from './pages/forum/ForumPage'
import ThreadViewPage from './pages/forum/ThreadViewPage'

// Wrapper layout so pages get consistent spacing
const PageContainer = ({ children }) => (
  <div className="min-h-[60vh]">{children}</div>
)

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState('student')

  const toggleAuth = () => {
    setIsAuthenticated(prev => !prev)
    setUserRole(prev => (prev === 'student' ? 'tutor' : prev === 'tutor' ? 'admin' : 'student'))
  }

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-gray-50">
        <Navbar isAuthenticated={isAuthenticated} userRole={userRole} toggleAuth={toggleAuth} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<PageContainer><Home /></PageContainer>} />
            <Route path="/resources" element={<PageContainer><ResourceListingPage /></PageContainer>} />
            <Route path="/resources/upload" element={<PageContainer><ResourceUploadPage isAuthenticated={isAuthenticated} userRole={userRole} /></PageContainer>} />
            <Route path="/resources/:id" element={<PageContainer><ResourceViewPage /></PageContainer>} />
            <Route path="/forum" element={<PageContainer><ForumPage /></PageContainer>} />
            <Route path="/forum/:moduleId/:threadId" element={<PageContainer><ThreadViewPage isAuthenticated={isAuthenticated} /></PageContainer>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Home from './pages/Home'
import Services from './pages/Services'
import ServiceGuide from './pages/ServiceGuide'
import Government from './pages/Government'
import Ordinances from './pages/Ordinances'
import Transparency from './pages/Transparency'
import About from './pages/About'
import NotFound from './pages/NotFound'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceGuide />} />
        <Route path="/government" element={<Government />} />
        <Route path="/ordinances" element={<Ordinances />} />
        <Route path="/transparency" element={<Transparency />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

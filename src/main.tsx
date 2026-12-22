import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Shell from './components/Shell'
import { routes } from './routes'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          {routes.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

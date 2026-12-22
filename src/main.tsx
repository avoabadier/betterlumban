import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Shell from './components/Shell'
import { basename, lang, loadWords } from './lib/i18n'
import { routes } from './routes'

const start = () => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <Routes>
        <Route element={<Shell />}>
          {routes.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

document.documentElement.lang = lang
// If the Filipino wording cannot be downloaded, the page still opens, in English.
loadWords().then(start, start)

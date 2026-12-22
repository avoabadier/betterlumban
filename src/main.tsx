import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Shell from './components/Shell'
import { basename, lang, setWords } from './lib/i18n'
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
// Readers of the English site never download the Filipino wording. If it cannot be downloaded, the page still opens, in English.
if (lang === 'fil') import('../data/filipino.json').then((file) => setWords(file.default)).then(start, start)
else start()

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Test from './countries/countries.tsx';
import City from './city/city.tsx'
import Work from './workSchedule/work.tsx';
import Resto from './restoran/resto.tsx';
import Map from './map/map.tsx';
import Category from './Category/Category.tsx';
import { ThemeProvider } from './context/context.tsx';
import Products from './Products/Products.tsx';
import Stoplist from './stoplist/stoplist.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
   <ThemeProvider>
     <BrowserRouter>
      <Routes>
        <Route path="/"  element={<App />}>
          <Route path="test" element={<Test />} />
          <Route path="city" element={<City />} />
          <Route path="work" element={<Work />} />
          <Route path="resto" element={<Resto />} />
          <Route path="map" element={<Map />} />
          <Route path="category" element={<Category />} />
          <Route path='Products' element={<Products />} />
          <Route path='stoplist' element={<Stoplist />} />
        </Route>
      </Routes>
    </BrowserRouter>
   </ThemeProvider>
  </StrictMode>,
)

import { Routes,Route,Navigate } from "react-router-dom"
import Layout from "../components/Layout"
import MapPage from "../pages/MapPage"
import FavoritesPage from "../pages/FavoritesPage"
import AboutPage from "../pages/AboutPage"
function App() {

  return (
    <Routes>
      <Route element={<Layout/>}>
        <Route path="/" element={<Navigate to="/map" replace/>}/>
        <Route path="/map" element={<MapPage/>}/>
        <Route path="/favorites" element={<FavoritesPage/>}/>
        <Route path="/about" element={<AboutPage/>}/>
      </Route>
        <Route path="*" element={<Navigate to="/map" replace/>}/>
    </Routes>
  )
}

export default App

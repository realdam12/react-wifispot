import { useCallback, useEffect, useState } from 'react'
const STORAGE_KEY = 'food-map-favorites-v1'
const getStoredFavorites = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(data) ? data.filter(spot => spot?.id) : []
  } catch { return [] }
}
export const isSameSpot = (a,b) => Boolean(a?.id && a.id === b?.id)
const useFavorites = () => {
  const [favorites,setFavorites] = useState(getStoredFavorites)
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY,JSON.stringify(favorites)) } catch { /* storage unavailable */ } },[favorites])
  const add = useCallback(spot => setFavorites(prev => prev.some(f => isSameSpot(f,spot)) ? prev : [...prev,spot]),[])
  const remove = useCallback(spot => setFavorites(prev => prev.filter(f => !isSameSpot(f,spot))),[])
  const toggle = useCallback(spot => setFavorites(prev => prev.some(f => isSameSpot(f,spot)) ? prev.filter(f => !isSameSpot(f,spot)) : [...prev,spot]),[])
  const isFavorite = useCallback(spot => favorites.some(f => isSameSpot(f,spot)),[favorites])
  return { favorites, add, remove, toggle, isFavorite }
}
export default useFavorites

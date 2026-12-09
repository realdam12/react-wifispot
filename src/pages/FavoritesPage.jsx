import React from 'react'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { Link } from 'react-router-dom'
const FavoritesPage = () => {

  const { favorites, remove } = useFavoritesContext()
  return (
    <div className='mx-auto max-w-3xl'>
      <h1 className='text-xl font-bold'>Favorites</h1>
      <p className='mt-1 text-sm text-slate-500'>즐겨찾기</p>
      <ul>

        {favorites.map((f, i) => (
          <li key={i} >
            <div>
              {f.name}
            </div>
            <p>

              {f.detail}
            </p>
            <Link to="/map" state={{ selectedSpot: f }}>{f.name} 지도에서 보기</Link>
            <button onClick={() => remove(f)}>즐겨찾기 제거 </button>

          </li>
        ))}
      </ul>
    </div>
  )
}

export default FavoritesPage
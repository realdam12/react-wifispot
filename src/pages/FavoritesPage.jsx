import { useFavoritesContext } from '../contexts/FavoritesContext'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
const FavoritesPage = () => {
  const { favorites,remove } = useFavoritesContext()
  return (
    <section className="content-panel">
      <p className="eyebrow">MY FAVORITES</p><h1>즐겨찾기</h1><p className="intro">저장한 음식점과 로컬푸드 매장 {favorites.length}곳</p>
      {favorites.length === 0 && <div className="empty-state favorite-empty"><Icon name="heart" size={34}/><p>아직 저장한 업소가 없어요.</p><Link to="/map" className="action-button">음식 지도 둘러보기</Link></div>}
      <ul className="saved-list">{favorites.map(f => <li key={f.id} className="saved-card"><span className="spot-type">{f.source} · {f.category}</span><h2>{f.name}</h2><p className="spot-address"><Icon name="pin" size={14}/>{f.detail}</p><div className="saved-actions"><Link to="/map" state={{selectedSpot:f}} className="action-button">지도에서 보기</Link><button type="button" onClick={() => remove(f)} className="secondary-button">즐겨찾기 제거</button></div></li>)}</ul>
    </section>
  )
}
export default FavoritesPage

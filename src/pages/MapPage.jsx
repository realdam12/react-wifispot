import { useEffect,useMemo,useState } from 'react'
import MapView from '../components/MapView'
import Icon from '../components/Icon'
import { CATEGORIES,foodSpots,formatPrice,searchFoodSpots } from '../data/foodSpots'
import { useLocation } from 'react-router-dom'
import { useFavoritesContext } from '../contexts/FavoritesContext'
const MapPage = () => {
  const [input,setInput] = useState('')
  const [category,setCategory] = useState('전체')
  const [selectedSpot,setSelectedSpot] = useState(null)
  const { state } = useLocation()
  const { toggle,isFavorite } = useFavoritesContext()
  useEffect(() => {
    if (state?.selectedSpot) {
      const spot = foodSpots.find(item => item.id === state.selectedSpot.id)
      if (spot) { setInput(''); setCategory('전체'); setSelectedSpot(spot) }
    }
  },[state?.selectedSpot])
  const filtered = useMemo(() => searchFoodSpots(input,category),[input,category])
  const onSearch = value => { setInput(value); setSelectedSpot(null) }
  return (
    <div className="map-shell">
      <aside className="food-panel" aria-label="업소 목록 및 검색">
        <div className="panel-head">
          <p className="eyebrow">OLIVE MARKET / FOOD MAP</p>
          <h1>우리 동네,<br/>착한 한 끼.</h1>
          <p className="intro">착한가격업소와 로컬푸드를 한눈에 찾아보세요.</p>
          <div className="search-field">
            <Icon name="search" size={19}/>
            <input type="search" aria-label="업소 검색" value={input} onChange={e => onSearch(e.target.value)} placeholder="상호명, 주소, 메뉴 검색"/>
            <button type="button" className="reset-button" onClick={() => {onSearch('');setCategory('전체')}}>초기화</button>
          </div>
          <div className="filter-list" aria-label="음식 업종 필터">
            {CATEGORIES.map(name => <button key={name} type="button" aria-pressed={category === name} onClick={() => {setCategory(name);setSelectedSpot(null)}} className={'filter-chip' + (category === name ? ' active' : '')}>{name}</button>)}
          </div>
        </div>
        <div className="result-count" aria-live="polite"><span>전체 {foodSpots.length}건 중 <b>{filtered.length}</b>건</span><span>업소 목록</span></div>
        <ul className="spot-list">
          {filtered.length === 0 && <li className="empty-state">검색 결과가 없어요.</li>}
          {filtered.map(item => {
            const favorite = isFavorite(item)
            return (
              <li key={item.id} className={'spot-card' + (selectedSpot?.id === item.id ? ' selected' : '')}>
                <button type="button" onClick={() => setSelectedSpot(item)} className="spot-select" aria-pressed={selectedSpot?.id === item.id}>
                  <span className={'spot-type' + (item.category === '로컬푸드' ? ' local' : '')}><Icon name={item.category === '로컬푸드' ? 'leaf' : 'food'} size={13}/>{item.category === '로컬푸드' ? item.source : <>{item.category}<span className="type-separator">·</span>{item.source}</>}</span>
                  <span className="spot-name">{item.name}</span>
                  <span className="spot-address"><Icon name="pin" size={13}/><span>{item.detail || '-'}</span></span>
                  {item.phone && <span className="spot-phone">{item.phone}</span>}
                  {item.menus.length > 0 && <span className="spot-prices">{item.menus.map((menu,i) => <span key={i} className="price-row"><span>{menu.name}</span><b>{formatPrice(menu.price)}</b></span>)}</span>}
                  {item.dataDate && <span className="data-date">자료 기준 {item.dataDate.slice(0,4)}년 {item.dataDate.slice(4)}월</span>}
                </button>
                <button type="button" onClick={() => toggle(item)} aria-label={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'} aria-pressed={favorite} className={'favorite-button' + (favorite ? ' saved' : '')}><Icon name="heart" size={19} filled={favorite}/></button>
              </li>
            )
          })}
        </ul>
      </aside>
      <section className="map-panel" aria-label="음식 지도">
        <div className="map-head"><h2>음식 지도</h2><div className="map-legend"><span><i className="legend-dot"/>착한가격업소</span><span><i className="legend-dot local"/>로컬푸드</span></div></div>
        <div className="map-body"><MapView selectedSpot={selectedSpot} spots={filtered} /></div>
        <div className="map-foot"><span>공개 데이터 기반 · 가격은 방문 전 확인해 주세요.</span><span>착한 한 끼</span></div>
      </section>
    </div>
  )
}
export default MapPage

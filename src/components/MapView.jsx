import { useEffect,useRef,useState } from 'react'
import Icon from './Icon'
import kindMarker from '../assets/kind-marker.svg'
import localMarker from '../assets/local-marker.svg'
import useKakaoLoader from '../hooks/useKakaoLoader'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { formatPrice,validCoords } from '../data/foodSpots'

const coordinateCache = new Map()
const getPosition = (spot,geocoder,kakao) => {
  if (validCoords(spot.lat,spot.lng)) return Promise.resolve({lat:Number(spot.lat),lng:Number(spot.lng)})
  if (!spot.detail) return Promise.resolve(null)
  if (!coordinateCache.has(spot.detail)) {
    const lookup = (address) => new Promise(resolve => {
      const timer = setTimeout(() => resolve(null),8000)
      try {
        geocoder.addressSearch(address,(result,status) => {
          clearTimeout(timer)
          if (status === kakao.maps.services.Status.OK && result?.[0]) {
            const lat=Number(result[0].y), lng=Number(result[0].x)
            resolve(validCoords(lat,lng) ? {lat,lng} : null)
          } else resolve(null)
        })
      } catch { clearTimeout(timer); resolve(null) }
    })

    const reduced = spot.detail.match(/^.*?(?:로|길)\s+\d+(?:-\d+)?(?=\s|\(|$)/)?.[0] || spot.detail
    const pending = lookup(spot.detail).then(position => position || (reduced !== spot.detail ? lookup(reduced) : null))
    coordinateCache.set(spot.detail,pending)
    pending.then(position => {if (!position) coordinateCache.delete(spot.detail)})
  }
  return coordinateCache.get(spot.detail)
}
const makeInfo = (spot,fav) => {
  const root = document.createElement('div')
  root.className = 'map-popup'
  const line = (value,className) => {
    const element = document.createElement('div')
    element.className = className
    element.textContent = value
    root.appendChild(element)
  }
  line(spot.source + ' · ' + spot.category,'popup-type')
  line((fav ? '♥ ' : '♡ ') + spot.name,'popup-name')
  line(spot.detail || '주소 정보 없음','popup-address')
  if (spot.phone) line(spot.phone,'popup-address')
  for (const menu of spot.menus) line(menu.name + ' · ' + formatPrice(menu.price),'popup-price')
  return root
}

const MapView = ({selectedSpot,spots}) => {
  const { isFavorite } = useFavoritesContext()
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef(new Map())
  const infoRef = useRef(null)
  const openSpotRef = useRef(null)
  const favoriteRef = useRef(isFavorite)
  const selectedRef = useRef(selectedSpot)
  const {ready,error} = useKakaoLoader()
  const [status,setStatus] = useState({loading:false,failed:0,version:0})
  const [selectedMissing,setSelectedMissing] = useState(false)

  useEffect(() => {
    favoriteRef.current = isFavorite
    if (infoRef.current && openSpotRef.current) infoRef.current.setContent(makeInfo(openSpotRef.current,isFavorite(openSpotRef.current)))
  },[isFavorite])

  useEffect(() => {selectedRef.current=selectedSpot},[selectedSpot])

  useEffect(() => {
    if (!ready || !mapRef.current || mapInstanceRef.current) return
    const {kakao}=window
    mapInstanceRef.current=new kakao.maps.Map(mapRef.current,{center:new kakao.maps.LatLng(36.3,127.8),level:13})
    infoRef.current=new kakao.maps.InfoWindow({zIndex:10,removable:true})
    return () => {infoRef.current?.close();mapInstanceRef.current=null;infoRef.current=null}
  },[ready])

  useEffect(() => {
    if (!ready || !mapInstanceRef.current) return
    const {kakao}=window, map=mapInstanceRef.current
    const geocoder=new kakao.maps.services.Geocoder(), bounds=new kakao.maps.LatLngBounds()
    let active=true
    const markers=markersRef.current
    infoRef.current?.close();openSpotRef.current=null
    setStatus(prev => ({...prev,loading:true,failed:0}))
    const addMarker=(spot,coords) => {
      const position=new kakao.maps.LatLng(coords.lat,coords.lng)
      const image=new kakao.maps.MarkerImage(spot.category === '로컬푸드' ? localMarker : kindMarker, new kakao.maps.Size(30,36), {offset:new kakao.maps.Point(15,35)})
      const marker=new kakao.maps.Marker({position,map,image})
      const onClick=() => {
        if (!infoRef.current) return
        infoRef.current.setContent(makeInfo(spot,favoriteRef.current(spot)))
        infoRef.current.open(map,marker);openSpotRef.current=spot
      }
      kakao.maps.event.addListener(marker,'click',onClick)
      markers.set(spot.id,{marker,onClick});bounds.extend(position)
    }
    
    const fit=() => {
      if (markers.size===1) {map.setCenter(markers.values().next().value.marker.getPosition());map.setLevel(4)}
      else if (markers.size>1) map.setBounds(bounds)
    }

    const createMarkers=async () => {
      let failed=0
      const missing=[]
      for (const spot of spots) {
        if (validCoords(spot.lat,spot.lng)) addMarker(spot,{lat:Number(spot.lat),lng:Number(spot.lng)})
        else missing.push(spot)
      }
      if (!selectedRef.current) fit()

      for (let i=0;i<missing.length;i+=4) {
        if (!active) return
        const batch=missing.slice(i,i+4)
        const coords=await Promise.all(batch.map(spot => getPosition(spot,geocoder,kakao)))
        if (!active) return
        batch.forEach((spot,j) => {if(coords[j]) addMarker(spot,coords[j]);else failed++})
      }
      if (!active) return
      if (!selectedRef.current && !openSpotRef.current) fit()
      setStatus(prev => ({loading:false,failed,version:prev.version+1}))
    }
    createMarkers().catch(() => {if(active) setStatus(prev => ({loading:false,failed:spots.length-markers.size,version:prev.version+1}))})
    return () => {
      active=false
      for (const {marker,onClick} of markers.values()) {kakao.maps.event.removeListener(marker,'click',onClick);marker.setMap(null)}
      markers.clear();infoRef.current?.close();openSpotRef.current=null
    }
  },[ready,spots])
  useEffect(() => {
    setSelectedMissing(false)
    if (!ready || !mapInstanceRef.current || !selectedSpot) return
    const entry=markersRef.current.get(selectedSpot.id)
    if (!entry) {if(!status.loading)setSelectedMissing(true);return}
    const map=mapInstanceRef.current, {marker}=entry
    map.setCenter(marker.getPosition());map.setLevel(3)
    infoRef.current?.setContent(makeInfo(selectedSpot,favoriteRef.current(selectedSpot)))
    infoRef.current?.open(map,marker);openSpotRef.current=selectedSpot
  },[ready,selectedSpot,status.loading,status.version])
  const fitAll = () => {
    const map=mapInstanceRef.current
    if (!map || !markersRef.current.size) return
    const bounds=new window.kakao.maps.LatLngBounds()
    for (const {marker} of markersRef.current.values()) bounds.extend(marker.getPosition())
    if (markersRef.current.size === 1) {map.setCenter(markersRef.current.values().next().value.marker.getPosition());map.setLevel(4)}
    else map.setBounds(bounds)
  }
  const zoom = (delta) => {
    const map=mapInstanceRef.current
    if (map) map.setLevel(Math.min(14, Math.max(1,map.getLevel()+delta)))
  }
  return (
    <div className="live-map">
      <div ref={mapRef} className="kakao-canvas"/>
      {!ready && <div className="map-loading"><div className="map-loading-title">{error?'지도를 불러오지 못했어요':'지도를 불러오는 중...'}</div>{error && <p className="map-loading-detail">{error.message}<br/>.env의 카카오 키와 개발자 콘솔의 도메인 및 지도 사용 설정을 확인해 주세요.</p>}</div>}
      {ready && <div className="map-tools" aria-label="지도 조작">
        <button type="button" onClick={fitAll} aria-label="검색 결과 전체 보기" title="검색 결과 전체 보기"><Icon name="target" size={21}/></button>
        <button type="button" onClick={() => zoom(-1)} aria-label="지도 확대"><Icon name="plus" size={22}/></button>
        <button type="button" onClick={() => zoom(1)} aria-label="지도 축소"><Icon name="minus" size={22}/></button>
      </div>}
      {ready && (status.loading || status.failed>0 || selectedMissing) && <div className="map-status">{status.loading?'업소 주소를 지도 좌표로 변환하는 중...':selectedMissing?'선택한 업소의 지도 위치를 찾지 못했어요.':'주소 또는 좌표가 확인되지 않은 업소 '+status.failed+'건은 목록에서만 확인할 수 있어요.'}</div>}
    </div>
  )
}
export default MapView

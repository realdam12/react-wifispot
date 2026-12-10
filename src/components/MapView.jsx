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
// Kakao directions from main, with address lookup for food spots.
export const getDirectionUrl = (spot) => validCoords(spot.lat,spot.lng)
  ? `https://map.kakao.com/link/to/${encodeURIComponent(spot.name)},${Number(spot.lat)},${Number(spot.lng)}`
  : `https://map.kakao.com/link/search/${encodeURIComponent([spot.detail,spot.name].filter(Boolean).join(' '))}`

export const handleDirectionClick = async (event,spot) => {
  if (validCoords(spot.lat,spot.lng) || !spot.detail || !window.kakao?.maps?.services?.Geocoder ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return
  const tab = window.open('about:blank','_blank')
  if (!tab) return
  event.preventDefault()
  tab.opener = null
  tab.document.title = '카카오맵 길찾기'
  tab.document.body.textContent = '주소를 확인하고 있습니다…'
  const kakao = window.kakao
  let destination = getDirectionUrl(spot)
  try {
    const coords = await getPosition(spot,new kakao.maps.services.Geocoder(),kakao)
    if (coords) destination = getDirectionUrl({...spot,...coords})
  } catch { /* Use place search when geocoding fails. */ }
  if (!tab.closed) tab.location.replace(destination)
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
  const direction = document.createElement('a')
  direction.className = 'direction-link popup-direction'
  direction.href = getDirectionUrl(spot)
  direction.target = '_blank'
  direction.rel = 'noopener noreferrer'
  direction.textContent = '길찾기 ↗'
  direction.setAttribute('aria-label',spot.name + ' 길찾기 (새 탭)')
  root.appendChild(direction)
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
        const resolvedSpot = {...spot,...coords}
        infoRef.current.setContent(makeInfo(resolvedSpot,favoriteRef.current(spot)))
        infoRef.current.open(map,marker);openSpotRef.current=resolvedSpot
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
    const position=marker.getPosition()
    const resolvedSpot={...selectedSpot,lat:position.getLat(),lng:position.getLng()}
    infoRef.current?.setContent(makeInfo(resolvedSpot,favoriteRef.current(selectedSpot)))
    infoRef.current?.open(map,marker);openSpotRef.current=resolvedSpot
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
      {ready && <div className="map-tools" aria-label="지도 조작">
        <button type="button" onClick={fitAll} aria-label="검색 결과 전체 보기" title="검색 결과 전체 보기"><Icon name="target" size={21}/></button>
        <button type="button" onClick={() => zoom(-1)} aria-label="지도 확대"><Icon name="plus" size={22}/></button>
        <button type="button" onClick={() => zoom(1)} aria-label="지도 축소"><Icon name="minus" size={22}/></button>
      </div>}
    </div>
  )
}
export default MapView

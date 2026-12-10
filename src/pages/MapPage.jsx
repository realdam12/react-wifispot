import React, { useEffect, useMemo, useState } from 'react'
import MapView,{getDirectionUrl} from '../components/MapView'
import wifiData from '../assets/wifi.json'
import { useLocation } from 'react-router-dom'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { isSameSpot } from '../hooks/useFavorites'
const MapPage = () => {
  const [input, setInput] = useState('')
  const [q, setQ] = useState('')
  const [selectedSpot, setSelectedSpot] = useState(null)

  const { state } = useLocation()
  const { toggle, isFavorite } = useFavoritesContext()

  useEffect(() => {
    if (state?.selectedSpot) {
      setSelectedSpot(state.selectedSpot)
    }
  }, [state?.selectedSpot])


  const filtered = useMemo(() => {
    const keyword = q.trim()

    if (!keyword) return wifiData.slice(0, 50)

    return wifiData
      .filter((x) =>
        (x.name + " " + x.detail)
          .toLowerCase()
          .includes(keyword.toLowerCase())
      ).slice(0, 50)


  }, [q])

  const isSameSpot = (a, b) => {
    a?.name == b?.name &&
      a?.lat == b?.lat &&
      a?.lng == b?.lng
  }

  const spotsToShow = useMemo(() => {
    if (!selectedSpot) return filtered

    if (filtered.some((f) => isSameSpot(f, selectedSpot))) {
      return filtered
    }
    return [selectedSpot, ...filtered]
  }, [filtered, selectedSpot])


  const onClickSearch = () => {
    setQ(input)
    setInput('')
  }
  return (
    <div className='grid gap-4 lg:h-[calc(100vh-2rem)] lg:grid-cols-[360px_minmax(0,1fr)]'>
      <section className='flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
        <div className='border-b border-slate-100 px-5 py-3'>
          <h1 className='text-base font-bold'>Map</h1>
          <p className='text-xs text-slate-500'>마커나 목록을 누르면 위치를 보여줘요</p>
        </div>
        <div className='grid h-[45vh]  lg:h-auto lg:flex-1'>
          <MapView selectedSpot={selectedSpot} spots={spotsToShow} />
        </div>
      </section>
      <aside className='flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:order-first'>
        <div className='px-5 pt-4'>
          <h2 className='text-base font-bold'>Wifi Spot</h2>
          <p className='mt-1 text-xs text-slate-500'>
            전체 {wifiData.length.toLocaleString()}건 중
            <b className='text-blue-600'>
              {filtered.length}
            </b>
            건 표시
          </p>
        </div>
        <div className='flex gap-2 border-b border-slate-100 px-5 py-3'>
          <input type="text"
            value={input}
            onKeyDown={(e) => e.key === 'Enter' && onClickSearch()}
            onChange={(e) => {
              setInput(e.target.value)
              setQ(e.target.value)     // 칠 때마다 바로 검색
            }}
            placeholder='장소나 이름을 검색하세요' className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10" />
          <button className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700" onClick={onClickSearch}>검색</button>
        </div>
        <ul className="max-h-[60vh] flex-1 space-y-2 overflow-auto p-3 lg:max-h-none">
          {filtered.map((item, idx) => (
            <li
              onClick={() => setSelectedSpot(item)}
              key={idx}
              className={`cursor-pointer rounded-xl border p-3 transition ${selectedSpot?.name === item.name
                ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}>
              <div className='min-w-0'>
                <div className='truncate text-sm font-semibold'>
                  {item.name}
                </div>
                <div className='mt-0.5 truncate text-xs text-slate-500'>
                  {item.detail}
                </div>
                <div className='mt-2 flex flex-wrap items-center gap-1.5 text-[11px]'>
                  {item.category && (
                    <span className='rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600'>{item.category}</span>
                  )}
                  {item.phone && (
                    <span className='rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600'>{item.phone}</span>
                  )}
                </div>

              </div>
              <span
                onClick={(e) => { e.stopPropagation(); toggle(item); }}
                className={`flex h-8 w-8 shrink-0 cursor-pointer select-none items-center justify-center rounded-full text-lg transition hover:bg-rose-50 ${isFavorite(item) ? 'text-rose-500' : 'text-slate-300 hover:text-rose-400'
                  }`}
                role="button"
                aria-label={isFavorite(item) ? '즐겨찾기 해제' : '즐겨찾기 추가'}
              >
                {isFavorite(item) ? '❤' : '♡'}
              </span>
              <a href={getDirectionUrl(item)} rel="noreferror"  class="mt-2 inline-block rounded bg-yellow-300 px-2 py-0.5 text-xs font-semibold text-slate-900">
                길찾기
              </a>
            </li>
          ))}

        </ul>
      </aside>
    </div>
  )
}

export default MapPage
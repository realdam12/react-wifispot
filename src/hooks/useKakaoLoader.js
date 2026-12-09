import { useEffect,useState } from 'react'
let kakaoPromise
const loadKakao = () => {
  if (window.kakao?.maps?.services?.Geocoder) return Promise.resolve(window.kakao)
  if (!kakaoPromise) {
    kakaoPromise = new Promise((resolve,reject) => {
      const key = import.meta.env.VITE_KAKAO_APP_KEY
      if (!key) { reject(new Error('VITE_KAKAO_APP_KEY 없음')); return }
      const script = document.createElement('script')
      script.dataset.kakaoSdk = 'true'
      script.async = true
      script.src = 'https://dapi.kakao.com/v2/maps/sdk.js?appkey=' + encodeURIComponent(key) + '&autoload=false&libraries=services'
      script.onload = () => {
        if (!window.kakao?.maps?.load) { script.remove(); reject(new Error('카카오 지도 SDK 로드 실패')); return }
        window.kakao.maps.load(() => {
          if (window.kakao.maps.services?.Geocoder) resolve(window.kakao)
          else { script.remove(); reject(new Error('주소 검색 라이브러리 로드 실패')) }
        })
      }
      script.onerror = () => { script.remove(); reject(new Error('카카오 지도 SDK 로드 실패')) }
      document.head.appendChild(script)
    }).catch(error => { kakaoPromise = undefined; throw error })
  }
  return kakaoPromise
}
const useKakaoLoader = () => {
  const [ready,setReady] = useState(false)
  const [error,setError] = useState(null)
  useEffect(() => {
    let active = true
    loadKakao().then(() => { if (active) setReady(true) }).catch(e => { if (active) setError(e) })
    return () => { active = false }
  },[])
  return { ready,error }
}
export default useKakaoLoader

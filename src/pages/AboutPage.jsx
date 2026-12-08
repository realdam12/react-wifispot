import React from 'react'

const AboutPage = () => {
  return (
   <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-bold">About</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        WiFi Spot은 공공 와이파이 위치를 지도에서 찾을 수 있는 서비스입니다.
      </p>
      <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
        <li className="rounded-xl bg-slate-50 p-4"><b className="block text-blue-600">검색</b>이름·주소로 찾기</li>
        <li className="rounded-xl bg-slate-50 p-4"><b className="block text-blue-600">지도</b>카카오맵 마커로 위치 확인</li>
        <li className="rounded-xl bg-slate-50 p-4"><b className="block text-blue-600">즐겨찾기</b>자주 가는 곳 저장</li>
      </ul>
    </div>
  )
}

export default AboutPage
import Icon from '../components/Icon'
const AboutPage = () => (
  <section className="content-panel">
    <p className="eyebrow">ABOUT / FOOD MAP</p><h1>서비스 소개</h1><p className="intro">착한 한 끼는 착한가격업소의 음식점과 로컬푸드 직매장을 지도에서 찾는 서비스입니다.</p>
    <ul className="about-features">{[['search','검색','이름·주소·메뉴로 찾기'],['map','지도','카카오맵 마커로 위치 확인'],['heart','즐겨찾기','자주 가는 곳 저장']].map(([icon,title,detail]) => <li key={title}><span className="feature-icon"><Icon name={icon} size={24}/></span><b>{title}</b><p>{detail}</p></li>)}</ul>
    <p className="about-note">저장소에 포함된 공개 데이터 스냅샷을 사용합니다. 로컬푸드 데이터 기준월은 2014~2016년이며 같은 매장의 과거 기록이 포함될 수 있습니다. 현재 영업 여부와 가격은 방문 전 확인해 주세요.</p>
  </section>
)
export default AboutPage

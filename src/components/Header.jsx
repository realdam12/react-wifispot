import { NavLink } from 'react-router-dom'
import Icon from './Icon'
const links = [['/map','map','지도'], ['/favorites','heart','즐겨찾기'], ['/about','info','소개']]
const Header = () => (
  <header className="app-header">
    <NavLink to="/map" className="brand" aria-label="착한 한 끼 홈">
      <span className="brand-logo"><Icon name="food" size={26}/></span>
      <span>착한 한 끼</span>
    </NavLink>
    <nav className="main-nav" aria-label="주 메뉴">
      {links.map(([to,icon,label]) => <NavLink key={to} to={to} className={({isActive}) => 'nav-item' + (isActive ? ' current' : '')}><Icon name={icon}/><span>{label}</span></NavLink>)}
    </nav>
    <div className="brand-caption">FOOD MAP<br/>착한가격 · 로컬푸드</div>
  </header>
)
export default Header

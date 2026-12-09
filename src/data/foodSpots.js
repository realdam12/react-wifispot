import kindCostData from '../assets/kind-cost-list.json'
import localFoodData from '../assets/local-food.json'
export const FOOD_CATEGORIES = ['한식', '중식', '일식', '양식', '기타요식업', '베이커리']
export const CATEGORIES = ['전체', ...FOOD_CATEGORIES, '로컬푸드']
const clean = (value) => String(value ?? '').trim()
export const validCoords = (lat, lng) => Number(lat) >= 33 && Number(lat) <= 39 && Number(lng) >= 124 && Number(lng) <= 132
const kindSpots = kindCostData.data.filter(item => FOOD_CATEGORIES.includes(clean(item['업종']))).map((item, index) => ({
  id: `kind-${index}-${clean(item['업소명'])}-${clean(item['주소'])}`,
  name: clean(item['업소명']), detail: clean(item['주소']), category: clean(item['업종']), source: '착한가격업소',
  region: clean(item['시도']) + ' ' + clean(item['시군']), phone: '', lat: null, lng: null,
  menus: [1,2,3,4].map(n => ({ name: clean(item['메뉴' + n]), price: item['가격' + n] })).filter(menu => menu.name)
}))
const localSpots = localFoodData.map((item, index) => {
  const lat = Number(item['위도']), lng = Number(item['경도'])
  const detail = clean(item['도로명주소']) || clean(item['주소'])
  return {id: `local-${index}-${clean(item['매장_명'])}-${detail}`, name: clean(item['매장_명']), detail,
    category: '로컬푸드', source: '로컬푸드 직매장', region: clean(item['시도']) + ' ' + clean(item['시군']), phone: clean(item['전화_번호']),
    lat: validCoords(lat,lng) ? lat : null, lng: validCoords(lat,lng) ? lng : null, menus: [], dataDate: clean(item['년월'])}
})
export const foodSpots = [...kindSpots, ...localSpots]
export const formatPrice = price => price == null || price === '' ? '가격 정보 없음' : Number(price).toLocaleString('ko-KR') + '원'
export const searchFoodSpots = (input, category) => {
  const keyword = input.trim().toLowerCase()
  return foodSpots.filter(item => (category === '전체' || category === item.category) &&
    [item.name,item.detail,item.region,item.category,item.source,...item.menus.map(menu => menu.name)].join(' ').toLowerCase().includes(keyword))
}

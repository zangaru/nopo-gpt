export type RestaurantReview = {
  author: string;
  date: string;
  rating: number;
  content: string;
};

export type NearbyRestaurant = {
  name: string;
  description: string;
  image: string;
};

export type Restaurant = {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: string;
  distance: string;
  nopoScore: number;
  rating: number;
  reviews: number;
  address: string;
  phone: string;
  accent: string;
  image: string;
  gallery?: string[];
  marker: {
    top: string;
    left: string;
  };
  selected?: boolean;
  status: string;
  representativeMenu: string[];
  oneLiner: string;
  aiSummary: string;
  aiSourceLabel: string;
  tags: string[];
  good: string[];
  bad: string[];
  amenities: { icon: string; label: string }[];
  subScores: {
    history: number;
    loyalty: number;
    consistency: number;
  };
  nearby: NearbyRestaurant[];
  visitorReviews: RestaurantReview[];
};

export const restaurants: Restaurant[] = [
  {
    id: 1,
    slug: "jinju-hoegwan",
    name: "진주회관",
    description: "30년 전통의 콩국수, 녹진한 국물이 일품인 곳",
    category: "한식",
    distance: "0.4km",
    nopoScore: 9.2,
    rating: 4.5,
    reviews: 241,
    address: "서울 중구 세종대로11길 26",
    phone: "02-753-5388",
    accent: "깊고 진한 콩국수로 오래 사랑받아온 대표 노포",
    image:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    ],
    marker: {
      top: "40%",
      left: "30%",
    },
    status: "영업 중",
    representativeMenu: ["콩국수", "비빔국수", "접시만두"],
    oneLiner: '"서울 도심에서 만나는 콩국수의 정석"',
    aiSummary:
      "진주회관은 진하고 꾸덕한 콩국수 한 그릇만으로도 목적지가 되는 곳입니다. 오래된 단골 비중이 높고 점심 피크 시간 회전이 빠르며, 계절 메뉴의 편차가 적어 일관성이 뛰어나다는 평가가 많습니다.",
    aiSourceLabel: "네이버 블로그 리뷰 31건 분석 기반",
    tags: ["현금 가능", "혼밥 가능", "점심 웨이팅", "회전 빠름"],
    good: ["👍 콩국수가 진하고 고소해요", "👍 점심 한 끼로 만족도가 높아요", "👍 오래된 단골이 많아요"],
    bad: ["👎 피크타임 웨이팅이 길어요", "👎 좌석 간격이 조금 좁아요"],
    amenities: [
      { icon: "💵", label: "현금가능" },
      { icon: "🚶", label: "혼밥가능" },
      { icon: "🕐", label: "웨이팅" },
      { icon: "🥟", label: "만두맛집" },
    ],
    subScores: {
      history: 9.0,
      loyalty: 9.1,
      consistency: 9.4,
    },
    nearby: [
      {
        name: "청진옥",
        description: "해장국 전문 · 1.1km",
        image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "우래옥",
        description: "평양냉면 전문 · 1.6km",
        image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "평래옥",
        description: "초계탕 전문 · 2.0km",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80",
      },
    ],
    visitorReviews: [
      {
        author: "국수헌터",
        date: "2026.04.01",
        rating: 5,
        content: "콩국수가 정말 진해서 한입 먹자마자 왜 오래 사랑받는지 알겠더라고요. 접시만두까지 같이 먹으면 완성입니다.",
      },
      {
        author: "점심단골",
        date: "2026.03.18",
        rating: 4,
        content: "점심 시간엔 조금 바쁘지만 회전이 빨라서 기다릴 만해요. 늘 비슷한 맛을 유지하는 게 이 집의 가장 큰 장점입니다.",
      },
    ],
  },
  {
    id: 2,
    slug: "yeongbinru",
    name: "영빈루",
    description: "전국 5대 짬뽕의 원조, 불맛 가득한 노포 중식",
    category: "중식",
    distance: "1.2km",
    nopoScore: 8.7,
    rating: 4.2,
    reviews: 42,
    address: "경기 평택시 중앙로 157 1층",
    phone: "031-666-2258",
    accent: "강렬한 불맛으로 유명한 짬뽕 명가",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
    ],
    marker: {
      top: "55%",
      left: "55%",
    },
    selected: true,
    status: "영업 중",
    representativeMenu: ["짬뽕", "탕수육", "군만두"],
    oneLiner: '"불맛 하나로 기억되는 오래된 중식당"',
    aiSummary:
      "영빈루는 강한 화력에서 나오는 불맛과 진한 국물이 핵심인 노포 중식당입니다. 짬뽕 한 그릇을 위해 먼 길을 오는 방문객이 많고, 메뉴 만족도는 높지만 피크 시간엔 대기와 소음이 동반된다는 의견도 함께 보입니다.",
    aiSourceLabel: "네이버 블로그 리뷰 23건 분석 기반",
    tags: ["혼밥 가능", "주차 어려움", "웨이팅 있음", "불맛 강함"],
    good: ["👍 불맛이 확실해요", "👍 짬뽕 국물이 진해요", "👍 노포 분위기가 살아 있어요"],
    bad: ["👎 주차가 불편해요", "👎 붐비는 시간대엔 다소 정신없어요"],
    amenities: [
      { icon: "🍜", label: "짬뽕명가" },
      { icon: "🚗", label: "주차불가" },
      { icon: "👤", label: "혼밥가능" },
      { icon: "🕐", label: "웨이팅" },
    ],
    subScores: {
      history: 8.4,
      loyalty: 8.5,
      consistency: 9.0,
    },
    nearby: [
      {
        name: "복성루",
        description: "중식 노포 · 780m",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "태화장",
        description: "중화요리 전문 · 1.3km",
        image: "https://images.unsplash.com/photo-1526318896980-cf78c088247c?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "홍명",
        description: "노포 중식 · 1.8km",
        image: "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=600&q=80",
      },
    ],
    visitorReviews: [
      {
        author: "짬뽕성애자",
        date: "2026.04.10",
        rating: 5,
        content: "국물 첫 숟갈에서 바로 불향이 올라와요. 면과 국물 밸런스가 좋아서 멀리서도 다시 오고 싶어집니다.",
      },
      {
        author: "평택맛집러",
        date: "2026.03.27",
        rating: 4,
        content: "웨이팅은 있지만 회전이 아주 느리진 않아요. 탕수육도 의외로 만족도가 높았습니다.",
      },
    ],
  },
  {
    id: 3,
    slug: "cheongjinok",
    name: "청진옥",
    description: "해장국의 대명사, 1937년부터 이어온 깊은 맛",
    category: "한식",
    distance: "2.1km",
    nopoScore: 9.5,
    rating: 4.6,
    reviews: 388,
    address: "서울 종로구 종로3길 32",
    phone: "02-735-1690",
    accent: "세월이 만든 깊은 국물 맛이 살아 있는 해장국 명소",
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80",
    ],
    marker: {
      top: "25%",
      left: "75%",
    },
    status: "영업 중",
    representativeMenu: ["해장국", "수육", "선지 추가"],
    oneLiner: '"새벽부터 국물 찾는 사람들로 채워지는 종로의 상징"',
    aiSummary:
      "청진옥은 깊고 묵직한 국물의 안정감이 가장 큰 강점입니다. 오랜 영업 역사와 높은 재방문율 덕분에 노포 지수가 높게 나타나며, 새벽 시간대 특유의 활기와 빠른 회전도 인상적인 요소로 언급됩니다.",
    aiSourceLabel: "네이버 블로그 리뷰 46건 분석 기반",
    tags: ["24시간", "혼밥 가능", "새벽 손님 많음", "국물 맛집"],
    good: ["👍 국물이 깊고 진해요", "👍 언제 가도 안정적인 맛이에요", "👍 해장국 입문자도 만족해요"],
    bad: ["👎 피크 시간엔 북적여요", "👎 호불호 있는 선지 향이 있어요"],
    amenities: [
      { icon: "🌙", label: "심야가능" },
      { icon: "👤", label: "혼밥가능" },
      { icon: "🥣", label: "국물맛집" },
      { icon: "🕐", label: "항상붐빔" },
    ],
    subScores: {
      history: 9.8,
      loyalty: 9.3,
      consistency: 9.4,
    },
    nearby: [
      {
        name: "이문설농탕",
        description: "설렁탕 전문 · 500m",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "광장시장 부촌육회",
        description: "육회 전문 · 1.2km",
        image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "유진식당",
        description: "평양냉면 전문 · 900m",
        image: "https://images.unsplash.com/photo-1526318896980-cf78c088247c?auto=format&fit=crop&w=600&q=80",
      },
    ],
    visitorReviews: [
      {
        author: "새벽해장러",
        date: "2026.04.14",
        rating: 5,
        content: "국물이 정말 묵직하고 속이 바로 풀립니다. 늦은 시간에도 안정적인 맛을 내는 게 인상적이었어요.",
      },
      {
        author: "종로단골",
        date: "2026.04.05",
        rating: 4,
        content: "사람은 많지만 회전이 빨라서 생각보다 금방 들어갑니다. 오래된 식당 특유의 분위기를 좋아하면 만족할 거예요.",
      },
    ],
  },
  {
    id: 4,
    slug: "euljiro-boseok",
    name: "을지로보석",
    description: "숙성회와 보석김밥으로 입소문 난 을지로 골목의 인기 노포",
    category: "한식",
    distance: "0.8km",
    nopoScore: 8.4,
    rating: 4.7,
    reviews: 124,
    address: "서울 중구 을지로12길 19",
    phone: "02-1234-5678",
    accent: "숙성 회와 보석 김밥의 조합이 빛나는 을지로 감성 맛집",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80",
    ],
    marker: {
      top: "48%",
      left: "62%",
    },
    status: "영업 중",
    representativeMenu: ["냉면", "만두", "편육"],
    oneLiner: '"을지로 골목의 살아있는 역사"',
    aiSummary:
      "이곳은 단순한 식당을 넘어 을지로의 역사를 담고 있는 공간입니다. 특히 숙성 회와 보석 김밥의 조합이 방문객들 사이에서 가장 높은 평가를 받고 있으며, 사장님의 친절한 접객이 노포 특유의 정겨움을 더합니다. 예약이 다소 어려울 수 있으나 그만한 가치가 충분하다는 평이 지배적입니다.",
    aiSourceLabel: "네이버 블로그 리뷰 23건 분석 기반",
    tags: ["현금만", "주차불가", "혼밥가능", "웨이팅"],
    good: ["👍 단골이 많은", "👍 찐맛집", "👍 사장님이 친절해요"],
    bad: ["👎 웨이팅이 길어요", "👎 예약이 안 돼요"],
    amenities: [
      { icon: "💵", label: "현금만" },
      { icon: "🚗", label: "주차불가" },
      { icon: "👤", label: "혼밥가능" },
      { icon: "🕐", label: "웨이팅" },
    ],
    subScores: {
      history: 8.5,
      loyalty: 8.2,
      consistency: 8.5,
    },
    nearby: [
      {
        name: "청와옥",
        description: "순대국 전문 · 400m",
        image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "우래옥",
        description: "평양냉면 전문 · 850m",
        image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
      },
      {
        name: "만선호프",
        description: "노가리 전문 · 320m",
        image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80",
      },
    ],
    visitorReviews: [
      {
        author: "미식가A",
        date: "2024.05.12",
        rating: 5,
        content: "오랜만에 방문했는데 역시나 변치 않는 맛입니다. 보석김밥은 올 때마다 꼭 주문해야 하는 메뉴인 것 같아요. 분위기도 너무 좋고 술이 술술 들어가는 맛입니다.",
      },
      {
        author: "노포매니아",
        date: "2024.05.08",
        rating: 4,
        content: "예약하기가 하늘의 별 따기지만 정말 맛있습니다. 재료 본연의 맛을 잘 살리는 것 같아요. 다음에도 꼭 다시 방문하고 싶네요.",
      },
    ],
  },
];

export const discoverRestaurants = restaurants.slice(0, 3);

export function getRestaurantBySlug(slug: string) {
  return restaurants.find((restaurant) => restaurant.slug === slug);
}

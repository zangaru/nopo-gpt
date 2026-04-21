import os
import requests
from typing import Optional
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(__file__), '../../.env.local')
load_dotenv(dotenv_path=env_path)

KAKAO_REST_API_KEY = os.getenv("KAKAO_REST_API_KEY")

def search_kakao_place(name: str, address: str) -> Optional[dict]:
    """
    카카오 장소 검색 API를 통해 식당의 좌표(lat/lng)와 카카오 장소 ID를 가져옵니다.
    
    [학습 포인트] 검색 전략:
    '이름 + 주소' 조합으로 검색하면, 같은 이름의 다른 지역 식당과 혼동 없이
    정확한 위치의 식당을 찾아낼 확률이 높아집니다.
    예: "우래옥" 만 검색 → 전국 우래옥 나옴
        "우래옥 서울 중구 창경궁로" 검색 → 원하는 그 우래옥만 나옴!
    """
    
    # 헤더에 REST API 키를 실어서 카카오 서버에 "나 인증된 사용자야" 알려주기
    headers = {"Authorization": f"KakaoAK {KAKAO_REST_API_KEY}"}
    
    # 검색어: "식당이름 + 주소" 조합으로 정확도를 높입니다.
    query = f"{name} {address}"
    
    params = {
        "query": query,
        "size": 1,  # 가장 관련성 높은 결과 1개만 받기
    }
    
    try:
        response = requests.get(
            "https://dapi.kakao.com/v2/local/search/keyword.json",
            headers=headers,
            params=params
        )
        
        if response.status_code != 200:
            print(f"  ❌ API 에러 ({response.status_code}): {name}")
            return None
        
        documents = response.json().get("documents", [])
        
        # 검색 결과가 없으면 "이름 + 서울"로 재시도 (지역 조건 유지)
        if not documents:
            fallback_response = requests.get(
                "https://dapi.kakao.com/v2/local/search/keyword.json",
                headers=headers,
                params={"query": f"{name} 서울", "size": 1}
            )
            documents = fallback_response.json().get("documents", [])
        
        if not documents:
            print(f"  ⚠️  검색 결과 없음: {name}")
            return None
        
        # [학습 포인트] 카카오 API는 좌표를 x(경도=lng), y(위도=lat) 순서로 줍니다.
        # 우리가 자주 쓰는 (위도, 경도) = (lat, lng) 와 x/y 순서가 반대라는 점에 주의!
        result = documents[0]
        return {
            "kakao_place_id": result.get("id"),
            "kakao_place_name": result.get("place_name"),
            "lat": result.get("y"),   # y = 위도(latitude)
            "lng": result.get("x"),   # x = 경도(longitude)
            "road_address": result.get("road_address_name"),
            "category": result.get("category_name", ""),  # 예: "음식점 > 한식 > 국수,칼국수"
        }

    except Exception as e:
        print(f"  ❌ 요청 에러: {name} - {e}")
        return None


def run_coordinate_test():
    """아직 공공데이터 연동 없이, 수동 리스트로 카카오 좌표 보강을 테스트합니다."""
    
    print("=== 🗺️  카카오 좌표 보강 테스트 ===\n")
    
    if not KAKAO_REST_API_KEY:
        print("❌ KAKAO_REST_API_KEY 환경변수가 없습니다!")
        return

    # seed.ts에 넣었던 우리 더미 데이터로 테스트
    test_restaurants = [
        {"name": "우래옥 본점", "address": "서울 중구 창경궁로 62-29"},
        {"name": "청진옥", "address": "서울 종로구 종로3길 32"},
    ]
    
    for restaurant in test_restaurants:
        print(f"🔍 검색 중: [{restaurant['name']}]")
        result = search_kakao_place(restaurant["name"], restaurant["address"])
        
        if result:
            print(f"  ✅ 발견! 카카오명: {result['kakao_place_name']}")
            print(f"     위도(lat): {result['lat']}, 경도(lng): {result['lng']}")
            print(f"     도로명: {result['road_address']}")
        print()


if __name__ == "__main__":
    run_coordinate_test()

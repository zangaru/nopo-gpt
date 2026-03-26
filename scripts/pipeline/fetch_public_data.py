import os
import requests
import time
from datetime import datetime
from dotenv import load_dotenv

env_path = os.path.join(os.path.dirname(__file__), '../../.env.local')
load_dotenv(dotenv_path=env_path)

API_KEY = os.getenv("PUBLIC_DATA_API_KEY")

def start_pipeline():
    print("=== 🚀 공공데이터 지능형 크롤링 봇 (노포 사냥 시작!) ===")
    
    if not API_KEY:
        print("❌ 인증키 오류!")
        return

    base_url = "https://apis.data.go.kr/1741000/general_restaurants/info"
    
    nopo_list = []
    current_year = datetime.now().year  # 2026
    
    # 300페이지 500에러를 교훈 삼아, 가장 안전한 50페이지부터 100개씩 조심스럽게 파헤칩니다!
    target_page = 50 
    
    print("🤖 삐빅- 찐 노포를 최소 3개 찾을 때까지 페이지를 넘기며 무한 탐색합니다...\n")
    
    while len(nopo_list) < 3:
        url = f"{base_url}?serviceKey={API_KEY}&pageNo={target_page}&numOfRows=100&type=json"
        
        try:
            response = requests.get(url)
            
            if response.status_code == 200:
                data = response.json()
                items = data.get('response', {}).get('body', {}).get('items', {}).get('item', [])
                
                if not items:
                    print(f"📄 {target_page}페이지: 데이터가 더이상 없습니다. 탐색 종료!")
                    break
                
                print(f"📄 {target_page}페이지 탐색 중... (가져온 식당 {len(items)}개)")
                
                for restaurant in items:
                    if restaurant.get('DTL_SALS_STTS_NM') != "영업/정상":
                        continue
                    
                    opened_date = restaurant.get('APV_PERM_YMD')
                    if opened_date and len(str(opened_date).replace(" ", "")) >= 4:
                        opened_year = int(str(opened_date).replace(" ", "")[:4])
                        age = current_year - opened_year
                        
                        if age >= 20: # 합격!
                            name = restaurant.get('BPLC_NM', '이름없음')
                            address = restaurant.get('SITE_WHLADDR') or restaurant.get('RDN_WHLADDR', '주소없음')
                            
                            nopo_info = {"name": name, "address": address, "opened_year": opened_year, "age": age}
                            nopo_list.append(nopo_info)
                            
                            print(f"   🎉 심봤다! 노포 발견: {name} ({age}년 됨)")
                            
                            if len(nopo_list) >= 3:
                                break # 3개 찾았으면 반복문 과감히 종료!
                
                # 다음 페이지로 이동
                target_page += 1
                time.sleep(0.5) # 국가 서버 괴롭히지 않도록 0.5초 매너 휴식
                
            else:
                print(f"❌ {target_page}페이지에서 서버 통신 실패 (코드: {response.status_code}) - 다음 페이지로!")
                target_page += 1
                time.sleep(1)
                
        except Exception as e:
            print(f"❌ 파싱 중 에러: {e}")
            break

    print("\n=== ✨ 크롤링 탐색 최종 결과 성적표 ✨ ===")
    for i, nopo in enumerate(nopo_list):
        print(f"[{i+1}번] {nopo['name']} (🔥 {nopo['age']}년 됨 / 📅 개업: {nopo['opened_year']}년)")
        print(f"      주소: {nopo['address']}")
        print("-" * 50)

if __name__ == "__main__":
    start_pipeline()

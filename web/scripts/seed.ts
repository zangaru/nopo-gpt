import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { restaurants, users } from "../lib/db/schema";
import * as dotenv from "dotenv";
import { resolve } from "path";

// 1. web/.env.local 환경 변수 로딩
dotenv.config({ path: resolve(__dirname, "../.env.local") });

const seed = async () => {
  console.log("🌱 노포 샘플 데이터 씨앗심기 (Seed) 시작!");

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("❌ DATABASE_URL 설정이 없습니다. .env.local을 확인하세요.");
  }

  // 2. 1회성 단일 커넥션으로 DB 연결 (Drizzle 권장사항)
  const sql = postgres(connectionString, { max: 1 });
  const db = drizzle(sql);

  try {
    // 3. 테스트를 위해 기존 데이터 깔끔하게 청소
    console.log("🧹 기존 데이터 싹~ 쓸어버리는 중...");
    await db.delete(restaurants);
    await db.delete(users);

    // 4. 주하님이 화면에 그리기 가장 좋은 "진짜 맛집" 2곳 밀어넣기!
    console.log("🍲 유명 노포 2곳 데이터 추가 중...");
    
    // (1) 1946년 개업 - 우래옥
    const restaurant1 = await db.insert(restaurants).values({
      name: "우래옥 본점",
      address: "서울 중구 창경궁로 62-29",
      category: "한식-냉면",
      phone: "02-2265-0151",
      lat: "37.56822",
      lng: "126.99877",
      openedAt: "1946-01-01",
      nopoScore: "9.5",
      summary: "대한민국 평양냉면의 살아있는 역사, 깊은 육향이 일품",
      isVerified: true,
      // location(지도 객체) 와 embedding(AI 벡터)은 필수는 아니므로 임시 생략!
    }).returning();

    // (2) 1937년 개업 - 청진옥
    const restaurant2 = await db.insert(restaurants).values({
      name: "청진옥",
      address: "서울 종로구 종로3길 32",
      category: "한식-해장국",
      phone: "02-735-1690",
      lat: "37.57143",
      lng: "126.97985",
      openedAt: "1937-01-01",
      nopoScore: "9.8",
      summary: "80년이 넘는 세월 끓여낸 피막골 최고의 선지해장국",
      isVerified: true,
    }).returning();

    console.log(`✅ 생성 완료! [${restaurant1[0].name}, ${restaurant2[0].name}]`);
    console.log("🎉 Seed 작업이 성공적으로 끝났습니다!");

  } catch (error) {
    console.error("❌ 에러가 발생했습니다:", error);
  } finally {
    // 다 썼으면 문 닫기! (이거 안 닫아주면 터미널이 계속 안 끝납니다)
    await sql.end();
  }
};

// 스크립트 실행!
seed();

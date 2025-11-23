# Article 6 Learning Web App

## 📚 프로젝트 소개

신명중학교 3학년 영어 수업을 위한 **인터랙티브 학습 웹 애플리케이션**입니다.

Article 6 "[WHY] Couple accounts are a uniquely Korean marriage of modern love and mobile banking" 기사를 학생들이 자기주도적으로 학습할 수 있도록 설계되었습니다.

---

## ✨ 주요 기능

### 1. 📖 본문 읽기 (Reading)
- 전체 기사 텍스트 제공
- 전체/문단별 음성 읽어주기 (Text-to-Speech)
- 읽기 완료 체크 기능

### 2. 💡 재미있는 표현 학습 (Fun Expressions)
- 7개의 핵심 영어 표현 플래시카드
- 클릭/키보드로 카드 뒤집기
- 학습 완료 체크 및 진도 추적
- 표현별 음성 읽어주기

### 3. ✏️ 퀴즈 (Quiz)
- 객관식 2문제 (자동 채점)
- 서술형 1문제 (모범 답안 제공)
- 즉시 피드백 및 결과 표시
- 재시도 기능

### 4. 📊 학습 진도 추적
- 진도 바 표시
- 브라우저 localStorage에 자동 저장
- 다음 방문 시에도 진도 유지

---

## ♿ 접근성 기능 (Accessibility Features)

### 완전한 키보드 내비게이션
- **Tab**: 다음 요소로 이동
- **Shift + Tab**: 이전 요소로 이동
- **Enter / Space**: 버튼 활성화, 플래시카드 뒤집기
- **Arrow Left/Right**: 탭 간 이동
- **Home / End**: 첫 번째/마지막 탭으로 이동
- **Ctrl/Cmd + 1/2/3**: 탭 빠른 전환

### 스크린 리더 지원
- ARIA labels, roles, live regions
- Skip to content 링크
- 명확한 heading 계층구조
- 상태 변화 자동 안내

### 시각적 접근성
- WCAG AA 기준 색상 대비
- 명확한 Focus 표시 (파란색 외곽선)
- 반응형 디자인 (모바일, 태블릿, 데스크톱)
- Reduced motion 지원
- High contrast 모드 지원

---

## 🚀 사용 방법

### 로컬에서 실행

1. **파일 준비**
   - `webapp` 폴더 전체를 컴퓨터에 다운로드

2. **브라우저에서 열기**
   - `index.html` 파일을 더블클릭
   - 또는 브라우저에서 `File > Open`으로 열기

3. **학습 시작!**
   - 탭을 클릭하거나 키보드로 이동하여 학습 시작

### GitHub Pages로 배포 (선택사항)

1. GitHub 계정 생성
2. 새 리포지토리 생성
3. `webapp` 폴더 내용 업로드
4. Settings > Pages에서 활성화
5. 학생들에게 URL 공유

---

## 📂 파일 구조

```
webapp/
├── index.html          # 메인 HTML 파일
├── styles.css          # 스타일시트
├── script.js           # JavaScript 로직
├── data/
│   └── article6.json   # Article 6 데이터
└── README.md           # 이 파일
```

---

## 🎯 학습 흐름

1. **Reading 탭**
   - 전체 기사 읽기
   - 음성으로 듣기
   - 읽기 완료 체크

2. **Fun Expressions 탭**
   - 7개 표현 학습
   - 플래시카드로 복습
   - 학습 완료 체크

3. **Quiz 탭**
   - 이해도 확인
   - 즉시 피드백
   - 모범 답안 참고

4. **진도 확인**
   - 상단 진도 바 확인
   - 100% 완성 목표!

---

## 🔧 기술 스택

- **HTML5**: 시맨틱 마크업, 접근성
- **CSS3**: 반응형 디자인, 애니메이션
- **Vanilla JavaScript (ES6+)**: 모듈화된 코드
- **Web Speech API**: 텍스트 음성 변환
- **localStorage API**: 진도 저장

---

## 📱 지원 브라우저

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

**참고**: 음성 읽어주기 기능은 브라우저의 Text-to-Speech 엔진을 사용합니다. 일부 브라우저에서는 음성이 다를 수 있습니다.

---

## 🎓 교육적 활용

### 수업 중 활용
- 프로젝터로 화면 공유
- 학생들이 각자 태블릿/노트북으로 접속
- 진도에 따라 단계별 학습

### 자율 학습
- 집에서 복습 가능
- 자신의 속도로 학습
- 진도가 자동 저장됨

### 평가 활용
- 퀴즈 결과 스크린샷 제출
- 표현 학습 완료율 확인
- 자기주도 학습 태도 평가

---

## 🔒 개인정보 보호

- **로그인 불필요**: 익명으로 사용
- **데이터 저장**: 브라우저 localStorage (로컬 저장)
- **서버 없음**: 모든 데이터는 사용자 컴퓨터에만 저장
- **개인정보 수집 안 함**

---

## 🛠️ 향후 개선 계획

- [ ] 다른 Article (1, 3, 5) 추가
- [ ] ElevenLabs API로 고품질 음성 지원
- [ ] 학습 통계 차트 (Chart.js)
- [ ] 오답노트 기능
- [ ] 다크 모드
- [ ] PDF 다운로드 기능

---

## 📄 라이센스

이 프로젝트는 **교육 목적**으로만 사용됩니다.

기사 출처: Korea JoongAng Daily
개발자: 김헌용 (신명중학교)
제작 일자: 2025년 11월 24일

---

## 💬 문의 및 피드백

질문이나 개선 사항이 있다면 선생님께 알려주세요!

**Happy Learning! 📚✨**

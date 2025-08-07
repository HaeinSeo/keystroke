# 🔐 키스트로크 생체인식 시스템

TensorFlow.js를 사용한 딥러닝 기반 키스트로크 생체인식 인증 시스템입니다. 사용자의 고유한 타이핑 패턴을 분석하여 안전한 인증을 제공합니다.

## 🌟 주요 기능

- **사용자 등록**: 5개의 랜덤 영어 문장을 타이핑하여 키스트로크 패턴 등록
- **생체인식 인증**: 등록된 사용자의 키스트로크 패턴과 비교하여 인증
- **딥러닝 모델**: TensorFlow.js 기반 신경망을 사용한 패턴 분석
- **실시간 분석**: 키 누름 시간, 키 간격, 타이핑 리듬 등 다양한 특징 추출
- **보안 강화**: 임포스터 탐지 기능으로 무단 접근 차단

## 🛠️ 기술 스택

### 프론트엔드
- **HTML5/CSS3**: 반응형 웹 인터페이스
- **JavaScript (ES6+)**: 클라이언트 사이드 로직
- **TensorFlow.js**: 브라우저 기반 딥러닝 모델

### 백엔드
- **Node.js**: 서버 런타임
- **Express.js**: 웹 프레임워크
- **SQLite3**: 데이터베이스
- **bcryptjs**: 데이터 암호화

### AI/ML
- **TensorFlow.js**: 딥러닝 프레임워크
- **신경망 모델**: 다층 퍼셉트론 (MLP)
- **특징 추출**: 키스트로크 다이나믹스 분석

## 📁 프로젝트 구조

```
keystroke_pj/
├── src/
│   ├── index.html              # 메인 HTML 파일
│   ├── css/
│   │   └── style.css           # 스타일시트
│   └── js/
│       ├── main.js             # 메인 애플리케이션 로직
│       ├── keystrokeAnalyzer.js # 키스트로크 분석기
│       ├── keystrokeModel.js   # TensorFlow.js 모델
│       └── sentenceDatabase.js # 영어 문장 데이터베이스
├── public/                     # 빌드된 정적 파일들
├── server.js                   # Express 서버
├── package.json               # 프로젝트 의존성
├── webpack.config.js          # 웹팩 설정
└── README.md                  # 프로젝트 문서
```

## 🚀 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 개발 모드 실행

```bash
npm run dev
```

### 3. 프로덕션 빌드

```bash
npm run build
npm start
```

### 4. 브라우저에서 접속

```
http://localhost:3000
```

## 📖 사용 방법

### 사용자 등록

1. **아이디 입력**: 고유한 사용자명을 입력합니다.
2. **키스트로크 등록**: 5개의 랜덤 영어 문장을 순서대로 타이핑합니다.
3. **모델 훈련**: 시스템이 자동으로 딥러닝 모델을 훈련합니다.
4. **등록 완료**: 키스트로크 패턴이 성공적으로 등록됩니다.

### 로그인 인증

1. **아이디 입력**: 등록된 사용자명을 입력합니다.
2. **키스트로크 인증**: 새로운 랜덤 문장을 타이핑합니다.
3. **인증 결과**: 
   - **성공**: "Welcome!" 메시지와 함께 잠금 해제
   - **실패**: "다른 사람(임포스터)으로 의심됩니다" 메시지

## 🔬 기술적 특징

### 키스트로크 분석

- **키 누름 시간 (Hold Time)**: 각 키를 누르고 있는 시간
- **키 간격 (Flight Time)**: 키를 놓고 다음 키를 누르는 시간
- **다이그래프 (Digraph)**: 두 글자 조합의 타이핑 패턴
- **트라이그래프 (Trigraph)**: 세 글자 조합의 타이핑 패턴
- **타이핑 리듬**: 전체적인 타이핑 속도와 일관성
- **오타 패턴**: 수정 및 오타 발생 패턴

### 딥러닝 모델

```javascript
// 신경망 구조
- 입력층: 10개 특징 (키스트로크 특징 벡터)
- 은닉층 1: 128개 뉴런 (ReLU 활성화)
- 은닉층 2: 64개 뉴런 (ReLU 활성화)
- 은닉층 3: 32개 뉴런 (ReLU 활성화)
- 출력층: 1개 뉴런 (Sigmoid 활성화)
```

### 데이터 전처리

- **정규화**: Z-score 정규화로 특징 스케일링
- **데이터 증강**: 타인 데이터 시뮬레이션으로 모델 강화
- **검증 분할**: 80:20 비율로 훈련/검증 데이터 분할

## 📊 성능 지표

- **정확도 (Accuracy)**: 타이핑 정확도 실시간 표시
- **속도 (WPM)**: 분당 단어 수 계산
- **신뢰도 (Confidence)**: 인증 결과의 신뢰도 점수
- **FAR/FRR**: False Acceptance Rate / False Rejection Rate

## 🔒 보안 기능

- **임포스터 탐지**: 등록되지 않은 사용자의 접근 차단
- **패턴 기반 인증**: 단순 비밀번호가 아닌 행동 패턴 분석
- **실시간 모니터링**: 의심스러운 활동 감지
- **데이터 암호화**: 민감한 키스트로크 데이터 보호

## 🎯 참고 프로젝트

이 프로젝트는 다음 오픈소스 프로젝트들을 참고하여 개발되었습니다:

- [136 Million Keystrokes](https://github.com/aalto-ui/136m-keystrokes) - Aalto University의 대규모 키스트로크 데이터셋
- [TypeFormer](https://github.com/gstrag/TypeFormer) - Transformer 기반 모바일 키스트로크 검증 시스템

## 📝 라이선스

MIT License

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 문의

프로젝트에 대한 문의사항이 있으시면 이슈를 생성해 주세요.

---

**⚠️ 주의사항**: 이 시스템은 교육 및 연구 목적으로 개발되었습니다. 실제 보안 시스템에 적용하기 전에 충분한 테스트와 검증이 필요합니다. 
# 모세가 알려주는 포커의 플로팅 전략

Remotion 기반의 발표 영상 자동 생성 프로젝트입니다.

---

## 📦 처음 받았을 때 — 환경 셋업

### 1. Node.js 설치
- **Windows**: <https://nodejs.org/> 에서 LTS 버전 다운로드
- **Mac**: `brew install node`
- 설치 확인: 터미널에서 `node -v` (v18 이상이면 OK)

### 2. ffmpeg 설치 (영상 렌더링용)
- **Windows**: `winget install Gyan.FFmpeg`
- **Mac**: `brew install ffmpeg`
- 설치 확인: `ffmpeg -version`

### 3. 의존성 설치
이 폴더 안에서 터미널을 열고:
```bash
npm install
```
(처음 한 번만 — 약 1~2분 걸립니다)

---

## ▶️ 실행 — Remotion Studio (시각 편집)

```bash
npx remotion studio
```

브라우저에서 자동으로 <http://localhost:3000> 이 열립니다.

- **좌측**: 씬 타임라인 (각 씬 클릭해서 미리보기 가능)
- **중앙**: 영상 미리보기 (스페이스바로 재생/정지)
- **우측 props 패널**: 색상, 텍스트, 폰트 크기 등 **코드 없이 즉시 수정**

---

## ✏️ 수정 방법

### A. 텍스트만 살짝 바꾸고 싶다 (가장 쉬움)
**`src/data/scenes.json`** 파일을 열고 해당 씬의 `narration`(나레이션) 또는 `visualData` 안의 텍스트를 수정.

| 필드 | 의미 |
|---|---|
| `id` | 씬 번호 (1~15) |
| `narration` | TTS가 읽을 나레이션 텍스트 |
| `visualData` | 화면에 표시되는 텍스트/이미지 데이터 |
| `audioDuration` | 해당 씬 음성 길이(초) — **수동 변경 금지** |
| `phaseRatio`, `phaseSplits` | 씬 내부 비주얼 전환 시점 (0~1 비율) |

저장하면 Studio가 자동 새로고침됩니다.

> ⚠️ **주의**: `narration`을 수정하면 TTS 음성 파일도 다시 만들어야 합니다 (아래 "TTS 재생성" 참조).

### B. 색상/배경 바꾸기
`scenes.json`의 각 씬에 있는:
- `backgroundColor`: 배경색
- `accentColor`: 포인트 색 (현재 골드 `#e8b84a`)

또는 Studio 우측 props 패널에서 컬러피커로 직접 변경.

### C. 비주얼 디자인을 바꾸고 싶다 (코드 수정 필요)
각 씬의 비주얼 컴포넌트는 `src/components/visuals/` 안에 있습니다.

| 씬 | 비주얼 타입 | 파일 |
|---|---|---|
| 1 | title-card | `visuals/TitleCard.tsx` |
| 2 | intro-hook | `visuals/IntroHook.tsx` |
| 3 | exodus-intro | `visuals/ExodusIntro.tsx` |
| 4 | moses-question-combined | `visuals/combined/MosesQuestionCombined.tsx` |
| 5 | founder-fork | `visuals/combined/FounderFork.tsx` |
| 6 | survival-to-floating | `visuals/combined/SurvivalToFloating.tsx` |
| 7 | floating-definition | `visuals/FloatingDefinition.tsx` |
| 8 | hand-simulation | `visuals/combined/HandSimulation.tsx` |
| 9 | turn-moment-full | `visuals/combined/TurnMomentFull.tsx` |
| 10 | floating-warning | `visuals/combined/FloatingWarning.tsx` |
| 11 | business-parallel-full | `visuals/combined/BusinessParallelFull.tsx` |
| 12 | real-question-full | `visuals/combined/RealQuestionFull.tsx` |
| 13 | core-message-full | `visuals/combined/CoreMessageFull.tsx` |
| 14 | (없음 — 중앙 타이틀) | ContentScene 내장 |
| 15 | staged-text | `visuals/StagedText.tsx` |

React + Remotion 문법(`useCurrentFrame`, `interpolate`, `spring`)을 사용합니다.

---

## 🎤 TTS 음성 재생성

`narration`을 수정한 경우 음성도 다시 만들어야 합니다.

### 옵션 1: ElevenLabs (간편, API 키 필요)
1. <https://elevenlabs.io> 가입 후 API 키 발급
2. 프로젝트 루트에 `.env` 파일 생성:
   ```
   ELEVENLABS_API_KEY=sk_xxx...
   ```
3. 실행:
   ```bash
   python tts_elevenlabs.py
   ```

### 옵션 2: Qwen3-TTS (로컬, GPU 필요)
별도 환경 설치 필요. 자세한 내용은 `CLAUDE.md` 참조.

음성 파일은 `public/audio/scene_N.wav`로 저장되고, `scenes.json`의 `audioDuration`이 자동 업데이트됩니다.

---

## 🎬 최종 MP4 렌더링

```bash
npx remotion render src/index.ts MainComposition out/presentation.mp4 --codec h264
```

- 결과물: `out/presentation.mp4`
- 메모리 부족 시 `--concurrency 1` 옵션 추가
- 1080p 30fps, 약 6분 영상 → 렌더링 시간 5~15분 (PC 사양에 따라)

---

## 📁 폴더 구조

```
remotion-project/
├── src/
│   ├── data/scenes.json          ← 씬 구성 데이터 (텍스트 수정은 여기)
│   ├── components/
│   │   ├── visuals/              ← 비주얼 컴포넌트들
│   │   ├── IntroScene.tsx
│   │   ├── ContentScene.tsx
│   │   ├── OutroScene.tsx
│   │   └── ...
│   ├── MainComposition.tsx        ← 전체 씬 조립
│   ├── Root.tsx                   ← Remotion 진입점
│   └── schemas.ts                 ← Zod 스키마
├── public/
│   ├── audio/                     ← TTS 음성 (scene_1.wav ~ scene_15.wav)
│   └── *.jpg, *.png 등            ← 이미지 파일들
├── package.json
├── tts_elevenlabs.py              ← TTS 생성 스크립트
└── README.md (이 파일)
```

---

## 🆘 자주 묻는 질문

**Q. Studio가 안 열려요**
- 포트 3000이 이미 쓰이고 있을 수 있습니다. `npx remotion studio --port 3001` 처럼 다른 포트 시도.

**Q. 한글이 깨져 보여요**
- NotoSansKR 폰트가 자동 로드됩니다 (Google Fonts). 인터넷 연결 확인.

**Q. 음성이 안 들려요**
- Studio 화면을 한 번 클릭하고 스페이스바로 재생.
- `public/audio/` 폴더에 wav 파일들이 있는지 확인.

**Q. 영상 길이를 바꾸고 싶어요**
- `scenes.json`의 각 씬 `audioDuration`이 음성 길이입니다. 음성 자체를 수정해야 영상 길이가 바뀝니다.

---

## 📝 영상 정보
- **제목**: 모세가 알려주는 포커의 플로팅 전략
- **총 길이**: 약 6분 14초
- **씬 개수**: 15개
- **해상도**: 1920x1080 / 30fps
- **포인트 컬러**: 골드 `#e8b84a`

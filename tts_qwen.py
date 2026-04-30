"""
Qwen3-TTS 음성 생성 스크립트 (gatsby-tts 엔진 활용)
- scenes.json의 모든 narration을 Qwen3-TTS로 생성
- 생성 후 각 wav 파일의 재생 시간을 측정하여 scenes.json에 audioDuration 업데이트
"""

import json
import os
import subprocess
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

# gatsby-tts 경로를 sys.path에 추가
GATSBY_TTS_PATH = r"C:\project\gatsby-tts"
sys.path.insert(0, GATSBY_TTS_PATH)

import numpy as np
import soundfile as sf

SCENES_JSON = "src/data/scenes.json"
OUTPUT_DIR = "public/audio"
REFERENCE_AUDIO = os.path.join(GATSBY_TTS_PATH, "voices", "Jake", "reference.wav")


def get_duration(filepath):
    """ffprobe로 wav 재생 시간(초) 측정"""
    try:
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", filepath],
            capture_output=True, text=True, timeout=10,
        )
        return round(float(r.stdout.strip()), 2)
    except Exception:
        try:
            size = os.path.getsize(filepath)
            return round(size / (24000 * 2), 2)
        except Exception:
            return 4.0


def main():
    if not os.path.exists(SCENES_JSON):
        print(f"[ERROR] {SCENES_JSON} 없음.")
        sys.exit(1)

    if not os.path.exists(REFERENCE_AUDIO):
        print(f"[ERROR] 레퍼런스 오디오 없음: {REFERENCE_AUDIO}")
        sys.exit(1)

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # TTS 엔진 로드
    print("Qwen3-TTS 모델 로딩 중...")
    from core.tts_engine import TTSEngine

    engine = TTSEngine(
        model_name="Qwen/Qwen3-TTS-12Hz-1.7B-Base",
        device="auto"
    )

    if not engine.load(progress_callback=lambda msg: print(f"  {msg}")):
        print("[ERROR] 모델 로딩 실패")
        sys.exit(1)

    device_info = engine.get_device_info()
    print(f"  GPU: {device_info.get('gpu_name', 'CPU')}")
    print()

    # scenes.json 읽기
    with open(SCENES_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    scenes_with_narration = [s for s in data["scenes"] if s.get("narration", "").strip()]
    total = len(scenes_with_narration)
    success_count = 0
    fail_count = 0

    for idx, scene in enumerate(scenes_with_narration):
        narration = scene["narration"].strip()
        scene_id = scene["id"]
        wav_path = os.path.join(OUTPUT_DIR, f"scene_{scene_id}.wav")

        print(f"[{idx + 1}/{total}] scene_{scene_id} - {narration[:50]}...")

        try:
            audio = engine.generate(
                text=narration,
                reference_audio=REFERENCE_AUDIO,
                speed=1.0,
                sample_rate=24000,
                language="korean",
            )

            if audio is None:
                print(f"  [FAIL] 음성 생성 실패")
                fail_count += 1
                continue

            # wav 저장
            sf.write(wav_path, audio, 24000)

            duration = get_duration(wav_path)
            scene["audioDuration"] = max(duration, 4.0)
            print(f"  [OK] {os.path.getsize(wav_path):,} bytes, {duration}s")
            success_count += 1

        except Exception as e:
            print(f"  [FAIL] {e}")
            fail_count += 1

    # 모델 언로드
    engine.unload()

    # scenes.json 업데이트
    with open(SCENES_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"\n{'=' * 50}")
    print(f"TTS 생성 완료: {success_count}개 성공, {fail_count}개 실패")
    print(f"scenes.json audioDuration 업데이트 완료")
    print(f"{'=' * 50}")


if __name__ == "__main__":
    main()

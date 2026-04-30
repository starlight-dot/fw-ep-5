"""
오프닝/클로징 씬 TTS 추가 생성 (기존 wav/scenes.json은 건드리지 않음)
"""

import json
import os
import subprocess
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

GATSBY_TTS_PATH = r"C:\project\gatsby-tts"
sys.path.insert(0, GATSBY_TTS_PATH)

import soundfile as sf

OUTPUT_DIR = "public/audio"
REFERENCE_AUDIO = os.path.join(GATSBY_TTS_PATH, "voices", "Jake", "reference.wav")

ADDITIONS = [
    {
        "id": 0,
        "narration": "오늘은, 모세가 알려주는 포커의 플로팅 전략에 대해 이야기해 보겠습니다."
    },
    {
        "id": 100,
        "narration": "오늘은, 모세가 알려주는 포커의 플로팅 전략에 대해 이야기해 봤습니다. 감사합니다."
    },
]


def get_duration(filepath):
    try:
        r = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", filepath],
            capture_output=True, text=True, timeout=10,
        )
        return round(float(r.stdout.strip()), 2)
    except Exception:
        return 4.0


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print("Qwen3-TTS 모델 로딩 중...")
    from core.tts_engine import TTSEngine

    engine = TTSEngine(
        model_name="Qwen/Qwen3-TTS-12Hz-1.7B-Base",
        device="auto"
    )

    if not engine.load(progress_callback=lambda msg: print(f"  {msg}")):
        print("[ERROR] 모델 로딩 실패")
        sys.exit(1)

    results = {}
    for scene in ADDITIONS:
        narration = scene["narration"]
        sid = scene["id"]
        wav_path = os.path.join(OUTPUT_DIR, f"scene_{sid}.wav")
        print(f"[scene_{sid}] {narration[:50]}...")
        try:
            audio = engine.generate(
                text=narration,
                reference_audio=REFERENCE_AUDIO,
                speed=1.0,
                sample_rate=24000,
                language="korean",
            )
            if audio is None:
                print(f"  [FAIL] audio None")
                continue
            sf.write(wav_path, audio, 24000)
            duration = get_duration(wav_path)
            results[sid] = duration
            print(f"  [OK] {os.path.getsize(wav_path):,} bytes, {duration}s")
        except Exception as e:
            print(f"  [FAIL] {e}")

    engine.unload()

    print("\n=== 결과 ===")
    for sid, d in results.items():
        print(f"  scene_{sid}.wav: {d}s")
    with open("public/audio/_additions.json", "w", encoding="utf-8") as f:
        json.dump(results, f)


if __name__ == "__main__":
    main()

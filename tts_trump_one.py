"""
트럼프 LAG 영상 - 특정 scene만 Qwen3-TTS로 재생성
사용법: python tts_trump_one.py <scene_id>
출력: public/audio/trump_lag/scene_{id}.wav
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

import numpy as np
import soundfile as sf

SCENES_JSON = "src/data/scenes.json"
OUTPUT_DIR = "public/audio/trump_lag"
REFERENCE_AUDIO = os.path.join(GATSBY_TTS_PATH, "voices", "Jake", "reference.wav")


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
    if len(sys.argv) < 2:
        print("[ERROR] scene_id 인자 필요")
        sys.exit(1)

    target_id = int(sys.argv[1])

    with open(SCENES_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    scene = next((s for s in data["scenes"] if s["id"] == target_id), None)
    if scene is None:
        print(f"[ERROR] scene id {target_id} 없음")
        sys.exit(1)

    narration = scene.get("narration", "").strip()
    if not narration:
        print(f"[ERROR] narration 비어있음")
        sys.exit(1)

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print(f"Qwen3-TTS 모델 로딩 중...")
    from core.tts_engine import TTSEngine
    engine = TTSEngine(
        model_name="Qwen/Qwen3-TTS-12Hz-1.7B-Base",
        device="auto"
    )
    if not engine.load(progress_callback=lambda msg: print(f"  {msg}")):
        print("[ERROR] 모델 로딩 실패")
        sys.exit(1)

    wav_path = os.path.join(OUTPUT_DIR, f"scene_{target_id}.wav")
    print(f"scene_{target_id} 생성 중 - {narration[:60]}...")

    audio = engine.generate(
        text=narration,
        reference_audio=REFERENCE_AUDIO,
        speed=1.0,
        sample_rate=24000,
        language="korean",
    )
    if audio is None:
        print("[FAIL] 생성 실패")
        sys.exit(1)

    sf.write(wav_path, audio, 24000)
    duration = get_duration(wav_path)
    scene["audioDuration"] = max(duration, 4.0)

    with open(SCENES_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"[OK] {os.path.getsize(wav_path):,} bytes, {duration}s")
    engine.unload()


if __name__ == "__main__":
    main()

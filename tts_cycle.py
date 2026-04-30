"""
TTS 속도 순환 스크립트
1.6 → 1.4 → 1.5 를 1시간 동안 반복, 마지막은 반드시 1.5
"""
import time
import re
import subprocess
import sys

TTS_FILE = "tts_elevenlabs.py"
SPEEDS = [1.6, 1.4, 1.5]
DURATION_SECONDS = 3600  # 1시간

def set_speed(speed):
    with open(TTS_FILE, "r", encoding="utf-8") as f:
        content = f.read()
    content = re.sub(r'"speed":\s*[\d.]+', f'"speed": {speed}', content)
    with open(TTS_FILE, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"\n{'='*50}")
    print(f"속도 변경: {speed}x")
    print(f"{'='*50}")

def run_tts():
    result = subprocess.run(
        [sys.executable, TTS_FILE],
        timeout=600,
    )
    return result.returncode == 0

start = time.time()
cycle = 0

while True:
    for speed in SPEEDS:
        elapsed = time.time() - start
        if elapsed >= DURATION_SECONDS:
            break
        cycle += 1
        print(f"\n[Cycle {cycle}] 경과: {int(elapsed)}초 / {DURATION_SECONDS}초")
        set_speed(speed)
        run_tts()

    elapsed = time.time() - start
    if elapsed >= DURATION_SECONDS:
        break

# 마지막은 반드시 1.5로
set_speed(1.5)
print("\n최종 1.5x 속도로 TTS 생성...")
run_tts()

print(f"\n완료! 총 소요시간: {int(time.time() - start)}초")

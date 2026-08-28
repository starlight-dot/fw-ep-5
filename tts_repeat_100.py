"""
TTS 1.4x / 1.5x 100회 반복 생성 스크립트
짝수: 1.4x, 홀수: 1.5x
각 회차별 결과를 public/audio/history/ 에 백업
"""
import json
import os
import re
import shutil
import time
import subprocess
import sys
import io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

TTS_SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tts_elevenlabs.py")
HISTORY_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public", "audio", "history")
os.makedirs(HISTORY_DIR, exist_ok=True)

LOG_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tts_repeat_log.txt")

def set_speed(speed):
    with open(TTS_SCRIPT, "r", encoding="utf-8") as f:
        content = f.read()
    content = re.sub(r'"speed":\s*[\d.]+', f'"speed": {speed}', content)
    with open(TTS_SCRIPT, "w", encoding="utf-8") as f:
        f.write(content)

def log(msg):
    timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{timestamp}] {msg}"
    print(line)
    with open(LOG_FILE, "a", encoding="utf-8") as f:
        f.write(line + "\n")

def run_tts():
    result = subprocess.run(
        [sys.executable, TTS_SCRIPT],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
        cwd=os.path.dirname(os.path.abspath(__file__))
    )
    return result.returncode == 0, result.stdout

def backup_audio(round_num, speed):
    audio_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public", "audio")
    backup_dir = os.path.join(HISTORY_DIR, f"round_{round_num:03d}_speed_{speed}")
    os.makedirs(backup_dir, exist_ok=True)
    for f in os.listdir(audio_dir):
        if f.endswith(".wav"):
            shutil.copy2(os.path.join(audio_dir, f), os.path.join(backup_dir, f))

if __name__ == "__main__":
    log("=== TTS 100회 반복 시작 ===")
    start_time = time.time()

    for i in range(1, 101):
        speed = 1.4 if i % 2 == 0 else 1.5
        log(f"Round {i}/100 - speed: {speed}x")

        set_speed(speed)
        success, output = run_tts()

        if success:
            backup_audio(i, speed)
            log(f"Round {i}/100 - 완료 (speed {speed}x)")
        else:
            log(f"Round {i}/100 - 실패! 재시도...")
            time.sleep(5)
            success, output = run_tts()
            if success:
                backup_audio(i, speed)
                log(f"Round {i}/100 - 재시도 성공")
            else:
                log(f"Round {i}/100 - 재시도도 실패. 건너뜀.")

        # API 부하 방지 1초 대기
        time.sleep(1)

    elapsed = time.time() - start_time
    hours = int(elapsed // 3600)
    mins = int((elapsed % 3600) // 60)
    log(f"=== 100회 반복 완료 - 총 소요시간: {hours}시간 {mins}분 ===")
    log(f"마지막 속도: 1.5x (100회는 짝수이므로 1.4x)")

    # 마지막을 1.5x로 맞춰놓기
    set_speed(1.5)
    run_tts()
    log("최종 속도 1.5x로 복원 완료")

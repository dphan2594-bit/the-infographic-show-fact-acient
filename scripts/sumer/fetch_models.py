"""Tải mô hình giọng đọc và mô hình nghe kiểm tra (khoảng 310 MB) cho voice.py.

    python fetch_models.py <thư mục>      ra <thư mục>/supertonic và <thư mục>/whisper-small

Nguồn gốc là Supertone/supertonic-3 và openai/whisper-small trên Hugging Face. Môi trường dựng video
chặn trang đó, nên ở đây lấy bản người khác đóng gói lại trên npm, ghim đúng phiên bản đã dùng.
Chỉ đọc dữ liệu trong gói, không chạy mã nào của gói.
"""
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import tarfile
import tempfile
from concurrent.futures import ThreadPoolExecutor

VOICE = ["@3sln/donki-lle-voice-multi" + s for s in ("", "-2", "-3")]
EAR = [f"@skillninja/shortmovie-telop-model-p{i}" for i in range(4)]
VERSION = {**dict.fromkeys(VOICE, "0.1.1"), **dict.fromkeys(EAR, "1.0.0")}


def main(out):
    voice, ear = (os.path.join(out, d) for d in ("supertonic", "whisper-small"))
    os.makedirs(voice, exist_ok=True)
    os.makedirs(ear, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        def pack(name):
            r = subprocess.run(["npm", "pack", f"{name}@{VERSION[name]}", "--silent", "--pack-destination", tmp],
                               check=True, capture_output=True, text=True)
            return tarfile.open(os.path.join(tmp, r.stdout.split()[-1]))

        with ThreadPoolExecutor(4) as ex:
            tar = dict(zip(VERSION, ex.map(pack, VERSION)))
        read = lambda name, f: tar[name].extractfile("package/" + f).read()

        # giọng: mỗi tệp ONNX bị cắt thành nhiều mẩu base64
        js = read(VOICE[0], "voice.js").decode()
        for name, info in json.loads(js[js.index("{") : js.rindex("}") + 1])["files"].items():
            data = b""
            for part in info["parts"]:
                pkg, f = re.fullmatch(r"(@3sln/[\w-]+)@[\d.]+/(c/\d+\.js)", part).groups()
                s = read(pkg, f)
                data += base64.b64decode(s[s.index(b'"') + 1 : s.rindex(b'"')])
            assert len(data) == info["size"], name
            with open(os.path.join(voice, os.path.basename(name)), "wb") as h:
                h.write(data)

        # tai nghe: bốn mẩu nối lại, đối chiếu mã băm đi kèm
        data = b"".join(read(p, f"model.bin.part{i}") for i, p in enumerate(EAR))
        assert hashlib.sha256(data).hexdigest() == read(EAR[0], "model.sha256").decode().split()[0], "model.bin sai mã băm"
        for f in ("config.json", "tokenizer.json", "vocabulary.json", "preprocessor_config.json"):
            with open(os.path.join(ear, f), "wb") as h:
                h.write(read(EAR[0], f))
        with open(os.path.join(ear, "model.bin"), "wb") as h:
            h.write(data)
    print("xong:", voice, ear)


if __name__ == "__main__":
    main(sys.argv[1])

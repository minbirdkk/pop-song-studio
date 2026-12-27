# 팝송 발음 연습실

유튜브 링크를 넣으면 가사와 발음 표시를 준비해, 가수의 소리를 한 줄씩 듣고 따라 말하며 비교하는 사이트입니다.

빌드 없이 `index.html`을 그대로 올려 씁니다. 발음 사전(`dict/`)의 이용 조건은 `dict-license.txt`에 있습니다.

발음 분석(`ear/`)은 브라우저 안에서만 돕니다. 모델은 [hubert-base-phoneme-en-onnx](https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx)(Apache-2.0)을 불러오고, `heads.bin`은 [L2-ARCTIC](https://psi.engr.tamu.edu/l2-arctic-corpus/)(CC BY-NC 4.0)과 CMU ARCTIC 녹음으로 맞춘 판별값이라 비상업용으로만 쓸 수 있습니다. ONNX Runtime Web은 MIT입니다.

# Free Hindi voice for every line of an episode, on CPU (GitHub Actions or any PC).
# Model: AI4Bharat Indic Parler-TTS (Apache-2.0), loaded from an open copy with the same weights
# (model.safetensors sha256 c68daecb...2c90, identical to ai4bharat/indic-parler-tts).
# Usage: python tools/voice.py ep01            -> ep01/voice/<id>.wav for lines without one
#        python tools/voice.py ep01 --redo      -> every line again
import json, os, sys, time
import torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

MODEL, REV = 'RXD03/indic-parler-tts', '6ffcecc3b3d72a6256019897be0610fa3317bec2'
EP = sys.argv[1]; REDO = '--redo' in sys.argv
DESC = ("Aman speaks in a confident, friendly and expressive voice at a moderate pace, like a teacher "
        "explaining something exciting. The recording is very high quality, very close-sounding, with no background noise.")

torch.set_num_threads(os.cpu_count() or 4)
model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL, revision=REV).eval()
tok = AutoTokenizer.from_pretrained(MODEL, revision=REV)
dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
d = dtok(DESC, return_tensors='pt')
os.makedirs(f'{EP}/voice', exist_ok=True)
for x in json.load(open(f'{EP}/lines.json', encoding='utf-8')):
    out = f"{EP}/voice/{x['id']}.wav"
    if os.path.exists(out) and not REDO: continue
    t0 = time.time(); torch.manual_seed(int(x.get('seed', 7)))
    p = tok(x['say'], return_tensors='pt')
    with torch.no_grad():
        a = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                           prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
    sf.write(out, a.cpu().numpy().squeeze(), model.config.sampling_rate)
    print(x['id'], round(time.time() - t0), 's', flush=True)

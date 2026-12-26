"""Narracion con la voz fija de la cuenta (voz/referencia.wav, creada por diseno con Qwen3-TTS).
Uso: voz.py MODELO_BASE guion.json carpeta_salida"""
import json,pathlib,sys,numpy as np,torch,librosa,soundfile as sf
from qwen_tts import Qwen3TTSModel
R=pathlib.Path(__file__).parent.parent/'voz/referencia.wav'
RT="Este animal tiene tres corazones, sangre azul, ¡y casi piensa con los brazos! Tiene unos quinientos millones de neuronas, y cerca de dos tercios están en sus brazos."
def f0(y,sr):
    f,v,_=librosa.pyin(y.astype('float32'),fmin=60,fmax=420,sr=sr);f=f[v&~np.isnan(f)];return float(np.median(f))
if __name__=='__main__':
    torch.set_num_threads(int(__import__('os').environ.get('HILOS','4')));out=pathlib.Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
    m=Qwen3TTSModel.from_pretrained(sys.argv[1],device_map='cpu',dtype=torch.bfloat16)
    p=m.create_voice_clone_prompt(ref_audio=str(R),ref_text=RT)
    for i,t in enumerate(json.load(open(sys.argv[2],encoding='utf8'))):
        for intento in range(3):   # repite si el tono se sale del rango de la voz elegida
            torch.manual_seed(100*intento+i)
            w,sr=m.generate_voice_clone(text=t,language='Spanish',voice_clone_prompt=p)
            h=f0(w[0],sr);print(i,intento,round(h),'Hz',round(len(w[0])/sr,1),'s',flush=True)
            if 95<=h<=145: break
        sf.write(out/f'voz{i}.wav',w[0],sr)

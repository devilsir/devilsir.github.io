from ctypes import *
import espeakng_loader as loader
import wave, pathlib
lib = loader.load_library()
root = pathlib.Path(loader.get_library_path()).parent
rate = lib.espeak_Initialize(2, 0, str(root).encode(), 0)
assert rate > 0
@CFUNCTYPE(c_int, POINTER(c_short), c_int, c_void_p)
def receive(wav,n,events):
    if wav and n: chunks.append(string_at(wav,2*n))
    return 0
lib.espeak_SetSynthCallback(receive)
lib.espeak_SetParameter(1,135,0)
for voice, texts in [('pt-br',['pato','bato','mato','A janela ficou aberta.']),('en-us',['pat','bat','mat','The window is still open.'])]:
    assert lib.espeak_SetVoiceByName(voice.encode())==0
    for i,text in enumerate(texts):
        chunks=[]
        raw=text.encode()+b'\0'
        assert lib.espeak_Synth(raw,len(raw),0,1,0,1,None,None)==0
        assert chunks
        with wave.open('tests/'+voice+str(i)+'.wav','wb') as f:
            f.setparams((1,2,rate,0,'NONE','NONE'))
            f.writeframes(b''.join(chunks))

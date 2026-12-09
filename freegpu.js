// ══════════════════════════════════════════════════════════════════════
// FREE GPU MODULE — "Free GPU Lab". Plain global script, not an ES module.
// Generates a ready-to-run Kaggle notebook (MiniMax H3 text-to-video on one
// free T4) from the settings below. The GPU runs on Kaggle, not in this app:
// download the notebook, import it at kaggle.com/code, Save & Run All.
// Needs: renderModule map entry (index.html), sidebar button, sw.js precache.
// The notebook cells below are generated from tools/free-gpu/minimax_h3_kaggle.ipynb.
// ══════════════════════════════════════════════════════════════════════
const FG_INTRO="# MiniMax H3 on Kaggle (free T4)\n1. Notebook settings: **Accelerator: GPU T4 x2**, **Internet: On** (needs a phone-verified account).\n2. Edit the settings cell below.\n3. **Save Version > Save & Run All**. It keeps running with your phone locked.\n4. Download the MP4 from that version's **Output** tab.\n\nUses one of the two T4s. Models (about 40 GB) download again on every run.\nLicense: MiniMax H3 Community License. It excludes the US, EU, UK and South Korea, including use of outputs there. Credit \"MiniMax H3\" on commercial work.";
const FG_CELLS=[
 "import subprocess, sys, os, shutil\nsubprocess.run(\"nvidia-smi; free -g; df -h /tmp\", shell=True)\ndef sh(c): subprocess.run(c, shell=True, check=True)\nROOT = \"/tmp/ComfyUI\"\nif not os.path.exists(ROOT):\n    sh(f\"git clone -q https://github.com/comfyanonymous/ComfyUI {ROOT}\")\nsh(f\"git -C {ROOT} checkout -q 5732bd4cd573ea2760cd7d1965acf80909e0945d\")\nsh(f\"{sys.executable} -m pip install -q -r {ROOT}/requirements.txt huggingface_hub\")",
 "from huggingface_hub import hf_hub_download\nH3 = \"Comfy-Org/MiniMax-H3\"\nFILES = [  # (repo, path in repo, ComfyUI model folder)\n    (H3, \"diffusion_models/minimax_h3_fl2va_pruned_int8_convrot.safetensors\", \"diffusion_models\"),\n    (H3, \"text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors\", \"text_encoders\"),\n    (H3, \"vae/minimax_h3_video_vae_int8_convrot.safetensors\", \"vae\"),\n    (H3, \"vae/minimax_h3_audio_vae_fp32.safetensors\", \"vae\"),\n    (\"lightx2v/Minimax-h3-Turbo\", \"minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors\", \"loras\"),\n]\nfor repo, path, folder in FILES:\n    dest = f\"{ROOT}/models/{folder}/{os.path.basename(path)}\"\n    if not os.path.exists(dest):\n        got = hf_hub_download(repo, path, local_dir=\"/tmp/hf\")\n        shutil.move(got, dest)\n    print(\"ready:\", dest)",
 "def frames(seconds):              # H3 needs 17k+5 frames at 24 fps\n    n = max(5, round(seconds * 24))\n    while n % 17 != 5: n += 1\n    return n\n\ndef node(kind, **inputs): return {\"class_type\": kind, \"inputs\": inputs}\n\nGRAPH = {\n \"unet\":  node(\"UNETLoader\", unet_name=\"minimax_h3_fl2va_pruned_int8_convrot.safetensors\", weight_dtype=\"default\"),\n \"lora\":  node(\"LoraLoaderModelOnly\", model=[\"unet\",0], lora_name=\"minimax_h3_fl2v_turbo_8step_v1.0_comfyui_bf16.safetensors\", strength_model=1.0),\n \"clip\":  node(\"CLIPLoader\", clip_name=\"qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors\", type=\"minimax\"),\n \"vae\":   node(\"VAELoader\", vae_name=\"minimax_h3_video_vae_int8_convrot.safetensors\"),\n \"avae\":  node(\"VAELoader\", vae_name=\"minimax_h3_audio_vae_fp32.safetensors\"),\n \"cond\":  node(\"MiniMaxH3ImageToVideo\", clip=[\"clip\",0], vae=[\"vae\",0], prompt=PROMPT, width=WIDTH, height=HEIGHT, length=frames(SECONDS)),\n \"noise\": node(\"RandomNoise\", noise_seed=SEED),\n \"guide\": node(\"BasicGuider\", model=[\"lora\",0], conditioning=[\"cond\",0]),\n \"samp\":  node(\"KSamplerSelect\", sampler_name=\"res_multistep\"),\n \"sig\":   node(\"BasicScheduler\", model=[\"lora\",0], scheduler=\"simple\", steps=STEPS, denoise=1.0),\n \"run\":   node(\"SamplerCustomAdvanced\", noise=[\"noise\",0], guider=[\"guide\",0], sampler=[\"samp\",0], sigmas=[\"sig\",0], latent_image=[\"cond\",1]),\n \"img\":   node(\"VAEDecode\", samples=[\"run\",0], vae=[\"vae\",0]),\n \"aud\":   node(\"VAEDecodeAudio\", samples=[\"run\",0], vae=[\"avae\",0]),\n \"video\": node(\"CreateVideo\", images=[\"img\",0], audio=[\"aud\",0], fps=24.0),\n \"save\":  node(\"SaveVideo\", video=[\"video\",0], **{\"filename_prefix\": \"h3\", \"format\": \"auto\", \"format.codec\": \"auto\"}),\n}",
 "import json, time, glob, urllib.request, urllib.error\nURL = \"http://127.0.0.1:8188\"\nlog = open(\"/kaggle/working/comfyui.log\", \"w\")\nserver = subprocess.Popen([sys.executable, \"main.py\", \"--disable-pinned-memory\", \"--cache-none\"],\n    cwd=ROOT, stdout=log, stderr=subprocess.STDOUT, env={**os.environ, \"CUDA_VISIBLE_DEVICES\": \"0\"})\n\ndef tail():\n    print(open(\"/kaggle/working/comfyui.log\").read()[-6000:])\n\ntry:\n    for _ in range(120):\n        try: urllib.request.urlopen(URL + \"/system_stats\"); break\n        except OSError:\n            if server.poll() is not None: break\n            time.sleep(5)\n    req = urllib.request.Request(URL + \"/prompt\", json.dumps({\"prompt\": GRAPH}).encode(), {\"Content-Type\": \"application/json\"})\n    try: pid = json.load(urllib.request.urlopen(req))[\"prompt_id\"]\n    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode())\n    start = time.time()\n    while True:\n        hist = json.load(urllib.request.urlopen(f\"{URL}/history/{pid}\"))\n        if pid in hist: break\n        if server.poll() is not None: raise RuntimeError(\"ComfyUI stopped (often out of RAM)\")\n        time.sleep(30); print(f\"{(time.time()-start)/60:.1f} min\", flush=True)\n    if hist[pid][\"status\"][\"status_str\"] != \"success\":\n        raise RuntimeError(json.dumps(hist[pid][\"status\"])[-4000:])\n    videos = glob.glob(f\"{ROOT}/output/**/*.mp4\", recursive=True)\n    for v in videos: shutil.copy(v, \"/kaggle/working/\")\n    print(\"Saved:\", [os.path.basename(v) for v in videos])\nexcept Exception:\n    tail(); raise\nfinally:\n    server.terminate()"
];

const FG_DEFAULTS={prompt:"Cinematic shot: a black cat in a neon-lit alley after rain, slow push-in, shallow depth of field. Audio: soft rain, distant traffic.",size:"608x352",seconds:3,steps:8,seed:42};
const FG_SIZES=[["608x352","608 × 352 — draft, safest on a T4"],["736x416","736 × 416"],["864x480","864 × 480 — may run out of memory"]];
let FG={...FG_DEFAULTS};

function fgBuildNotebook(f){
  const [w,h]=f.size.split("x").map(Number);
  const settings="PROMPT = "+JSON.stringify(f.prompt)+"\nWIDTH, HEIGHT = "+w+", "+h+"   # multiples of 32\nSECONDS = "+(+f.seconds)+"\nSTEPS = "+(+f.steps)+"\nSEED = "+(+f.seed);
  const code=t=>({cell_type:"code",metadata:{},execution_count:null,outputs:[],source:t});
  return {nbformat:4,nbformat_minor:4,metadata:{kernelspec:{name:"python3",display_name:"Python 3",language:"python"}},
    cells:[{cell_type:"markdown",metadata:{},source:FG_INTRO},code(settings),...FG_CELLS.map(code)]};
}

function fgRead(){
  const g=id=>document.getElementById(id);
  const n=(v,d,lo,hi)=>{v=parseInt(v,10);return isNaN(v)?d:Math.min(hi,Math.max(lo,v));};
  FG={prompt:(g("fgPrompt").value||"").trim()||FG_DEFAULTS.prompt,size:g("fgSize").value,
      seconds:n(g("fgSeconds").value,3,1,15),steps:n(g("fgSteps").value,8,4,30),seed:n(g("fgSeed").value,42,0,2147483647)};
}

function fgDownload(){
  fgRead();
  const blob=new Blob([JSON.stringify(fgBuildNotebook(FG),null,1)],{type:"application/x-ipynb+json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download="minimax_h3_kaggle.ipynb";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  if(typeof toast==="function")toast("Notebook downloaded — import it on Kaggle","success");
}

function renderFreeGpu(el){
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
  const field="width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid rgba(61,31,122,0.2);background:transparent;color:inherit;font-size:13px";
  const lab="font-size:11px;color:var(--textm);margin:10px 0 4px;display:block";
  el.innerHTML=`
    <div style="margin-bottom:14px">
      <div style="font-family:'Cinzel',serif;font-size:18px;font-weight:700;color:var(--violet)">Free GPU Lab</div>
      <div style="font-size:11px;color:var(--textm);margin-top:2px">MiniMax H3 video + audio on Kaggle's free T4 — runs on Kaggle, not in this app</div>
    </div>
    <div class="panel">
      <div class="panel-title">1 · Set up the clip</div>
      <label style="${lab}">Prompt</label>
      <textarea id="fgPrompt" rows="4" style="${field}">${esc(FG.prompt)}</textarea>
      <label style="${lab}">Size</label>
      <select id="fgSize" style="${field}">${FG_SIZES.map(([v,t])=>`<option value="${v}"${v===FG.size?" selected":""}>${t}</option>`).join("")}</select>
      <div style="display:flex;gap:8px">
        <div style="flex:1"><label style="${lab}">Seconds</label><input id="fgSeconds" type="number" min="1" max="15" value="${FG.seconds}" style="${field}"></div>
        <div style="flex:1"><label style="${lab}">Steps</label><input id="fgSteps" type="number" min="4" max="30" value="${FG.steps}" style="${field}"></div>
        <div style="flex:1"><label style="${lab}">Seed</label><input id="fgSeed" type="number" min="0" value="${FG.seed}" style="${field}"></div>
      </div>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <button class="btn btn-primary btn-sm" onclick="fgDownload()">⬇ Download Kaggle notebook</button>
        <a class="btn btn-sm" href="https://www.kaggle.com/code" target="_blank" rel="noopener noreferrer">Open Kaggle ↗</a>
      </div>
    </div>
    <div class="panel" style="margin-top:14px">
      <div class="panel-title">2 · Run it on Kaggle</div>
      <ol style="font-size:12px;line-height:1.7;padding-left:18px;margin:6px 0">
        <li>On Kaggle: <b>New Notebook → File → Import Notebook</b>, pick the downloaded file.</li>
        <li>Settings: <b>Accelerator = GPU T4 x2</b>, <b>Internet = On</b> (needs a phone-verified account).</li>
        <li><b>Save Version → Save &amp; Run All</b>. It keeps running with your phone locked.</li>
        <li>Download the MP4 from that version's <b>Output</b> tab.</li>
      </ol>
    </div>
    <div class="panel" style="margin-top:14px">
      <div class="panel-title">Good to know</div>
      <ul style="font-size:12px;line-height:1.7;padding-left:18px;margin:6px 0">
        <li>About 40 GB of models download on every run, because Kaggle wipes its disk after each session.</li>
        <li>Untested on a real T4 so far. Expect minutes per short, low-resolution clip; larger sizes may run out of memory. If a run fails, the notebook prints ComfyUI's log.</li>
        <li>Free quota is about 30 GPU-hours a week on Kaggle.</li>
        <li><b>License:</b> MiniMax H3 Community License excludes the US, EU, UK and South Korea (including use of outputs there). Show "MiniMax H3" credit on commercial work; over $20M yearly revenue needs separate approval.</li>
      </ul>
    </div>`;
}

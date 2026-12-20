// `npm run art` path-traces every picture into public/art.
// `npm run art -- --preview intro filli` makes quick rough versions in studio/out.
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { SHOTS } from "./shots.mjs";

const here = import.meta.dirname, args = process.argv.slice(2), preview = args.includes("--preview");
const names = args.filter((a) => !a.startsWith("--")), list = names.length ? names : Object.keys(SHOTS);
const spp = Number(args.find((a) => a.startsWith("--spp="))?.slice(6) ?? (preview ? 16 : 40));
const dir = join(here, preview ? "out" : "../public/art");
await mkdir(dir, { recursive: true });
const frag = await readFile(join(here, "scene.frag"), "utf8");
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"] });
for (const name of list) {
  const page = await browser.newPage();
  page.on("console", (m) => m.type() === "error" && console.log(m.text()));
  const shot = { w: 720, h: 540, ...SHOTS[name] }, k = preview ? 0.6 : 1, t0 = Date.now();
  const url = await page.evaluate(async ({ frag, shot, w, h, spp }) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const gl = c.getContext("webgl2", { preserveDrawingBuffer: true }); gl.getExtension("EXT_color_buffer_float");
    const mk = (fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}"], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const P = mk(frag);
    const T = mk(`#version 300 es
      precision highp float; out vec4 o; uniform sampler2D t,alb; uniform vec2 res;
      vec3 g(ivec2 p){p=clamp(p,ivec2(0),ivec2(res)-1);vec4 v=texelFetch(t,p,0),a=texelFetch(alb,p,0);return v.rgb/v.a*(a.rgb/a.a+.04);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=g(p);
        vec3 b=vec3(0);float w=0.;for(int i=-9;i<10;i++)for(int j=-9;j<10;j++){float k=exp(-float(i*i+j*j)/34.);b+=min(g(p+ivec2(i,j)*int(max(1.,res.y/260.))),vec3(5.))*k;w+=k;}
        c=mix(c,b/w,.09);c=aces(c*1.2);c=c*c*(3.-2.*c)*.45+c*.55;c=pow(c,vec3(1./2.2));vec2 u=gl_FragCoord.xy/res-.5;c*=1.-dot(u,u)*.55;o=vec4(c,1);}`);
    const target = () => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; };
    const wait = async () => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); gl.deleteSync(s); if (gl.isContextLost()) throw new Error("The GPU gave up; lower the tile size"); };
    gl.viewport(0, 0, w, h); gl.useProgram(P);
    const U = (n) => gl.getUniformLocation(P, n);
    for (const n of ["ro", "ta", "keyCol", "fillCol", "wallCol"]) gl.uniform3fv(U(n), shot[n]);
    for (const n of ["fov", "aperture", "focus", "keyAmt", "fillAmt", "wet", "seed"]) gl.uniform1f(U(n), shot[n]);
    gl.uniform2f(U("res"), w, h);
    const S = shot.scene === 4 ? 64 : 90;
    // mode 0 is the light itself; 1 and 2 are the surface colour and direction that guide the denoiser.
    const gather = async (mode, count) => {
      const tex = [target(), target()]; let n = 0; gl.enable(gl.SCISSOR_TEST); gl.uniform1i(U("mode"), mode);
      for (let i = 0; i < count; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, tex[i & 1].f); gl.bindTexture(gl.TEXTURE_2D, tex[1 - (i & 1)].t); gl.uniform1i(U("frame"), i);
        for (let y = 0; y < h; y += S) for (let x = 0; x < w; x += S) { gl.scissor(x, y, S, S); gl.drawArrays(gl.TRIANGLES, 0, 3); if (++n % (shot.scene === 4 ? 2 : 4) === 0) await wait(); }
      }
      gl.disable(gl.SCISSOR_TEST); return tex[(count - 1) & 1].t;
    };
    const alb = await gather(1, 12), nor = await gather(2, 12), light = await gather(0, spp);
    const bind = (p, o) => Object.entries(o).forEach(([k, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(gl.getUniformLocation(p, k), i); });
    const D = mk(`#version 300 es
      precision highp float; out vec4 o; uniform sampler2D t,alb,nor; uniform vec2 res; uniform int stepw;
      ivec2 cl(ivec2 p){return clamp(p,ivec2(0),ivec2(res)-1);}
      vec4 A(sampler2D s,ivec2 p){vec4 v=texelFetch(s,cl(p),0);return v/v.a;}
      float lum(vec3 c){return dot(c,vec3(.3,.6,.1));}
      vec3 C(ivec2 p){vec3 c=A(t,p).rgb;return stepw==1?c/(A(alb,p).rgb+.04):c;}
      void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=C(p);
        if(stepw==1){vec3 m=vec3(0),q2=vec3(0);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)if(i!=0||j!=0){vec3 q=C(p+ivec2(i,j));m+=q;q2=max(q2,min(q,vec3(60.)));}m/=8.;c=min(c,m*1.9+.02);}
        vec3 n=A(nor,p).rgb,a=A(alb,p).rgb;vec3 mean=vec3(0);float mw=0.;for(int i=-2;i<3;i++)for(int j=-2;j<3;j++){mean+=C(p+ivec2(i,j));mw+=1.;}float ml=lum(mean/mw);
        vec3 s=vec3(0);float w=0.;float sg=stepw==1?.75:stepw==2?.45:stepw==4?.28:.16;
        for(int i=-2;i<3;i++)for(int j=-2;j<3;j++){ivec2 q=p+ivec2(i,j)*stepw;vec3 k=C(q);vec3 dn=A(nor,q).rgb-n,da=A(alb,q).rgb-a;
          float e=abs(lum(k)-mix(lum(c),ml,.6))/(ml*sg+.004);float g=exp(-float(i*i+j*j)*.22)*exp(-dot(dn,dn)*70.)*exp(-dot(da,da)*18.)*exp(-e*e*.5);s+=k*g;w+=g;}
        o=vec4(w>1e-4?s/w:c,1);}`);
    let cur = light;
    for (const stepw of [1, 2, 4, 8]) { const t = target(); gl.useProgram(D); bind(D, { t: cur, alb, nor }); gl.uniform2f(gl.getUniformLocation(D, "res"), w, h); gl.uniform1i(gl.getUniformLocation(D, "stepw"), stepw); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.drawArrays(gl.TRIANGLES, 0, 3); await wait(); cur = t.t; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(T); bind(T, { t: cur, alb }); gl.uniform2f(gl.getUniformLocation(T, "res"), w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
    if (gl.isContextLost()) throw new Error("The GPU gave up before the picture was finished");
    const out = c.toDataURL("image/png"); gl.getExtension("WEBGL_lose_context")?.loseContext(); return out;
  }, { frag: frag.replace("precision highp", `#define SCENE ${shot.scene}\nprecision highp`), shot, w: Math.round(shot.w * k), h: Math.round(shot.h * k), spp });
  const img = sharp(Buffer.from(url.split(",")[1], "base64"));
  await (preview ? img.png().toFile(join(dir, `${name}.png`)) : img.webp({ quality: 84, effort: 6 }).toFile(join(dir, `${name}.webp`)));
  await page.close();
  console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
await browser.close();

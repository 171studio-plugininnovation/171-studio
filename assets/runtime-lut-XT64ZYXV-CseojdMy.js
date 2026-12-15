import{Mn as e,i as t,zt as n}from"./runtime-chunk-WIQE7QDU-qyj3VgVM.js";import{a as r,i}from"./runtime-chunk-3XW67V7V-CNXTntZ0.js";import{t as a}from"./runtime-chunk-NZTU4GQU-ChoWqw7r.js";import{a as o,r as s}from"./runtime-chunk-FET6WSRM-JSw2bsHO.js";import{n as c,t as l}from"./runtime-chunk-DVYEL3QZ-SlDgkqQA.js";var u=class extends i{constructor(){super(`SplineLutEffect`,`
uniform highp sampler3D lutTexture;
uniform vec3 lutScale;
uniform vec3 lutOffset;
uniform vec2 lutTexel;
uniform float lutIntensity;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
	vec3 lutCoord = clamp(inputColor.rgb * lutScale + lutOffset, 0.0, 1.0) * lutTexel.x + lutTexel.y;
	vec3 lutGraded = texture(lutTexture, lutCoord).rgb;
	outputColor = vec4(mix(inputColor.rgb, lutGraded, lutIntensity), inputColor.a);
}
`,{blendFunction:r.NORMAL,uniforms:new Map([[`lutTexture`,new n(null)],[`lutScale`,new n(new e(1,1,1))],[`lutOffset`,new n(new e(0,0,0))],[`lutTexel`,new n(new t(1,0))],[`lutIntensity`,new n(0)]])})}},d=class extends a{constructor(){super(u),this._look=``,this._intensity=1,this._active=!1}get look(){return this._look}set look(e){if(e===this._look)return;this._look=e;let t=this.effect.uniforms,n=typeof e==`string`?c(e):null;if(n){let e=l(n.lut);this._active=!0,t.get(`lutTexture`).value=n.texture,t.get(`lutScale`).value.fromArray(e.scale),t.get(`lutOffset`).value.fromArray(e.offset),t.get(`lutTexel`).value.set(e.texelScale,e.texelOffset)}else this._active=!1,t.get(`lutTexture`).value=null,s(`lut look "${String(e)}"`,`webgl`);this._syncIntensity()}get intensity(){return this._intensity}set intensity(e){this._intensity=typeof e==`number`&&Number.isFinite(e)?Math.min(1,Math.max(0,e)):1,this._syncIntensity()}_syncIntensity(){this.effect.uniforms.get(`lutIntensity`).value=this._active?this._intensity:0}};o(`lut`,()=>new d);
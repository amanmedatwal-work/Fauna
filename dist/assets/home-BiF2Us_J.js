import{g as X}from"./gsap-Cv7Rbbxj.js";import{i as p,S as Ye,o as je,g as le,t as Ze,a as Ke,b as Je,c as Qe}from"./index-0qsuGgK5.js";const ce=1,Ce=28,ea=50,aa=2,We=2048,ta=.14,sa=4,Ve=12,ia=.9,ra=.22,oa=.004,Ge=[[.91,.91,.91],[.88,.88,.88],[.93,.93,.93],[.89,.89,.89]],na=`
  attribute float aAngle;
  attribute float aY;
  attribute vec2 aUv;

  uniform float uRadius;
  uniform float uHalfH;
  uniform float uYaw;
  uniform float uCamZ;
  uniform float uTilt;
  uniform float uAspect;
  uniform float uTanHalfFov;

  varying vec2 vUv;
  varying float vGraze;

  void main() {
    float th = aAngle - uYaw;
    float wx = uRadius * sin(th);
    float wz = -uRadius * cos(th);
    float wy = aY * (uHalfH * 2.0);

    // Camera-relative transform first
    float rx = wx;
    float ry = wy;
    float rz = wz - uCamZ;

    // Apply pitch tilt around X
    float cT = cos(uTilt);
    float sT = sin(uTilt);
    float cy = ry * cT - rz * sT;
    float cz = ry * sT + rz * cT;

    float depth = -cz;

    // Grazing shade from inward cylindrical normal vs view vector
    vec3 inwardN = normalize(vec3(-sin(th), 0.0, cos(th)));
    vec3 toCam = normalize(vec3(-rx, -ry, -rz));
    float ndv = clamp(dot(inwardN, toCam), 0.0, 1.0);
    vGraze = 1.0 - ${ra.toFixed(2)} * (1.0 - pow(ndv, 0.9));

    // Mirrored u handled along concave face
    vUv = vec2(aUv.x, aUv.y);

    float px = rx / (uTanHalfFov * uAspect);
    float py = cy / uTanHalfFov;
    float n = 0.05;
    float f = 6.0;
    float clipZ = depth * (f + n) / (f - n) - (2.0 * f * n) / (f - n);

    gl_Position = vec4(px, py, clipZ, depth);
  }
`,ca=`
  #ifdef GL_OES_standard_derivatives
  #extension GL_OES_standard_derivatives : enable
  #endif
  precision mediump float;

  uniform sampler2D uTex;
  uniform float uHasTex;
  uniform float uPanelAspect;
  uniform float uTexAspect;
  uniform float uRounded;
  uniform float uHoverColor;
  uniform vec3 uTint;

  varying vec2 vUv;
  varying float vGraze;

  float roundedBoxSdf(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b + vec2(r);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
  }

  void main() {
    // Cover-fit texture coordinates inside panel aspect
    vec2 uv = vUv;
    if (uTexAspect > uPanelAspect) {
      float scale = uPanelAspect / uTexAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    } else {
      float scale = uTexAspect / max(uPanelAspect, 0.001);
      uv.y = (uv.y - 0.5) * scale + 0.5;
    }

    // Strict B&W at rest, smooth reveal to actual color on hover
    vec3 col = uTint;
    float shade = vGraze;
    if (uHasTex > 0.5) {
      vec3 texCol = texture2D(uTex, clamp(uv, 0.002, 0.998)).rgb;
      float luma = dot(texCol, vec3(0.299, 0.587, 0.114));
      vec3 bw = vec3(clamp(luma * 1.04, 0.0, 1.0));
      float h = clamp(uHoverColor, 0.0, 1.0);
      col = mix(bw, texCol, h);
      shade = mix(vGraze, 1.0, h * 0.7);
    }
    col *= shade;

    // Rounded corners in aspect-corrected panel space with fwidth AA
    vec2 p = (vUv - 0.5) * vec2(uPanelAspect, 1.0);
    vec2 halfSize = vec2(uPanelAspect * 0.5, 0.5);
    float rad = min(uRounded, min(halfSize.x, halfSize.y));
    float dist = roundedBoxSdf(p, halfSize, rad);
    #ifdef GL_OES_standard_derivatives
      float aa = max(fwidth(dist), 0.0008);
    #else
      float aa = ${oa};
    #endif
    float alpha = 1.0 - smoothstep(-aa, aa, dist);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;function se(s){let g=(s+Math.PI)%(Math.PI*2);return g<0&&(g+=Math.PI*2),g-Math.PI}function la(s){return Ge[s%Ge.length]}function Xe(s,g,y){const v=s.createShader(g);if(s.shaderSource(v,y),s.compileShader(v),!s.getShaderParameter(v,s.COMPILE_STATUS)){const R=s.getShaderInfoLog(v)||"Shader compile error";throw s.deleteShader(v),new Error(R)}return v}function da(s,g,y){const v=Xe(s,s.VERTEX_SHADER,g),R=Xe(s,s.FRAGMENT_SHADER,y),k=s.createProgram();if(s.attachShader(k,v),s.attachShader(k,R),s.linkProgram(k),s.deleteShader(v),s.deleteShader(R),!s.getProgramParameter(k,s.LINK_STATUS)){const C=s.getProgramInfoLog(k)||"Program link error";throw s.deleteProgram(k),new Error(C)}return k}function ua(s,g=We){const y=s.naturalWidth||s.width||256,v=s.naturalHeight||s.height||256,R=S=>{let T=1;for(;T<S&&T<g;)T<<=1;return Math.min(T,g)},k=R(y),C=R(v),E=document.createElement("canvas");E.width=k,E.height=C;const M=E.getContext("2d");return M.fillStyle="#F2F2F2",M.fillRect(0,0,k,C),M.drawImage(s,0,0,k,C),{source:E,aspect:y/Math.max(1,v)}}function fa({container:s,products:g=[],gap:y=.02,panelWidth:v=null,panelHeight:R=null,rounded:k=3,distance:C=85,tilt:E=-.02,speed:M=50,cursor:S={damping:3.4,hover:.25},onNavigate:T=null}={}){if(!s)return()=>{};const j=window.matchMedia("(prefers-reduced-motion: reduce)").matches,t=window.innerWidth<768,c={current:{products:t?g.slice(0,6):g.slice(0,10),gap:y,panelHeight:R,rounded:k,distance:t?75:C,tilt:E,speed:j?0:M,cursor:{damping:(S==null?void 0:S.damping)??3.4,hover:(S==null?void 0:S.hover)??.25}}},U=()=>{s.innerHTML=`
      <div class="rotunda-fallback" role="region" aria-label="Curated Edit">
        ${c.current.products.map(a=>`
          <a href="/product/${a.slug}" class="rotunda-fallback-card" aria-label="${a.name}">
            <div class="rotunda-fallback-media">
              <img src="${a.rotundaImg||a.images[0]}" alt="${a.name}" loading="lazy" />
            </div>
          </a>`).join("")}
      </div>
    `};s.innerHTML="";const i=document.createElement("div");i.className="rotunda-stage",i.tabIndex=0,i.setAttribute("role","region"),i.setAttribute("aria-label","3D Curated Product Carousel. Use mouse drag or left and right arrows to rotate.");const L=document.createElement("canvas");L.className="rotunda-canvas",L.style.touchAction="pan-y";const I=document.createElement("div");I.className="rotunda-overlays",i.appendChild(L),i.appendChild(I),s.appendChild(i);let e=null;try{e=L.getContext("webgl",{alpha:!1,antialias:!0,powerPreference:"high-performance"})||L.getContext("experimental-webgl",{alpha:!1,antialias:!0})}catch{e=null}if(!e)return U(),()=>{};e.getExtension("OES_standard_derivatives");let d;try{d=da(e,na,ca)}catch{return U(),()=>{}}e.useProgram(d),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.blendFunc(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA),e.clearColor(247/255,247/255,247/255,1);const r=e.getAttribLocation(d,"aAngle"),o=e.getAttribLocation(d,"aY"),l=e.getAttribLocation(d,"aUv"),n={uRadius:e.getUniformLocation(d,"uRadius"),uHalfH:e.getUniformLocation(d,"uHalfH"),uYaw:e.getUniformLocation(d,"uYaw"),uCamZ:e.getUniformLocation(d,"uCamZ"),uTilt:e.getUniformLocation(d,"uTilt"),uAspect:e.getUniformLocation(d,"uAspect"),uTanHalfFov:e.getUniformLocation(d,"uTanHalfFov"),uTex:e.getUniformLocation(d,"uTex"),uHasTex:e.getUniformLocation(d,"uHasTex"),uPanelAspect:e.getUniformLocation(d,"uPanelAspect"),uTexAspect:e.getUniformLocation(d,"uTexAspect"),uRounded:e.getUniformLocation(d,"uRounded"),uHoverColor:e.getUniformLocation(d,"uHoverColor"),uTint:e.getUniformLocation(d,"uTint")};let m=[],D=[],O=[],q=!1,$=!1,Q=-1;const ee=()=>{m.forEach(A=>{A.vbo&&e.deleteBuffer(A.vbo),A.ibo&&e.deleteBuffer(A.ibo)}),m=[],I.innerHTML="",D=[];const a=c.current.products,u=Math.max(a.length,6),h=Math.PI*2/u,b=Math.max(.01,Math.min(.25,c.current.gap)),w=h*(1-b),x=w*ce,P=c.current.panelHeight||x*1.15,f=P*.5,F=x/Math.max(.1,P);for(let A=0;A<u;A++){const N=a[A%a.length],K=A*h,Te=K-w*.5,B=[],Y=[];for(let _=0;_<=Ce;_++){const V=_/Ce,ne=Te+V*w;if(B.push(ne,-.5,V,0),B.push(ne,.5,V,1),_<Ce){const G=_*2;Y.push(G,G+2,G+1,G+1,G+2,G+3)}}const te=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,te),e.bufferData(e.ARRAY_BUFFER,new Float32Array(B),e.STATIC_DRAW);const J=e.createBuffer();e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,J),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(Y),e.STATIC_DRAW),m.push({index:A,product:N,centerAngle:K,halfSpan:w*.5,halfH:f,panelAspect:F,tint:la(A),vbo:te,ibo:J,indexCount:Y.length,hasTex:!1,texAspect:.75,tex:null,colorMix:0});const H=document.createElement("a");H.href=`/product/${N.slug}`,H.className="sr-only",H.setAttribute("aria-label",N.name),H.textContent=N.name,H.addEventListener("click",_=>{typeof T=="function"&&(_.preventDefault(),T(`/product/${N.slug}`))}),I.appendChild(H),D.push(H)}},ie=()=>{q||(q=!0,m.forEach(a=>{var h;const u=new Image;u.crossOrigin="anonymous",u.onload=()=>{if(!Ee)try{const{source:b,aspect:w}=ua(u,We),x=e.createTexture();e.bindTexture(e.TEXTURE_2D,x),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,b),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),O.push(x),a.tex=x,a.hasTex=!0,a.texAspect=w}catch{a.hasTex=!1}},u.src=a.product.rotundaImg||((h=a.product.images)==null?void 0:h[0])||""}))};ee();let ae=1,de=1,ue=16/9;const fe=Math.tan(ea*.5*Math.PI/180),Se=()=>{const a=window.innerWidth<768,u=a?6:Math.min(10,Math.max(8,g.length)),h=c.current.products.length;c.current.distance=a?75:C,h!==u&&(c.current.products=g.slice(0,u),q=!1,O.forEach(P=>e.deleteTexture(P)),O=[],ee(),ye&&ie());const b=i.getBoundingClientRect();ae=Math.max(1,b.width),de=Math.max(1,b.height);const w=a?1.5:aa,x=Math.min(window.devicePixelRatio||1,w);L.width=Math.round(ae*x),L.height=Math.round(de*x),ue=ae/de,e.viewport(0,0,L.width,L.height)};Se();const Le=new ResizeObserver(Se);Le.observe(i);let Z=0,z=0,pe=0,ve=!1,W=!1,he=0,Pe=0,me=0,ge=0,be=0,ke=0;const Me=()=>Math.min(ia,Math.max(0,c.current.distance/100)),we=(a,u)=>{const h=i.getBoundingClientRect(),b=(a-h.left)/Math.max(1,h.width)*2-1,w=1-(u-h.top)/Math.max(1,h.height)*2,x=b*fe*ue,P=w*fe,f=-1,F=c.current.tilt,A=Math.cos(F),N=Math.sin(F),K=x,Te=A*P+N*f,B=-N*P+A*f,Y=Me(),te=K*K+B*B,J=2*Y*B,H=Y*Y-ce*ce,_=Math.max(0,J*J-4*te*H),V=(-J+Math.sqrt(_))/Math.max(1e-6,2*te),ne=V*K,G=Y+V*B,Ne=V*Te,xe=Math.atan2(ne,-G);let Be=null;return V>.05&&Math.cos(xe)>-.2&&(Be=m.find(Re=>Math.abs(se(Re.centerAngle-Z-xe))<=Re.halfSpan&&Math.abs(Ne)<=Re.halfH)||null),{theta:xe,worldY:Ne,hitSlot:Be}},$e=(a,u)=>we(a,u).theta,Fe=()=>{ve=!0},Ie=()=>{ve=!1,Q=-1,i.style.cursor="grab"},De=a=>{if(!(a.button!==0&&a.pointerType==="mouse")){W=!0,$=!1,be=a.clientX,ke=a.clientY,he=$e(a.clientX,a.clientY),me=he,Pe=Z,ge=performance.now(),z=0,i.classList.add("is-dragging");try{i.setPointerCapture(a.pointerId)}catch{}}},He=a=>{if(!W){const{hitSlot:F}=we(a.clientX,a.clientY);Q=F?F.index:-1,i.style.cursor=F?"pointer":"grab";return}if(Math.hypot(a.clientX-be,a.clientY-ke)>6&&($=!0),a.pointerType==="touch"&&!$&&Math.abs(a.clientY-ke)>Math.abs(a.clientX-be)+4){W=!1,i.classList.remove("is-dragging");return}const h=performance.now(),b=$e(a.clientX,a.clientY),w=se(b-he);Z=se(Pe-w);const x=Math.max(sa,h-ge),f=-se(b-me)/(x/1e3);z=Math.max(-Ve,Math.min(Ve,f)),me=b,ge=h},re=a=>{var u,h;if(W){W=!1,i.classList.remove("is-dragging");try{(u=i.hasPointerCapture)!=null&&u.call(i,a.pointerId)&&i.releasePointerCapture(a.pointerId)}catch{}if($)setTimeout(()=>{$=!1},60);else{const{hitSlot:b}=we(a.clientX,a.clientY);if((h=b==null?void 0:b.product)!=null&&h.slug){const w=`/product/${b.product.slug}`;typeof T=="function"?T(w):window.location.href=w}}}},_e=a=>{a.key==="ArrowLeft"?(a.preventDefault(),z+=.15*c.current.cursor.damping):a.key==="ArrowRight"&&(a.preventDefault(),z-=.15*c.current.cursor.damping)},Ue=a=>{$&&(a.preventDefault(),a.stopPropagation())};i.addEventListener("pointerenter",Fe),i.addEventListener("pointerleave",Ie),i.addEventListener("pointerdown",De),i.addEventListener("pointermove",He),i.addEventListener("pointerup",re),i.addEventListener("pointercancel",re),i.addEventListener("keydown",_e),i.addEventListener("click",Ue,!0);let ye=!1,Ae=0,oe=performance.now(),Ee=!1;const Oe=a=>{if(Ee)return;if(Ae=requestAnimationFrame(Oe),!ye){oe=a;return}const u=Math.min(.05,Math.max(.001,(a-oe)/1e3));if(oe=a,pe+=((ve?1:0)-pe)*(1-Math.exp(-8*u)),!W){const P=c.current.speed/50*ta,f=1-pe*(1-c.current.cursor.hover),F=P*f,A=Math.max(.5,c.current.cursor.damping);z*=Math.exp(-A*u),Math.abs(z)<5e-4&&(z=0),Z=se(Z+(F+z)*u)}e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.useProgram(d);const b=Me(),w=c.current.tilt;e.uniform1f(n.uRadius,ce),e.uniform1f(n.uYaw,Z),e.uniform1f(n.uCamZ,b),e.uniform1f(n.uTilt,w),e.uniform1f(n.uAspect,ue),e.uniform1f(n.uTanHalfFov,fe);const x=Math.min(.18,c.current.rounded/100*1.4);e.uniform1f(n.uRounded,x);for(let P=0;P<m.length;P++){const f=m[P],F=!W&&Q===f.index?1:0;f.colorMix+=(F-f.colorMix)*(1-Math.exp(-10*u)),e.uniform1f(n.uHalfH,f.halfH),e.uniform1f(n.uPanelAspect,f.panelAspect),e.uniform1f(n.uHoverColor,f.colorMix),e.uniform3fv(n.uTint,f.tint),f.hasTex&&f.tex?(e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,f.tex),e.uniform1i(n.uTex,0),e.uniform1f(n.uHasTex,1),e.uniform1f(n.uTexAspect,f.texAspect)):(e.uniform1f(n.uHasTex,0),e.uniform1f(n.uTexAspect,f.panelAspect)),e.bindBuffer(e.ARRAY_BUFFER,f.vbo),e.enableVertexAttribArray(r),e.vertexAttribPointer(r,1,e.FLOAT,!1,16,0),e.enableVertexAttribArray(o),e.vertexAttribPointer(o,1,e.FLOAT,!1,16,4),e.enableVertexAttribArray(l),e.vertexAttribPointer(l,2,e.FLOAT,!1,16,8),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,f.ibo),e.drawElements(e.TRIANGLES,f.indexCount,e.UNSIGNED_SHORT,0)}},ze=new IntersectionObserver(a=>{const u=a.some(h=>h.isIntersecting);ye=u,u&&(oe=performance.now(),ie())},{rootMargin:"180px 0px"});return ze.observe(i),Ae=requestAnimationFrame(Oe),()=>{Ee=!0,cancelAnimationFrame(Ae),Le.disconnect(),ze.disconnect(),i.removeEventListener("pointerenter",Fe),i.removeEventListener("pointerleave",Ie),i.removeEventListener("pointerdown",De),i.removeEventListener("pointermove",He),i.removeEventListener("pointerup",re),i.removeEventListener("pointercancel",re),i.removeEventListener("keydown",_e),i.removeEventListener("click",Ue,!0),m.forEach(a=>{a.vbo&&e.deleteBuffer(a.vbo),a.ibo&&e.deleteBuffer(a.ibo)}),O.forEach(a=>e.deleteTexture(a)),d&&e.deleteProgram(d)}}function qe(s){if(!s.length)return"";const g=le(),y=t=>g.wishlist.includes(t),v=(t,c)=>`this.onerror=null;this.src='/images/products/p${t.id.replace("prod-","")}-${c}.webp';`,R=t=>t.stock<=0?'<span class="feat-out-label">Out of Stock</span>':(t.sizes||["ONE SIZE"]).slice(0,5).map(c=>`<button type="button" class="feat-size-btn js-feat-size-add" data-id="${t.id}" data-size="${c}" aria-label="Add ${t.name} size ${c} to cart">${c}</button>`).join(""),k=t=>{const c=y(t.id);return`
      <div class="feat-actions">
        <button type="button" class="card-circle-btn js-wishlist-toggle ${c?"is-active":""}" data-id="${t.id}" aria-label="${c?"Remove from wishlist":"Add to wishlist"}">
          ${p.heart(c)}
        </button>
        <button type="button" class="card-circle-btn js-quick-view" data-slug="${t.slug}" aria-label="Quick view ${t.name}">
          ${p.eye}
        </button>
      </div>`},C=(t,c,U=!1)=>{var i;return`
    <article class="${U?"feat-spotlight-card":"feat-gallery-card"} js-feat-card" data-product-id="${t.id}">
      <div class="feat-media">
        <a href="/product/${t.slug}" class="feat-media-link" aria-label="${t.name}">
          <img class="feat-img-primary" src="${t.images[0]}" alt="${t.name}" loading="lazy" onerror="${v(t,1)}" />
          <img class="feat-img-secondary" src="${t.images[1]||t.images[0]}" alt="${t.name} alternate view" loading="lazy" onerror="${v(t,2)}" />
        </a>
        <span class="feat-index-tag">${c}${U?" / SPOTLIGHT":""}</span>
        ${k(t)}
        <div class="feat-size-bar">
          <span class="feat-size-bar-lbl">Quick Add</span>
          <div class="feat-size-list">${R(t)}</div>
        </div>
      </div>
      <div class="feat-meta">
        ${U?`<div class="feat-meta-top">
                <span class="micro-label muted">${t.brand}</span>
                <span class="micro-label muted">${((i=t.tags)==null?void 0:i[0])||"ARCHIVE"}</span>
              </div>
              <div class="feat-meta-row">
                <a href="/product/${t.slug}" class="feat-title-lg">${t.name}</a>
              </div>
              <p class="feat-desc muted">${t.description||""}</p>
              <a href="/product/${t.slug}" class="feat-explore-link">Discover Piece →</a>`:`<div class="feat-meta-row">
                <a href="/product/${t.slug}" class="feat-title">${t.name}</a>
              </div>`}
      </div>
    </article>`},E=(t,c)=>`
    <article class="feat-wide-card js-feat-card" data-product-id="${t.id}">
      <div class="feat-media feat-wide-media">
        <a href="/product/${t.slug}" class="feat-media-link" aria-label="${t.name}">
          <img class="feat-img-primary" src="${t.images[0]}" alt="${t.name}" loading="lazy" onerror="${v(t,1)}" />
          <img class="feat-img-secondary" src="${t.images[1]||t.images[0]}" alt="${t.name} alternate view" loading="lazy" onerror="${v(t,2)}" />
        </a>
        <span class="feat-index-tag">${c}</span>
      </div>
      <div class="feat-wide-body">
        <div>
          <div class="feat-meta-top">
            <span class="micro-label muted">${c} · ${t.brand}</span>
            ${k(t)}
          </div>
          <a href="/product/${t.slug}" class="feat-title-md">${t.name}</a>
          <p class="feat-desc muted">${t.description||""}</p>
        </div>
        <div class="feat-wide-footer">
          <div class="feat-size-list is-inline">${R(t)}</div>
          <a href="/product/${t.slug}" class="feat-explore-link">View Piece →</a>
        </div>
      </div>
    </article>`,[M,S,T,j]=s;return`
    ${M?C(M,"01",!0):""}
    <div class="feat-side-col">
      ${S?C(S,"02",!1):""}
      ${T?C(T,"03",!1):""}
      ${j?E(j,"04"):""}
    </div>
  `}async function ha(s,g){const y=le(),v=y.products.filter(r=>r.isBestSeller).slice(0,4),R=y.products.filter(r=>r.isNew).slice(0,4),C=["prod-1","prod-2","prod-3","prod-5","prod-6","prod-10","prod-7","prod-4"].map((r,o)=>{const l=y.products.find(n=>n.id===r)||y.products[o];return l?{...l,rotundaImg:`/images/rotunda/r${o+1}.webp`}:null}).filter(Boolean);s.innerHTML=`
    <!-- 1. HERO (FULL-WIDTH VIDEO) -->
    <section class="hero-section" aria-label="FAUNA Hero">
      <div class="hero-video-wrap" id="hero-video-wrap">
        <video
          id="hero-bg-video"
          class="hero-bg-video js-hero-video"
          src="/video/hero-main.mp4"
          autoplay
          loop
          muted
          playsinline
          preload="auto"
          aria-hidden="true"
        ></video>
      </div>

      <div class="hero-loader" id="hero-loader">
        <span class="micro-label">LOADING FAUNA FILM</span>
        <div class="hero-loader-bar"><span></span></div>
      </div>

      <div class="hero-mobile-watermark" aria-hidden="true">FAUNA</div>
      <div class="hero-scroll-indicator" aria-hidden="true">
        <span>SCROLL</span>
        <div class="hero-scroll-line"></div>
      </div>
    </section>

    <!-- 2. SHOP BY CATEGORY (MAIN DISCOVERY BLOCK) -->
    <section class="section" id="shop-by-category">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">Shop By Category</span>
            <h2 class="display-lg">Architectural Wardrobes</h2>
          </div>
          <a href="/shop" class="btn btn-outline">Browse All 26 Pieces →</a>
        </div>

        <div class="bento-grid">
          ${y.categories.map((r,o)=>`
            <a href="/category/${r.slug}" class="bento-card ${o===0?"is-tall":o===4?"is-wide":""}">
              <img src="${r.image}" alt="${r.name}" loading="lazy" />
              <div class="bento-card-content">
                <div>
                  <span class="micro-label" style="color:rgba(255,255,255,0.75);">${r.count} Pieces</span>
                  <div class="bento-title-wrap">
                    <h3 class="bento-title-outline">${r.name}</h3>
                    <span class="bento-title-fill" aria-hidden="true">${r.name}</span>
                  </div>
                  <p style="font-size:12px;color:rgba(255,255,255,0.78);margin-top:4px;">${r.tagline}</p>
                </div>
                <span class="bento-arrow" aria-hidden="true">→</span>
              </div>
            </a>
          `).join("")}
        </div>
      </div>
    </section>

    <!-- 3. FEATURED PRODUCTS (LIMITED — 4 CARDS ONLY) -->
    <section class="section section-offwhite">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">Curated Highlights</span>
            <h2 class="display-lg">Featured Pieces</h2>
          </div>
          <div class="tabs-bar" id="featured-tabs">
            <button type="button" class="tab-pill is-active" data-tab="bestsellers">Best Sellers</button>
            <button type="button" class="tab-pill" data-tab="new">New Arrivals</button>
          </div>
        </div>

        <div class="featured-editorial-grid" id="featured-grid">
          ${qe(v)}
        </div>

        <div style="margin-top:32px;text-align:center;">
          <a href="/best-sellers" id="featured-view-all" class="btn btn-black">View All Best Sellers →</a>
        </div>
      </div>
    </section>

    <!-- 4. ROTUNDA PRODUCT CAROUSEL (WEBGL 1 CURVED RING) -->
    <section class="rotunda-section" aria-label="Editor's Picks Rotunda">
      <div class="container">
        <div class="rotunda-header">
          <div>
            <span class="micro-label" style="color:var(--mid-grey);display:block;margin-bottom:6px;">EDITOR'S PICKS</span>
            <h2 class="display-xl" style="color:var(--black);">THE EDIT</h2>
            <p class="rotunda-drag-hint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                <path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10V6a2 2 0 0 0-4 0v9l-1.5-1.5a2 2 0 0 0-2.8 2.8l4.7 4.7A4 4 0 0 0 9.2 22H16a5 5 0 0 0 5-5v-4a2 2 0 0 0-3-1.7z"/>
              </svg>
              <span>Drag to explore</span>
            </p>
          </div>
          <a href="/shop" class="btn btn-outline">Explore All Pieces →</a>
        </div>
      </div>
      <div class="rotunda-mount" id="rotunda-mount"></div>
    </section>

    <!-- 5. STACKED EDITORIAL DECK (SOLID OPAQUE 4-CARD STACK) -->
    <section class="section fauna-deck-section" id="fauna-deck-section" aria-label="The FAUNA House System">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="micro-label muted">The House System</span>
            <h2 class="display-lg">Built for Every <span class="editorial-italic">Wardrobe</span></h2>
          </div>
          <a href="/about" class="btn btn-outline">Explore House Story →</a>
        </div>

        <div class="fauna-deck" id="fauna-deck">
          <!-- CARD 1/4 -->
          <article class="fauna-deck-card is-card-1" data-stack-index="0" style="--stack-i:0;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="0" aria-label="Jump to card 1 of 4: Architectural tailoring">
              <span class="deck-counter-pill">1/4</span>
              <span class="deck-tab-title">Architectural tailoring &amp; monochrome silhouettes</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${p.faunaMark}</span>
                <h3 class="deck-title">Architectural tailoring &amp; silhouettes</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/lookbook-1.webp" alt="FAUNA structured wool tailoring" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">FW26 Drop</span>
                    <a href="/category/tailoring" class="deck-link-row">
                      <span>Shop Tailoring</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">PATTERN ARCHITECTURE</div>
                  <h4 class="deck-info-title">Precision-Cut Monochrome Blocks</h4>
                  <p class="deck-info-copy">Sharp shoulder lines, structured double-faced wool, and effortless drape engineered for repeat wear across seasons.</p>
                  <div class="deck-link-stack">
                    <a href="/category/outerwear" class="deck-link-row">
                      <span>Structured Outerwear</span>
                      ${p.arrowRight}
                    </a>
                    <a href="/size-guide" class="deck-link-row">
                      <span>View Fit &amp; Size Guide</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/lookbook-6.webp" alt="FAUNA monochrome capsule coat" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Capsule</span>
                    <a href="/collections" class="deck-link-row">
                      <span>Explore Collections</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- CARD 2/4 -->
          <article class="fauna-deck-card is-card-2" data-stack-index="1" style="--stack-i:1;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="1" aria-label="Jump to card 2 of 4: Unified domestic shipping and COD">
              <span class="deck-counter-pill">2/4</span>
              <span class="deck-tab-title">Unified domestic shipping &amp; OTP-verified COD</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${p.truck}</span>
                <h3 class="deck-title">Unified shipping &amp; verified COD</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">CASH ON DELIVERY</div>
                  <h4 class="deck-info-title">OTP-Verified Doorstep Pay</h4>
                  <p class="deck-info-copy">Verify serviceability upfront and place secure Cash on Delivery orders between ₹299 and ₹5,000 across India.</p>
                  <div class="deck-flow-steps" aria-label="Order steps">
                    <span class="deck-step-pill">Check Pincode</span>
                    <span class="deck-step-pill">OTP Confirm</span>
                    <span class="deck-step-pill is-solid">Fast Dispatch</span>
                  </div>
                  <div class="deck-link-stack">
                    <button type="button" class="deck-link-row js-deck-pincode">
                      <span>Check Your COD Pincode</span>
                      ${p.arrowRight}
                    </button>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">DISPATCH TIMELINE</div>
                  <h4 class="deck-info-title">Tracked Pan-India Express</h4>
                  <div class="deck-stat-list">
                    <div class="deck-stat-row">
                      <span>Metro Cities</span>
                      <strong>2–3 Days</strong>
                    </div>
                    <div class="deck-stat-row">
                      <span>Pan-India Standard</span>
                      <strong>3–5 Days</strong>
                    </div>
                    <div class="deck-stat-row">
                      <span>Free Shipping</span>
                      <strong>Above ₹2,500</strong>
                    </div>
                  </div>
                  <div class="deck-link-stack">
                    <a href="/track-order" class="deck-link-row">
                      <span>Track Your Order</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/lookbook-2.webp" alt="FAUNA express garment preparation" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Save ₹40 Prepaid</span>
                    <a href="/cod-policy" class="deck-link-row">
                      <span>Read COD Policy</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- CARD 3/4 -->
          <article class="fauna-deck-card is-card-3 is-dark" data-stack-index="2" style="--stack-i:2;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="2" aria-label="Jump to card 3 of 4: Atelier craft and materials">
              <span class="deck-counter-pill">3/4</span>
              <span class="deck-tab-title">Atelier craft, textiles &amp; archive gallery</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${p.shield}</span>
                <h3 class="deck-title">Atelier craft &amp; provenance</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/brand-story-craft.jpg" alt="Founder hand-pinning FAUNA label" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Hand-Finished</span>
                    <a href="/gallery" class="deck-link-row">
                      <span>Open Atelier Gallery</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">TEXTILE PROVENANCE</div>
                  <h4 class="deck-info-title">Built From Enduring Mills</h4>
                  <p class="deck-info-copy">Small-batch production using double-faced wool, fine Italian merino, and full-grain box calfskin finished in-house.</p>
                  <div class="deck-link-stack">
                    <a href="/materials" class="deck-link-row">
                      <span>Materials &amp; Craftsmanship</span>
                      ${p.arrowRight}
                    </a>
                    <a href="/sustainability" class="deck-link-row">
                      <span>Sustainability Pledge</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-media">
                  <div class="deck-media-frame">
                    <img src="/images/editorial/brand-story.webp" alt="FAUNA atelier silhouette trial" loading="lazy" />
                  </div>
                  <div class="deck-subcard-foot">
                    <span class="deck-mini-tag">Studio Trials</span>
                    <a href="/lookbook" class="deck-link-row">
                      <span>View FW26 Lookbook</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <!-- CARD 4/4 -->
          <article class="fauna-deck-card is-card-4 is-dark" data-stack-index="3" style="--stack-i:3;">
            <button type="button" class="fauna-deck-tab js-deck-tab" data-stack-index="3" aria-label="Jump to card 4 of 4: Private client care and benefits">
              <span class="deck-counter-pill">4/4</span>
              <span class="deck-tab-title">Client care, returns &amp; private access</span>
            </button>
            <div class="fauna-deck-body">
              <div class="fauna-deck-heading">
                <span class="deck-icon-box" aria-hidden="true">${p.cash}</span>
                <h3 class="deck-title">Client care &amp; private access</h3>
              </div>
              <div class="deck-subgrid">
                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">SEAMLESS EXCHANGES</div>
                  <h4 class="deck-info-title">Hassle-Free 7-Day Returns</h4>
                  <div class="deck-stat-list">
                    <div class="deck-stat-row">
                      <span>Doorstep Pickup</span>
                      <strong>Included</strong>
                    </div>
                    <div class="deck-stat-row">
                      <span>COD / UPI Refund</span>
                      <strong>48 Hours</strong>
                    </div>
                  </div>
                  <div class="deck-flow-steps">
                    <span class="deck-step-pill is-solid">Code: FAUNA10</span>
                    <span class="deck-step-pill">10% Off First</span>
                  </div>
                  <div class="deck-link-stack">
                    <a href="/returns-policy" class="deck-link-row">
                      <span>Returns &amp; Refunds Policy</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info deck-subcard-gauge">
                  <div class="deck-info-eyebrow">CLIENT PRIVILEGE SCORE</div>
                  <div class="deck-gauge-wrap" aria-hidden="true">
                    <svg class="deck-gauge-svg" viewBox="0 0 220 120" fill="none">
                      <path d="M24 106 A86 86 0 0 1 196 106" stroke="#E5E5E5" stroke-width="18" stroke-linecap="butt" />
                      <path d="M24 106 A86 86 0 0 1 164 38" stroke="#1C1C1C" stroke-width="18" stroke-linecap="butt" />
                      <line x1="110" y1="106" x2="156" y2="52" stroke="#000000" stroke-width="4" stroke-linecap="round" />
                      <circle cx="110" cy="106" r="14" fill="#000000" />
                      <text x="110" y="109" text-anchor="middle" fill="#FFFFFF" font-size="7" font-weight="700" letter-spacing="0.08em">VIP</text>
                    </svg>
                  </div>
                  <div class="deck-link-stack">
                    <a href="/account" class="deck-link-row">
                      <span>View Your Account &amp; Orders</span>
                      ${p.arrowRight}
                    </a>
                    <a href="/sale" class="deck-link-row">
                      <span>Browse Archive Sale</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>

                <div class="deck-subcard deck-subcard-info">
                  <div class="deck-info-eyebrow">ATELIER CONCIERGE</div>
                  <h4 class="deck-info-title">Mumbai &amp; Delhi Flagships</h4>
                  <p class="deck-info-copy">Book a private styling appointment, confirm garment measurements, or speak directly with our client care desk.</p>
                  <div class="deck-link-stack">
                    <a href="/stores" class="deck-link-row">
                      <span>Store Locator</span>
                      ${p.arrowRight}
                    </a>
                    <a href="/contact" class="deck-link-row">
                      <span>Contact Concierge</span>
                      ${p.arrowRight}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;const E=s.querySelector("#featured-grid"),M=s.querySelector("#featured-view-all"),S=()=>{if(!E)return;E.querySelectorAll(".js-wishlist-toggle").forEach(l=>{l.addEventListener("click",n=>{n.preventDefault(),n.stopPropagation(),Ze(l.dataset.id);const m=le().wishlist.includes(l.dataset.id);l.classList.toggle("is-active",m),l.innerHTML=p.heart(m),Ke(l)})}),E.querySelectorAll(".js-quick-view").forEach(l=>{l.addEventListener("click",n=>{n.preventDefault(),n.stopPropagation(),Je(l.dataset.slug)})}),E.querySelectorAll(".js-feat-size-add").forEach(l=>{l.addEventListener("click",n=>{n.preventDefault(),n.stopPropagation();const m=le().products.find(D=>D.id===l.dataset.id);m&&m.stock>0&&Qe(m,{size:l.dataset.size})})});const r=Array.from(E.querySelectorAll(".js-feat-card")),o=window.matchMedia("(prefers-reduced-motion: reduce)").matches;r.length&&(X.set(r,{opacity:0,y:o?0:28}),Ye.batch(r,{start:"top 90%",once:!0,onEnter:l=>{X.to(l,{opacity:1,y:0,stagger:.08,duration:o?.25:.65,ease:"power3.out",clearProps:"transform,opacity"})}}))};S(),s.querySelectorAll("#featured-tabs .tab-pill").forEach(r=>{r.addEventListener("click",()=>{s.querySelectorAll("#featured-tabs .tab-pill").forEach(n=>n.classList.remove("is-active")),r.classList.add("is-active");const o=r.dataset.tab==="new",l=o?R:v;E.innerHTML=qe(l),M&&(M.href=o?"/new-arrivals":"/best-sellers",M.textContent=o?"View All New Arrivals →":"View All Best Sellers →"),S(),Ye.refresh()})});const T=X.matchMedia(),j=X.context(()=>{T.add({desktop:"(min-width: 901px) and (prefers-reduced-motion: no-preference)",mobile:"(max-width: 900px) and (prefers-reduced-motion: no-preference)",reduced:"(prefers-reduced-motion: reduce)"},r=>{const{reduced:o}=r.conditions;o||X.fromTo(".hero-scroll-line",{scaleY:.45,autoAlpha:.4},{scaleY:1,autoAlpha:1,duration:.95,repeat:-1,yoyo:!0,ease:"sine.inOut"});const l=s.querySelectorAll(".bento-card");l.length&&(X.from(l,{opacity:0,y:o?0:70,stagger:.12,duration:o?.3:.85,ease:"power3.out",scrollTrigger:{trigger:".bento-grid",start:"top 85%",once:!0}}),!o&&window.matchMedia("(hover: hover)").matches&&l.forEach(n=>{const m=n.querySelector("img"),D=n.querySelector(".bento-card-content"),O=n.querySelector(".bento-title-fill"),q=n.querySelector(".bento-arrow");X.set(D,{y:6});const $=X.timeline({paused:!0});$.to(m,{filter:"grayscale(0%) contrast(1.1)",scale:1.06,duration:.6,ease:"power2.out"},0).to(D,{y:0,duration:.4,ease:"power3.out"},0).to(O,{clipPath:"inset(0 0% 0 0)",duration:.45,ease:"power2.out"},0).to(q,{backgroundColor:"#FFFFFF",color:"#000000",rotation:-35,duration:.3,ease:"power2.out"},0),n.addEventListener("mouseenter",()=>$.play()),n.addEventListener("mouseleave",()=>$.reverse())}))})},s),t=Array.from(s.querySelectorAll(".js-hero-video")),c=s.querySelector("#hero-loader"),U=window.matchMedia("(prefers-reduced-motion: reduce)").matches,i=()=>c==null?void 0:c.classList.add("is-hidden");let L=null;if(t.length)if(U)t.forEach(r=>r.pause()),i();else{const r=o=>o.readyState>=2?Promise.resolve():new Promise(l=>{o.addEventListener("canplay",l,{once:!0}),o.addEventListener("loadeddata",l,{once:!0}),o.addEventListener("error",l,{once:!0})});Promise.race([Promise.all(t.map(r)),new Promise(o=>setTimeout(o,900))]).then(i),t.forEach(o=>{o.loop=!0,o.muted=!0,o.playsInline=!0,o.play().catch(()=>{})}),L=()=>{t.forEach(o=>{document.hidden?o.pause():o.play().catch(()=>{})})},document.addEventListener("visibilitychange",L)}else i();s.querySelectorAll(".js-deck-pincode").forEach(r=>{r.addEventListener("click",()=>je())});const I=s.querySelector("#fauna-deck"),e=I?Array.from(I.querySelectorAll(".fauna-deck-card")):[];e.forEach((r,o)=>{const l=r.querySelector(".js-deck-tab");l==null||l.addEventListener("click",()=>{const n=I.getBoundingClientRect().top+window.scrollY,m=getComputedStyle(I),D=parseFloat(m.getPropertyValue("--deck-tab-h"))||46,O=parseFloat(m.getPropertyValue("--deck-gap"))||28,q=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height"))||76,$=e.slice(0,o).reduce((ie,ae)=>ie+ae.offsetHeight+O,0),Q=q+18+o*D,ee=Math.max(0,n+$-Q);window.__lenis?window.__lenis.scrollTo(ee,{duration:.75}):window.scrollTo({top:ee,behavior:"smooth"})})});const d=fa({container:s.querySelector("#rotunda-mount"),products:C,gap:.02,rounded:3,distance:85,tilt:-.02,speed:50,cursor:{damping:3.4,hover:.25},onNavigate:r=>g.navigate(r)});return()=>{j.revert(),T.revert(),L&&document.removeEventListener("visibilitychange",L),t.forEach(r=>r.pause()),d==null||d()}}export{ha as render};

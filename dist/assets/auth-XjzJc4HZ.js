import{g as r,s as u,u as n,e as g}from"./index-0qsuGgK5.js";import"./gsap-Cv7Rbbxj.js";async function h(t,a){var p,c,m,f;const l=a.path==="/signup"?"signup":a.path==="/otp"?"otp":a.path==="/forgot-password"?"forgot":"login";t.innerHTML=`
    <div class="page-top-pad section">
      <div class="container" style="max-width:480px;">
        <div class="card-box" style="padding:36px;">
          <span class="micro-label muted">FAUNA MEMBER</span>
          <h1 class="display-md" style="margin:8px 0 18px;">
            ${l==="signup"?"Create Account":l==="otp"?"OTP Verification":l==="forgot"?"Reset Password":"Sign In"}
          </h1>

          ${l==="login"?`<form id="auth-login-form">
                  <div class="field"><label>Email</label><input class="input" type="email" name="email" value="aarav@fauna.in" required /></div>
                  <div class="field"><label>Password</label><input class="input" type="password" name="password" value="fauna2026" required /></div>
                  <button type="submit" class="btn btn-black" style="width:100%;">Sign In</button>
                  <div style="display:flex;justify-content:space-between;margin-top:14px;font-size:12px;">
                    <a href="/otp" style="text-decoration:underline;">Sign in with Phone OTP</a>
                    <a href="/forgot-password" style="text-decoration:underline;">Forgot Password?</a>
                  </div>
                  <div style="margin-top:16px;font-size:13px;text-align:center;">
                    New patron? <a href="/signup" style="text-decoration:underline;font-weight:600;">Create an account</a>
                  </div>
                </form>`:l==="signup"?`<form id="auth-signup-form">
                  <div class="field"><label>Full Name</label><input class="input" name="name" required /></div>
                  <div class="field"><label>Email</label><input class="input" type="email" name="email" required /></div>
                  <div class="field"><label>10-Digit Mobile</label><input class="input" name="phone" maxlength="10" pattern="\\d{10}" required /></div>
                  <div class="field"><label>Password</label><input class="input" type="password" minlength="6" required /></div>
                  <button type="submit" class="btn btn-black" style="width:100%;">Create Account</button>
                  <div style="margin-top:14px;text-align:center;font-size:13px;">Already a member? <a href="/login" style="text-decoration:underline;">Sign In</a></div>
                </form>`:l==="otp"?`<form id="auth-otp-form">
                  <div class="field"><label>10-Digit Mobile</label><input class="input" id="otp-phone" maxlength="10" value="9876543210" required /></div>
                  <div class="field" id="otp-code-wrap" hidden><label>4-Digit OTP</label><input class="input" id="otp-code" maxlength="4" /></div>
                  <button type="submit" class="btn btn-black" id="otp-btn" style="width:100%;">Send OTP</button>
                </form>`:`<form id="auth-forgot-form">
                  <div class="field"><label>Registered Email</label><input class="input" type="email" required /></div>
                  <button type="submit" class="btn btn-black" style="width:100%;">Send Reset Instructions</button>
                </form>`}
        </div>
      </div>
    </div>
  `,(p=t.querySelector("#auth-login-form"))==null||p.addEventListener("submit",i=>{i.preventDefault();const s=new FormData(i.target).get("email").trim(),e=r().users.find(d=>d.email===s)||r().users[0];u({user:e}),n(`Welcome back, ${e.name}`,"success"),a.navigate("/account")}),(c=t.querySelector("#auth-signup-form"))==null||c.addEventListener("submit",i=>{i.preventDefault();const s=new FormData(i.target),e={id:`usr-${Date.now()}`,name:s.get("name").trim(),email:s.get("email").trim(),phone:s.get("phone").trim(),refusals:0,ordersCount:0,addresses:[],savedUpi:""};u({user:e,users:[e,...r().users]}),n("Atelier account created!","success"),a.navigate("/account")});let o=null;(m=t.querySelector("#auth-otp-form"))==null||m.addEventListener("submit",async i=>{i.preventDefault();const s=t.querySelector("#otp-phone").value.trim();if(o){if(t.querySelector("#otp-code").value.trim()!==o)return n("Invalid OTP.","error");const e=r().users.find(d=>d.phone===s)||{...r().users[0],phone:s};u({user:e}),n("OTP Verified. Signed in!","success"),a.navigate("/account")}else{const e=await g.sendOtp(s);if(!e.ok)return n(e.message,"error");o=e.otp,n(e.message,"success",6e3),t.querySelector("#otp-code-wrap").hidden=!1,t.querySelector("#otp-btn").textContent="Verify OTP & Sign In"}}),(f=t.querySelector("#auth-forgot-form"))==null||f.addEventListener("submit",i=>{i.preventDefault(),g.pushNotification("Password Reset Sent","Check your in-site inbox for your reset link.","INFO"),n("Reset instructions sent to your inbox.","success"),a.navigate("/login")})}export{h as render};

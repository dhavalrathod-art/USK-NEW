// Captures the KSY (Version 2) STUDENT flow of the portal as high-resolution screenshots + highlight boxes.
// Run:  node documents/ksy/user-manual/capture.js   (needs the portal on http://localhost:5174 and Microsoft Edge)
const { spawn } = require("child_process"), fs = require("fs"), path = require("path"), os = require("os");
const OUT = path.join(__dirname, "shots"), W = 1120, SCALE = 2, PORT = 9333;
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", URL = "http://localhost:5174/index.html?v=man";
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), "edge-"));
  const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=" + PORT, "--user-data-dir=" + prof, "--hide-scrollbars", "--force-color-profile=srgb", "about:blank"], { stdio: "ignore" });
  let tgt; for (let i = 0; i < 40; i++) { try { tgt = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json(); break; } catch (e) { await sleep(300); } }
  const ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async js => { const r = await send("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(js.slice(0, 80) + " -> " + JSON.stringify(r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description)); return r.result.result.value; };
  await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride", { width: W, height: 900, deviceScaleFactor: SCALE, mobile: false });
  await send("Page.navigate", { url: URL }); await sleep(2500);
  await ev(`document.querySelector('form button[type=submit]').click(); new Promise(r=>setTimeout(r,2800))`);
  await ev(`(()=>{const s=document.createElement('style');s.textContent='.k2-ver-badge,#k2Reset,#roleSel,.h-role,.h-ai,#toast,.db-appfab{display:none!important} *{animation:none!important;transition:none!important}';document.head.appendChild(s)})()`);
  const meta = {};
  const shot = async (name, sels = [], opt = {}) => {
    const VW = opt.width || W; if (VW !== W) await send("Emulation.setDeviceMetricsOverride", { width: VW, height: 900, deviceScaleFactor: SCALE, mobile: false });
    await sleep(500);
    await ev(`(()=>{const t=["452819367781","45XXXX7781","a•••••l@gmail.com","98XXXX3210","9876543210"];document.querySelectorAll("input").forEach(i=>{if(t.some(x=>i.value.includes(x)))i.style.filter="blur(4px)"});const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode()){const n=w.currentNode;if(t.some(x=>n.nodeValue.includes(x))&&!(n.parentElement.dataset||{}).blur)ns.push(n)}ns.forEach(n=>{const s=document.createElement("span");s.dataset.blur=1;s.style.filter="blur(4px)";s.style.display="inline-block";n.parentNode.insertBefore(s,n);s.appendChild(n)})})()`);   // sensitive data (APAAR, email, mobile) blurred in the screenshots
    const boxes = await ev(`(()=>{const out=[];${JSON.stringify(sels)}.forEach((s,i)=>{const e=document.querySelector(s);if(!e){out.push(null);return}const r=e.getBoundingClientRect();out.push({x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height})});return out})()`);
    const sel = opt.until || "main.content:not([hidden])", pad = opt.until ? 28 : 24;
    const H = await ev(`Math.ceil(document.querySelector(${JSON.stringify(sel)}).closest("section,main").getBoundingClientRect().bottom + scrollY + ${pad})`), h = Math.min(H, opt.maxH || 3000), y0 = opt.y0 || 0;
    const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: y0, width: VW, height: h - y0, scale: 1 } });
    if (VW !== W) await send("Emulation.setDeviceMetricsOverride", { width: W, height: 900, deviceScaleFactor: SCALE, mobile: false });
    fs.writeFileSync(path.join(OUT, name + ".png"), Buffer.from(r.result.data, "base64"));
    meta[name] = { w: VW, h: h - y0, y0, boxes: boxes.map((b, i) => b && { n: i + 1, x: b.x, y: b.y - y0, w: b.w, h: b.h }).filter(Boolean) };
    console.log(name, VW + "x" + (h - y0), boxes.filter(Boolean).length + "/" + sels.length);
  };
  const go = async (js, ms = 700) => { await ev(js); await sleep(ms); };
  // 1 Home
  await go(`location.hash='dashboard'`, 900);
  await shot("home", ["#dbKsyCard"], { until: "#dbKsyCard" });
  // 2 KSY landing
  await go(`document.getElementById('dbKsyCard').click()`, 900);
  await shot("landing", ["#view-ksy2 a[href='#ksy2-my']", "#k2Apply", ".k2-two > div:nth-child(1)", ".k2-two > div:nth-child(2)"]);
  // 3 registration
  await go(`document.getElementById('k2Apply').click()`, 900);
  await go(`K2F.caste='SEBC'; k2FormRender()`);
  await shot("reg1", ["#k2StepsCard", ".sf-grid > .ui-field:nth-child(1)", "[data-field='caste']", "#k2Foot"]);
  await go(`document.getElementById('k2Next').click()`, 800);
  await go(`K2F.enrolYear='2023-2024'; k2FormRender()`);
  await shot("reg2", [".ksy-half", "[data-field='enrolYear']", "#k2Foot"]);
  await go(`document.getElementById('k2Next').click()`, 800);
  await go(`K2F.aadhaar='123412344321'; K2F.aadConsent=true; k2FormRender()`);
  await shot("reg3a", [".k2-aadg .ui-input-wrap", ".k2-consent", "#k2AadVerify"]);
  await go(`document.getElementById('k2AadVerify').click()`, 1800);
  await shot("reg3b", [".k2-aadg", ".k2-consent", "#k2Foot"]);
  await go(`document.getElementById('k2Next').click()`, 800);
  await go(`K2F.decl=true; k2FormRender()`);
  await shot("reg4", ["#k2Body > .card:nth-child(1)", "#k2Body > .card:last-child", "#k2Foot"]);
  await go(`document.getElementById('k2Next').click()`, 900);
  await shot("reg5", [".ma-id", "#k2Done .ui-btn-primary", "#k2DlDone"]);
  // 4 My Application (Registered)
  await go(`location.hash='ksy2-my'`, 900);
  await shot("my1", ["#k2MyBody td:nth-child(6)", "[data-k2-post]", "[data-k2-my]"], { width: 1366 });
  // 5 post-registration
  await go(`document.querySelector('[data-k2-post]').click()`, 900);
  await go(`Object.assign(K2F,{company:'Nexora Softech',sector:'Information Technology',from:'01/05/2026',to:'30/06/2026',manager:'Rakesh Shah',phone:'9876543210'}); k2FormRender()`);
  await shot("post1", ["#k2StepsCard", "[data-field='k2Company']", "[data-field='sector']", "[data-field='k2From']", "#k2Days", "#k2Manager"]);
  await go(`document.getElementById('k2Next').click()`, 800);
  await shot("post2a", ["[data-k2-drop='cert']", "[data-k2-drop='report']"]);
  await go(`K2F.cert={name:'Internship_Certificate.pdf',size:524288}; K2F.report={name:'Internship_Report.pdf',size:1887436}; k2FormRender()`);
  await shot("post2b", [".sf-doc:nth-of-type(1)", ".sf-doc:nth-of-type(2)", "#k2Foot"]);
  await go(`document.getElementById('k2Next').click()`, 800);
  await go(`K2F.decl=true; k2FormRender()`);
  await shot("post3", ["#k2Body > .card:nth-child(1)", "#k2Body > .card:last-child", "#k2Foot"]);
  await go(`document.getElementById('k2Next').click()`, 900);
  await shot("post4", [".ma-id", "#k2Done .ui-btn-primary"]);
  // 6 status
  await go(`location.hash='ksy2-my'`, 900);
  await shot("status1", ["#k2MyBody td:nth-child(6)", "[data-k2-my]", "[data-k2-dl]"], { width: 1366 });
  // 7 View application (Application Tracking is hidden for now)
  await go(`k2OpenReview('student', k2Mine()[0].id)`, 900);
  await shot("view1", ["#k2rSub .ui-badge", "#k2rDl", "#k2rBody > .card:nth-child(1)", "#k2rBody > .card:nth-child(4)"], { maxH: 1300 });
  fs.writeFileSync(path.join(OUT, "shots.json"), JSON.stringify(meta, null, 1));
  ws.close(); edge.kill(); await sleep(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
  process.exit(0);
})().catch(e => { console.error("FAILED", e); process.exit(1); });

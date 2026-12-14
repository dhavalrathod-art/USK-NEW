// Builds the KSY Student User Manual (A4) from shots/*.png + shots/shots.json, then prints it to PDF with Microsoft Edge.
// Run:  node documents/ksy/user-manual/build.js      (run capture.js first when the portal screens change)
const fs = require("fs"), path = require("path"), os = require("os"), { spawn } = require("child_process");
const DIR = __dirname, ROOT = path.join(DIR, "..", "..", ".."), META = JSON.parse(fs.readFileSync(path.join(DIR, "shots", "shots.json"), "utf8"));
const OUT_HTML = path.join(DIR, "manual.html"), OUT_PDF = path.join(DIR, "..", "KSY-Student-User-Manual-v2.pdf");
const C = { navy: "#233D5B", gold: "#D1A76C", white: "#FFFFFF", black: "#000000", grey: "#4B4B4B" };
const TAG = ["#0900FF", "#FF2200", "#BA008C", "#BA1F00"];
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const icon = n => fs.readFileSync(["filled", "line", "outline"].map(d => path.join(ROOT, "icons", d, n + ".svg")).find(p => fs.existsSync(p)), "utf8").replace(/<\?xml[^>]*>/, "").replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"');
const two = n => String(n).padStart(2, "0");
const CW = 180;                                            // content width in mm

// A screenshot with numbered dashed boxes. pick = [[boxNumberInShot, labelNumber], ...]
function shot(name, pick, maxH = 120) {
  const m = META[name]; if (!m) throw new Error("no shot " + name);
  if (name !== "home") maxH *= 1.15;                       // the Understanding bar is only on the Home page, so the other screenshots can be bigger
  const wmm = Math.min(CW - 8, maxH * m.w / m.h);
  const P = 6;                                             // px padding around a box
  const placed = [];
  const boxes = pick.map(([bn, ln]) => {
    const b = m.boxes.find(x => x.n === bn); if (!b) throw new Error(name + " box " + bn);
    const x = Math.max(0, b.x - P), y = Math.max(0, b.y - P), w = Math.min(m.w - x, b.w + 2 * P), h = Math.min(m.h - y, b.h + 2 * P), col = TAG[(ln - 1) % 4];
    const right = x + w > m.w * 0.93, top = !right && x < 45;    // tag beside the box (left, or right at the far right); above it when there is no room on the left
    const tx = right ? x + w : x, below = placed.some(p => Math.abs(p.x - tx) < 70 && Math.abs(p.y - y) < 40); placed.push({ x: tx, y: below ? y + h : y });
    return `<div class="hl" style="left:${x / m.w * 100}%;top:${y / m.h * 100}%;width:${w / m.w * 100}%;height:${h / m.h * 100}%;--c:${col}"><span class="hl-n${right ? " is-r" : top ? " is-t" : ""}${below ? " is-b" : ""}">${two(ln)}</span></div>`;
  }).join("");
  return `<div class="shot-wrap"><div class="shot" style="width:${wmm}mm"><img src="shots/${name}.png" alt="">${boxes}</div></div>`;
}
const items = list => `<div class="items">${list.map(([n, t, d]) => `<div class="item"><span class="num">${two(n)}</span><div><h4>${esc(t)}</h4><p>${d}</p></div></div>`).join("")}</div>`;
const understand = (t = "Understanding The Numbered Sections", d = "The numbered highlights on the screen match the descriptions below, so you can easily find each part of the screen.") => `<div class="bar"><h5>${esc(t)}</h5><p>${esc(d)}</p></div>`;
const note = (t, d, kind = "") => `<div class="note ${kind}"><span class="note-ic">${icon(kind === "warn" ? "warning" : "info")}</span><div><b>${esc(t)}</b><p>${d}</p></div></div>`;
let pageNo = 0;
const page = (ic, title, intro, body, step) => { pageNo++; return `<section class="page"><div class="in">
  <div class="ph"><span class="ph-ic">${icon(ic)}</span><h2>${esc(title)}</h2>${step ? `<span class="ph-step">${esc(step)}</span>` : ""}</div>
  ${intro ? `<p class="intro">${intro}</p>` : ""}${body}
  <div class="pf"><span>Kaushalya Sahay Yojana · Student User Manual</span><span>${two(pageNo)}</span></div></div></section>`; };

const pages = [];
// ---------- cover ----------
pages.push(`<section class="page cover"><div class="in">
  <div class="cv-top"><span class="cv-logo"><img src="../../../img/logo/header-logo-1.png" alt=""></span><div><b>Education Department</b><span>Higher Education Department – Gujarat</span></div></div>
  <div class="cv-helps"><div class="cv-help"><span class="cv-help-ic">${icon("phone")}</span><div><small>Student Helpline</small><b>079 2320 3313</b></div></div><div class="cv-help"><span class="cv-help-ic">${icon("mail")}</span><div><small>Email Support</small><b class="is-mail">support-usk@gujgov.edu.in</b></div></div></div>
  <div class="cv-mid">
    <span class="cv-kick">Student User Manual</span>
    <h1>Kaushalya Sahay Yojana <em>(KSY)</em></h1>
    <p>Learn how to register for the scheme, add your internship details and track the status of your application on the Education Department Student Portal.</p>
    <div class="cv-chips">
      <div><span>${icon("user")}</span><b>Register</b><small>4 simple steps</small></div>
      <div><span>${icon("briefcase")}</span><b>Add Internship</b><small>Details & documents</small></div>
      <div><span>${icon("view")}</span><b>View Status</b><small>Status &amp; details</small></div>
    </div>
  </div>
  <div class="cv-amt"><small>You get</small><b>Rs. 2,000</b><span>one-time assistance, paid by DBT to your Aadhaar-linked bank account</span></div>
  <div class="cv-foot">Education Department · Government of Gujarat</div></div></section>`);
pageNo++;
// ---------- contents ----------
const TOC = [["About Kaushalya Sahay Yojana", 3], ["Open the Scheme from the Home Page", 4], ["Kaushalya Sahay Yojana Page", 5], ["Registration – Step 1: Basic Details", 6], ["Registration – Step 2: Academic Details", 7], ["Registration – Step 3: Aadhaar Verification", 8], ["Registration – Step 4: Declaration and Submit", 10], ["Registered Successfully", 11], ["My Application", 12], ["Internship Details – Step 1: Internship Details", 13], ["Internship Details – Step 2: Upload Documents", 14], ["Internship Details – Step 3: Declaration and Submit", 15], ["Application Submitted", 16], ["Application Status", 17], ["View Your Application", 18]];
pageNo++;
pages.push(`<section class="page"><div class="in">
  <div class="toc-h"><span>Table Of</span><b>Contents</b></div>
  <ol class="toc">${TOC.map(([t, p], i) => `<li><span class="toc-n">${two(i + 1)}</span><span class="toc-t">${esc(t)}</span><i></i><span class="toc-p">${two(p)}</span></li>`).join("")}</ol>
  <div class="pf"><span>Kaushalya Sahay Yojana · Student User Manual</span><span>02</span></div></div></section>`);
// ---------- 3 about ----------
pages.push(page("info", "About Kaushalya Sahay Yojana", "Kaushalya Sahay Yojana (KSY) is a scheme of the Higher Education Department, Gujarat. It gives a one-time financial assistance to Under Graduate students who complete an internship of at least 20 days.",
  `<div class="about">
    <div class="ab-amt"><span>${icon("rupee")}</span><div><small>Benefit</small><b>Rs. 2,000 per student</b><p>Paid by DBT (Direct Benefit Transfer) to the bank account linked with your Aadhaar, after your application is approved.</p></div></div>
    <h3 class="sub">Who Can Apply?</h3>
    <ul class="ticks"><li>You study in a Government college or a Grant-in-Aid college.</li><li>You are an Under Graduate student of the Arts, Commerce or Science stream, in Semester VI (semester based programme) or in Year 3 (year based programme).</li><li>You have completed an internship of at least 20 days, related to your subject.</li></ul>
    <h3 class="sub">What You Need Before You Begin</h3>
    <div class="need">
      <div><span class="num">01</span><b>Student Login</b><p>Sign in to the Student Portal with your own account.</p></div>
      <div><span class="num">02</span><b>Aadhaar Number</b><p>Your Aadhaar must be linked (seeded) with your bank account to receive the amount.</p></div>
      <div><span class="num">03</span><b>Internship Details</b><p>Company name, work sector, start and end date, and your reporting manager's name and mobile number.</p></div>
      <div><span class="num">04</span><b>Two PDF Documents</b><p>Internship Certificate (up to 2 MB) and Internship Report (up to 5 MB).</p></div>
    </div>
    <h3 class="sub">How It Works</h3>
    <div class="flow"><div><b>1. Register</b><span>Basic, academic and Aadhaar details</span></div><div><b>2. Add Internship Details</b><span>After you complete the internship</span></div><div><b>3. Review</b><span>Nodal Officer → Principal → KCG</span></div><div><b>4. Approved</b><span>Rs. 2,000 paid by DBT</span></div></div>
  </div>`));
// ---------- 4 home ----------
pages.push(page("home", "Open the Scheme from the Home Page", "After you sign in, the Student Home Page opens. The <b>Sahay Yojana</b> section shows the schemes for you. Click the Kaushalya Sahaay Yojana card to open the scheme.",
  shot("home", [[1, 1]], 130) + understand() + items([[1, "Kaushalya Sahaay Yojana Card", "Shows the benefit of Rs. 2,000 (one-time, by DBT). Click anywhere on the card, or on <b>Check eligibility &amp; apply</b>, to open the Kaushalya Sahay Yojana page."]])));
// ---------- 5 landing ----------
pages.push(page("briefcase", "Kaushalya Sahay Yojana Page", "This page explains the scheme. From here you start your registration or open your application.",
  shot("landing", [[1, 1], [2, 2], [3, 3], [4, 4]], 90) + items([
    [1, "My Application", "Opens your application, its status and the remarks. Use it after you register."],
    [2, "Apply Now", "Starts the registration. If you are not eligible, or you have already applied, the button is disabled and a red message shows the reason."],
    [3, "Eligibility Criteria", "The conditions you must meet to apply for the scheme."],
    [4, "Benefits", "What you get after approval: Rs. 2,000 per student, paid by DBT."]]) +
  note("Only One Application", "One student can have only one application for Kaushalya Sahay Yojana.")));
// ---------- 6 reg1 ----------
pages.push(page("user", "Registration – Basic Details", "The registration has 4 steps. In the first step your personal details are filled in from DigiLocker and are locked. Fill only the blank fields.",
  shot("reg1", [[1, 1], [2, 2], [3, 3], [4, 4]], 110) + items([
    [1, "Registration Steps", "Shows the 4 steps: Basic Details, Academic Details, Aadhaar Verification, and Declaration and Submit. A completed step turns green."],
    [2, "Locked Details", "Fields with a lock and the <b>DigiLocker</b> tag are fetched from your records and cannot be changed."],
    [3, "Caste Category", "Select your caste category from the list, if it is not filled in already."],
    [4, "Next", "Click <b>Next</b> when all mandatory fields are filled. Your details are saved every time you click Next."]]), "Step 1 of 4"));
// ---------- 7 reg2 ----------
pages.push(page("graduation", "Registration – Academic Details", "Your academic details are filled in from the agency data (your admission record). Check them and select the blank field.",
  shot("reg2", [[1, 1], [2, 2], [3, 3]], 110) + items([
    [1, "University and College", "Your university and college names, locked with the <b>Agency data</b> tag. Program, Branch and Semester are also locked."],
    [2, "Enrolment Academic Year", "Select the academic year in which you took admission, if it is not filled in already."],
    [3, "Back / Next", "Use <b>Back</b> to check the previous step. Click <b>Next</b> to go to Aadhaar Verification."]]), "Step 2 of 4"));
// ---------- 8 reg3a ----------
pages.push(page("lock", "Registration – Aadhaar Verification", "The ₹2,000 is paid by DBT to the bank account linked with your Aadhaar. Bank details are not asked.",
  shot("reg3a", [[1, 1], [2, 2], [3, 3]], 95) + items([
    [1, "Aadhaar Card Number", "Type your 12 digit Aadhaar number. It is hidden like a password; click the eye icon to see it."],
    [2, "Consent for Aadhaar Use", "Tick the box to agree that your Aadhaar number is used to verify your identity and that the assistance of ₹2,000 is paid by DBT to the bank account linked with this Aadhaar."],
    [3, "Verify", "This button works only after you tick the consent. Click it to verify your Aadhaar."]]) +
  note("Aadhaar Does Not Match?", "If the number does not match your Aadhaar record, an error is shown under the field. Check the number and try again.", "warn"), "Step 3 of 4"));
// ---------- 9 reg3b ----------
pages.push(page("check", "Registration – Aadhaar Verified", "After a successful verification your Aadhaar number is locked and only its last 4 digits are shown.",
  shot("reg3b", [[1, 1], [2, 2], [3, 3]], 95) + items([
    [1, "Verified Aadhaar", "The number is shown as XXXX XXXX and the last 4 digits, the button shows <b>Verified</b>, and the message “Aadhaar verified.” confirms it."],
    [2, "Consent", "Keep the consent ticked. If you untick it, you cannot go to the next step."],
    [3, "Next", "Click <b>Next</b> to review your registration."]]), "Step 3 of 4"));
// ---------- 10 reg4 ----------
pages.push(page("document", "Registration – Declaration and Submit", "This step shows all your registration details in one place. Check them carefully before you submit.",
  shot("reg4", [[1, 1], [2, 2], [3, 3]], 135) + items([
    [1, "Review Your Details", "Each section shows the details of a step. Click <b>Edit</b> to go back to that step and change a field."],
    [2, "What Happens Next and Declaration", "Read who verifies your application (Nodal Officer, Principal and NEP Cell, KCG), then tick the declaration."],
    [3, "Submit", "Click to complete your registration. You cannot edit the registration details after this."]]), "Step 4 of 4"));
// ---------- 11 reg5 ----------
pages.push(page("check", "Registered Successfully", "When the registration is complete, a confirmation is shown with your Application Reference Number (ARN).",
  shot("reg5", [[1, 1], [3, 2], [2, 3]], 95) + items([
    [1, "Application Reference Number (ARN)", "Your unique number for this application, for example <b>KSY904671232</b>. Keep it for future reference."],
    [2, "Download Application", "Downloads your registration details as a PDF."],
    [3, "My Application", "Opens My Application, where you add your internship details later."]]) +
  note("What Next?", "After you complete your internship of at least 20 days, open My Application and add your internship details.")));
// ---------- 12 my1 ----------
pages.push(page("user", "My Application", "My Application shows your application and its status. After registration the status is <b>Registered</b>.",
  shot("my1", [[1, 1], [2, 2], [3, 3]], 60) + items([
    [1, "Status", "The current status of your application. <b>Registered</b> means your registration is complete and the internship details are pending."],
    [2, "Add Internship Details", "Shown only when the status is Registered. Click it after you complete your internship."],
    [3, "View and Download", "The eye icon opens your application with the tracking; the download icon saves it as a PDF."]])));
// ---------- 13 post1 ----------
pages.push(page("briefcase", "Internship Details", "Add your internship details in 3 steps. In the first step, type the details of your internship and of your reporting manager.",
  shot("post1", [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]], 105) + items([
    [1, "Internship Steps", "Internship Details, Upload Documents, and Declaration and Submit."],
    [2, "Company Name", "The name of the company or organisation where you did the internship."],
    [3, "Work Sector", "Select the sector of the company. You can search in the list."],
    [4, "Start Date and End Date", "Pick the first and the last day of your internship. The End Date cannot be before the Start Date."],
    [5, "Total Days", "Calculated from the dates, so you can see the duration before you submit."],
    [6, "Reporting Manager", "Your reporting manager's name and 10 digit mobile number."]]), "Step 1 of 3"));
// ---------- 14 post2b ----------
pages.push(page("document", "Internship Details – Upload Documents", "Upload your Internship Certificate and Internship Report. Click the upload box, or drag the file onto it.",
  shot("post2b", [[1, 1], [2, 2], [3, 3]], 90) + items([
    [1, "Internship Certificate", "PDF only, up to 2 MB. After upload you can view the file with the eye icon or remove it and upload again."],
    [2, "Internship Report", "PDF only, up to 5 MB."],
    [3, "Next", "Click <b>Next</b> when both documents are uploaded."]]) +
  note("File Not Accepted?", "Only PDF files are allowed. A file bigger than the limit shows the message “File size must be up to 2 MB.” (or 5 MB for the report).", "warn"), "Step 2 of 3"));
// ---------- 15 post3 ----------
pages.push(page("document", "Internship Details – Declaration and Submit", "Check your internship details and documents, accept the declaration and submit the application.",
  shot("post3", [[1, 1], [2, 2], [3, 3]], 105) + items([
    [1, "Review", "Your internship details and uploaded documents. Click <b>Edit</b> to change them."],
    [2, "What Happens Next and Declaration", "Read how your application is verified, then tick the declaration to confirm that the information is correct."],
    [3, "Submit Application", "Sends your application to the Nodal Officer of your college. You cannot edit it after submission."]]) +
  note("Internship Below 20 Days", "If the internship is shorter than 20 days, the application is not submitted and the message “You are not eligible. Reason: internship duration is below 20 days.” is shown.", "warn"), "Step 3 of 3"));
// ---------- 16 post4 ----------
pages.push(page("check", "Application Submitted", "Your internship details are submitted to the Nodal Officer of your college for verification.",
  shot("post4", [[1, 1], [2, 2]], 95) + items([
    [1, "Application Reference Number (ARN)", "The same ARN you got at registration."],
    [2, "My Application", "Opens My Application, where you can follow the status of your application."]])));
// ---------- 17 status1 ----------
pages.push(page("view", "Application Status", "My Application now shows the internship details and the latest status of your application.",
  shot("status1", [[1, 1], [2, 2], [3, 3]], 60) + items([
    [1, "Status", "The latest status of your application (see the table below)."],
    [2, "View", "Opens your full application with all the details you submitted."],
    [3, "Download Application", "Saves your application as a PDF."]]) +
  `<h3 class="sub">What Does Each Status Mean?</h3><table class="st"><tbody>
    <tr><td><span class="b b-reg">Registered</span></td><td>Registration is complete. Add your internship details after the internship.</td></tr>
    <tr><td><span class="b b-sub">Submitted</span></td><td>Internship details are submitted and waiting for the Nodal Officer.</td></tr>
    <tr><td><span class="b b-rev">Under Review</span></td><td>Approved by the Nodal Officer and now with the Principal or KCG.</td></tr>
    <tr><td><span class="b b-ok">Approved</span></td><td>Approved at all levels. Rs. 2,000 will be paid by DBT.</td></tr>
    <tr><td><span class="b b-no">Rejected</span></td><td>Rejected by a reviewer. The reason is shown in the remarks. It cannot be resubmitted.</td></tr>
  </tbody></table>`));
// ---------- 18 view1 ----------
pages.push(page("view", "View Your Application", "Click the eye icon in My Application to open your application. It shows every detail you submitted.",
  shot("view1", [[1, 1], [2, 2], [3, 3], [4, 4]], 128) + items([
    [1, "Status", "The current status of your application."],
    [2, "Download Application", "Saves your application form as a PDF."],
    [3, "Your Details", "Basic, Academic and Aadhaar details as you submitted them."],
    [4, "Internship Details", "Your internship details. The uploaded documents and the declaration are shown below them."]])));

const css = `@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Poppins,"Segoe UI",Arial,sans-serif;color:${C.grey};background:#888}
.page{width:210mm;height:297mm;padding:5mm;background:${C.navy};page-break-after:always;overflow:hidden}
.page .in{position:relative;height:100%;background:${C.white} url("bg-texture.jpg") no-repeat center/100% 100%;padding:7mm 7mm 13mm}
.page .in::before{content:"";position:absolute;inset:0;background:transparent}
.page .in>*{position:relative}
.ph{display:flex;align-items:stretch;margin-bottom:4mm}
.ph-ic{width:13mm;height:13mm;flex:none;display:grid;place-items:center;background:${C.gold};color:${C.white}}.ph-ic svg{width:7mm;height:7mm}
.ph h2{margin:0;align-self:center;background:${C.navy};color:${C.white};font-size:14pt;font-weight:600;padding:2.2mm 5mm;line-height:1.25}
.ph-step{align-self:center;margin-left:auto;border:1.5px solid ${C.gold};color:${C.navy};font-weight:600;font-size:9pt;padding:1.2mm 3mm;border-radius:20px;background:#fff}
.intro{margin:0 0 4mm;font-size:9.6pt;line-height:1.6;color:${C.grey}}
.shot-wrap{display:flex;justify-content:center;margin:2mm 0 5mm;padding:4mm 3mm 3mm;background:#F4F6F9;border:1px solid #DDE3EA}
.shot{position:relative;box-shadow:0 1.5mm 4mm rgba(15,31,49,.12);border:1px solid #D4DBE4;background:#fff}.shot img{display:block;width:100%}
.hl{position:absolute;border:1.6px dashed var(--c);background:color-mix(in srgb,var(--c) 5%,transparent)}
.hl-n{position:absolute;right:100%;top:-1.6px;background:var(--c);color:#fff;font-size:7.5pt;font-weight:700;line-height:1;padding:1mm 1.4mm}
.hl-n.is-r{right:auto;left:100%}.hl-n.is-t{right:auto;left:-1.6px;transform:translateY(-100%)}.hl-n.is-b{top:auto;bottom:-1.6px}.hl-n.is-t.is-b{transform:translateY(100%)}
.bar{background:${C.navy};color:${C.white};padding:2.6mm 4mm 2.8mm;margin-bottom:4mm;border-left:2mm solid ${C.gold}}
.bar h5{margin:0 0 .6mm;font-size:10.5pt;font-weight:600}.bar p{margin:0;font-size:8.6pt;line-height:1.5;color:#E4E9F0}
.items{display:grid;gap:3mm}.item{display:flex;gap:4mm;align-items:flex-start}
.num{flex:none;width:11mm;height:11mm;display:grid;place-items:center;background:${C.gold};color:${C.white};font-weight:600;font-size:12pt}
.item h4{margin:.2mm 0 .6mm;font-size:11pt;font-weight:600;color:${C.black}}.item p{margin:0;font-size:8.8pt;line-height:1.55;color:${C.grey}}
.note{display:flex;gap:3mm;margin-top:4.5mm;padding:3mm 4mm;border:1px solid ${C.gold};background:#FBF6EE}
.note-ic{flex:none;width:7mm;height:7mm;color:${C.navy}}.note.warn .note-ic{color:#BA1F00}.note-ic svg{width:100%;height:100%}
.note b{display:block;color:${C.black};font-size:9.6pt;font-weight:600}.note p{margin:.6mm 0 0;font-size:8.6pt;line-height:1.5}
.sub{margin:5mm 0 2.5mm;font-size:11.5pt;font-weight:600;color:${C.navy};padding-left:3mm;border-left:1.2mm solid ${C.gold}}
.pf{position:absolute!important;left:7mm;right:7mm;bottom:5mm;display:flex;justify-content:space-between;border-top:1px solid #DDE3EA;padding-top:2mm;font-size:7.8pt;color:#7A8699}
.pf span:last-child{font-weight:700;color:${C.navy}}
.ticks{margin:0;padding:0;list-style:none;display:grid;gap:2mm}.ticks li{position:relative;padding-left:6mm;font-size:9pt;line-height:1.55}
.ticks li::before{content:"";position:absolute;left:0;top:1.6mm;width:2.4mm;height:2.4mm;background:${C.gold};transform:rotate(45deg)}
.ab-amt{display:flex;gap:4mm;align-items:center;padding:4mm 5mm;background:${C.navy};color:#fff;border-left:2mm solid ${C.gold}}
.ab-amt>span{width:14mm;height:14mm;flex:none;display:grid;place-items:center;background:${C.gold};border-radius:50%}.ab-amt>span svg{width:8mm;height:8mm;color:#fff}
.ab-amt small{display:block;color:${C.gold};text-transform:uppercase;letter-spacing:.06em;font-size:7.8pt;font-weight:600}.ab-amt b{font-size:16pt}.ab-amt p{margin:.8mm 0 0;font-size:8.6pt;color:#E4E9F0;line-height:1.5}
.need{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.need>div{border:1px solid #DDE3EA;background:#fff;padding:3mm 3.5mm 3.5mm}
.need .num{width:8mm;height:8mm;font-size:9pt;margin-bottom:1.5mm}.need b{display:block;color:${C.black};font-size:10pt;font-weight:600}.need p{margin:.6mm 0 0;font-size:8.4pt;line-height:1.5}
.flow{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.flow>div{border:1px solid #DDE3EA;border-top:1.2mm solid ${C.navy};background:#fff;padding:2.5mm;min-height:19mm}
.flow b{display:block;color:${C.black};font-size:9pt;font-weight:600}.flow span{display:block;margin-top:.8mm;font-size:7.8pt;line-height:1.4}.flow i{width:4mm;color:${C.gold};flex:none}.flow i svg{width:4mm;height:4mm}
.st{width:100%;border-collapse:collapse;font-size:8.8pt}.st td{border:1px solid #DDE3EA;padding:2.2mm 3mm;background:#fff;line-height:1.5}.st td:first-child{width:34mm}
.b{display:inline-block;padding:.8mm 2.6mm;border-radius:20px;font-weight:600;font-size:8pt}
.b-reg{background:#EEF2F7;color:${C.navy}}.b-sub{background:#E6F0FB;color:#1E5AA8}.b-rev{background:#EEF2F7;color:${C.navy}}.b-ok{background:#E7F6EC;color:#1E7B3C}.b-no{background:#FDE7E7;color:#B42318}
.toc-h{margin:6mm 0 9mm}.toc-h span{display:block;font-size:20pt;color:${C.navy};font-weight:500}.toc-h b{display:inline-block;font-size:34pt;color:${C.navy};line-height:1.1;border-bottom:1.6mm solid ${C.gold}}
.toc{list-style:none;margin:0;padding:0;display:grid;gap:3.4mm}.toc li{display:flex;align-items:center;gap:4mm}
.toc-n{width:10mm;height:9mm;display:grid;place-items:center;background:${C.gold};color:#fff;font-weight:600;font-size:10pt}
.toc-t{font-size:10.6pt;color:${C.black};font-weight:500}.toc i{flex:1;border-bottom:1.4px dotted #A9B4C2;transform:translateY(1.5mm)}.toc-p{font-weight:700;color:${C.navy};font-size:10.5pt}
.cover .in{background:${C.navy};padding:16mm 15mm;color:#fff;display:flex;flex-direction:column}.cover .in::before{background:linear-gradient(160deg,rgba(35,61,91,.86),rgba(35,61,91,.97));}
.cv-top{display:flex;align-items:center;gap:5mm}.cv-logo{flex:none;display:block}.cv-logo img{display:block;height:24mm;filter:brightness(0) invert(1)}.cv-top b{display:block;font-size:15pt;color:#fff;font-weight:600}.cv-top span{font-size:10pt;color:#fff}
.cv-helps{display:flex;flex-wrap:wrap;gap:3mm;margin-top:6mm;align-self:flex-start}.cv-help{display:inline-flex;align-items:center;gap:3mm;background:${C.gold};color:${C.navy};padding:2.5mm 5mm 2.5mm 2.5mm;border-radius:20mm}
.cv-help-ic{width:9mm;height:9mm;display:grid;place-items:center;background:${C.navy};color:#fff;border-radius:50%}.cv-help-ic svg{width:4.6mm;height:4.6mm}
.cv-help small{display:block;font-size:7.5pt;font-weight:600;text-transform:uppercase;letter-spacing:.08em}.cv-help b{font-size:15pt;letter-spacing:.04em;line-height:1.1}.cv-help b.is-mail{font-size:12.5pt;letter-spacing:.01em}
.cv-mid{margin-top:22mm}.cv-kick{display:inline-block;background:${C.gold};color:${C.navy};font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:10pt;padding:1.8mm 4mm}
.cover h1{margin:6mm 0 4mm;font-size:34pt;line-height:1.15;font-weight:700;color:#fff}.cover h1 em{font-style:normal;color:${C.gold}}
.cv-mid p{margin:0;max-width:150mm;font-size:12pt;line-height:1.6;color:#DCE3EC}
.cv-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:12mm}.cv-chips div{border:1px solid rgba(209,167,108,.6);padding:5mm;background:rgba(255,255,255,.04)}
.cv-chips span{width:11mm;height:11mm;display:grid;place-items:center;background:${C.gold};color:#fff;margin-bottom:3mm}.cv-chips span svg{width:6mm;height:6mm}
.cv-chips b{display:block;font-size:12pt;font-weight:600}.cv-chips small{font-size:9pt;color:#C9D3DF}
.cv-amt{margin-top:auto;display:flex;align-items:baseline;gap:4mm;flex-wrap:wrap;border-top:1px solid rgba(209,167,108,.6);padding-top:7mm}
.cv-amt small{color:${C.gold};text-transform:uppercase;letter-spacing:.1em;font-weight:600}.cv-amt b{font-size:28pt;color:#fff}.cv-amt span{font-size:10pt;color:#DCE3EC;flex-basis:100%}
.cv-foot{margin-top:8mm;font-size:9pt;color:#AFC0D3;letter-spacing:.04em}
@media screen{.page{margin:6mm auto;box-shadow:0 2mm 6mm rgba(0,0,0,.3)}}`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Kaushalya Sahay Yojana – Student User Manual</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body>${pages.join("\n")}</body></html>`;
fs.writeFileSync(OUT_HTML, html);
console.log("pages", pages.length, "->", OUT_HTML);

// ---------- print to PDF with Edge (CDP), after fonts and images are loaded ----------
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), PORT = 9334, prof = fs.mkdtempSync(path.join(os.tmpdir(), "edge-"));
  const edge = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--remote-debugging-port=" + PORT, "--user-data-dir=" + prof, "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });
  let t; for (let i = 0; i < 40; i++) { try { t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json(); break; } catch (e) { await sleep(300); } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Page.navigate", { url: "file:///" + OUT_HTML.replace(/\\/g, "/") }); await sleep(2500);
  const fonts = await send("Runtime.evaluate", { expression: "document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).join(', '))", awaitPromise: true, returnByValue: true });
  console.log("fonts:", fonts.result.result.value || "(none – fallback font)");
  const pdf = await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
  fs.writeFileSync(OUT_PDF, Buffer.from(pdf.result.data, "base64"));
  // page previews for checking
  await send("Emulation.setDeviceMetricsOverride", { width: 794, height: 1123, deviceScaleFactor: 1, mobile: false });
  const n = await send("Runtime.evaluate", { expression: "document.querySelectorAll('.page').length", returnByValue: true });
  fs.mkdirSync(path.join(DIR, "preview"), { recursive: true });
  for (const old of fs.readdirSync(path.join(DIR, "preview"))) if (/^p\d+\.jpg$/.test(old)) fs.unlinkSync(path.join(DIR, "preview", old));   // old previews of this build only
  for (let i = 0; i < n.result.result.value; i++) {
    const box = await send("Runtime.evaluate", { expression: `(()=>{const r=document.querySelectorAll('.page')[${i}].getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}})()`, returnByValue: true });
    const b = box.result.result.value, s = await send("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: true, clip: { x: b.x, y: b.y, width: b.w, height: b.h, scale: 1 } });
    fs.writeFileSync(path.join(DIR, "preview", `p${two(i + 1)}.jpg`), Buffer.from(s.result.data, "base64"));
  }
  console.log("pdf ->", OUT_PDF, fs.statSync(OUT_PDF).size);
  ws.close(); edge.kill(); await sleep(400); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
  process.exit(0);
})().catch(e => { console.error("PRINT FAILED", e); process.exit(1); });

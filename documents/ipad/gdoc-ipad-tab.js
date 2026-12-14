// Builds the Google Docs batchUpdate requests that write the iPad Login Flow handoff into the empty IPAD tab of the "USK APP Bug List" Google Doc. Run: node documents/ipad/gdoc-ipad-tab.js out.json -> send out.json as update_doc requests (split into ~18 KB chunks, in order).
const fs = require("fs");
const TAB = "t.w2tdt8uwg8vd";
const R = [];
let cur = 1; // start of the trailing empty paragraph
const NAVY_TINT = { red: 0.933, green: 0.949, blue: 0.969 };

function parse(s) { // **bold** markers -> plain text + bold ranges (relative)
  let out = "", bolds = [], i = 0;
  const parts = s.split("**");
  parts.forEach((p, k) => { if (k % 2 === 1) bolds.push([out.length, out.length + p.length]); out += p; });
  return { text: out, bolds };
}
let SEG=null;
function flush(){ if(!SEG||!SEG.items.length){SEG=null;return;} const st=SEG.st; let txt='';
  SEG.items.forEach(it=>{it.a=st+txt.length; txt+=it.text+'\n'; it.b=st+txt.length;});
  const en=st+txt.length;
  R.push({insertText:{location:{index:st,tabId:TAB},text:txt}});
  R.push({updateParagraphStyle:{range:{startIndex:st,endIndex:en,tabId:TAB},paragraphStyle:{namedStyleType:'NORMAL_TEXT',spaceBelow:{magnitude:6,unit:'PT'}},fields:'namedStyleType,spaceBelow'}});
  R.push({updateTextStyle:{range:{startIndex:st,endIndex:en,tabId:TAB},textStyle:{bold:false,italic:false},fields:'bold,italic'}});
  // runs
  let i=0; const its=SEG.items; while(i<its.length){ let j=i; const k=its[i].kind; const isH=/^(title|h2|h3)$/.test(k);
    while(j+1<its.length && (/^(title|h2|h3)$/.test(its[j+1].kind)===isH) && (isH || its[j+1].kind===k)) j++;
    const rng={startIndex:its[i].a,endIndex:its[j].b,tabId:TAB};
    if(!isH){ R.push({updateTextStyle:{range:{startIndex:its[i].a,endIndex:its[j].b-1,tabId:TAB},textStyle:{fontSize:{magnitude:12,unit:'PT'}},fields:'fontSize'}});
      if(k!=='body') R.push({createParagraphBullets:{range:rng,bulletPreset:{bullet:'BULLET_DISC_CIRCLE_SQUARE',num:'NUMBERED_DECIMAL_ALPHA_ROMAN',check:'BULLET_CHECKBOX'}[k]}}); }
    else for(let m=i;m<=j;m++) R.push({updateParagraphStyle:{range:{startIndex:its[m].a,endIndex:its[m].b,tabId:TAB},paragraphStyle:{namedStyleType:{title:'HEADING_1',h2:'HEADING_2',h3:'HEADING_3'}[its[m].kind],keepWithNext:true,spaceBelow:{magnitude:4,unit:'PT'}},fields:'namedStyleType,keepWithNext,spaceBelow'}});
    i=j+1; }
  its.forEach(it=>it.bolds.forEach(([x,y])=>R.push({updateTextStyle:{range:{startIndex:it.a+x,endIndex:it.a+y,tabId:TAB},textStyle:{bold:true},fields:'bold'}})));
  cur=en; SEG=null; }
function para(s, kind='body'){ const {text,bolds}=parse(s); if(!SEG) SEG={st:cur,items:[]}; SEG.items.push({text,bolds,kind}); }
function table(rows) { flush(); // rows[0] = header
  const Rn = rows.length, C = rows[0].length, i = cur;
  R.push({ insertTable: { location: { index: i, tabId: TAB }, rows: Rn, columns: C } });
  const base = (r, c) => i + 4 + r * (2 * C + 1) + 2 * c;
  // fill last cell -> first
  for (let r = Rn - 1; r >= 0; r--) for (let c = C - 1; c >= 0; c--) {
    const t = rows[r][c];
    if (t) R.push({ insertText: { location: { index: base(r, c), tabId: TAB }, text: t } });
  }
  // final positions
  let shift = 0; const pos = [];
  for (let r = 0; r < Rn; r++) { pos.push([]); for (let c = 0; c < C; c++) { pos[r].push(base(r, c) + shift); shift += rows[r][c].length; } }
  const tStart = i + 1, after = i + 3 + Rn * (2 * C + 1) + shift;
  // text size 11 on all cells, bold header
  R.push({ updateTextStyle: { range: { startIndex: tStart, endIndex: after - 1, tabId: TAB }, textStyle: { fontSize: { magnitude: 11, unit: "PT" }, bold: false }, fields: "fontSize,bold" } });
  for (let c = 0; c < C; c++) { const t = rows[0][c]; if (t) R.push({ updateTextStyle: { range: { startIndex: pos[0][c], endIndex: pos[0][c] + t.length, tabId: TAB }, textStyle: { bold: true }, fields: "bold" } }); }
  R.push({ updateTableCellStyle: { tableRange: { tableCellLocation: { tableStartLocation: { index: tStart, tabId: TAB }, rowIndex: 0, columnIndex: 0 }, rowSpan: 1, columnSpan: C }, tableCellStyle: { backgroundColor: { color: { rgbColor: NAVY_TINT } } }, fields: "backgroundColor" } });
  R.push({ updateParagraphStyle: { range: { startIndex: after, endIndex: after + 1, tabId: TAB }, paragraphStyle: { namedStyleType: "NORMAL_TEXT" }, fields: "namedStyleType" } });
  cur = after;
}

// ---------------- content ----------------
para("iPad App – Login Flow: Developer Handoff", "title");
para("Updated 14/12/2026. Source of the design: the web prototype (no Figma file for the iPad screens).");

para("Overview", "h2");
para("Build the 10 Login Flow screens of the iPad app in React Native, in portrait and landscape, exactly as shown on the web prototype.");
para("**Where to see it:** open the Vercel site, sign in with the demo student, then tap the round tablet icon at the bottom left of the Home page → iPad App → Login Flow. Direct link: the site address + /index.html#ipad-login.", "bullet");
para("**How to view it:** use the 100% button at the top of the page (50% and 75% are only for an overview). Use the Portrait / Landscape switch to see both layouts of every screen.", "bullet");
para("**Measuring:** right-click any element → Inspect to read its colour, font size, spacing and radius.", "bullet");
para("**Code and assets:** GitHub repository dhavalrathod-art/USK-NEW (ask the repository owner for read access). Design tokens are in css/usk-design-system.css; the iPad screens are in index.html (classes that start with ip-).", "bullet");
para("**Scope:** design only. On the prototype no button does anything; the intended behaviour is in the Navigation flow and Behaviour sections below.", "bullet");

para("Device sizes and orientation", "h2");
para("The screens are drawn for the iPad 10.9\" at 1 web px = 1 React Native point, so every number in the prototype can be used as it is.");
table([
  ["Orientation", "Size (points)", "Layout idea"],
  ["Landscape", "1180 × 820", "Two columns: picture or navy panel on the left, text or form on the right"],
  ["Portrait", "820 × 1180", "One column: picture or navy header on top, content below; forms sit in a floating white card"]
]);
para("The dark 10 pt border around each frame and the rounded corners are only the device mock-up; do not build them.", "bullet");
para("The status bar (9:41, date, signal, Wi-Fi, battery) is the system bar; leave its area free (safe area).", "bullet");
para("Other iPad sizes (11\", 12.9\", mini): keep the same layout and centre the content; form and text columns have a fixed maximum width.", "bullet");
para("The layout must switch when the iPad is rotated (for example useWindowDimensions: wider than tall = landscape layout).", "bullet");

para("Design tokens", "h2");
para("Use these values as one theme file in the app; the full list is in css/usk-design-system.css. Navy is the main colour, gold is the accent.");
para("Colours", "h3");
table([
  ["Token", "Value", "Used for"],
  ["primary-600", "#233C5A", "Primary buttons, selected states, Welcome title"],
  ["primary-700 → primary-900", "#1D3450 → #0F1F31", "Navy panel / header gradient (135°)"],
  ["primary-800", "#172D45", "Splash wave (left end of its gradient)"],
  ["primary-50", "#EEF2F7", "Picture panels, selected radio card"],
  ["accent-500", "#D1A76C", "Gold line on the splash wave, active step bar"],
  ["accent-600", "#BB8F53", "Gold words in titles, icon in the white icon tile"],
  ["accent-700 / accent-50", "#9A7442 / #FBF6EE", "Service and help icons / their round background"],
  ["text-heading", "#111827", "Headings, labels"],
  ["text-body", "#1F2937", "Body text"],
  ["text-secondary", "#6B7280", "Helper text, captions"],
  ["text-link", "#345278", "Forgot Password, Back to Login, timer"],
  ["bg-page", "#EEF2F7", "Portrait background around the form card"],
  ["bg-surface", "#FFFFFF", "Screens, cards"],
  ["bg-input", "#FDFDFD", "Empty input"],
  ["border-default / border-strong", "#E4E9F0 / #D4DBE4", "Cards / inputs and radio cards"],
  ["info-bg / info-text", "#E5EEFF / #2A5BC2", "Blue information note"],
  ["error / error-text", "#D23B3B / #B42323", "Weak password bar and its word"],
  ["focus-ring", "rgba(35,60,90,0.18)", "3 pt ring around a focused input"]
]);
para("Typography", "h3");
para("Font: Inter (Regular 400, Medium 500, SemiBold 600, Bold 700).");
table([
  ["Use", "Size (pt)", "Weight"],
  ["Welcome title", "44", "Bold"],
  ["Screen title (Intro, navy panel)", "40", "Bold"],
  ["Splash title (uppercase, letter spacing 0.06em)", "20", "Bold"],
  ["OTP digit", "18", "SemiBold"],
  ["Intro / panel subtitle, Welcome text", "15", "Regular"],
  ["Input text, button text, lead text, radio title", "14", "Regular / SemiBold"],
  ["Labels, links", "13", "SemiBold"],
  ["Helper text, notes, footer", "12", "Regular"],
  ["Captions (radio sub-text, step count)", "11", "Regular"]
]);
para("Spacing and shape", "h3");
para("Spacing steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64 pt.", "bullet");
para("Screen side padding: 48 pt (64 pt for Welcome landscape and the navy panel).", "bullet");
para("Inputs and buttons: height 52 pt, radius 6 pt; Get Started on Welcome: height 56 pt, fully rounded.", "bullet");
para("Cards and tiles: radius 12–20 pt; form card in portrait: radius 32 pt; picture panels: radius 32–40 pt.", "bullet");

para("Assets", "h2");
para("All assets are in the repository; use them as they are and do not take icons from other libraries.");
table([
  ["Asset", "File in the repository", "Where it is used"],
  ["Gujarat emblem", "img/logo/header-logo-1.png", "Splash, Welcome, navy panel brand row (inside a white circle)"],
  ["Doodle background", "img/mobile-app/app-doodle.png", "Splash background, repeated"],
  ["Intro picture 1", "img/mobile-app/inrto-1.png (file name spelt like this)", "Intro 02, Login 06"],
  ["Intro picture 2", "img/mobile-app/intro-2.png", "Intro 03, Email OTP 07, Mobile OTP 08, OTP Verify 09"],
  ["Intro picture 3", "img/mobile-app/intro-3.png", "Intro 04, Create Password 10"],
  ["Icons", "icons/filled, icons/outline, icons/line (24 × 24 SVG, one colour)", "All icons; draw with react-native-svg, colour from the theme"],
  ["Font", "Inter (Google Fonts)", "All text"]
]);
para("The intro pictures have a white background; on the light blue panel the prototype uses multiply blending so the white disappears. In the app, ask the designer for transparent PNG versions, or keep a white panel.", "bullet");
para("Icons used on these screens: user, lock, mail, phone, info, eye-off, graduation, document, briefcase, award, arrow-left, arrow-right, chevron-down.", "bullet");
para("Missing icons (not in the design system yet): globe for the language button, headset for Contact Support (phone icon used), shield for the privacy line (lock icon used).", "bullet");

para("Shared components", "h2");
para("Build these once and reuse them on every screen.");
table([
  ["Component", "Spec"],
  ["Language button", "Pill, padding 8 × 16, border 1 pt border-default, text 13 Medium + chevron-down 14. On navy: transparent, white text, border white at 50%."],
  ["Skip", "Text button, 14 SemiBold, primary-600"],
  ["Step indicator", "3 bars, 4 pt high, gap 4: inactive 16 pt wide gray, active 32 pt wide accent-500; then \"01 / 03\" 11 SemiBold accent-700"],
  ["Primary button", "Height 52, radius 6, primary-600 background, white 14 SemiBold text, arrow-right 16 after the text where shown"],
  ["Round back button", "44 × 44 circle, white, border 1 pt border-default, arrow-left 18 primary-600"],
  ["Text input", "Height 52, radius 6, bg-input, border border-strong, text 14, left icon 20 pt at 16 from the left (text starts at 48). Password: eye-off button 40 × 40 on the right. Focus: border primary-600 + focus ring."],
  ["Label", "13 SemiBold text-heading, 8 above the input; helper text 12 text-secondary under it"],
  ["Radio card", "Two side by side, gap 16, padding 16, radius 12, border border-strong; radio 20 pt; title 14 SemiBold + caption 11. Selected: border primary-600, background primary-50"],
  ["Info note", "Padding 12 × 16, radius 8, info-bg, text 12 info-text, info icon 16"],
  ["OTP boxes", "6 boxes in one row, gap 12, height 68, text 18 SemiBold centred; the active box has the focus border + ring"],
  ["Strength meter", "4 bars, 6 pt high, gap 4, grey; filled bars red for weak; text \"Password strength: Too short\" 11"],
  ["White icon tile", "64 × 64, radius 16, white, gold icon 24 (on the navy panel)"],
  ["Brand row", "Emblem in a 52 pt white circle + \"EDUCATION DEPARTMENT\" 14 Bold uppercase + \"Government of Gujarat\" 12 at 80% opacity"],
  ["Footer", "12 text-secondary, centred: copyright on Login, \"Your Privacy & Security Matter\" with a gold lock on the other forms"]
]);

para("Screens", "h2");
para("The 10 screens follow the mobile app's Login Flow; content is the same, only the layout changes for the iPad.");
table([
  ["#", "Screen", "Content", "Landscape (1180 × 820)", "Portrait (820 × 1180)"],
  ["01", "Splash", "Emblem, \"EDUCATION DEPARTMENT\", \"Government of Gujarat\", wave with \"Education | Empower | Enrich\"", "Emblem 160 centred, wave 220 high at the bottom", "Emblem 200 centred, wave 300 high"],
  ["02", "Intro 1", "Language, Skip, picture 1, step 1 of 3, \"One app for your college life\", text, Next", "Picture panel left (half width), text + Next right, vertically centred, left-aligned", "Picture panel 560 high on top, text centred below, Next at the bottom right"],
  ["03", "Intro 2", "Picture 2, step 2, \"Opportunities picked for you\", Back + Next", "Same as 02", "Same as 02"],
  ["04", "Intro 3", "Picture 3, step 3, \"Your skills, verified\", Back + Get Started (no Skip)", "Same as 02, Get Started fills the row", "Same as 02"],
  ["05", "Welcome", "Emblem, \"Welcome to a Brighter Tomorrow\", text, 4 service tiles, Get Started, \"Take the next step…\"", "Left: brand row, title, text, Get Started. Right: tiles 2 × 2", "One centred column: brand, title, text, tiles 2 × 2 (max 620), Get Started (max 480)"],
  ["06", "Login", "\"Welcome Back\"; User Identification, Password, Forgot Password?, Sign In, OR, Contact Support, copyright", "Navy panel 500 wide on the left (brand row, icon tile, title, subtitle, picture panel 300 high); form on the right, max 460, centred", "Navy header 460 high (brand row, icon tile, title, subtitle); form in a white card (max 640, padding 40 × 48) that overlaps the header by 120"],
  ["07", "Email OTP", "\"Forgot Password?\"; recovery option (Email selected), Email Address, info note, Get OTP, Back to Login", "Same as 06", "Same as 06"],
  ["08", "Mobile Number OTP", "Same as 07 with Mobile Number selected and a Mobile Number input", "Same as 06", "Same as 06"],
  ["09", "OTP Verify", "\"Verify Code\"; \"Code sent to\" masked email, 6 OTP boxes, resend timer, Verify OTP, Back to Login", "Same as 06", "Same as 06"],
  ["10", "Create Password", "\"Create Password\"; New Password + strength meter, Confirm New Password, rule note, Create Password, Back to Login", "Same as 06", "Same as 06"]
]);
para("The 4 service tiles on Welcome: Education Services (graduation), Government Schemes (document), Opportunities & Careers (briefcase), Skill Passport & Achievements (award); each with one line of description.", "bullet");
para("Exact texts: copy them from the prototype screens; they are final for this version.", "bullet");

para("Navigation flow", "h2");
para("Every route ends at Login, and Sign In opens the student Home.");
para("Splash → Intro 1 → Intro 2 → Intro 3 → Welcome (Skip on any intro jumps to Welcome).", "num");
para("Welcome → Get Started → Login.", "num");
para("Login → Sign In → Student Home (next flow, not part of this handoff).", "num");
para("Login → Forgot Password? → Forgot Password screen (07 Email or 08 Mobile; the radio switches between them on the same screen).", "num");
para("Forgot Password → Get OTP → Verify Code (09) → Verify OTP → Create Password (10).", "num");
para("Create Password → \"Password Created Successfully\" alert → OK → Login.", "num");
para("Back to Login on screens 07–10 returns to Login.", "num");

para("Behaviour and validation", "h2");
para("These rules follow the web portal; confirm each one with the team and the backend before building, as the prototype does not run them.");
table([
  ["Screen", "Field or action", "Rule", "Message"],
  ["Splash", "Auto-advance", "Shown for 2–3 seconds, then Intro 02 on the first launch", "–"],
  ["Intro 02–04", "Skip", "Goes straight to Welcome 05", "–"],
  ["Login 06", "User Identification", "Required; accepts email, 10-digit mobile or APAAR ID", "This field is required."],
  ["Login 06", "Password", "Required; eye button shows / hides it", "This field is required."],
  ["Login 06", "Sign In", "Loading state on the button while checking", "Invalid Email / Mobile No / APAAR ID or password."],
  ["07", "Email Address", "Required, valid email", "Enter a valid email ID."],
  ["08", "Mobile Number", "Required, 10 digits starting with 6–9", "Enter a valid 10 digit mobile number."],
  ["09", "OTP", "6 digits; typing moves to the next box, backspace to the previous; paste fills all 6", "Invalid OTP. Please try again."],
  ["09", "Resend", "Disabled with a 30-second countdown, then \"Resend code\"", "–"],
  ["10", "New Password", "At least 8 characters with upper and lower case letters, a number and a symbol; the meter updates while typing (Too short, Weak, Good, Strong)", "Password does not meet the rules."],
  ["10", "Confirm New Password", "Must match New Password", "Passwords do not match."],
  ["10", "Create Password", "On success: \"Password Created Successfully\" alert with one OK, then Login 06", "–"]
]);
para("Errors show in red (error-text, 12) under the field, and the field border turns red.", "bullet");
para("The language button opens English / Gujarati; the Gujarati texts are not designed yet.", "bullet");

para("Open points", "h2");
para("Sign-up (DigiLocker) is not part of this flow; the web portal has it, the iPad design does not yet.", "check");
para("Gujarati version of every text.", "check");
para("Error, loading and empty states are described above but not drawn on the prototype.", "check");
para("Transparent versions of the 3 intro pictures (see Assets).", "check");
para("Globe, headset and shield icons from the UI designer.", "check");
para("API details (login, send OTP, verify OTP, set password) from the backend team.", "check");
para("Next iPad flows (Home, Skill Passport and others) come later as separate sections.", "check");

flush();
// font for everything written
R.push({ updateTextStyle: { range: { startIndex: 1, endIndex: cur, tabId: TAB }, textStyle: { weightedFontFamily: { fontFamily: "Roboto", weight: 400 } }, fields: "weightedFontFamily" } });

fs.writeFileSync(process.argv[2], JSON.stringify(R));
console.log("requests", R.length, "end", cur);

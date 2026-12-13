import { mkdir, writeFile } from "node:fs/promises";

const output = new URL("../assets/sprites/lofi/", import.meta.url);
const ink = "#49352f";
const cream = "#f4e3c2";
const outline = `stroke="${ink}" stroke-width="2" stroke-linejoin="round"`;

const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${body}</svg>`;

function tree({ leaves = "#649a6b", light = "#91bd7a", fruit = "#f0bf79", width = 80, height = 96 } = {}) {
  return svg(width, height, `
    <ellipse cx="${width / 2}" cy="${height - 5}" rx="30" ry="7" fill="#314b48" opacity=".22"/>
    <path d="M${width / 2 - 7} ${height - 8}h14l-2-34h-10z" fill="#8a6045" ${outline}/>
    <path d="M${width / 2 - 4} ${height - 35}l-20-19m24 13 22-24" fill="none" stroke="#8a6045" stroke-width="6" stroke-linecap="square"/>
    <circle cx="${width / 2}" cy="30" r="24" fill="${leaves}" ${outline}/>
    <circle cx="${width / 2 - 18}" cy="39" r="18" fill="${leaves}" ${outline}/>
    <circle cx="${width / 2 + 19}" cy="40" r="17" fill="${leaves}" ${outline}/>
    <circle cx="${width / 2 - 4}" cy="17" r="17" fill="${light}"/>
    <circle cx="${width / 2 - 21}" cy="34" r="7" fill="${light}" opacity=".85"/>
    <path d="M${width / 2 - 29} 25h8v5h-8zm28-14h7v5h-7zm18 20h8v5h-8zM${width / 2 - 8} 44h7v5h-7z" fill="${light}"/>
    <path d="M${width / 2 - 26} 46h6v4h-6zm39-19h7v4h-7zM${width / 2 - 2} 7h6v4h-6z" fill="${leaves}" opacity=".72"/>
    <circle cx="${width / 2 + 13}" cy="35" r="6" fill="${fruit}"/>
    <circle cx="${width / 2 + 22}" cy="45" r="4" fill="${fruit}" opacity=".9"/>
    <path d="M${width / 2 - 3} 57v9m-4-7h4" stroke="#a67850" stroke-width="2"/>
  `);
}

function pine() {
  return svg(72, 104, `
    <ellipse cx="36" cy="98" rx="26" ry="5" fill="#314b48" opacity=".2"/>
    <path d="M31 98h10V80H31z" fill="#8a6045" ${outline}/>
    <path d="M36 5 10 43h14L5 67h21L9 87h54L46 67h21L48 43h14z" fill="#3f7b67" ${outline}/>
    <path d="M36 10 18 42h17L12 65h24L15 83h30L36 10z" fill="#70a77a"/>
    <path d="M20 43h27M16 66h35" stroke="#9bc78a" stroke-width="3"/>
  `);
}

function cottage({ roof = "#d87861", wall = "#f0d7b6", door = "#9c6247", stilt = false, thatch = false } = {}) {
  const y = stilt ? 43 : 37;
  const house = `
    <ellipse cx="52" cy="119" rx="48" ry="7" fill="#314b48" opacity=".2"/>
    ${stilt ? `<path d="M14 78h8v39h-8zm68 0h8v39h-8zM31 78h7v39h-7zm36 0h7v39h-7z" fill="#8a6045" ${outline}/><path d="M9 112h86v7H9z" fill="#a26f4c" ${outline}/>` : ""}
    <path d="M78 ${y + 3} 96 ${y + 11}v43L88 ${y + 52}V${y + 9}z" fill="#d0b894" ${outline}/>
    <path d="M16 ${y}h72v52H16z" fill="${wall}" ${outline}/>
    <path d="M7 ${y + 3} 25 9h55l17 ${y + 3}v11H7z" fill="${thatch ? "#c89854" : roof}" ${outline}/>
    <path d="M80 10 99 ${y + 3}v12L80 31z" fill="${thatch ? "#a97945" : "#b85e54"}" ${outline}/>
    ${thatch
      ? `<path d="M12 30h80M9 37h86M15 44h75" stroke="#e4bd75" stroke-width="3"/><path d="M18 22h7v4h-7zm25 13h8v4h-8zm31-9h9v4h-9zM28 42h7v4h-7z" fill="#9e7547"/>`
      : `<path d="M23 18h59M18 25h68" stroke="#f29a70" stroke-width="3"/><path d="M31 12v18m18-20v20m18-18v18" stroke="#b65c55" stroke-width="2"/><path d="M27 21h7v3h-7zm25 0h8v3h-8zm19 0h7v3h-7zM19 29h9v3h-9zm34 0h7v3h-7zm20 0h8v3h-8z" fill="#f3ad7a"/>`}
    <path d="M21 ${y + 47}h62v4H21zM20 ${y + 59}h64v4H20z" fill="#dec6a2" opacity=".9"/>
    <path d="M43 69h20v35H43z" fill="${door}" ${outline}/>
    <path d="M46 74h14v14H46z" fill="#f3c878"/>
    <path d="M50 75v12m-4-6h14" stroke="#ffe0a0" stroke-width="2"/>
    <circle cx="59" cy="92" r="2" fill="#f7df9f"/>
    <path d="M23 54h17v18H23zM67 54h17v18H67z" fill="#8fc2bd" ${outline}/>
    <path d="M31 54v18m-8-9h17m35-9v18m-8-9h17" stroke="${cream}" stroke-width="2"/>
    <path d="M22 73h19v4H22zm44 0h19v4H66z" fill="#b68e6a"/>
    <path d="M29 43h12v-9h-12z" fill="#7d5545" ${outline}/>
    <path d="M32 37h6v6h-6z" fill="#f6c887"/>
    <path d="M11 101h82v5H11z" fill="#9c694b" ${outline}/>
    <path d="M14 105h8v8h-8zm68 0h8v8h-8z" fill="#d2a071"/>
    <path d="M22 108h8v4h-8zm14 0h8v4h-8zm14 0h8v4h-8zm14 0h8v4h-8z" fill="#e1c49b"/>
    <path d="M12 84h7v15h-7z" fill="#78a874"/>
    <circle cx="15" cy="80" r="6" fill="#8fc57e"/>
    <circle cx="21" cy="82" r="5" fill="#ebaa85"/>
  `;
  return svg(104, 128, house);
}

function market(canopy, stripe) {
  return svg(80, 72, `
    <ellipse cx="40" cy="67" rx="37" ry="4" fill="#314b48" opacity=".2"/>
    <path d="M8 28h6v36H8zm58 0h6v36h-6z" fill="#8a6045" ${outline}/>
    <path d="M5 22 17 7h47l12 15v7H5z" fill="${canopy}" ${outline}/>
    <path d="M13 18h12v11H8zm23-10h12v21H25V8zM61 18h11l-5-7h-6z" fill="${stripe}"/>
    <path d="M12 34h56v25H12z" fill="#b8794f" ${outline}/>
    <path d="M16 39h48v6H16z" fill="#d7a56e"/>
    <path d="M19 48h11v9H19zm19 0h11v9H38zm18 0h7v9h-7z" fill="#f0c77f"/>
    <path d="M8 61h64v5H8z" fill="#80563e"/>
  `);
}

function lamp() {
  return svg(32, 80, `
    <ellipse cx="16" cy="76" rx="11" ry="3" fill="#314b48" opacity=".25"/>
    <path d="M13 35h6v40h-6z" fill="#79533c" ${outline}/>
    <path d="M7 25h18v13H7z" fill="#f1bf6d" ${outline}/>
    <path d="M10 28h12v7H10z" fill="#ffe5a0"/>
    <path d="M5 22h22l-5-10H10z" fill="#718986" ${outline}/>
    <path d="M15 7h3v7h-3z" fill="#79533c"/>
    <path d="M9 40h14v4H9z" fill="#79533c"/>
  `);
}

function signpost() {
  return svg(64, 72, `
    <ellipse cx="31" cy="68" rx="19" ry="4" fill="#314b48" opacity=".2"/>
    <path d="M28 22h7v45h-7z" fill="#8b6042" ${outline}/>
    <path d="M8 8h48v24H8z" fill="#c47b4e" ${outline}/>
    <path d="M13 13h38v14H13z" fill="#efcf93"/>
    <path d="m22 18 4 4-4 4m9-8h8" fill="none" stroke="#79533c" stroke-width="2"/>
    <path d="M24 64h15v4H24z" fill="#a2704c"/>
  `);
}

function fence(gate = false) {
  return svg(gate ? 80 : 88, 44, `
    <ellipse cx="44" cy="41" rx="40" ry="3" fill="#314b48" opacity=".18"/>
    <path d="M5 13h78v6H5zm0 17h78v6H5z" fill="#a97750" ${outline}/>
    <path d="M8 4h7v35H8zm23 0h7v35h-7zm23 0h7v35h-7zm23 0h7v35h-7z" fill="#c59464" ${outline}/>
    ${gate ? `<path d="M33 8h15v31H33z" fill="#ead0a1" stroke="${ink}" stroke-width="2"/><path d="M40 11v27" stroke="#a97750" stroke-width="2"/>` : ""}
  `);
}

function well() {
  return svg(64, 72, `
    <ellipse cx="32" cy="67" rx="27" ry="4" fill="#314b48" opacity=".2"/>
    <path d="M8 34h48v29H8z" fill="#a57b5e" ${outline}/>
    <path d="M13 39h38v16H13z" fill="#537d78"/>
    <path d="M13 41h38v5H13z" fill="#87b3a5"/>
    <path d="M6 31h52v8H6z" fill="#d3b38a" ${outline}/>
    <path d="M13 8h6v26h-6zm32 0h6v26h-6z" fill="#815b45" ${outline}/>
    <path d="M9 9 32 2l23 7v7H9z" fill="#d98568" ${outline}/>
    <path d="M22 8h20" stroke="#f3b07b" stroke-width="3"/>
    <path d="M28 18h8v15h-8z" fill="#815b45"/>
  `);
}

function tower() {
  return svg(80, 132, `
    <ellipse cx="40" cy="126" rx="32" ry="5" fill="#314b48" opacity=".2"/>
    <path d="M15 44h50v78H15z" fill="#b49a7c" ${outline}/>
    <path d="M10 45 40 14l30 31v10H10z" fill="#758a83" ${outline}/>
    <path d="M17 45 40 21l22 24" fill="none" stroke="#aab7a3" stroke-width="4"/>
    <path d="M27 67h26v31H27z" fill="#6c827f" ${outline}/>
    <path d="M32 73h16v25H32z" fill="#f0c879"/>
    <path d="M15 104h50v18H15z" fill="#a58a70"/>
    <path d="M20 110h40m-40 7h40" stroke="#d3b99a" stroke-width="3"/>
    <path d="M31 48h18v10H31z" fill="#e1c49b"/>
    <path d="M36 47h8v8h-8z" fill="#78a39c"/>
    <path d="M37 9h6v12h-6z" fill="#805b45"/>
  `);
}

function windmill() {
  return svg(104, 136, `
    <ellipse cx="52" cy="131" rx="36" ry="4" fill="#314b48" opacity=".2"/>
    <path d="M30 50h44v73H30z" fill="#e6d3ac" ${outline}/>
    <path d="M24 52h56l-7-28H31z" fill="#c8755e" ${outline}/>
    <path d="M31 32h42m-38 8h34" stroke="#e9a47b" stroke-width="3"/>
    <path d="M45 83h14v40H45z" fill="#845a42" ${outline}/>
    <path d="M34 65h12v14H34zm24 0h12v14H58z" fill="#8bbab1" ${outline}/>
    <circle cx="52" cy="24" r="6" fill="#efd18c" ${outline}/>
    <path d="M49 18 41 2l8 3 3 13m6 3 16-8-3 8-13 5m-8 7-16 8 3-8 13-5" fill="#f0e2c2" ${outline}/>
    <path d="M44 120h25" stroke="#a7815c" stroke-width="4"/>
  `);
}

function gazebo() {
  return svg(100, 112, `
    <ellipse cx="50" cy="106" rx="39" ry="4" fill="#314b48" opacity=".2"/>
    <path d="M20 40 50 14l30 26v9H20z" fill="#8eaa8e" ${outline}/>
    <path d="M27 39h46" stroke="#c8d6a6" stroke-width="4"/>
    <path d="M27 48h6v48h-6zm40 0h6v48h-6zm-20 0h6v48h-6z" fill="#a97652" ${outline}/>
    <path d="M17 94h66v8H17z" fill="#a97652" ${outline}/>
    <path d="M33 63h34v5H33zm0 15h34v5H33z" fill="none" stroke="#d7bd91" stroke-width="2"/>
  `);
}

function arch() {
  return svg(88, 88, `
    <ellipse cx="44" cy="83" rx="40" ry="4" fill="#314b48" opacity=".2"/>
    <path d="M7 80V43C7 20 24 6 44 6s37 14 37 37v37H67V43c0-14-9-23-23-23s-23 9-23 23v37z" fill="#c4b397" ${outline}/>
    <path d="M14 57h12v23H14zm48 0h12v23H62z" fill="#a8987e"/>
    <path d="M30 23h28" stroke="#ded0b3" stroke-width="4"/>
    <path d="M8 77h72" stroke="#dfcfac" stroke-width="4"/>
  `);
}

function chest() {
  return svg(56, 48, `
    <ellipse cx="28" cy="44" rx="22" ry="3" fill="#314b48" opacity=".2"/>
    <path d="M7 20h42v22H7z" fill="#a96c45" ${outline}/>
    <path d="M7 18h42v9H7z" fill="#d39a5d" ${outline}/>
    <path d="M12 31h32v6H12z" fill="#c1844d"/>
    <path d="M25 25h7v11h-7z" fill="#f0cf84" ${outline}/>
    <circle cx="28.5" cy="31" r="2" fill="#77523d"/>
  `);
}

function crystal(color, light) {
  return svg(64, 80, `
    <ellipse cx="32" cy="74" rx="24" ry="4" fill="#314b48" opacity=".2"/>
    <path d="m32 5 17 28-4 32H19l-4-32z" fill="${color}" ${outline}/>
    <path d="m32 5 3 60h10l4-32z" fill="${light}"/>
    <path d="m32 5-9 29 9 2z" fill="#ffffff" opacity=".55"/>
    <path d="M20 65h25" stroke="${light}" stroke-width="3"/>
  `);
}

function shrub(flowers = false) {
  return svg(64, 48, `
    <ellipse cx="32" cy="44" rx="27" ry="3" fill="#314b48" opacity=".18"/>
    <circle cx="20" cy="28" r="14" fill="#568b68" ${outline}/>
    <circle cx="39" cy="25" r="17" fill="#6fa575" ${outline}/>
    <circle cx="49" cy="31" r="10" fill="#4d8261"/>
    <circle cx="35" cy="17" r="6" fill="#91bd7a"/>
    ${flowers ? `<circle cx="17" cy="25" r="3" fill="#f0b7a0"/><circle cx="43" cy="29" r="3" fill="#f3d48f"/><circle cx="32" cy="37" r="3" fill="#e8a9b5"/>` : ""}
  `);
}

function mushrooms() {
  return svg(56, 44, `
    <ellipse cx="27" cy="40" rx="22" ry="3" fill="#314b48" opacity=".18"/>
    <path d="M16 27h11v11H16z" fill="#f0dfc1" ${outline}/>
    <path d="M12 27c0-11 20-11 20 0z" fill="#d67860" ${outline}/>
    <circle cx="19" cy="23" r="2" fill="#ffe6aa"/><circle cx="26" cy="20" r="2" fill="#ffe6aa"/>
    <path d="M34 31h9v8h-9z" fill="#f0dfc1" ${outline}/>
    <path d="M31 31c0-8 15-8 15 0z" fill="#d8a85f" ${outline}/>
    <circle cx="38" cy="27" r="2" fill="#fff0bd"/>
  `);
}

function banner(color, light) {
  return svg(40, 72, `
    <path d="M7 4h27v6H7zM10 10h3v54h-3z" fill="#79553d" ${outline}/>
    <path d="M13 13h20v37l-10 8-10-8z" fill="${color}" ${outline}/>
    <path d="M18 20h10v20H18z" fill="${light}" opacity=".9"/>
    <path d="M23 18v24m-8-12h16" stroke="#f8e9c9" stroke-width="3"/>
    <path d="M20 29h7v4h-7z" fill="${color}"/>
  `);
}

function playerSheet({ shirt = null, hairColor = "#583d36", skin = "#edc9a6" } = {}) {
  let frames = "";
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      const x = col * 32, y = row * 32;
      const back = row === 4;
      const side = row === 5;
      const step = col === 0 ? -2 : col === 2 ? 2 : 0;
      const hair = back ? "#704a3b" : hairColor;
      frames += `
        <g transform="translate(${x} ${y})">
          <ellipse cx="16" cy="29" rx="9" ry="2" fill="#405650" opacity=".28"/>
          <path d="M10 ${side ? 23 : 22}h5v7h-5zm8 0h5v7h-5z" fill="#59443d"/>
          <path d="M9 15h14v9H9z" fill="${shirt || (row % 2 ? "#79a9a2" : "#d88768")}" stroke="#49352f" stroke-width="1"/>
          <path d="M7 16h4v8H7zm14 0h4v8h-4z" fill="#e8d0ad"/>
          <path d="M10 7h13v9H10z" fill="${skin}" stroke="#49352f" stroke-width="1"/>
          <path d="M9 7h15v5H9z" fill="${hair}"/>
          <path d="M9 9h4v8H9z" fill="${hair}"/>
          ${back ? "" : side
            ? `<circle cx="19" cy="12" r="1" fill="#49352f"/>`
            : `<circle cx="12" cy="12" r="1" fill="#49352f"/><circle cx="20" cy="12" r="1" fill="#49352f"/>`}
          <path d="M10 ${side ? 24 + step : 24 + step}h5v4h-5zm8 ${24 - step}h5v4h-5z" fill="#715747"/>
        </g>`;
    }
  }
  return svg(96, 192, frames);
}

function cafe() {
  return svg(160, 128, `
    <ellipse cx="80" cy="121" rx="75" ry="6" fill="#314b48" opacity=".2"/>
    <path d="M12 47h136v66H12z" fill="#eed9b7" ${outline}/>
    <path d="M6 48 20 13h120l14 35v11H6z" fill="#c86458" ${outline}/>
    <path d="M7 48 52 5l44 43v13H7z" fill="#b9564c" ${outline}/>
    <path d="M15 47 52 13l35 34H15z" fill="#d97859"/>
    <path d="M22 43 52 16l29 28H22z" fill="none" stroke="#f2a06e" stroke-width="3"/>
    <path d="M97 47 116 20h25l13 27v14H97z" fill="#d58a55" ${outline}/>
    <path d="M103 44h43m-38-8h32m-26-8h20" stroke="#f0bd73" stroke-width="3"/>
    <path d="M35 28h36M27 37h53M112 25v34m17-35v35" stroke="#b65c4e" stroke-width="3"/>
    <path d="M18 67h30v30H18zM112 67h30v30h-30z" fill="#82aaa3" ${outline}/>
    <path d="M24 73h18v18H24zm94 0h18v18h-18z" fill="#f4cf87"/>
    <path d="M33 67v30m94-30v30M18 82h30m64 0h30" stroke="#f2e3c5" stroke-width="2"/>
    <path d="M66 70h28v43H66z" fill="#9a6348" ${outline}/>
    <path d="M70 75h20v19H70z" fill="#f4c982"/>
    <circle cx="88" cy="100" r="2" fill="#f2d89e"/>
    <path d="M54 49h52v17H54z" fill="#f5e4c7" ${outline}/>
    <path d="M60 53h40v8H60z" fill="#bf6956"/>
    <text x="80" y="60" text-anchor="middle" fill="#fff1d2" font-size="7" font-family="sans-serif" font-weight="700">EMBER CAFE</text>
    <path d="M8 112h144v7H8z" fill="#9b694c"/>
    <path d="M12 118h10v6H12zm126 0h10v6h-10z" fill="#bf8d62"/>
    <circle cx="12" cy="103" r="6" fill="#6ea576"/><circle cx="20" cy="105" r="5" fill="#e7ad91"/>
    <circle cx="148" cy="104" r="6" fill="#6ea576"/><circle cx="140" cy="105" r="5" fill="#f0c77d"/>
  `);
}

const assets = {
  "player.svg": playerSheet(),
  "npc-rose.svg": playerSheet({ shirt: "#d88778", hairColor: "#78533e", skin: "#edc9a6" }),
  "npc-amber.svg": playerSheet({ shirt: "#d5a755", hairColor: "#493936", skin: "#d9a780" }),
  "npc-lake.svg": playerSheet({ shirt: "#7395ad", hairColor: "#5b4135", skin: "#f0d2b0" }),
  "npc-lilac.svg": playerSheet({ shirt: "#9586b4", hairColor: "#865f46", skin: "#e9c2a3" }),
  "cafe.svg": cafe(),
  "tree-round.svg": tree(),
  "tree-blossom.svg": tree({ leaves: "#c9845f", light: "#e7ad78", fruit: "#f0d08a", width: 80, height: 96 }),
  "tree-autumn.svg": tree({ leaves: "#c18a49", light: "#e3bd68", fruit: "#f0d08a", width: 80, height: 104 }),
  "tree-gold.svg": tree({ leaves: "#c99a45", light: "#ead277", fruit: "#f5df9a", width: 88, height: 100 }),
  "tree-rust.svg": tree({ leaves: "#b97050", light: "#d89663", fruit: "#efc17d", width: 84, height: 98 }),
  "tree-pine.svg": pine(),
  "house-rose.svg": cottage({ roof: "#d97865", wall: "#f0d6b7", door: "#9b6048" }),
  "house-sky.svg": cottage({ roof: "#668a9e", wall: "#ead9be", door: "#936347" }),
  "house-sage.svg": cottage({ roof: "#638a70", wall: "#f1dfbf", door: "#8d6048" }),
  "house-stilt.svg": cottage({ roof: "#d08a62", wall: "#ead5b0", door: "#875940", stilt: true }),
  "house-thatch.svg": cottage({ roof: "#b88a4e", wall: "#ead7b4", door: "#916347", thatch: true }),
  "windmill.svg": windmill(),
  "stall-berry.svg": market("#d87560", "#f0d6af"),
  "stall-lake.svg": market("#638b9b", "#f1dfbf"),
  "well.svg": well(),
  "tower.svg": tower(),
  "gazebo.svg": gazebo(),
  "arch.svg": arch(),
  "lamp.svg": lamp(),
  "sign.svg": signpost(),
  "fence.svg": fence(),
  "gate.svg": fence(true),
  "banner-blue.svg": banner("#668ca2", "#98beb6"),
  "banner-red.svg": banner("#cb725c", "#e7ba7d"),
  "rock.svg": svg(56, 52, `
    <ellipse cx="28" cy="48" rx="25" ry="3" fill="#314b48" opacity=".2"/>
    <path d="m5 43 4-19 14-13 16 3 12 13-2 17z" fill="#8f9580" ${outline}/>
    <path d="m12 25 12-10 5 2-8 13m12-11 10 5 6 9" fill="none" stroke="#c1bba1" stroke-width="3"/>
    <path d="m19 39 5-9 10 1 4 8z" fill="#777e70"/>
  `),
  "shrub.svg": shrub(),
  "shrub-flowers.svg": shrub(true),
  "mushrooms.svg": mushrooms(),
  "chest.svg": chest(),
  "crystal-blue.svg": crystal("#5d9fa7", "#9bd5c5"),
  "crystal-violet.svg": crystal("#8272ad", "#c5a5d4"),
};

await mkdir(output, { recursive: true });
await Promise.all(
  Object.entries(assets).map(([name, content]) => writeFile(new URL(name, output), content))
);
console.log(`Generated ${Object.keys(assets).length} original pixel-town assets.`);

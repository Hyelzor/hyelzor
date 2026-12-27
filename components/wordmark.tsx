/** The cut lines, chromatic offsets and metal share one scalable letterform. */
export function Wordmark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1400 340" preserveAspectRatio="none" className="wordmark">
      <defs>
        <linearGradient id="alloy" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#a9eaff" />
          <stop offset=".2" stopColor="#ffffff" />
          <stop offset=".46" stopColor="#fffaff" />
          <stop offset=".5" stopColor="#b9c7ea" />
          <stop offset=".51" stopColor="#ffffff" />
          <stop offset=".82" stopColor="#f1f5ff" />
          <stop offset="1" stopColor="#beccff" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#32faff" />
          <stop offset=".12" stopColor="#ffffff" stopOpacity="0" />
          <stop offset=".88" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#ff3fb9" />
        </linearGradient>
        <linearGradient id="signal">
          <stop stopColor="#5dffff" />
          <stop offset=".33" stopColor="#006fff" />
          <stop offset=".67" stopColor="#7a40ff" />
          <stop offset="1" stopColor="#ff25af" />
        </linearGradient>
        <g id="letters" transform="translate(90) skewX(-14)" fillRule="evenodd">
          <path d="M5 8 52 42V149H124V49H170V290H124V204L135 192H52V284L5 325Z" />
          <path d="M185 49H236L275 143 313 49H364L299 190V280L251 313V190Z" />
          <path d="M378 49H546L535 86H424V149H513V189H424V251H546V290H378Z" />
          <path d="M570 49H618V250H737L725 290H570Z" />
          <path d="M759 49H936V85L817 252H939V290H756V254L875 87H759Z" />
          <path d="M994 49H1103L1132 78V258L1099 290H990L958 259V82ZM1018 86 1004 100V240L1018 252H1071L1086 238V100L1071 86Z" />
          <path d="M1157 49H1294L1329 81V163L1297 195H1276L1376 330L1306 294L1229 195H1202V290H1157V88L1170 78ZM1202 86V156H1269L1283 142V99L1270 86Z" />
        </g>
        <clipPath id="uncut">
          <path d="M0 0H1400V67H0ZM0 69H1400V150H0ZM0 156H1400V168H0ZM0 180H1400V254H0ZM0 256H1400V340H0Z" />
        </clipPath>
        <clipPath id="tear">
          <path d="M0 69H380V75H0ZM0 150H1400V154H0ZM0 169H1400V177H0ZM20 254H500V256H20ZM940 73H1400V77H940Z" />
        </clipPath>
        <g id="plate">
          <use href="#letters" x="-4" y="1" fill="#03eeff" />
          <use href="#letters" x="5" y="-1" fill="#ff2ba9" />
          <use href="#letters" fill="url(#alloy)" />
          <use href="#letters" fill="url(#edge)" />
        </g>
      </defs>
      <use href="#plate" clipPath="url(#uncut)" />
      <g clipPath="url(#tear)">
        <g className="glitch-band">
          <use href="#letters" fill="#ff00c9" x="24" />
          <use href="#letters" fill="#20ffff" x="-39" />
          <use href="#plate" x="-15" />
        </g>
      </g>
      <g transform="translate(90) skewX(-14)" stroke="#15132f" fill="none">
        <path
          strokeWidth="1.6"
          d="M29 27V80L37 88V148M125 280V235L149 212V190M196 59H229L244 98M389 263H408L426 280H519M996 63H1077L1107 92M969 251V193L979 183M1166 278V210L1180 196V110M1325 117V88L1303 66H1269M1263 225L1317 297"
        />
        <path
          strokeWidth="3"
          d="M160 52V116M47 124V133M284 218V271M379 247H417M1079 191V234M1321 99V151"
          strokeDasharray="3 2 1 2 5 1"
        />
        <path
          strokeWidth="1"
          d="M154 61V113M15 109V173M388 270H411M789 75H863M1103 104V134M1210 167H1241M1318 112V148"
        />
        <path
          strokeWidth="4"
          d="M7 138H35M127 158H175M180 188H278M278 161H367M394 257H445M822 250H898M942 191H971M1046 111H1120M1177 184H1239M1282 179H1321"
        />
      </g>
      <g fill="none" strokeWidth="1.5" stroke="#e3fcff">
        <path d="M6 326 24 251M61 108 86 5M185 291 194 254 220 234 228 199M240 42H286L304 34H331M412 280 425 226M1029 41H1103L1123 62H1202M1147 289 1169 198M1302 41H1374M1378 332 1368 281" />
        <path
          stroke="url(#signal)"
          strokeWidth="3"
          d="M38 248 53 184M64 73 80 10M160 40H271M294 68H353M316 151H413M342 293H427M901 88H1009M1032 63H1137M1176 106H1278M1282 293 1350 327M1392 85 1375 151"
        />
        <path
          stroke="url(#signal)"
          strokeWidth="5"
          d="M19 179H111M205 168H302M355 181H488M935 175H1028M1102 190H1195M1285 155H1386"
        />
        <path d="M0 181H46M110 155H221M356 176H429M996 165H1040M1140 176H1259M1312 151H1398" />
      </g>
    </svg>
  );
}

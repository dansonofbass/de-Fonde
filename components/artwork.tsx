/** Provisional original vector artwork; replace with approved de Fønde artwork. */
export function Artwork() {
  return (
    <div className="artwork" aria-hidden="true">
      <svg viewBox="0 0 620 430" fill="none">
        <defs>
          <linearGradient
            id="wing"
            x1="160"
            y1="390"
            x2="450"
            y2="130"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#1477ff" />
            <stop offset=".52" stopColor="#7137ed" />
            <stop offset="1" stopColor="#171345" />
          </linearGradient>
          <linearGradient
            id="bars"
            x1="240"
            y1="290"
            x2="540"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#b5c9ff" />
            <stop offset="1" stopColor="#a45cf1" />
          </linearGradient>
        </defs>
        <g opacity=".65" stroke="url(#bars)">
          {Array.from({ length: 17 }, (_, i) => (
            <g key={i} transform={`translate(${180 + i * 23} ${295 - i * 12})`}>
              <path d="M0 -33V27" />
              <rect
                x="-6"
                y={i % 3 === 0 ? -13 : -25}
                width="12"
                height={i % 3 === 0 ? 31 : 25}
                rx="1"
                fill="url(#bars)"
                stroke="none"
              />
            </g>
          ))}
        </g>
        <path
          d="M45 360C150 340 163 276 230 290S331 239 373 240 446 193 486 165 550 177 595 99"
          stroke="white"
          strokeWidth="3"
        />
        <path
          d="M145 418C208 310 282 286 364 271C390 250 406 219 393 195C372 165 326 174 292 163C236 146 205 109 206 57C223 119 261 134 330 145C269 118 249 89 258 32C265 93 288 119 359 143C330 113 323 84 334 49C334 102 359 121 404 148C426 162 441 181 443 199L486 226L447 225C444 272 412 296 404 328C394 365 422 380 452 422Z"
          fill="#171345"
        />
        <path
          d="M162 416C228 327 293 303 365 279C349 308 319 340 280 355C236 374 224 403 218 430Z"
          fill="url(#wing)"
        />
        <path
          d="M218 430C237 370 320 365 375 295C398 270 403 247 398 224C377 237 357 240 341 228C333 218 345 197 361 195L322 182C351 184 384 178 404 188C421 200 417 226 412 248C404 276 419 298 404 328C388 354 371 355 359 331C333 359 307 366 279 378L263 430Z"
          fill="white"
        />
        <path d="M365 195C380 187 399 193 404 199L386 203Z" fill="#111139" />
        <circle cx="393" cy="195" r="3" fill="white" />
        <path
          d="M205 418C240 353 306 326 350 312C309 347 282 365 263 401"
          stroke="#9b7eff"
          strokeWidth="3"
        />
      </svg>
      <span>Decorative illustration</span>
    </div>
  );
}

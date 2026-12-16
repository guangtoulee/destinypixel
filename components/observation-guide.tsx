const palm = [
  { key: "heartLine", color: "#a74051", path: "M201 131Q166 159 115 132" },
  { key: "headLine", color: "#315784", path: "M96 148Q127 163 191 176" },
  { key: "lifeLine", color: "#99701a", path: "M95 153C138 167 140 204 124 232" },
  { key: "fateLine", color: "#387563", path: "M148 223C158 182 143 166 146 125" },
] as const;
const face = [
  { key: "browEye", color: "#315784", path: "M96 118Q112 108 135 119 M165 119Q187 108 204 118 M98 131Q116 119 134 131Q116 143 98 131 M166 131Q184 119 202 131Q184 143 166 131" },
  { key: "nose", color: "#99701a", path: "M149 134Q148 154 143 159Q153 165 157 159M138 156Q133 163 141 164M162 156Q167 163 159 164" },
  { key: "mouth", color: "#a74051", path: "M127 185Q140 179 150 181Q160 179 173 185Q152 201 127 185M127 185Q150 187 173 185" },
  { key: "jaw", color: "#387563", path: "M86 161C90 191 131 223 143 224Q150 226 157 224C169 223 210 191 214 161" },
] as const;
export type ObservationKey = (typeof palm | typeof face)[number]["key"];

function PalmOutline() {
  return <>
    <path fill="#fff9ef" d="M111 250C103 232 80 215 72 195L45 145C41 130 55 122 69 136L91 161C93 164 97 162 95 151L85 66C83 45 106 44 109 63L118 111Q121 117 122 110L121 40C121 17 146 17 147 39L150 107Q151 112 154 105L159 50C162 28 184 30 184 52L181 115Q183 120 185 115L196 81C202 63 221 69 218 89C218 89 206 136 205 162C205 205 174 225 175 250"/>
    <g opacity=".42" strokeWidth="1">
      <path d="M103 224Q120 236 171 231M111 236Q146 241 172 236M81 161Q102 183 92 203M101 125Q118 115 126 118M163 116Q171 114 178 120M177 215Q169 202 196 177M50 145L58 140M92 80L102 79M99 98L107 97M129 65L140 65M130 88L143 88M164 73L177 74M163 94L176 95M198 98L209 101M193 111L204 114"/>
    </g>
  </>;
}
function FaceOutline() {
  return <>
    <path fill="#fff9ef" d="M87 158C63 39 112 31 150 31C188 31 237 39 213 158C204 197 165 224 150 224C135 224 96 197 87 158Z"/>
    <path d="M85 126C72 109 64 145 88 165M215 126C228 109 236 145 212 165M84 115Q91 55 124 69Q151 77 177 67Q209 58 215 115M114 210Q115 236 105 244M186 210Q185 236 195 244"/>
    <g strokeWidth="1" opacity=".48">
      <path d="M112 127Q114 141 121 128M179 128Q186 141 188 127M98 142Q111 147 129 140M202 142Q189 147 171 140M108 103Q128 96 136 106M192 103Q172 96 164 106M143 202Q150 204 157 202"/>
      <path strokeDasharray="3 5" d="M150 42V237M60 109H240M60 170H240"/>
    </g>
    <circle cx="116" cy="130" r="2.5" fill="currentColor" /><circle cx="184" cy="130" r="2.5" fill="currentColor"/>
  </>;
}

// The diagram is a key for the observation fields. It never reads a photo.
export function ObservationGuide({ mode, labels, active, title, highlight }: {
  mode:"palm"|"face";
  labels: Record<ObservationKey,string>;
  active?: string;
  title: string;
  highlight: (key: ObservationKey) => void;
}) {
  const parts = mode === "palm" ? palm : face;
  const marked = parts.find(part => part.key === active)?.key;
  return (
    <figure className="insight-guide">
      <svg viewBox="0 0 300 270" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#ad8547" strokeWidth=".8" opacity=".54">
          <circle cx="150" cy="135" r="127" />
          <circle cx="150" cy="135" r="121" strokeDasharray=".2 5.1" strokeWidth="2.2" />
          <circle cx="150" cy="135" r="99" />
          <ellipse cx="150" cy="135" rx="147" ry="50" transform="rotate(-18 150 135)"/>
          <path d="M18 135H62M238 135H282M245 45L247 53L255 55L247 57L245 65L243 57L235 55L243 53ZM43 66L44 71L49 72L44 73L43 78L42 73L37 72L42 71Z" />
        </g>
        <g stroke="#625775" color="#625775" strokeWidth="1.65">
          {mode==="palm" ? <PalmOutline/> : <FaceOutline/>}
        </g>
        {parts.map(({ key,color,path }) => (
          <path key={key} d={path} stroke={color} strokeWidth={key===marked?4:2.6}
            opacity={!marked || marked===key ? 1 : .48}/>
        ))}
      </svg>
      <figcaption>
        <strong>{title}</strong>
        <div>
          {parts.map(({key,color}) => (
            <a key={key} href={`#observe-${key}`} data-lit={key===marked} onFocus={()=>highlight(key)}
              onPointerEnter={()=>highlight(key)} style={{color}}>
              <i aria-hidden />{labels[key]}
            </a>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

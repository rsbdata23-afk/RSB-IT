import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  LayoutDashboard, Boxes, Laptop, Users, Ticket as TicketIcon, FileBarChart,
  Package, Search, Bell, ChevronDown, Plus, X, Filter, Download, Building2,
  AlertTriangle, CheckCircle2, Clock, Wrench, ShieldAlert, Archive, ArrowUpRight,
  MoreHorizontal, Barcode, MapPin, Mail, Phone, Calendar, TrendingUp,
  UploadCloud, FileSpreadsheet, CheckCircle, AlertCircle, Sun, Moon, ShoppingCart, Trash2, Link2, Copy, Video, Eye, EyeOff
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts";
import * as XLSX from "xlsx";
import { storage } from "./storage";

/* ---------------------------------------------------------
   DESIGN TOKENS — RSB brand (from company logo)
   bg:        #F3F1EC   warm off-white page
   surface:   #FFFFFF   cards, white with soft 3D shadow
   navy       #074A80   sidebar / asset-tag chip (brand)
   red        #ED3337   primary CTA / active nav (brand)
   teal   (available/success) #0EA98B
   blue   (assigned/info)     #2F6FED
   amber  (pending/warning)   #F1A324
   coral  (critical/damaged)  #ED3337
   violet (admin/reserved)    #8B5CF6
--------------------------------------------------------- */
/* ---------------------------------------------------------
   THEME SYSTEM — light & dark palettes share the same keys.
   `C` is mutated in place (Object.assign) whenever the theme
   is toggled, and the derived tokens below (SHADOW_*, and the
   *_META lookups used for status/priority chips) are recomputed
   at the same time via applyTheme(). Every component just reads
   C.xxx / STATUS_META[...] at render time, so nothing else in
   the file needs to change when the theme switches.
--------------------------------------------------------- */
const LIGHT_PALETTE = {
  bg: "#F3F1EC", surface: "#FFFFFF", surface2: "#F6F3ED", surface3: "#ECE7DC",
  border: "#EAE4D6", borderStrong: "#D9D0BC",
  t1: "#1B2430", t2: "#69707C", t3: "#9BA1AC",
  navy: "#074A80", navyDark: "#053761", navyBg: "#E7EFF6", navyText: "#074A80",
  red: "#ED3337", redDark: "#D01F23", redBg: "#FCE7E7", redText: "#C41419",
  teal: "#0EA98B", tealBg: "#E1F7F0", tealText: "#0A7C63",
  blue: "#2F6FED", blueBg: "#E9F0FF", blueText: "#1D4FC7",
  amber: "#F1A324", amberBg: "#FEF2DC", amberText: "#A8690C",
  coral: "#ED3337", coralBg: "#FCE7E7", coralText: "#C41419",
  violet: "#8B5CF6", violetBg: "#F1E9FE", violetText: "#6D28D9",
  neutralBg: "#EDEBE6", neutralText: "#69707C",
  shadowRgb: "27,36,48",
};

const DARK_PALETTE = {
  bg: "#12151B", surface: "#1B1F27", surface2: "#20242D", surface3: "#262B35",
  border: "#2A2F3A", borderStrong: "#3A404C",
  t1: "#E7E9ED", t2: "#A0A6B0", t3: "#6B7280",
  navy: "#3E9AE8", navyDark: "#1E6FB8", navyBg: "#16324A", navyText: "#8FC5F0",
  red: "#FF6266", redDark: "#ED3337", redBg: "#3A1517", redText: "#FF8A8D",
  teal: "#1BC9A0", tealBg: "#0F3830", tealText: "#4FE0BE",
  blue: "#5B93FF", blueBg: "#152A4D", blueText: "#8FB4FF",
  amber: "#FFB238", amberBg: "#3D2C0C", amberText: "#FFCB70",
  coral: "#FF6266", coralBg: "#3A1517", coralText: "#FF8A8D",
  violet: "#A78BFA", violetBg: "#2A2140", violetText: "#C4B0FC",
  neutralBg: "#262B35", neutralText: "#A0A6B0",
  shadowRgb: "0,0,0",
};

const THEMES = { light: LIGHT_PALETTE, dark: DARK_PALETTE };

// Mutable — properties get overwritten by applyTheme(), never reassigned as a whole.
const C = { ...LIGHT_PALETTE };

let SHADOW_SM, SHADOW_MD, SHADOW_LG;
let STATUS_META, TICKET_STATUS_META, PRIORITY_META, LICENSE_META;

function applyTheme(mode) {
  Object.assign(C, THEMES[mode] || LIGHT_PALETTE);

  SHADOW_SM = `0 1px 2px rgba(${C.shadowRgb},0.06), 0 1px 1px rgba(${C.shadowRgb},0.04)`;
  SHADOW_MD = `0 6px 16px rgba(${C.shadowRgb},0.08), 0 2px 6px rgba(${C.shadowRgb},0.05)`;
  SHADOW_LG = `0 14px 34px rgba(${C.shadowRgb},0.14), 0 4px 10px rgba(${C.shadowRgb},0.06)`;

  STATUS_META = {
    Available: { bg: C.tealBg, fg: C.tealText, dot: C.teal },
    Assigned: { bg: C.blueBg, fg: C.blueText, dot: C.blue },
    "Under Repair": { bg: C.amberBg, fg: C.amberText, dot: C.amber },
    Damaged: { bg: C.coralBg, fg: C.coralText, dot: C.coral },
    Scrap: { bg: C.neutralBg, fg: C.t2, dot: C.t3 },
    Reserved: { bg: C.violetBg, fg: C.violetText, dot: C.violet },
    Lost: { bg: C.coralBg, fg: C.coralText, dot: C.coral },
    Missing: { bg: C.coralBg, fg: C.coralText, dot: C.coral },
  };

  TICKET_STATUS_META = {
    Open: { bg: C.blueBg, fg: C.blueText },
    Assigned: { bg: C.violetBg, fg: C.violetText },
    "In Progress": { bg: C.amberBg, fg: C.amberText },
    "Waiting for User": { bg: C.neutralBg, fg: C.t2 },
    Resolved: { bg: C.tealBg, fg: C.tealText },
    Closed: { bg: C.neutralBg, fg: C.t3 },
  };

  PRIORITY_META = {
    Low: C.t2, Medium: C.blue, High: C.amber, Critical: C.coral,
  };

  LICENSE_META = {
    Genuine: { bg: C.tealBg, fg: C.tealText, dot: C.teal },
    Licensed: { bg: C.blueBg, fg: C.blueText, dot: C.blue },
    "OEM (BIOS-locked)": { bg: C.amberBg, fg: C.amberText, dot: C.amber },
    "Not activated": { bg: C.coralBg, fg: C.coralText, dot: C.coral },
    Unknown: { bg: C.neutralBg, fg: C.t2, dot: C.t3 },
  };
}
applyTheme("light");
const LOGO_DATA_URI = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAM0AAADFCAYAAAD373YEAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAABLsSURBVHhe7d0HnFTVvQfwP2VZ6krvKMRdQFCQIksRsCFNBB6CPn1PIAq+JBAjseALfmLLiwpRXzSJSmJsMYpRQMVIiQEkZFGkKgqoFDECCVWQDjm/s+fuXsad3Tkzs3fOnfl9/fDx3tmZ2Tt3zu+0W7ZC9qC7TwkRxayi+T8RxYihIbLE0BBZYmiILDE0RJYYGiJLDA2RJYaGyBJDQ2SJoSGyxNAQWWJoiCwxNESWGBoiSwwNkSWGhsgSQ0NkiaEhssTQEFliaIgsMTRElhgaIksMDZElhobIEkNDZImhIbLE0BBZYmiILDE0RJYYGiJLDA2RJYaGyBJDQ2SJoSGyxNAQWWJoiCwxNESWGBoiSwwNkSWGhsgSQ0NkiaEhssTQEFliaIgsMTRElhgaIksMDZElhobIEkNDZImhIbLE0BBZYmiILDE0RJYYGiJLDA2RJYaGyBJDQ2SJoSGyxNAQWWJoiCwxNESWGBoiSwwNkSWGhsgSQ0NkiaEhssTQEFliaIgsVcgedPcps0wUiJxTx2Tcwc3S4uQhaXHikHk0fiPq5JulYDA0lHI9j+6WHkd3ycAjO6Td8a/No7Fr2migWQoGu2eUckur1JVf1MyTy+pdKPn1L5IZ1ZqZn7iJoSGnfFGpmvwop4MOzy9q5JpH3cLQkJMQHrQ+/er1km1q2SUMDTnto8o5qtvWS+ZmNzKPpB5DQ87bXyFLxtbu7ExwQjF71vE7jWVIj7Zmzd6+A4dl9efbzZrI4rWbzVJq4POcUaNq8XLNwuVUW7xm82n75r8vO1/OalTbrNlbo/b5XrXvYcvOvbJlx169HC9MVb+2e9m3ZtiCnj1zPjQoVPMeGKMKWbZ5JDnWbNpRVEhe//sn5tHyUVsFBKHv26GlDOneNumfJRmwPy6/4xnZe7CwkCMw028ZqpeTZevOfbrywn5/veCTuEKE4CzY9Tdp7ju+w9D4lFdgIuHLfG7BKnl8VkFRoUkGhGXCsO4ycWh3J4PiCSIwJXmjYL08pva5bcs/4MgOeXrvCrPG0BQJKjB++w4ekfv/sFAem11gHokfgjLluoucDgukKjB+767dIiPve8mqwnp1zzLpcXS3XmZolFQExi+eL9GD1mX6pGGqG9bGPOIuFwLjQYU17pFZMXeV2x/fL/NVNw0y/oyAVAcGep93lsx7cIwOgA1s+3uP/w8DEwd83zOmXK23IxaYil5XuZZZC5ZToXEhMJ4OrRpZBcdrYc5seIZ5xF2uBcYP23FljDOlL1drbpaC5UxoXAqMB8F55a5rzFp0CAwChue7zuXAeKbfMiymqe63U3TcxonQuBgYD7pqfc5radZKNu2mAQxMEqEc3HXdRWYtOpxqk4ouWspD43JgPKV9gdj+/7q0o1lzV1gC48E+Lauygn0Vs8xScFIamjAEBtDaYFtLMm38ALPkrhf+slq6TXgiNIHxTBzW3SxFtzSrrlkKTspCE5bAeFDQIuEzIFAuQ2BufHiWWQtPYCCWWcj9mdLShC0w0KfDt7sKJQXJJWEOjKesLloqJgMCD00YAwMY6EdOP5cUJFekQ2CgrH2MyYCgBRqasAbG00Ftv5+rM2bpEhjoG8NkQNACO40m0cBcPvlZs1Q2zPHjH1oGFJhkhRTb4J1ciPdf//TNejkemM3yzrL2Tp9PlsjT++MNDLbx1iffNmv20Epcr35/Igd8cUpTv8nPmDU3BBYanLw45dq+Zs1e1cH3mCU7CA7ONE7kd3tue2pu0cmc6GvPe2C0XrYV2RKUp/mqoop3siIZBTbRA78uhialU85BwDQrzlx+fPYy80j8knWx2H1qezKFt//j5eLsZNqHxoMvDtfNuOCshvFfDRlG/qtm00HGhAY1XqKX2/rtMwcK44HxXSZJ5PO6UtH5ZUxoYJHlFYKRcM27J5HaE+O7TAoOPm+8klnRJUtGhSZRkbNcuHAqHpjNW/bYTfoMapwGn44BwgQAPhuuLwrDyaw20n72zC+RmSRoPOrBovO3AIU+2RecoTvi1a5ozXAlo+019H7JnD1LdP/F4/4XFyU0kVAeMqalQc0XeXDSBo5Z+AMD5XEXGxzTQMHEvwlD8/W09uE5P9UBjeWs33TzRjnfKSgeGRMaXPOSyEHOkgIS5BeKFg0BQm2fKeFB99fFmbeMCA3uDJPoNS/PL1hlloqh5cGByiChBUJ4Ehlch8UbBe61MpDWocFAFDXz1PH9zSPxQTCizeKk6kAlxofosqHbma5cPQgcytCglkUYov3bMWOyHgfg7ibJGLiW9uUhTEG3Nh7dZYvjrjlhgDM4XJxuhlCGBnfCxCkt3oA58l8yz6KO5cvDSY2YKEgFTOdivJZuXD6LIJShwVgC17uXd0HFbVNvfarss3yxPeMenhX3cZtEYbyWbmOcWG6skSqhHdOUd3DwvghCrFAz4q6cqYLJjkTu8O8aTL27WhGEeiKgvIKD9/PfuSVWOAiJa25S0eKgS+py7RwPVAQuCnVoINnBwRF5/51bbCE43SY+UW4tYGnQTUun1gYVQax32wxS6EMDyQwOugW/nTTMrMUHEwfYHpwCEnSrc2V39wpZIlw8kJsWoYFkBgc1dqLBwfbgnKk2Yx8NNDwu1syJcPHmJWkTGnAtOOCFp9GoB/R4BwHCiZDlBVPu6cTFM6TT8iznRK9L9yvv6/n9J5LiEgHcVTLRvzyQP/HJouMcONgbb5CScX0+buyBCYpEPlMyznBPprRqaTwutjjRYFsxeYB/uGkHJiES3W7vj+C6AOfsJVrpuDauScvQQJiC44ftfn7+t08ODTNUCMn4HlyRtqGBZAcnKPjz4eSutA4NJDM4QUm362Vw7CidLnlO+9BAmIKDyQAMntMFJjpi+WtypXGt5c2oewQkOqvm3wbvvCjcWjZZEBi8b6Jnafu3M5mzZ2gBbY6bYH8n47bArs2eZVRoIJHg+LcB1+u4CK0pZuA8yQxNot9hPHBaU+uxj5o1N2RE98wvjGMcG8ls+VxQHjcvSVTGhQbSOTgl3csgzDBd7ZqMDA2kY3DQnXL5ikdbOF+PLY1j0i046fbXCGK5ajYVMjo0kC7BQSvjYlcmXpgAcLWrmfGhgbAHB92YGx8J5o9EBcXVVgYYGiPMwcG9CVy93VE8cPmEi2MZD0PjE8bgjHtkdlp1y3Aphms3PI/E0EQIU3AQmHSaYi7va5eShaEpgevBwRgGV4GmU2BQAYQhMMDQROFqcFAb42436dIlw6wfrjQNUwXA0JTCpeDgbp9oXVAbh33Qj5bS+zw4ty1sB2QDO2ETZ7ten8Ap74leq54I7yRP/4mQ5XnCJmpfwCnxi9Zs1n8HBwGOR6pP2PQ+C+BvnuLcuLC3koGFJuwQnHgLLqUXds9ixMCQh6EhssTQEFliaIgsMTRElhgan9n3XCdVq1Q2a8n14p0jpWKFCmYtfB4a118a162pl6/IbyOj+pyrlzMRQ+Pzk9/Pl8NHj+tl3BywXk51vQy4d9ewnueYNTvISuVKFeXkqZJn928e3sMsuQuB2b77gF7u2qaZLN/4pV7ORAyNz4ebd5olkV7tz5Rd+78xa6Jr1niPXOc1qyeff7XHrJ2uW9vmzk9nV6pYQU6cOGnWRFo1rhP182SCwA9u1qpWRe4ZfalkZ1VSX0ZFKfj4C3lm3kpdG08a0UsXsJMnTwn+u+2pufLNkWP6dXdff4k+Mj62f2f9XHR1fvjrOTL5mj7SvF6ONKhdQ37+x8Xy/obCGtD2+X07tJTcpvVk1tKP5YfDustQ1ar8+f0Nsm7LP1WLU01uGNBF3ly2XrdE9zz/V6menaU+xyWSUy1bv9eUZxbo50KPdi1k/KAL5JDadrQwyz7ZJvu/OSyvLP5I/9yDluvHV/WSj7bslD0HDskvZxbI9j1fl7ofIqEA4yj90eMnpE6tavLdaTOloirk//+9QXKDOQEyp3q2PH3rcBn90Kty8PAxGXBBnlzd91y9XKNqlvzoN2/pU1tKei/83vNaNZIBXfNk6itL9Ps9e/sI/V4Q7TXYn03r1VKfo740OKO6NKxTU2YsXCuvLlmnXxetHMD3h3STC1RrVrVKlsxUz5+x+EP9uCsCD81zd4zQhfXjrYUFzIMdj5oehRbwxeLmeQ++/K5enzHlatmx54BMevLPcuz4SfnZ2MvUl1FD32l/7aYd0qx+jvzvf/aRHzz2ZlzPv+U/esqiNZtkxadfSfuzGuoC/bM/LtI/A4xJrv35K2ZN5IXJV8kTb74vSz7cop8/pn8nXbjPbdlQBeFCGf/oLP178RkwVrrk9qdLrJ1RAG98eKZ+LpS1H/xwE74ZU66RMVNfk692fy3fU4Vt2z/36fO6/u+7/dT2vacvG37y5itl2p/+Jhu/3KVPqRna4xy5bfrb4u8tlvZeYy7vJJt37JWFqzfJd5rUUV3X8+XeF/5a6muwP3FjwTt+O1c2bNulK62XfjJKRt3/sv590crBhKH5ukJ6aMYS/ZrX771OrrjrBfNTNwTaPevfNVcK1n3xrR3VSNVCZzetW1RQYN7yT6VLXlOzJrq2++lz7xQVLtSm6FcjAJClavQjx07oZbB9Pgo7anzolNtEVn72lV4G/G0VFD4P7jSJ/j0CA+jv79pX2JVDS4aC4v1er0sXrTuD7fCeG8t+8Js4rIf86vVlusBCY/X6f5ku5VNz3tet7E2DL1At5kYdGJgwtLseu0UOr0p7r865TWXlp//Qy13zmskHZjxT2mvOV/vwxXdW68AAxnNoUSBaOUCLiEB7LVp11Qoe83ULXRFoaLBDvObZb6CqTWcvPf3yVnRLKqBfpTRvkKML6O6vD+l1aK2a/RffWWPWRP9hJC8Qts+H7CqVi0LUWRXSFaaQgL/QwIje7eSlhWukSd1aupvz/SH5utXBlw479x7U/wecs+aFMVJd1Z1Bt8xT1n6IdHHHVvLOqs917T9pRE+pr7pBf1eFEdAytGhwhjRRXSQvhOgu7VStr7+y8JT2XjmqRUH3Dbq0birLNxTui9Je00K15K/5vmtUPN49maOVg36dz9Zd4Lq1qsvF57eS3/14uJNXcQYaGtSk6DJFylX99/Xb/mXWCmF8sWl7Ye3c6ewm6svZpJc96EMfOHTUrBUW9OVmfGL7fPSv/T9DjenNFAFaHnTbPOjHj+7XScYP7ioHDh9VXY6X9GD+nDMbnBZEuKJ7G1UzFwfOT7/vxuL3LWs/+KHrgu1Et3Nkn3P12cReVxOwr9Ed3e2bzEAr9uk/dpu1YqW9F8YcR8yMIjSsXfgdlvYa7M+tqpt2Qo3JPGgtvf0drRy0bdFA8ts2l1tH9lIBz5Hxj8yKuu9SKdDQoNYsyXHVBGPA7HdV7/ZFNWQnVdN7OxxaNqqtatLTC1I7VWDXFXWv7J7fUYVslemOoVJHV86vdfP6qrAVdjMAkwETfzVHTwjMWbahqHDUjAgfCtYPVB99RZQvvkOrxmr8UhyysvZDJFznc/Ov39LjHW9CA7IqV9THVcZOe021DM30dkBJ7++J9l5okVeZLiZm0U6eLO4uRXsN9ucHpjXy4DvxHotWDtCFm6rGMnf+br784S+ri1o31wQamuXrv5TLu+SatWKYORncrbVZKxxf5KpacelHW/V6bjPUkMWFFrXWKl/NDyjoXuG1fT5appXm59lZlYuO1XjwXP8YYK0q6JiS9qAwAbpEGLR77lTjm83b90Y9plFPdWf809pl7Qc/75hPnZrFfyrQ2477x1wmv3njPd09fUt1d9DawYeqkPdsd2bR8zylvVdXFTqvAkJL4I1DSnsN9ucHvu4sYDZww5eFrWi0crB03VYZ2C3PrBUe23JRpcp5F91tlssdmlrMjgzv1U4G57fRhWb1Z9t1l6Gf2onXXtxBDRLzpL0qLLdPn1c0CBx+YTuZuaS4tsUFbW8v36gKXOF4AN2ls5vUlQUrPtPrts9HN+u5+Sv1gBy18eD81nr7YIMaQDdSXRIMoNFiFXy8Tbcct4+8UP/58UGqkKMLhQK/RxXS3ue1lGsv6ajHJ+jTo9C/vLDkKVNMzd47+lIdwLlqwI/Bemn7IdLaTdtl6rgBugAiGKgEuqoxB4rzn94tnN5GQb3j6t66tUIXFSG9T4UKv2eIeg0K6iFVSZT0XtieGwd2kWfnrdTrKNDrVGi8K0ejvQb781m1P/H7PCPUd/Lqu4XjmGjlAO+LSZYb1O/Ee2LfoiV3DS9CI7LkZvtH5DCGhsgSQ0NkiaEhssTQEFliaIgsMTRElhgaIksMDZElhobIEkNDZImhIbLE0BBZYmiILDE0RJYYGiJLDA2RJYaGyBJDQ2SJoSGyxNAQWWJoiCwxNESWGBoiSwwNkSWGhsgSQ0NkiaEhssTQEFliaIgsMTRElhgaIksMDZElhobIEkNDZImhIbLE0BBZYmiILDE0RJYYGiJLDA2RJYaGyBJDQ2SJoSGyxNAQWWJoiKyI/BvFgywDoVVahgAAAABJRU5ErkJggg==";

const FONT_DISPLAY = '"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif';
const FONT_BODY = '"Inter", ui-sans-serif, system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace';

function useFonts() {
  useEffect(() => {
    const id = "assetdesk-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap";
    document.head.appendChild(link);
  }, []);
}

function usePrintStyles() {
  useEffect(() => {
    const id = "assetdesk-print-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      .print-only { display: none; }
      @media print {
        .no-print { display: none !important; }
        .print-only { display: block !important; }
      }
    `;
    document.head.appendChild(style);
  }, []);
}

/* ---------------------------------------------------------
   MOCK DATA
--------------------------------------------------------- */
const SITES = ["Head Office", "DLF TVO", "Alpha Sky 1", "Central Park", "Aditya Kutumb", "DLF DC3", "Vizag", "Yotta","M3M","Horizon","Godrej"];
const DEPTS = ["Engineering", "Finance", "Sales", "HR", "Operations", "IT", "Marketing", "Legal"];
const CATEGORIES = ["Laptop", "Desktop", "Printer", "UPS", "Mouse", "Keyboard", "Combo", "TV", "Walkie Talkie"];

/* ---------------------------------------------------------
   IMPORTED FROM USER'S SPREADSHEET (Windows_ofiice.xlsx)
   32 head-office devices, cleaned from the raw "Sheet2" register.
   Product/license keys are intentionally NOT carried into this
   client-side app — only license status is shown.
--------------------------------------------------------- */
const IMPORTED_DEVICES = [
  {"owner": "Umesh", "dept": "Accounts", "category": "Desktop", "brand": "Assembled", "serial": null, "os": "Windows 10 Pro", "office": "Office -2013", "osLicense": "Genuine", "purchaseDate": "2024-04-17", "assigned": true},
  {"owner": "Sumit", "dept": "Accounts", "category": "Desktop", "brand": "Assembled", "serial": null, "os": "Windows 10 Pro", "office": "Office 2013 Home/Business", "osLicense": "Genuine", "purchaseDate": null, "assigned": true},
  {"owner": "Sanjay", "dept": "Accounts", "category": "Desktop", "brand": "Lenovo", "serial": "PB00NXQW", "os": "Windows 10 Pro", "office": "Office 2013 Home/Business", "osLicense": "Genuine", "purchaseDate": null, "assigned": true},
  {"owner": "Sonakshi", "dept": "Accounts", "category": "Desktop", "brand": "Assembled", "serial": null, "os": "Windows 10 Pro", "office": "Office 2013 Home/Business", "osLicense": "Genuine", "purchaseDate": null, "assigned": true},
  {"owner": "Vivek Jha", "dept": "Accounts", "category": "Desktop", "brand": "Lenovo", "serial": "PG01Z3CA", "os": "Windows 10 Pro", "office": "Office 2013 Home/Business", "osLicense": "Genuine", "purchaseDate": null, "assigned": true},
  {"owner": "Harshit", "dept": "Hr", "category": "Desktop", "brand": "Dell", "serial": "HQ681T2", "os": "Windows 10 Pro", "office": "Ofice 2019", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2025-01-04", "assigned": true},
  {"owner": "Suresh Gupta", "dept": "Director", "category": "Laptop", "brand": "Unspecified", "serial": "8ZFT9G3", "os": "Windows 10 Pro", "office": "Not installed", "osLicense": "Unknown", "purchaseDate": "2024-05-20", "assigned": true},
  {"owner": "Aarush Gupta", "dept": "Director", "category": "Desktop", "brand": "Dell", "serial": null, "os": "win -10", "office": "Ms Office 2016 Act", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2024-07-06", "assigned": true},
  {"owner": "Mansi", "dept": "Ea", "category": "Desktop", "brand": "Dell", "serial": "46D5CP2", "os": "Windows 10 Pro", "office": "Ms Office 2020", "osLicense": "Genuine", "purchaseDate": "2024-10-20", "assigned": true},
  {"owner": "Tushar", "dept": "It", "category": "Desktop", "brand": "Assembled", "serial": null, "os": "windows 10 home", "office": "Office-2016", "osLicense": "Genuine", "purchaseDate": "2024-12-04", "assigned": true},
  {"owner": "Unassigned", "dept": "Head Office", "category": "Laptop", "brand": "Dell", "serial": "79F4WT2", "os": "Windows 10 Pro", "office": "Office 2019", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2024-09-13", "assigned": false},
  {"owner": "Fiyaz Alam", "dept": "Billing", "category": "Laptop", "brand": "Asus", "serial": "M6N0CX12D70424C", "os": "windows 10 update to 11 home single", "office": "Office 2010", "osLicense": "Genuine", "purchaseDate": null, "assigned": true},
  {"owner": "Ritu", "dept": "Accounts", "category": "Desktop", "brand": "Dell", "serial": "8MVWHK2", "os": "Windows 10 Pro", "office": "Office-2016", "osLicense": "Genuine", "purchaseDate": "2024-04-17", "assigned": true},
  {"owner": "Server", "dept": "Accounts", "category": "Desktop", "brand": "Dell", "serial": "31N48P2", "os": "Windows 10 Pro", "office": "Office 2019 Act", "osLicense": "Genuine", "purchaseDate": "2024-04-17", "assigned": true},
  {"owner": "Reception", "dept": "Admin", "category": "Desktop", "brand": "Assembled", "serial": null, "os": "windows 7", "office": "Ofiice 2010", "osLicense": "Genuine", "purchaseDate": "2024-04-17", "assigned": true},
  {"owner": "Mukesh Sethi", "dept": "Admin", "category": "Desktop", "brand": "Unspecified", "serial": null, "os": "Windows 10 Pro", "office": "Ms Office 2016", "osLicense": "Genuine", "purchaseDate": "2024-10-28", "assigned": true},
  {"owner": "Gudiya", "dept": "Admin", "category": "Laptop", "brand": "Dell-5400", "serial": "1ZLWY33", "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "Licensed", "purchaseDate": "2025-01-09", "assigned": true},
  {"owner": "Akash", "dept": "Hr", "category": "Laptop", "brand": "Dell", "serial": "2ZWB2H2", "os": "Windows 10 Pro", "office": "Ms Office 2019", "osLicense": "Genuine", "purchaseDate": "2024-07-22", "assigned": true},
  {"owner": "Rajesh Mishra", "dept": "Complience", "category": "Laptop", "brand": "Lenovo", "serial": "PF18ZJ6F", "os": "Windows 10 Pro", "office": "Ms Ofice 2021", "osLicense": "Licensed", "purchaseDate": "2023-10-06", "assigned": true},
  {"owner": "Satyam Jain", "dept": "Planning & Billing Coordination", "category": "Laptop", "brand": "Lenovo", "serial": "PF4CQMTC", "os": "windows 10 home", "office": "Ms Office 2019", "osLicense": "Genuine", "purchaseDate": "2025-07-15", "assigned": true},
  {"owner": "Arun Biliing", "dept": "Billing", "category": "Laptop", "brand": "Dell7490", "serial": "DRL9RQ2", "os": "Windows 10 Pro", "office": "Office2021", "osLicense": "OEM (BIOS-locked)", "purchaseDate": null, "assigned": true},
  {"owner": "Rahul", "dept": "Billing", "category": "Laptop", "brand": "Dell", "serial": "J47WM13", "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2025-05-06", "assigned": true},
  {"owner": "Kamlesh", "dept": "Billing", "category": "Laptop", "brand": "Dell", "serial": "B2X62R2", "os": "Windows 10 Pro", "office": "Office 2022", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2025-05-06", "assigned": true},
  {"owner": "Ankit", "dept": "Purchase", "category": "Desktop", "brand": "Dell", "serial": "9QFJCP2", "os": "Windows 10 Pro", "office": "Ms Office 2019", "osLicense": "Licensed", "purchaseDate": "2024-10-20", "assigned": true},
  {"owner": "Himanshu Sharma", "dept": "Head Office", "category": "Laptop", "brand": "Hp", "serial": "5CG1070K26", "os": "Windows 10 Pro", "office": "Not installed", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2025-05-07", "assigned": true},
  {"owner": "Sahil Khan", "dept": "Head Office", "category": "Laptop", "brand": "Lenovo", "serial": "PF4CPBZG", "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "OEM (BIOS-locked)", "purchaseDate": "2025-02-01", "assigned": true},
  {"owner": "Abhisheq", "dept": "Head Office", "category": "Laptop", "brand": "Dell", "serial": "CTZ0L13", "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "Licensed", "purchaseDate": "2025-03-27", "assigned": true},
  {"owner": "Sariya", "dept": "Head Office", "category": "Desktop", "brand": "Dell", "serial": "FWR1GK2", "os": "Windows 10 Pro", "office": "Office 2019 Act", "osLicense": "OEM (BIOS-locked)", "purchaseDate": null, "assigned": true},
  {"owner": "Ahutosh", "dept": "Head Office", "category": "Laptop", "brand": "Dell", "serial": "139W5Y2", "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "OEM (BIOS-locked)", "purchaseDate": null, "assigned": true},
  {"owner": "Punnet", "dept": "Head Office", "category": "Laptop", "brand": "Hp", "serial": null, "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "OEM (BIOS-locked)", "purchaseDate": null, "assigned": true},
  {"owner": "Gourav", "dept": "Head Office", "category": "Laptop", "brand": "Dell", "serial": "CWSF3Z2", "os": "Windows 10 Pro", "office": "Office 2021", "osLicense": "OEM (BIOS-locked)", "purchaseDate": null, "assigned": true},
  {"owner": "Rupam", "dept": "Head Office", "category": "Desktop", "brand": "Unknown", "serial": "Assambled", "os": "Windows 10 Pro", "office": "Office 2016", "osLicense": "Genuine", "purchaseDate": null, "assigned": true},
];

/* ---------------------------------------------------------
   IMPORTED FROM Asset_list.xlsx — multi-site laptop/desktop
   purchasing registers, printer fleet, spare parts, and
   software renewal schedule.
--------------------------------------------------------- */
const REAL_SITES_EXTRA = ["DLF TVO", "Alpha Sky 1", "Central Park", "Aditya Kutumb", "DLF DC3", "Vizag", "Yotta"];

const IMPORTED_LAPTOPS = [
  {
    "owner": "Shankar",
    "dept": "Qa/qc",
    "serial": null,
    "model": "Dell/7490",
    "spec": "I7/8/256",
    "vendor": "Noble computer",
    "site": "DLF TVO",
    "purchaseDate": "2024-06-21"
  },
  {
    "owner": "Wasid",
    "dept": "Biling",
    "serial": "D0X81N2",
    "model": "Dell/7490",
    "spec": "i7/8/256/2gb",
    "vendor": "Noble computer",
    "site": "DLF TVO",
    "purchaseDate": "2024-06-21"
  },
  {
    "owner": "Dheraj Jain",
    "dept": "Gm",
    "serial": "J2T6FH2",
    "model": "Dell/7490",
    "spec": "i7/8/256/2gb",
    "vendor": "Noble computer",
    "site": "DLF TVO",
    "purchaseDate": "2024-06-21"
  },
  {
    "owner": "Anmol Pandey",
    "dept": "Qa/qc",
    "serial": "97WNYY2",
    "model": "Dell/7490",
    "spec": "i7/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF TVO",
    "purchaseDate": "2024-08-13"
  },
  {
    "owner": "Gulfam",
    "dept": "Billing",
    "serial": "6MSV7Y2",
    "model": "Dell/7490",
    "spec": "i7/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Alpha Sky 1",
    "purchaseDate": "2024-08-13"
  },
  {
    "owner": "Vinay Singal Sir",
    "dept": "Pm",
    "serial": "CVJNPV2",
    "model": "Dell/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF DC3",
    "purchaseDate": "2024-08-22"
  },
  {
    "owner": "Anil Prasad",
    "dept": "Pm",
    "serial": "9XL9QV2",
    "model": "Dell/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Yotta",
    "purchaseDate": "2024-08-22"
  },
  {
    "owner": "Dharmender Rana",
    "dept": "Pm",
    "serial": "G151ZW2",
    "model": "Dell/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "2024-08-22"
  },
  {
    "owner": "Ankit Kumar",
    "dept": "Quality",
    "serial": "3NPN8S2",
    "model": "Dell/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Alpha Sky 1",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Naayan Jha",
    "dept": "Gm",
    "serial": "FZRW1R2",
    "model": "Dell/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Tarun",
    "dept": "Survaire",
    "serial": "14708Y2",
    "model": "Dell/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Yotta",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Vikas",
    "dept": "Survaire",
    "serial": "HVJS7Y2",
    "model": "Dell/5490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Central Park",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Mukesh",
    "dept": "Billing",
    "serial": "21WBNF2",
    "model": "Dell/5490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Prem Sagar",
    "dept": "Ehs",
    "serial": "4QZGVT2",
    "model": "Dell/5490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Central Park",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Prabhu Kumar",
    "dept": "Ehs",
    "serial": "33RX4Q2",
    "model": "Dell/5490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Alpha Sky 1",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Pranav Tyagi",
    "dept": "Apm",
    "serial": "JM3GHR2",
    "model": "Dell/5490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Alpha Sky 1",
    "purchaseDate": "2024-09-24"
  },
  {
    "owner": "Ankur Singh",
    "dept": "Qa/qa",
    "serial": "DXGT7Y2",
    "model": "Dell/5490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Head Office",
    "purchaseDate": "2024-10-05",
    "assignedDate": "2026-06-01",
    "condition": "Fair",
    "systemInfo": {
      "deviceName": "Ankur-Bill",
      "systemModel": "Dell Latitude 5490",
      "systemManufacturer": "Dell Inc.",
      "systemName": "DELL-5490-6-QA-",
      "systemSKU": "0816",
      "processor": "Intel(R) Core(TM) i5-8250U CPU @ 1.60GHz, 1.80 GHz, 4 Core(s), 8 Logical Processor(s)",
      "ram": "8.00 GB (7.86 GB usable)",
      "storage": "SSD - 256 GB",
      "osName": "Microsoft Windows 10 Pro",
      "osVersion": "22H2 (Build 19045.4957)",
      "systemType": "64-bit operating system, x64-based processor",
      "deviceId": "18BFF39F-8F8D-4586-87DB-9F6E4CB19315",
      "productId": "00330-80000-00000-AA742",
      "windowsProductKey": "VK7JG-NPHTM-C97JM-9MPGT-3V66T",
      "biosVersion": "Dell Inc. 1.36.0, 04-07-2024",
      "lastUser": "Dell-5490-6-Qa-Qc (Jitendra ji yotta)",
      "repairNotes": "Hinge repaired, battery installed — keyboard: some buttons not working.",
      "recordedOn": "2026-06-01"
    }
  },
  {
    "owner": "Prashant Sahu",
    "dept": "Store",
    "serial": "5TB7L33",
    "model": "Dell/5400",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Vizag",
    "purchaseDate": "2024-11-09"
  },
  {
    "owner": "Unassigned",
    "dept": "Not recorded",
    "serial": "1KC9RV2",
    "model": "Del/7490",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Vizag",
    "purchaseDate": "2024-11-16"
  },
  {
    "owner": "Piyush Shri",
    "dept": "Planing",
    "serial": "D4VKL13",
    "model": "Dell/5400",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF DC3",
    "purchaseDate": "2024-11-19"
  },
  {
    "owner": "Amit Billing",
    "dept": "Billing",
    "serial": "497DL13",
    "model": "Dell/5400",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF TVO",
    "purchaseDate": "2024-11-19"
  },
  {
    "owner": "Unassigned",
    "dept": "Planning",
    "serial": "J1PP8Y2",
    "model": "Dell/5400",
    "spec": "i5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Head Office",
    "purchaseDate": "2024-11-19"
  },
  {
    "owner": "Survaire",
    "dept": "Anhra Pradesh",
    "serial": "FRSVNV2",
    "model": "Dell/7490 Touch",
    "spec": "i5/16/256",
    "vendor": "Noble computer",
    "site": "Vizag",
    "purchaseDate": "2024-11-16"
  },
  {
    "owner": "Dheeraj",
    "dept": "Site Eng P&m",
    "serial": "8WQM473",
    "model": "Dell-5400",
    "spec": "I5/8/256",
    "vendor": "Noble computer",
    "site": "Central Park",
    "purchaseDate": "2024-12-28"
  },
  {
    "owner": "Pawan Pathak",
    "dept": "Qwality",
    "serial": "C7CLL13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Noble computer",
    "site": "Central Park",
    "purchaseDate": "2024-12-28"
  },
  {
    "owner": "Karan Sharma",
    "dept": "Survaire",
    "serial": "JYJ7M63",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Alpha Sky 1",
    "purchaseDate": "1924-12-27"
  },
  {
    "owner": "Nayyar Alam",
    "dept": "Pm",
    "serial": "FM370R2",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "2024-12-27"
  },
  {
    "owner": "Jitender",
    "dept": "Quality",
    "serial": "8DWKL13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Yotta",
    "purchaseDate": "1925-02-28"
  },
  {
    "owner": "Vijay",
    "dept": "Quality",
    "serial": "3VGNM13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "1925-02-28"
  },
  {
    "owner": "Mukeem Khan",
    "dept": "Billing",
    "serial": "BF3SM13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Yotta",
    "purchaseDate": "1925-02-28"
  },
  {
    "owner": "Shripati Thakur",
    "dept": "Project Cordinator",
    "serial": "JVDMN13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "1925-02-28"
  },
  {
    "owner": "Soampal",
    "dept": "Billing",
    "serial": "C6BSM13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "2025-03-04"
  },
  {
    "owner": "Manjeet",
    "dept": "Planning",
    "serial": "6FGSM13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Aditya Kutumb",
    "purchaseDate": "2025-03-21"
  },
  {
    "owner": "Kasif",
    "dept": "Planing",
    "serial": "GQDX473",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Yotta",
    "purchaseDate": "2025-03-21"
  },
  {
    "owner": "Ittehad",
    "dept": "Billing",
    "serial": "7V5PM13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF DC3",
    "purchaseDate": "2025-04-05"
  },
  {
    "owner": "Shaieln",
    "dept": "Store",
    "serial": "CD5QP13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Central Park",
    "purchaseDate": "2025-04-15"
  },
  {
    "owner": "Rajesh",
    "dept": "Billing",
    "serial": "JLPNP13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF DC3",
    "purchaseDate": "2025-04-15"
  },
  {
    "owner": "Shailen",
    "dept": "Store",
    "serial": "7P565Y2",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Central Park",
    "purchaseDate": "2025-04-15"
  },
  {
    "owner": "Pappu Kumar",
    "dept": "Safety",
    "serial": "BVM65Y2",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "DLF DC3",
    "purchaseDate": "2025-04-15"
  },
  {
    "owner": "Unassigned",
    "dept": "Not recorded",
    "serial": "BGNFL13",
    "model": "Dell/5400",
    "spec": "I5/8/256",
    "vendor": "Khushi Eletronics",
    "site": "Vizag",
    "purchaseDate": "2025-05-30"
  },
  {
    "owner": "Puneet",
    "dept": "Purchase",
    "serial": null,
    "model": "hp",
    "spec": "i7/16/1tb",
    "vendor": "Khushi Eletronics",
    "site": "Head Office",
    "purchaseDate": null
  },
  {
    "owner": "Mohan Poulast",
    "dept": "Panchkula",
    "serial": "5CG0180GML",
    "model": "Hp",
    "spec": "I5/8/256",
    "vendor": "Noble computer",
    "site": "DLF TVO",
    "purchaseDate": "-"
  },
  {
    "owner": "Kapil Sharma",
    "dept": "Pm",
    "serial": "5CD250DGN0",
    "model": "Hp",
    "spec": "I5/16/512",
    "vendor": "Tushar /anjali bhabhi",
    "site": "DLF DC3",
    "purchaseDate": "2026-02-02"
  },
  {
    "owner": "Rajbeer Chouhan",
    "dept": "Sr.pmo",
    "serial": "PG036HMB",
    "model": "Lenovo",
    "spec": "I5/16/512",
    "vendor": "Tushar /anjali bhabhi",
    "site": "Head Office",
    "purchaseDate": "2026-02-03"
  },
  {
    "owner": "R.srinivasa",
    "dept": "Project Head",
    "serial": "5CD129JHR3",
    "model": "HP",
    "spec": "I5/16/512",
    "vendor": "Tushar /anjali bhabhi",
    "site": "Vizag",
    "purchaseDate": "2026-02-03"
  },
  {
    "owner": "Nafiz",
    "dept": "Billing Manager",
    "serial": "PF34LPWT",
    "model": "Lenovo",
    "spec": "i5/16/512",
    "vendor": "Tushar /anjali bhabhi",
    "site": "DLF TVO",
    "purchaseDate": "2026-06-20"
  },
  {
    "owner": "Vaibhav",
    "dept": "Precurement",
    "serial": "PF3SQ1BN",
    "model": "lenovo",
    "spec": "i3/8/512",
    "vendor": "Unknown",
    "site": "Head Office",
    "purchaseDate": null
  },
  {
    "owner": "Prashant",
    "dept": "Billing",
    "serial": "MP2K09M7",
    "model": "Lenovo- gaming",
    "spec": "i5/8/512-gaming",
    "vendor": "Unknown",
    "site": "Head Office",
    "purchaseDate": null
  },
  {
    "owner": "Imran",
    "dept": "Safety",
    "serial": "PF3S0CBW",
    "model": "Lenovo",
    "spec": "i3/8/500 gb",
    "vendor": "Unknown",
    "site": "Yotta",
    "purchaseDate": null
  },
  {
    "owner": "Lokesh",
    "dept": "Store",
    "serial": "PF3B62Z6",
    "model": "Lenovo",
    "spec": "i3/4 gb/256gb",
    "vendor": "Unknown",
    "site": "Yotta",
    "purchaseDate": null
  },
  {
    "owner": "Kamal Joshi",
    "dept": "General Manager",
    "serial": "PF3STRCJ",
    "model": "Lenovo",
    "spec": "i3/8/500 gb",
    "vendor": "Unknown",
    "site": "Aditya Kutumb",
    "purchaseDate": null
  },
  {
    "owner": "Ajay/rajiv /inam",
    "dept": "Safety '",
    "serial": "PF1967GN",
    "model": "Lenovo",
    "spec": "AMD A9-9425 RADEON R5, 5 COMPUTE CORES 2C+3G 3.10 GHz/4 gb/128 gb",
    "vendor": "Unknown",
    "site": "Aditya Kutumb",
    "purchaseDate": null
  },
  {
    "owner": "Ncharala Rao",
    "dept": "Bbs",
    "serial": "PF3SH18T",
    "model": "Lenovo",
    "spec": "i3/8/500 gb",
    "vendor": "Unknown",
    "site": "Central Park",
    "purchaseDate": null
  },
  {
    "owner": "Missing",
    "dept": "Unassigned",
    "serial": "PF3SAZ8R",
    "model": "Lenovo",
    "spec": "i3/8/500 gb",
    "vendor": "Unknown",
    "site": "Central Park",
    "purchaseDate": null
  },
  {
    "owner": "Md Arshad",
    "dept": "Document Controller",
    "serial": "PF4082KA",
    "model": "Lenovo",
    "spec": "i3-1115G4/8GB/256GB SSD-NVMe",
    "vendor": "Unknown",
    "site": "Head Office",
    "purchaseDate": "2022-06-29",
    "status": "Missing"
  }
];

const IMPORTED_DESKTOPS = [
  {
    "owner": "Aarush",
    "dept": "Diroctor",
    "serial": null,
    "model": "?",
    "spec": "I5/8/256 GB",
    "vendor": "Noble",
    "site": "Head Office",
    "kbm": ""
  },
  {
    "owner": "Sukhdev",
    "dept": "Admin",
    "serial": "6LW5CM2",
    "model": "?",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Yotta",
    "kbm": "Hp combo"
  },
  {
    "owner": "Lokesh",
    "dept": "Store",
    "serial": "FR2SRD2",
    "model": "Assembled",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Yotta",
    "kbm": ""
  },
  {
    "owner": "Anand Dubey",
    "dept": "Adminn",
    "serial": "30YR0Q2",
    "model": "Assembled",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Central Park",
    "kbm": ""
  },
  {
    "owner": "Shailen",
    "dept": "Store",
    "serial": "F2TL7M2",
    "model": "Assembled",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Central Park",
    "kbm": ""
  },
  {
    "owner": "Ritesh",
    "dept": "Admin",
    "serial": "6FVXGP2-",
    "model": "Assembled",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Alpha Sky 1",
    "kbm": ""
  },
  {
    "owner": "Vinay",
    "dept": "Store",
    "serial": "458N0Q2",
    "model": "Assembled",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Alpha Sky 1",
    "kbm": ""
  },
  {
    "owner": "Sharvan",
    "dept": "Store",
    "serial": null,
    "model": "Assambled",
    "spec": "I3/4/256",
    "vendor": "-",
    "site": "Aditya Kutumb",
    "kbm": ""
  },
  {
    "owner": "Baljet",
    "dept": "Admin",
    "serial": null,
    "model": "Assambled",
    "spec": "I3/4/256",
    "vendor": "-",
    "site": "Aditya Kutumb",
    "kbm": ""
  },
  {
    "owner": "Dhiraj",
    "dept": "Billing",
    "serial": null,
    "model": "Assambled",
    "spec": "i5/16/256-500",
    "vendor": "-",
    "site": "Aditya Kutumb",
    "kbm": ""
  },
  {
    "owner": "Sadam",
    "dept": "Safetyu",
    "serial": null,
    "model": "Assambled",
    "spec": "I3/4/500",
    "vendor": "-",
    "site": "Aditya Kutumb",
    "kbm": ""
  },
  {
    "owner": "Manoj",
    "dept": "Survaire",
    "serial": "12KGHL2",
    "model": "Optiplex-3050",
    "spec": "I5 6th/8/256 GB",
    "vendor": "Noble",
    "site": "Aditya Kutumb",
    "kbm": ""
  }
];

const IMPORTED_PRINTERS = [
  {
    "owner": "Punnet",
    "dept": "Rsb",
    "model": "Cannon 6030",
    "cartridge": "Canoon 925",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-11-08"
  },
  {
    "owner": "Nimish Sir Home",
    "dept": "Rsb",
    "model": "Cannon 6031",
    "cartridge": "canonn Blk47/Clr57s",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Akash",
    "dept": "Hr Department",
    "model": "Cannon 2900B",
    "cartridge": "HP 12A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Umesh",
    "dept": "Accounts",
    "model": "Cannon 2900B",
    "cartridge": "HP 12A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Vivek Jha",
    "dept": "Accounts",
    "model": "Cannon 2900B",
    "cartridge": "HP 12A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "It Depart",
    "dept": "It Depart",
    "model": "Canoon G3000",
    "cartridge": "Color",
    "status": "Ok",
    "problem": "Piping + Service",
    "lastupdate": null
  },
  {
    "owner": "Gudiya",
    "dept": "Admin",
    "model": "Cannon 2900B",
    "cartridge": "HP 12A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-11-08"
  },
  {
    "owner": "Prabhu",
    "dept": "Safety",
    "model": "Cannon 2900B",
    "cartridge": "HP 12A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Dilip",
    "dept": "Qaqc Lab/dlfdc2",
    "model": "Cannon 2900B",
    "cartridge": "HP 12A",
    "status": "Ok",
    "problem": "scaner change",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Dharmender",
    "dept": "Dlf /dc3 Plant",
    "model": "Hp 108 a",
    "cartridge": "hp110",
    "status": "ok",
    "problem": "service",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "Prem/sachin",
    "dept": "Kanta /dlf Dc3",
    "model": "TVS Dotmatick",
    "cartridge": "---",
    "status": "ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "Prem /sachin",
    "dept": "Store",
    "model": "Hp Samsung",
    "cartridge": "Hp110",
    "status": "ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "Prem/sachin",
    "dept": "Store",
    "model": "Canoon 2900b",
    "cartridge": "Hp12A",
    "status": "Not ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "Prem /sachin",
    "dept": "Store",
    "model": "TVS Dot mAtic",
    "cartridge": "-----",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "Pawan Pathak",
    "dept": "Quality /cp",
    "model": "Cannon  LBP6030",
    "cartridge": "78A",
    "status": "Ok",
    "problem": "logic  card repaire",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Shailen Store Keper",
    "dept": "Store/cp",
    "model": "hp126nw",
    "cartridge": "HP 88A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-07-15"
  },
  {
    "owner": "Quality",
    "dept": "Quality Tvo",
    "model": "cannon 6030 puchase fromcomptek",
    "cartridge": "hp-78A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "Plant",
    "dept": "Dlf Tvo Plant",
    "model": "TVS dotmatic",
    "cartridge": "--------------------",
    "status": "Ok",
    "problem": "logic card chng",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "Plant",
    "dept": "Dlf Tvo Plant",
    "model": "TVS dotmatic",
    "cartridge": "----------------------",
    "status": "ok",
    "problem": "after shot cercuit",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "Store",
    "dept": "Dlf Tvo",
    "model": "hp 1136",
    "cartridge": "38A",
    "status": "Ok",
    "problem": "",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "Tvc",
    "dept": "Dlf Tvc",
    "model": "Hp samsung",
    "cartridge": "110A",
    "status": "ok",
    "problem": "",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "Trident Hotel",
    "dept": "",
    "model": "hp 126na",
    "cartridge": "38A",
    "status": "ok",
    "problem": "",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "It Depart",
    "dept": "It Depart",
    "model": "hp smart tank 516 printer",
    "cartridge": "",
    "status": "ok",
    "problem": "",
    "lastupdate": "2025-06-23"
  },
  {
    "owner": "It Depart",
    "dept": "It Depart",
    "model": "Canoon2900b",
    "cartridge": "Hp -12A",
    "status": "Not ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "It Depart",
    "dept": "It Depart",
    "model": "Canoon2900b",
    "cartridge": "",
    "status": "Not ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "It Depart",
    "dept": "It Depart",
    "model": "hp1005",
    "cartridge": "HP 12A",
    "status": "Not ok",
    "problem": "1",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "It Depart",
    "dept": "Suruupur",
    "model": "Hp1005",
    "cartridge": "",
    "status": "Not ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "Dlf Dc 2 Store",
    "dept": "Store Dc2",
    "model": "Hp Big printer",
    "cartridge": "",
    "status": "Not ok",
    "problem": "",
    "lastupdate": "2025-12-23"
  },
  {
    "owner": "It Dpartment",
    "dept": "Store Dc2",
    "model": "Epson color",
    "cartridge": "Color",
    "status": "Not ok",
    "problem": "",
    "lastupdate": null
  }
];

const IMPORTED_SPARES = [
  {
    "item": "4 Tb Harddrive",
    "qty": 1,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Hp Wired Mouse",
    "qty": 4,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Pendrive",
    "qty": 5,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Ram Ddr3 4 Gb",
    "qty": 7,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Ssd-256 Gb",
    "qty": 2,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Dell Mouse",
    "qty": 3,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Cartridge 12 A New",
    "qty": 5,
    "purchaseDate": "22.11.23"
  },
  {
    "item": "Printer Cannon 2900b",
    "qty": 1,
    "purchaseDate": "07.12.23"
  },
  {
    "item": "Keyboard Dell New",
    "qty": 2,
    "purchaseDate": "27.12.23"
  },
  {
    "item": "Lenovo Combo K/m Wirls",
    "qty": 1,
    "purchaseDate": "1.1.23"
  },
  {
    "item": "Dell Wireless Combo",
    "qty": 12,
    "purchaseDate": ""
  },
  {
    "item": "Aoc 18.5 Moniter",
    "qty": 2,
    "purchaseDate": "26.9.23"
  },
  {
    "item": "Dell Mouse",
    "qty": 3,
    "purchaseDate": "05.10.23"
  },
  {
    "item": "Moniter",
    "qty": 1,
    "purchaseDate": "old"
  },
  {
    "item": "Power Cable Desktop",
    "qty": 3,
    "purchaseDate": ""
  },
  {
    "item": "Vga Cable",
    "qty": 2,
    "purchaseDate": ""
  },
  {
    "item": "Key Board",
    "qty": 1,
    "purchaseDate": "OLD"
  },
  {
    "item": "Canon 2900b",
    "qty": 1,
    "purchaseDate": "dead"
  },
  {
    "item": "Ram Ddr3 4 Gb",
    "qty": 4,
    "purchaseDate": "17.7.23"
  },
  {
    "item": "Ssd-128 Gb",
    "qty": 1,
    "purchaseDate": ""
  },
  {
    "item": "Combo Wired Replaced By User Ho",
    "qty": 10,
    "purchaseDate": ""
  },
  {
    "item": "Ssd 128 Gb",
    "qty": 2,
    "purchaseDate": ""
  },
  {
    "item": "Ssd 256 Gb",
    "qty": 1,
    "purchaseDate": ""
  },
  {
    "item": "Cmos Cell",
    "qty": 1,
    "purchaseDate": ""
  },
  {
    "item": "R500 Laser Presenter",
    "qty": 1,
    "purchaseDate": "28.9.24"
  },
  {
    "item": "Dell Wireless Mouse",
    "qty": 1,
    "purchaseDate": "28.9.24"
  }
];

const SOFTWARE_RENEWALS = [
  {
    "name": "Webtel Electrosoft Pvt Ltd",
    "user": "Accounts",
    "renewalDate": "28th Feburar",
    "amount": "19000+Tax",
    "vendor": "Webtel electrosoft pvt ltd"
  },
  {
    "name": "Tally -Amc",
    "user": "Actounts",
    "renewalDate": "1st April",
    "amount": "11500+Tax",
    "vendor": "KGN Software Solution"
  },
  {
    "name": "Tally Licence Renewal",
    "user": "Accounts",
    "renewalDate": "29th octuber",
    "amount": "13500+Tax",
    "vendor": "KGN Software Solution"
  },
  {
    "name": "E-Invoice",
    "user": "Purchase(puneet)",
    "renewalDate": "27th march",
    "amount": "15000+Tax",
    "vendor": "e invoice"
  },
  {
    "name": "Google play",
    "user": "It",
    "renewalDate": "23rd on every month",
    "amount": "650+650",
    "vendor": "Google"
  },
  {
    "name": "Mail renewal",
    "user": "It",
    "renewalDate": "dec on every year",
    "amount": "\u2014",
    "vendor": "\u2014"
  },
  {
    "name": "Autocad Lt",
    "user": "It",
    "renewalDate": "Aprail",
    "amount": "26000+Tax",
    "vendor": "Info creation"
  },
  {
    "name": "Autodesk full version",
    "user": "It",
    "renewalDate": "Not set",
    "amount": "95000+tax",
    "vendor": "Info creation"
  },
  {
    "name": "Autocad Lt",
    "user": "It",
    "renewalDate": "Not set",
    "amount": "26000+Tax",
    "vendor": "Info creation"
  }
];

const ANTIVIRUS_INFO = { count: 21, nextExpiry: "07-10-2023" };


const IMPORTED_ACCESSORIES = [
  {
    "owner": "Harshit",
    "site": "Head Office",
    "dept": "HR",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "km16240904128",
    "date": "2025-01-04"
  },
  {
    "owner": "Admin",
    "site": "Aditya Kutumb",
    "dept": "Admin",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "Km160240901692",
    "date": "31.1.25"
  },
  {
    "owner": "Store Aditya",
    "site": "Aditya Kutumb",
    "dept": "IT",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "km160240904138",
    "date": "31.1.25"
  },
  {
    "owner": "Billing",
    "site": "Aditya Kutumb",
    "dept": "Billing",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "km160240904139",
    "date": "31.1.25"
  },
  {
    "owner": "Soampal",
    "site": "Aditya Kutumb",
    "dept": "Billing",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-05NTR8RPRC0049908WU",
    "date": "4.2.25"
  },
  {
    "owner": "Shibha",
    "site": "Head Office",
    "dept": "Admin",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "S/N:KM160240901700",
    "date": "2025-03-19"
  },
  {
    "owner": "Abhshek",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN-05NT8RPRC0049E07XN",
    "date": "2025-03-27"
  },
  {
    "owner": "Prabhu",
    "site": "Alpha Sky 1",
    "dept": "Safety",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0GXCWVLO30048200D2",
    "date": "3.4.25"
  },
  {
    "owner": "Kamlesh",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-05NT8RPRC0042Q040D",
    "date": "2025-04-07"
  },
  {
    "owner": "Sariya",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": null,
    "date": null
  },
  {
    "owner": "Yotta",
    "site": "Yotta",
    "dept": "Admin",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "KM160240904140",
    "date": "2025-04-16"
  },
  {
    "owner": "Sarfaraz",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0TWJ2RL030088L0G7U",
    "date": "2025-04-16"
  },
  {
    "owner": "Rudra Narayan Jha",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0gxcwv-lo300-384-07NI",
    "date": "26.5.25"
  },
  {
    "owner": "Aditya",
    "site": "Aditya Kutumb",
    "dept": "IT",
    "category": "Mouse",
    "company": "Zepronics",
    "type": "Wired",
    "serial": null,
    "date": "26.5.25"
  },
  {
    "owner": "Neelakandan K",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "7CH4463V11",
    "date": "2025-05-27"
  },
  {
    "owner": "Kasif",
    "site": "Yotta",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Intex",
    "type": "Wired",
    "serial": "intex mouse",
    "date": "2025-06-03"
  },
  {
    "owner": "Dileep",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Quantum",
    "type": "Wired",
    "serial": "Quality Deptm/Dlfdc3",
    "date": "2025-07-09"
  },
  {
    "owner": "Admin",
    "site": "Head Office",
    "dept": "Admin",
    "category": "Mouse",
    "company": "Unknown",
    "type": "Wired",
    "serial": "Alpha sky",
    "date": "2025-07-10"
  },
  {
    "owner": "Admin",
    "site": "Head Office",
    "dept": "Admin",
    "category": "Mouse",
    "company": "Unknown",
    "type": "Wired",
    "serial": "Alpha sky",
    "date": "2025-07-10"
  },
  {
    "owner": "Admin",
    "site": "Head Office",
    "dept": "Admin",
    "category": "Mouse",
    "company": "Unknown",
    "type": "Wired",
    "serial": "Alpha sky",
    "date": "2025-07-10"
  },
  {
    "owner": "Admin",
    "site": "Head Office",
    "dept": "Admin",
    "category": "Mouse",
    "company": "Unknown",
    "type": "Wired",
    "serial": "Alpha sky",
    "date": "2025-07-10"
  },
  {
    "owner": "Anchal Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Quntum",
    "type": "Wired",
    "serial": "Wasu public",
    "date": "2025-07-05"
  },
  {
    "owner": "Anchal Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Quntum",
    "type": "Wired",
    "serial": "Wasu public",
    "date": "2025-07-05"
  },
  {
    "owner": "Anchal Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Quntum",
    "type": "Wired",
    "serial": "Wasu public",
    "date": "2025-07-05"
  },
  {
    "owner": "Anchal Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "Wasu public",
    "date": "2025-07-05"
  },
  {
    "owner": "Anchal Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "Wasu public",
    "date": "2025-07-05"
  },
  {
    "owner": "Anchal Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "Wasu public",
    "date": "2025-07-05"
  },
  {
    "owner": "Satyam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wireles",
    "serial": "S/N:M120240413669",
    "date": "2025-07-15"
  },
  {
    "owner": "Aditya",
    "site": "Aditya Kutumb",
    "dept": "Billing",
    "category": "Keyboard",
    "company": "Quantum",
    "type": "Wired",
    "serial": null,
    "date": "2025-08-10"
  },
  {
    "owner": "Aditya",
    "site": "Aditya Kutumb",
    "dept": "IT",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-ogxcwv-l0300-35k-0AI1",
    "date": "2025-08-19"
  },
  {
    "owner": "Aditya",
    "site": "Aditya Kutumb",
    "dept": "IT",
    "category": "Keyboard",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0n55p4l0300381-015F-a04",
    "date": "2025-08-19"
  },
  {
    "owner": "Aditya",
    "site": "Aditya Kutumb",
    "dept": "IT",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "7CH412C6GD",
    "date": "2025-08-19"
  },
  {
    "owner": "Ranjan Singh",
    "site": "Alpha Sky 1",
    "dept": "PM",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN-05NT8RPRC0034P0B4G",
    "date": "2025-09-08"
  },
  {
    "owner": "Labur Hutment Dlf Dc 3",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "7ch4463t5d",
    "date": "2025-11-17"
  },
  {
    "owner": "Gaurav",
    "site": "Head Office",
    "dept": "PM",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "M120240413661",
    "date": "2025-10-01"
  },
  {
    "owner": "Umesh",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Combo",
    "company": "Hp",
    "type": "Wireles",
    "serial": "7ch338255Q",
    "date": "2026-01-16"
  },
  {
    "owner": "Sp Thakur",
    "site": "DLF DC3",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wireless",
    "serial": null,
    "date": "2026-01-01"
  },
  {
    "owner": "Rajbeerr _billing",
    "site": "Head Office",
    "dept": "Billing",
    "category": "Combo",
    "company": "Tvs",
    "type": "Wireless",
    "serial": "ZATFIA000378",
    "date": "2026-06-27"
  },
  {
    "owner": "Rishabh",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wireless",
    "serial": "7ch42956CC",
    "date": "2026-03-15"
  },
  {
    "owner": "Tushar",
    "site": "Head Office",
    "dept": "IT",
    "category": "Keyboard",
    "company": "Hp",
    "type": "Wired",
    "serial": "B9M160231103712/B2K300241201662",
    "date": "2026-01-06"
  },
  {
    "owner": "Mukesh",
    "site": "Aditya Kutumb",
    "dept": "IT",
    "category": "Combo",
    "company": "Hp",
    "type": "Wired",
    "serial": "KM180240801807",
    "date": "2026-06-19"
  },
  {
    "owner": "Bhisham",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Combo",
    "company": "Hp",
    "type": "Wireless",
    "serial": "7CH55227Z6",
    "date": "2026-11-07"
  },
  {
    "owner": "Tushar",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "Cn-05NT8R-PRC00-15M-01UO",
    "date": "2023-09-15"
  },
  {
    "owner": "Rajesh Mishra",
    "site": "Head Office",
    "dept": "HR",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "6.10.23"
  },
  {
    "owner": "Akash Tyagi",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "28.10.23"
  },
  {
    "owner": "Sanjay",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0g8vx8-PRC00-97F-06TD",
    "date": "06.11.23"
  },
  {
    "owner": "Vishal",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "12.12.23"
  },
  {
    "owner": "Avnesh Dlf",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0n55p4-l0300-34c-07fh",
    "date": "27.12.23"
  },
  {
    "owner": "Safety Dept Dlf",
    "site": "Head Office",
    "dept": "Safety",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN-0N55P4L0300-34C-07FG",
    "date": "27.12.23"
  },
  {
    "owner": "Plant Tata Eureka",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "25.12.23"
  },
  {
    "owner": "Tushar",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Keyboard",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN-05NT8R-PRC0019l-02KS/CN0HVG5JL030089803T4A03",
    "date": "1.1.24"
  },
  {
    "owner": "Shiv For Alpha Sky 1",
    "site": "Alpha Sky 1",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "13.9.24"
  },
  {
    "owner": "Yotta Admin",
    "site": "Yotta",
    "dept": "Admin",
    "category": "Mouse",
    "company": "Ho",
    "type": "Wired",
    "serial": "Combo for replacemnet",
    "date": "2024-02-01"
  },
  {
    "owner": "Hr",
    "site": "Head Office",
    "dept": "HR",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "2023-09-15"
  },
  {
    "owner": "Rajesh Mishra",
    "site": "Head Office",
    "dept": "HR",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "Cn-05NT8R-PRC00-34P-0B4G",
    "date": "6.10.23"
  },
  {
    "owner": "Akash",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0N55P4-L0300-366-0CZY",
    "date": "28.10.23"
  },
  {
    "owner": "Vishal",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": null,
    "date": "12.12.23"
  },
  {
    "owner": "Avneh Mshra",
    "site": "Head Office",
    "dept": "HR",
    "category": "Mouse",
    "company": "Dell",
    "type": "Ired",
    "serial": null,
    "date": "27.10.23"
  },
  {
    "owner": "Sanjay",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-05NT8R-PRC0034P-0B4F",
    "date": "06.11'.23"
  },
  {
    "owner": "Tushar",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN-05NT8R-PRC0019l-02KS",
    "date": "2024-01-01"
  },
  {
    "owner": "Vishal Parmar",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Cp plus mouse",
    "type": "Wired",
    "serial": "old",
    "date": "16.1.25"
  },
  {
    "owner": "Rahul",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "old",
    "date": "2025-01-25"
  },
  {
    "owner": "Key Board Mouse",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wiered",
    "serial": "/",
    "date": "2025-08-19"
  },
  {
    "owner": "Ankit Kumar",
    "site": "Alpha Sky 1",
    "dept": "IT",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "3.9.24"
  },
  {
    "owner": "Manoj Dhulia",
    "site": "Alpha Sky 1",
    "dept": "PM",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "3.9.24"
  },
  {
    "owner": "Shiv",
    "site": "Alpha Sky 1",
    "dept": "Billing",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "13.9.24"
  },
  {
    "owner": "Madan Billing",
    "site": "Central Park",
    "dept": "Billing",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "7CH3290Y4L",
    "date": "27-9-24"
  },
  {
    "owner": "Piyush Shri",
    "site": "DLF DC3",
    "dept": "HR",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wireles",
    "serial": "CN-0TGP8R-L030043T-026T-A01",
    "date": "28.SEP 24"
  },
  {
    "owner": "Rajpal Sir",
    "site": "Yotta",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "7CH3290Y4T",
    "date": "2024-04-10"
  },
  {
    "owner": "Wasu Public School",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "2024-12-04"
  },
  {
    "owner": "Wasu Public School",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": null,
    "date": "2024-12-04"
  },
  {
    "owner": "Wasu Public School",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": null,
    "date": "2024-12-04"
  },
  {
    "owner": "Wasu Public School",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN0HVG5JL030089803T4A03",
    "date": "2024-12-04"
  },
  {
    "owner": "Sanjay Acc",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Hp",
    "type": "Wired",
    "serial": "k160240614027",
    "date": "2025-07-01"
  },
  {
    "owner": "Gudiya Mam",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Dell mouse",
    "type": "Wired",
    "serial": "Cn-Ogxcwv-lo300-39D-01K5",
    "date": "2024-01-09"
  },
  {
    "owner": "Billing",
    "site": "Yotta",
    "dept": "Billing",
    "category": "Mouse",
    "company": "Hp mouse",
    "type": "Wired",
    "serial": "7ch4292xso",
    "date": "2024-01-08"
  },
  {
    "owner": "Imran",
    "site": "Yotta",
    "dept": "Safety",
    "category": "Mouse",
    "company": "Dell mouse",
    "type": "Wired",
    "serial": "old",
    "date": "2024-01-08"
  },
  {
    "owner": "Safety Systemen",
    "site": "Head Office",
    "dept": "Safety",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "CN-05NT8R-PRC00 -3cg-0A02",
    "date": "2024-08-11"
  },
  {
    "owner": "Dheraj -site Eng",
    "site": "Head Office",
    "dept": "IT",
    "category": "Mouse",
    "company": "Dell",
    "type": "Wired",
    "serial": "cn-0gxcwy-lo300-33g-010x",
    "date": "2024-11-27"
  },
  {
    "owner": "Himanshu",
    "site": "Head Office",
    "dept": "Not recorded",
    "category": "Mouse",
    "company": "Zebronics mouse",
    "type": "2025-05-27",
    "serial": "Mouse",
    "date": "---------------------------------------"
  }
];

const IMPORTED_TVS = [
  {
    "role": "Safety officer",
    "model": "Acer 32\"",
    "site": "Yotta"
  },
  {
    "role": "Safety officer",
    "model": "Xiaomi 32\"",
    "site": "Alpha Sky 1"
  },
  {
    "role": "Safety officer",
    "model": "Xiaomi 32\"",
    "site": "Aditya Kutumb"
  },
  {
    "role": "Safety officer",
    "model": "Sony 32\"",
    "site": "Central Park"
  },
  {
    "role": "Safety officer",
    "model": "Acer 55\"",
    "site": "DLF DC3"
  },
  {
    "role": "Admin",
    "model": "Generic 32\" (unbranded)",
    "site": "DLF DC3"
  },
  {
    "role": "Client area",
    "model": "Xiaomi 43\"",
    "site": "Aditya Kutumb"
  }
];

const IMPORTED_WALKIE_UNITS = [
  { site: "Central Park", origSite: "Central Park", serial: "14014897", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-02-07", bill: "NB/SER/U/25/0717", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14014896", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-02-07", bill: "NB/SER/U/25/0717", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14014886", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-02-07", bill: "NB/SER/U/25/0717", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14014525", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-02-07", bill: "NB/SER/U/25/0717", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14014891", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-02-07", bill: "NB/SER/U/25/0717", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14014472", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-09-02", bill: "nb/ICM/u/26/02990", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14014473", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-09-02", bill: "nb/ICM/u/26/02990", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14011642", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2026-03-19", bill: "NB/ICM/U/26/0677", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Central Park", origSite: "Central Park", serial: "14011644", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2026-03-19", bill: "NB/ICM/U/26/0677", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Yotta", origSite: "Yotta", serial: "14014528", condition: "Old", brand: "Icom", model: "IC-U20SR", date: "2025-03-26", bill: "N/SER/U/25/0851", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Yotta", origSite: "Yotta", serial: "14014721", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-04-23", bill: "nb/ser/u/26/0035", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Yotta", origSite: "Yotta", serial: "14014722", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-15", bill: "nb/icm/u/26/0090", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Vizag", origSite: "Trident - Andhra Pradesh", serial: "C3820755", condition: "New", brand: "Kenwood", model: "PKT-23", date: "2024-12-04", bill: "NB/SER/U/25/0536", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Vizag", origSite: "Trident - Andhra Pradesh", serial: "C3820756", condition: "New", brand: "Kenwood", model: "PKT-23", date: "2024-12-04", bill: "NB/SER/U/25/0536", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Vizag", origSite: "Trident - Andhra Pradesh", serial: "C3820788", condition: "New", brand: "Kenwood", model: "PKT-23", date: "2024-12-04", bill: "NB/SER/U/25/0536", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Vizag", origSite: "Trident - Andhra Pradesh", serial: "C3820789", condition: "New", brand: "Kenwood", model: "PKT-23", date: "2024-12-04", bill: "NB/SER/U/25/0536", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Vizag", origSite: "Trident - Andhra Pradesh", serial: "C3820794", condition: "New", brand: "Kenwood", model: "PKT-23", date: "2024-12-04", bill: "NB/SER/U/25/0536", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Vizag", origSite: "Trident - Andhra Pradesh", serial: "C3820793", condition: "New", brand: "Kenwood", model: "PKT-23", date: "2024-12-04", bill: "NB/SER/U/25/0536", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "" },
  { site: "Alpha Sky 1", origSite: "Alpha Sy Gurugram", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "Not recorded", bill: "Not recorded", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Serial number was never recorded for this unit in the source register." },
  { site: "Alpha Sky 1", origSite: "Alpha Sy Gurugram", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "Not recorded", bill: "Not recorded", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Serial number was never recorded for this unit in the source register." },
  { site: "Alpha Sky 1", origSite: "Alpha Sy Gurugram", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "Not recorded", bill: "Not recorded", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Serial number was never recorded for this unit in the source register." },
  { site: "Alpha Sky 1", origSite: "Alpha Sy Gurugram", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "Not recorded", bill: "Not recorded", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Serial number was never recorded for this unit in the source register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14014529", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2024-01-03", bill: "N/SER/U/25/0851 (reused #, verify)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill number matches a Yotta unit's bill — likely a copy-paste error in the original register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14014530", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2024-01-03", bill: "N/SER/U/25/0851 (reused #, verify)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill number matches a Yotta unit's bill — likely a copy-paste error in the original register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14014786", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2024-01-03", bill: "N/SER/U/25/0851 (reused #, verify)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill number matches a Yotta unit's bill — likely a copy-paste error in the original register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14014871", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2024-01-03", bill: "N/SER/U/25/0851 (reused #, verify)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill number matches a Yotta unit's bill — likely a copy-paste error in the original register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14014521", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2024-01-03", bill: "N/SER/U/25/0851 (reused #, verify)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill number matches a Yotta unit's bill — likely a copy-paste error in the original register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14014866", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2024-01-03", bill: "N/SER/U/25/0851 (reused #, verify)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill number matches a Yotta unit's bill — likely a copy-paste error in the original register." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14011646", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2026-03-19", bill: "N/SER/U/25/0851-- (incomplete #)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Dated 19-3-26 in source." },
  { site: "Aditya Kutumb", origSite: "Aditya, Ghaziabad", serial: "14011647", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2026-03-19", bill: "N/SER/U/25/0851-- (incomplete #)", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Dated 19-3-26 in source." },
  { site: "DLF DC3", origSite: "DLF DC3", serial: "14011648", condition: "Old (transferred)", brand: "Kenwood/Icom", model: "Not recorded", date: "2026-03-19", bill: "nb/icm/u/26/0678", vendor: "Reassigned internally (was: Yotta)", remarks: "Source note said \"last user yotta\" — moved to DLF DC3, not a new purchase. Also referenced under Aditya's bill in the source; verify which record is correct." },
  { site: "DLF DC3", origSite: "DLF DC3", serial: "14011649", condition: "Old (transferred)", brand: "Kenwood/Icom", model: "Not recorded", date: "2026-03-19", bill: "nb/icm/u/26/0678", vendor: "Reassigned internally (was: Yotta)", remarks: "Source note said \"last user yotta\" — moved to DLF DC3, not a new purchase. Also referenced under Aditya's bill in the source; verify which record is correct." },
  { site: "DLF DC3", origSite: "DLF DC3", serial: "—", condition: "Old/New (unspecified)", brand: "Kenwood/Icom", model: "Not recorded", date: "Not recorded", bill: "Not recorded", vendor: "Not recorded", remarks: "Register said \"2pc+2pc\" (4 total) but only 2 serials were ever written down — this is one of the 2 with no serial on file." },
  { site: "DLF DC3", origSite: "DLF DC3", serial: "—", condition: "Old/New (unspecified)", brand: "Kenwood/Icom", model: "Not recorded", date: "Not recorded", bill: "Not recorded", vendor: "Not recorded", remarks: "Register said \"2pc+2pc\" (4 total) but only 2 serials were ever written down — this is one of the 2 with no serial on file." },
  { site: "DLF TVO", origSite: "DLF TVO", serial: "C3820761", condition: "New", brand: "Kenwood", model: "PKT-23N", date: "2025-09-01", bill: "NB/SER/U/25/0356", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill no./date/vendor had drifted one column in the source file — corrected here." },
  { site: "DLF TVO", origSite: "DLF TVO", serial: "C3820759", condition: "New", brand: "Kenwood", model: "PKT-23N", date: "2025-09-01", bill: "NB/SER/U/25/0356", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill no./date/vendor had drifted one column in the source file — corrected here." },
  { site: "DLF TVO", origSite: "DLF TVO", serial: "C3820762", condition: "New", brand: "Kenwood", model: "PKT-23N", date: "2025-09-01", bill: "NB/SER/U/25/0356", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill no./date/vendor had drifted one column in the source file — corrected here." },
  { site: "DLF TVO", origSite: "DLF TVO", serial: "C3820760", condition: "New", brand: "Kenwood", model: "PKT-23N", date: "2025-09-01", bill: "NB/SER/U/25/0356", vendor: "Arya Communication & Electronics Services Pvt Ltd", remarks: "Bill no./date/vendor had drifted one column in the source file — corrected here." },
  { site: "DLF DC3", origSite: "DLF DC3, Noida", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-30", bill: "nb/icm/u/26/0122", vendor: "Arya Comunnnication", remarks: "Serial numbers were mashed together with no separators in the source and Excel corrupted them into scientific notation — unrecoverable; re-enter from the original bill." },
  { site: "DLF DC3", origSite: "DLF DC3, Noida", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-30", bill: "nb/icm/u/26/0122", vendor: "Arya Comunnnication", remarks: "Serial numbers were mashed together with no separators in the source and Excel corrupted them into scientific notation — unrecoverable; re-enter from the original bill." },
  { site: "DLF DC3", origSite: "DLF DC3, Noida", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-30", bill: "nb/icm/u/26/0122", vendor: "Arya Comunnnication", remarks: "Serial numbers were mashed together with no separators in the source and Excel corrupted them into scientific notation — unrecoverable; re-enter from the original bill." },
  { site: "DLF DC3", origSite: "DLF DC3, Noida", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-30", bill: "nb/icm/u/26/0122", vendor: "Arya Comunnnication", remarks: "Serial numbers were mashed together with no separators in the source and Excel corrupted them into scientific notation — unrecoverable; re-enter from the original bill." },
  { site: "DLF DC3", origSite: "DLF DC3, Noida", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-30", bill: "nb/icm/u/26/0122", vendor: "Arya Comunnnication", remarks: "Serial numbers were mashed together with no separators in the source and Excel corrupted them into scientific notation — unrecoverable; re-enter from the original bill." },
  { site: "DLF DC3", origSite: "DLF DC3, Noida", serial: "—", condition: "New", brand: "Icom", model: "IC-U20SR", date: "2025-05-30", bill: "nb/icm/u/26/0122", vendor: "Arya Comunnnication", remarks: "Serial numbers were mashed together with no separators in the source and Excel corrupted them into scientific notation — unrecoverable; re-enter from the original bill." },
];

const IMPORTED_UPS = [
  {
    "owner": "HO Server",
    "model": "Microtek Legend 1000 (1KVA)",
    "site": "Head Office"
  }
];

function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const rand = rnd(42);
function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }

// Real head-office staff, deduped from the imported device register (excludes shared/unassigned rows)
const IMPORTED_OWNERS = [...new Set(IMPORTED_DEVICES.filter(d => d.assigned && d.owner !== "Server").map(d => d.owner))];
const REAL_EMPLOYEES = IMPORTED_OWNERS.map((name, i) => {
  const device = IMPORTED_DEVICES.find(d => d.owner === name);
  return {
    id: `EMP-HQ-${100 + i}`,
    name,
    email: `${name.split(" ")[0].toLowerCase()}${name.split(" ")[1] ? "." + name.split(" ")[1].toLowerCase() : ""}@company.com`,
    dept: device.dept,
    site: SITES[0],
    designation: device.dept === "Director" ? "Director" : "Staff",
    status: "Active",
    imported: true,
  };
});

const EMPLOYEES = REAL_EMPLOYEES;

// Real Site 1 (HQ) assets, built directly from the imported spreadsheet
const REAL_ASSETS = IMPORTED_DEVICES.map((d, i) => {
  const emp = d.assigned ? REAL_EMPLOYEES.find(e => e.name === d.owner) : null;
  const status = d.assigned ? "Assigned" : "Available";
  return {
    id: `AST-HQ-${100 + i}`,
    serial: d.serial || "—",
    category: d.category,
    brand: d.brand,
    model: d.os.replace(/^windows/i, "Windows"),
    site: SITES[0],
    dept: d.dept,
    status,
    condition: d.osLicense === "Genuine" ? "Good" : "Fair",
    vendor: d.brand === "Assembled" || d.brand === "Unspecified" || d.brand === "Unknown" ? "Local integrator" : `${d.brand} India`,
    purchaseDate: d.purchaseDate || "Not recorded",
    cost: null,
    warrantyEnd: "Not recorded",
    assignedTo: emp ? emp.name : null,
    assignedEmpId: emp ? emp.id : null,
    os: d.os,
    officeVersion: d.office,
    osLicense: d.osLicense,
    imported: true,
  };
});

// ---- Second import batch: Asset_list.xlsx (laptops, desktops, printers across real project sites) ----
function mapSite(s) { return s === "Head Office" ? SITES[0] : s; }

const IMPORTED_OWNERS_2 = [...new Set([
  ...IMPORTED_LAPTOPS.map(l => l.owner),
  ...IMPORTED_DESKTOPS.map(d => d.owner),
  ...IMPORTED_PRINTERS.map(p => p.owner),
])];
const REAL_EMPLOYEES_2 = IMPORTED_OWNERS_2
  .filter(name => !REAL_EMPLOYEES.some(e => e.name.toLowerCase() === name.toLowerCase()))
  .map((name, i) => {
    const src = IMPORTED_LAPTOPS.find(l => l.owner === name) || IMPORTED_DESKTOPS.find(d => d.owner === name) || IMPORTED_PRINTERS.find(p => p.owner === name);
    return {
      id: `EMP-SITE-${100 + i}`,
      name,
      email: `${name.split(" ")[0].toLowerCase()}${name.split(" ")[1] ? "." + name.split(" ")[1].toLowerCase() : ""}@company.com`,
      dept: src.dept || "Unassigned",
      site: mapSite(src.site || "Head Office"),
      designation: "Staff",
      status: "Active",
      imported: true,
    };
  });

function findEmp2(name) {
  return REAL_EMPLOYEES.find(e => e.name.toLowerCase() === name.toLowerCase()) || REAL_EMPLOYEES_2.find(e => e.name.toLowerCase() === name.toLowerCase());
}

const REAL_ASSETS_LAPTOPS = IMPORTED_LAPTOPS.map((l, i) => {
  const emp = findEmp2(l.owner);
  return {
    id: `AST-SITE-L${100 + i}`, serial: l.serial || "—", category: "Laptop",
    brand: (l.model || "Unknown").split("/")[0], model: `${l.model}${l.spec ? " (" + l.spec + ")" : ""}`,
    site: mapSite(l.site), dept: l.dept, status: l.status || "Assigned", condition: l.condition || (l.status === "Missing" ? "Poor" : "Good"),
    vendor: l.vendor, purchaseDate: l.purchaseDate || "Not recorded", cost: null, warrantyEnd: "Not recorded",
    assignedTo: emp ? emp.name : l.owner, assignedEmpId: emp ? emp.id : null, imported: true,
    assignedDate: l.assignedDate || null,
    systemInfo: l.systemInfo || null,
    remarks: l.status === "Missing" ? "Reported missing — location to be confirmed" : undefined,
  };
});
const REAL_ASSETS_DESKTOPS = IMPORTED_DESKTOPS.map((dsk, i) => {
  const emp = findEmp2(dsk.owner);
  return {
    id: `AST-SITE-D${100 + i}`, serial: dsk.serial || "—", category: "Desktop",
    brand: dsk.model && dsk.model !== "?" ? dsk.model : "Assembled", model: dsk.spec || "—",
    site: mapSite(dsk.site), dept: dsk.dept, status: "Assigned", condition: "Fair",
    vendor: dsk.vendor, purchaseDate: "Not recorded", cost: null, warrantyEnd: "Not recorded",
    assignedTo: emp ? emp.name : dsk.owner, assignedEmpId: emp ? emp.id : null, imported: true,
  };
});
const REAL_ASSETS_PRINTERS = IMPORTED_PRINTERS.map((p, i) => {
  const emp = findEmp2(p.owner);
  return {
    id: `AST-SITE-P${100 + i}`, serial: "—", category: "Printer",
    brand: (p.model || "").split(" ")[0] || "Unknown", model: p.model,
    site: SITES[0], dept: p.dept, status: p.problem ? "Under Repair" : "Assigned",
    condition: /ok/i.test(p.status) ? "Good" : "Fair",
    vendor: "Local integrator", purchaseDate: "Not recorded", cost: null, warrantyEnd: "Not recorded",
    assignedTo: emp ? emp.name : p.owner, assignedEmpId: emp ? emp.id : null,
    remarks: [p.cartridge && `Cartridge: ${p.cartridge}`, p.problem && `Issue: ${p.problem}`].filter(Boolean).join(" · "),
    imported: true,
  };
});

const REAL_ASSETS_ACCESSORIES = IMPORTED_ACCESSORIES.map((m, i) => {
  const emp = findEmp2(m.owner);
  return {
    id: `AST-ACC-${100 + i}`, serial: m.serial || "—", category: m.category,
    brand: m.company, model: `${m.company} ${m.category.toLowerCase()} (${m.type})`,
    site: mapSite(m.site), dept: m.dept !== "Not recorded" ? m.dept : (emp ? emp.dept : "Not recorded"),
    status: "Assigned", condition: "Good",
    vendor: m.company, purchaseDate: m.date || "Not recorded", cost: null, warrantyEnd: "Not recorded",
    assignedTo: emp ? emp.name : m.owner, assignedEmpId: emp ? emp.id : null, imported: true,
    accessoryType: m.type, approximateMatch: !emp,
  };
});
const REAL_ASSETS_TVS = IMPORTED_TVS.map((t, i) => ({
  id: `AST-TV-${100 + i}`, serial: "—", category: "TV", brand: t.model.split(" ")[0], model: t.model,
  site: mapSite(t.site), dept: t.role, status: "Assigned", condition: "Good",
  vendor: "Not recorded", purchaseDate: "Not recorded", cost: null, warrantyEnd: "Not recorded",
  assignedTo: t.role, assignedEmpId: null, imported: true,
}));
const REAL_ASSETS_WALKIES = IMPORTED_WALKIE_UNITS.map((w, i) => {
  const isOld = w.condition.toLowerCase().startsWith("old");
  const statusNote = `Purchased/received as: ${w.condition}.`;
  return {
    id: `AST-WT-${100 + i}`, serial: w.serial, category: "Walkie Talkie", brand: w.brand, model: w.model,
    site: mapSite(w.site), dept: "Site pool", status: "Assigned", condition: isOld ? "Fair" : "Good",
    vendor: w.vendor, purchaseDate: w.date, cost: null, warrantyEnd: "Not recorded",
    assignedTo: `${w.origSite} team pool`, assignedEmpId: null, imported: true,
    remarks: [statusNote, w.remarks, w.bill !== "Not recorded" ? `Bill: ${w.bill}` : null].filter(Boolean).join(" "),
  };
});
const REAL_ASSETS_UPS = IMPORTED_UPS.map((u, i) => ({
  id: `AST-UPS-${100 + i}`, serial: "—", category: "UPS", brand: u.model.split(" ")[0], model: u.model,
  site: mapSite(u.site), dept: "IT", status: "Assigned", condition: "Good",
  vendor: "Gulati Enterprises", purchaseDate: "Not recorded", cost: null, warrantyEnd: "Not recorded",
  assignedTo: u.owner, assignedEmpId: null, imported: true,
}));

const ASSETS = [...REAL_ASSETS, ...REAL_ASSETS_LAPTOPS, ...REAL_ASSETS_DESKTOPS, ...REAL_ASSETS_PRINTERS, ...REAL_ASSETS_ACCESSORIES, ...REAL_ASSETS_TVS, ...REAL_ASSETS_WALKIES, ...REAL_ASSETS_UPS];
const ALL_EMPLOYEES = [...EMPLOYEES, ...REAL_EMPLOYEES_2];

// No ticket data exists in your source spreadsheets, so this starts empty —
// real tickets will show up here once raised in the app.
const TICKETS = [];
const MONTH_TREND = [];

/* ---------------------------------------------------------
   SMALL UI PRIMITIVES
--------------------------------------------------------- */
function Badge({ children, bg, fg, dot }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px",
      borderRadius: 20, fontSize: 11.5, fontWeight: 600, background: bg, color: fg,
      whiteSpace: "nowrap",
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: "50%", background: dot }} />}
      {children}
    </span>
  );
}

function AssetTag({ id, serial }) {
  // signature element: styled like a physical IT asset tag / barcode sticker, in RSB navy
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 10px 4px 7px",
      background: C.navy, borderRadius: 7, boxShadow: SHADOW_SM,
    }}>
      <div style={{ display: "flex", gap: 1.5, alignItems: "stretch", height: 16 }}>
        {[3, 1, 2, 1, 3, 1, 2, 2, 1, 3].map((w, i) => (
          <div key={i} style={{ width: w, background: "#EAF1F8", opacity: 0.85 }} />
        ))}
      </div>
      <div style={{ fontFamily: FONT_MONO, fontSize: 11, lineHeight: 1.2 }}>
        <div style={{ color: "#FFFFFF" }}>{id}</div>
        {serial && <div style={{ color: "#AFC7DE", fontSize: 10 }}>{serial}</div>}
      </div>
    </div>
  );
}

function Card({ children, style, ...rest }) {
  return (
    <div style={{ background: C.surface, borderRadius: 18, boxShadow: SHADOW_MD, ...style }} {...rest}>
      {children}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, accent, sub, onClick }) {
  return (
    <Card
      onClick={onClick}
      style={{
        padding: "18px 20px", flex: "1 1 160px", minWidth: 150,
        cursor: onClick ? "pointer" : "default",
        transition: "transform .18s ease, box-shadow .18s ease",
        boxShadow: SHADOW_MD,
      }}
      onMouseEnter={(e) => { if (onClick) { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = SHADOW_LG; } }}
      onMouseLeave={(e) => { if (onClick) { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = SHADOW_MD; } }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12.5, color: C.t2, fontWeight: 600, marginBottom: 8 }}>{label}</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 27, fontWeight: 700, color: C.t1 }}>{value}</div>
          {sub && <div style={{ fontSize: 11.5, color: C.t3, marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{
          width: 40, height: 40, borderRadius: 13, background: `linear-gradient(145deg, ${accent}2A, ${accent}14)`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), 0 2px 6px ${accent}22`,
        }}>
          <Icon size={18} color={accent} />
        </div>
      </div>
    </Card>
  );
}

function Btn({ children, primary, onClick, icon: Icon, style }) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-1px)"; if (primary) e.currentTarget.style.boxShadow = `0 8px 18px ${C.red}55`; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; if (primary) e.currentTarget.style.boxShadow = `0 4px 12px ${C.red}40`; }}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 15px",
        borderRadius: 11, fontSize: 13, fontWeight: 600, cursor: "pointer",
        fontFamily: FONT_BODY, border: primary ? "none" : `1px solid ${C.border}`,
        background: primary ? `linear-gradient(155deg, ${C.red}, ${C.redDark})` : C.surface,
        color: primary ? "#FFFFFF" : C.t1,
        boxShadow: primary ? `0 4px 12px ${C.red}40` : SHADOW_SM,
        transition: "transform .15s ease, box-shadow .15s ease", ...style,
      }}>
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

function Input({ placeholder, value, onChange, icon: Icon, style, listId }) {
  return (
    <div style={{ position: "relative", ...style }}>
      {Icon && <Icon size={14} color={C.t3} style={{ position: "absolute", left: 12, top: 11 }} />}
      <input placeholder={placeholder} value={value} onChange={onChange} list={listId} style={{
        width: "100%", background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 11,
        padding: Icon ? "9px 12px 9px 34px" : "9px 12px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY,
        outline: "none", boxSizing: "border-box", boxShadow: `inset 0 1px 2px rgba(${C.shadowRgb},0.04)`,
      }} />
    </div>
  );
}

function Select({ value, onChange, options, style }) {
  return (
    <select value={value} onChange={onChange} style={{
      background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 11,
      padding: "9px 12px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
      boxShadow: `inset 0 1px 2px rgba(${C.shadowRgb},0.04)`, ...style,
    }}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

/* ---------------------------------------------------------
   SIDEBAR
--------------------------------------------------------- */
const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "assets", label: "Assets", icon: Boxes },
  { key: "directory", label: "Site directory", icon: Building2 },
  { key: "checkins", label: "Site check-ins", icon: CheckCircle2 },
  { key: "assignments", label: "Laptop assignments", icon: Laptop },
  { key: "employees", label: "Employees", icon: Users },
  { key: "tickets", label: "Helpdesk tickets", icon: TicketIcon },
  { key: "licenses", label: "Software licenses", icon: ShieldAlert },
  { key: "inventory", label: "Inventory", icon: Package },
  { key: "cameras", label: "Cameras", icon: Video },
  { key: "reports", label: "Reports", icon: FileBarChart },
  { key: "import", label: "Import data", icon: UploadCloud },
];

function Sidebar({ view, setView, onLogout }) {
  return (
    <div style={{
      width: 228, flexShrink: 0, background: C.navy, display: "flex", flexDirection: "column",
      padding: "20px 12px", boxShadow: "2px 0 20px rgba(7,74,128,0.25)", zIndex: 2,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 8px", marginBottom: 22 }}>
        <img src={LOGO_DATA_URI} alt="RSB" style={{ width: 38, height: 38, borderRadius: 10, boxShadow: SHADOW_MD, objectFit: "cover" }} />
        <div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 16, color: "#FFFFFF", letterSpacing: "-0.01em" }}>RSB</div>
          <div style={{ fontSize: 9.5, color: "#9FC3E0", fontWeight: 500, letterSpacing: "0.03em", marginTop: -2 }}>ASSET DESK</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {NAV.map((n) => {
          const active = view === n.key;
          return (
            <button key={n.key} onClick={() => setView(n.key)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 11,
              background: active ? C.red : "transparent", border: "none", cursor: "pointer",
              color: active ? "#FFFFFF" : "#C9DCEC", fontSize: 13.5, fontWeight: active ? 600 : 500,
              fontFamily: FONT_BODY, textAlign: "left", transition: "background .15s",
              boxShadow: active ? `0 4px 12px ${C.red}66` : "none",
            }}
              onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
              onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
            >
              <n.icon size={15} />
              {n.label}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: "auto", padding: "12px", borderTop: "1px solid rgba(255,255,255,0.14)", paddingTop: 16 }}>
        <div style={{ fontSize: 10.5, color: "#8FB4D4", marginBottom: 8, fontWeight: 600, letterSpacing: "0.04em" }}>SIGNED IN AS</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.red, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", fontWeight: 700, boxShadow: SHADOW_SM }}>SA</div>
          <div>
            <div style={{ fontSize: 12.5, color: "#FFFFFF" }}>Super Admin</div>
            <div style={{ fontSize: 10.5, color: "#8FB4D4" }}>All sites</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{
            width: "100%", background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8,
            padding: "7px 10px", fontSize: 12, color: "#C9DCEC", cursor: "pointer", fontFamily: FONT_BODY,
          }}
        >
          Log out
        </button>
      </div>
    </div>
  );
}

function TopBar({ site, setSite, title, theme, onToggleTheme, query, onQueryChange, results, onSelectAsset, onSelectEmployee, newTickets, monthlyReminder, showNotifications, onToggleNotifications, onOpenTicket, onDismissReminder, onOpenEmployees }) {
  const isDark = theme === "dark";
  const hasQuery = query.trim().length > 0;
  const { assetResults = [], employeeResults = [] } = results || {};
  const noMatches = hasQuery && assetResults.length === 0 && employeeResults.length === 0;
  const resultRowStyle = {
    display: "block", width: "100%", textAlign: "left", padding: "8px 14px", background: "transparent",
    border: "none", cursor: "pointer", fontFamily: FONT_BODY,
  };

  return (
    <div style={{
      height: 62, background: C.surface, boxShadow: `0 2px 10px rgba(${C.shadowRgb},0.05)`, display: "flex", alignItems: "center",
      justifyContent: "space-between", padding: "0 24px", flexShrink: 0, gap: 16, position: "relative", zIndex: 1,
    }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 700, color: C.t1 }}>{title}</div>
      <div
        style={{ position: "relative", flex: 1, maxWidth: 480 }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onQueryChange(""); }}
      >
        <Input icon={Search} placeholder="Search assets, employees, serials..." value={query} onChange={(e) => onQueryChange(e.target.value)} style={{ width: "100%" }} />
        {hasQuery && (
          <div style={{
            position: "absolute", top: 42, left: 0, right: 0, background: C.surface, border: `1px solid ${C.border}`,
            borderRadius: 10, boxShadow: SHADOW_MD, zIndex: 30, maxHeight: 340, overflowY: "auto",
          }}>
            {noMatches ? (
              <div style={{ padding: "12px 14px", fontSize: 12.5, color: C.t3 }}>No matches for "{query}"</div>
            ) : (
              <>
                {assetResults.length > 0 && (
                  <div>
                    <div style={{ padding: "8px 14px 4px", fontSize: 10.5, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em" }}>Assets</div>
                    {assetResults.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => onSelectAsset(a)}
                        style={resultRowStyle}
                        onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                        onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                      >
                        <div style={{ fontSize: 12.5, color: C.t1 }}>{a.category} — {a.brand} {a.model}</div>
                        <div style={{ fontSize: 11, color: C.t3, fontFamily: FONT_MONO }}>
                          {a.serial !== "—" ? a.serial : a.id}{a.assignedTo ? ` · ${a.assignedTo}` : ""}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {employeeResults.length > 0 && (
                  <div>
                    <div style={{ padding: "8px 14px 4px", fontSize: 10.5, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", borderTop: assetResults.length ? `1px solid ${C.border}` : "none" }}>Employees</div>
                    {employeeResults.map((e) => (
                      <button
                        key={e.id}
                        onClick={() => onSelectEmployee(e)}
                        style={resultRowStyle}
                        onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                        onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                      >
                        <div style={{ fontSize: 12.5, color: C.t1 }}>{e.name}</div>
                        <div style={{ fontSize: 11, color: C.t3 }}>{e.designation} · {e.dept}</div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Select value={site} onChange={(e) => setSite(e.target.value)} options={["All sites", ...SITES]} />
        <button
          onClick={onToggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          style={{
            cursor: "pointer", width: 34, height: 34, borderRadius: 10, background: C.surface2,
            border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center",
            padding: 0,
          }}
        >
          {isDark ? <Sun size={16} color={C.t2} /> : <Moon size={16} color={C.t2} />}
        </button>
        <div style={{ position: "relative" }}>
          <div
            onClick={onToggleNotifications}
            style={{ position: "relative", cursor: "pointer", width: 34, height: 34, borderRadius: 10, background: showNotifications ? C.surface3 : C.surface2, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <Bell size={16} color={C.t2} />
            {((newTickets && newTickets.length > 0) || monthlyReminder) && (
              <div style={{ position: "absolute", top: 5, right: 6, width: 8, height: 8, borderRadius: "50%", background: C.red, border: `1.5px solid ${C.surface2}` }} />
            )}
          </div>
          {showNotifications && (
            <>
            <div onClick={onToggleNotifications} style={{ position: "fixed", inset: 0, zIndex: 35 }} />
            <div style={{
              position: "absolute", top: 42, right: 0, width: 330, background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 12, boxShadow: SHADOW_MD, zIndex: 40, maxHeight: 400, overflowY: "auto",
            }}>
              <div style={{ padding: "12px 14px", borderBottom: `1px solid ${C.border}`, fontSize: 12.5, fontWeight: 600, color: C.t1 }}>
                Notifications
              </div>

              {monthlyReminder && (
                <div style={{ padding: "10px 14px", borderBottom: `1px solid ${C.border}`, background: C.amberBg }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <Calendar size={14} color={C.amberText} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: 12, color: C.t1 }}>{monthlyReminder.text}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <button
                      onClick={onOpenEmployees}
                      style={{ background: C.amber, color: "#fff", border: "none", borderRadius: 7, padding: "5px 10px", fontSize: 11.5, cursor: "pointer", fontFamily: FONT_BODY }}
                    >
                      Review employees
                    </button>
                    <button
                      onClick={onDismissReminder}
                      style={{ background: "transparent", color: C.t2, border: `1px solid ${C.border}`, borderRadius: 7, padding: "5px 10px", fontSize: 11.5, cursor: "pointer", fontFamily: FONT_BODY }}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {(!newTickets || newTickets.length === 0) ? (
                !monthlyReminder && <div style={{ padding: "16px 14px", fontSize: 12.5, color: C.t3 }}>No new tickets right now.</div>
              ) : (
                newTickets.map((t) => (
                  <button
                    key={t.id}
                    onClick={onOpenTicket}
                    style={{
                      display: "block", width: "100%", textAlign: "left", padding: "10px 14px", background: "transparent",
                      border: "none", borderBottom: `1px solid ${C.border}`, cursor: "pointer", fontFamily: FONT_BODY,
                    }}
                    onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                    onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                  >
                    <div style={{ fontSize: 12.5, color: C.t1, fontWeight: 500, marginBottom: 2 }}>New ticket — {t.subject}</div>
                    <div style={{ fontSize: 11, color: C.t3 }}>{t.employee} · {t.site} · {t.created}</div>
                  </button>
                ))
              )}
            </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   DASHBOARD VIEW
--------------------------------------------------------- */
function DashboardView({ assets, tickets, employees, onNavigate }) {
  const counts = useMemo(() => {
    const c = { total: assets.length, available: 0, assigned: 0, damaged: 0, scrap: 0 };
    assets.forEach((a) => {
      if (a.status === "Available") c.available++;
      if (a.status === "Assigned") c.assigned++;
      if (a.status === "Damaged") c.damaged++;
      if (a.status === "Scrap") c.scrap++;
    });
    return c;
  }, [assets]);

  const ticketCounts = useMemo(() => {
    const open = tickets.filter((t) => ["Open", "Assigned", "In Progress"].includes(t.status)).length;
    const pending = tickets.filter((t) => t.status === "Waiting for User").length;
    const closed = tickets.filter((t) => t.status === "Closed" || t.status === "Resolved").length;
    return { open, pending, closed };
  }, [tickets]);

  const warrantyExpiring = assets.filter((a) => a.warrantyEnd && a.warrantyEnd !== "Not recorded" && new Date(a.warrantyEnd) < new Date("2026-11-01")).length;
  const withPurchaseDate = assets.filter((a) => a.purchaseDate && a.purchaseDate !== "Not recorded").length;

  const siteData = SITES.map((s) => ({
    site: s.split(" — ")[0],
    count: assets.filter((a) => a.site === s).length,
  }));

  const catData = useMemo(() => {
    const m = {};
    assets.forEach((a) => { m[a.category] = (m[a.category] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [assets]);

  const statusData = useMemo(() => {
    const m = {};
    assets.forEach((a) => { m[a.status] = (m[a.status] || 0) + 1; });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [assets]);

  const pieColors = [C.teal, C.blue, C.amber, C.coral, C.violet, "#7A8296", "#3E9BE8", "#E0A6F0", "#5DD3A8", "#F0965D"];

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <MetricCard label="Total assets" value={counts.total} icon={Boxes} accent={C.blue} sub="Across all sites" onClick={() => onNavigate("assets", { status: "All statuses" })} />
        <MetricCard label="Available" value={counts.available} icon={CheckCircle2} accent={C.teal} onClick={() => onNavigate("assets", { status: "Available" })} />
        <MetricCard label="Assigned" value={counts.assigned} icon={Laptop} accent={C.blue} onClick={() => onNavigate("assets", { status: "Assigned" })} />
        <MetricCard label="Damaged" value={counts.damaged} icon={AlertTriangle} accent={C.coral} onClick={() => onNavigate("assets", { status: "Damaged" })} />
        <MetricCard label="Scrap" value={counts.scrap} icon={Archive} accent={C.t3} onClick={() => onNavigate("assets", { status: "Scrap" })} />
        <MetricCard label="Warranty expiring" value={warrantyExpiring} icon={ShieldAlert} accent={C.amber} sub="Next 90 days" onClick={() => onNavigate("assets", { status: "All statuses" })} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <MetricCard label="Open tickets" value={ticketCounts.open} icon={TicketIcon} accent={C.blue} onClick={() => onNavigate("tickets")} />
        <MetricCard label="Pending" value={ticketCounts.pending} icon={Clock} accent={C.amber} onClick={() => onNavigate("tickets")} />
        <MetricCard label="Closed this month" value={ticketCounts.closed} icon={CheckCircle2} accent={C.teal} onClick={() => onNavigate("tickets")} />
        <MetricCard label="Employees" value={employees.length} icon={Users} accent={C.violet} onClick={() => onNavigate("employees")} />
        <MetricCard label="Check-ins due" value={employees.filter((e) => e.status !== "Left" && (!e.lastVerified || Math.floor((Date.now() - new Date(e.lastVerified).getTime()) / 86400000) > 30)).length} icon={CheckCircle2} accent={C.amber} sub="Not confirmed in 30d" onClick={() => onNavigate("checkins")} />
        <MetricCard label="With purchase date on file" value={withPurchaseDate} icon={TrendingUp} accent={C.teal} sub={`of ${assets.length} total assets`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 14 }}>Assets by site</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={siteData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="site" tick={{ fill: C.t3, fontSize: 11 }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis tick={{ fill: C.t3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }} labelStyle={{ color: C.t1 }} />
              <Bar dataKey="count" fill={C.teal} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 14 }}>Asset status split</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={STATUS_META[entry.name]?.dot || pieColors[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
            {statusData.map((s) => (
              <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.t2 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: STATUS_META[s.name]?.dot }} />
                {s.name} · {s.value}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 14 }}>Monthly ticket trend</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MONTH_TREND} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="m" tick={{ fill: C.t3, fontSize: 11 }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis tick={{ fill: C.t3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }} labelStyle={{ color: C.t1 }} />
              <Line type="monotone" dataKey="opened" stroke={C.blue} strokeWidth={2} dot={false} name="Opened" />
              <Line type="monotone" dataKey="closed" stroke={C.teal} strokeWidth={2} dot={false} name="Closed" />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 14, marginTop: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.t2 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: C.blue }} />Opened</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: C.t2 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: C.teal }} />Closed</div>
          </div>
        </Card>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 14 }}>Asset categories</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={catData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
              <XAxis type="number" tick={{ fill: C.t3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: C.t2, fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip contentStyle={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" fill={C.violet} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   ASSETS VIEW
--------------------------------------------------------- */
function AddAssetModal({ employees, defaultSite, onClose, onSave }) {
  const [form, setForm] = useState({
    category: CATEGORIES[0], brand: "", model: "", serial: "",
    site: defaultSite, dept: "", status: "Available", assignedTo: "",
    vendor: "", purchaseDate: "", assignedDate: new Date().toISOString().slice(0, 10),
  });
  const [showSystemInfo, setShowSystemInfo] = useState(false);
  const [sysInfo, setSysInfo] = useState({ processor: "", ram: "", storage: "", osName: "", osVersion: "", windowsProductKey: "" });
  const [billFile, setBillFile] = useState(null);
  const [billUrl, setBillUrl] = useState(null);
  const [uploadingBill, setUploadingBill] = useState(false);
  const [billError, setBillError] = useState("");

  function set(field) { return (e) => setForm({ ...form, [field]: e.target.value }); }
  function setSys(field) { return (e) => setSysInfo({ ...sysInfo, [field]: e.target.value }); }

  async function handleBillChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBillFile(file);
    setBillError("");
    setUploadingBill(true);
    try {
      const { url } = await storage.uploadFile(file, "bills");
      setBillUrl(url);
    } catch (err) {
      console.error(err);
      setBillError("Could not upload the bill — you can still save the asset and add it later.");
    } finally {
      setUploadingBill(false);
    }
  }

  function handleSave() {
    if (!form.brand && !form.model) { alert("Add at least a brand or model so this asset is identifiable."); return; }
    const hasSysInfo = Object.values(sysInfo).some((v) => v.trim());
    onSave({
      id: `AST-NEW-${Date.now()}`,
      serial: form.serial || "—",
      category: form.category,
      brand: form.brand || "Unspecified",
      model: form.model || "—",
      site: form.site,
      dept: form.dept || "Not recorded",
      status: form.assignedTo.trim() ? (form.status === "Available" ? "Assigned" : form.status) : form.status,
      condition: "Good",
      vendor: form.vendor || "Not recorded",
      purchaseDate: form.purchaseDate || "Not recorded",
      cost: null,
      warrantyEnd: "Not recorded",
      assignedTo: form.assignedTo.trim() || null,
      assignedDate: form.assignedTo.trim() ? form.assignedDate : null,
      billUrl: billUrl || null,
      systemInfo: hasSysInfo ? { ...sysInfo, recordedOn: new Date().toISOString().slice(0, 10) } : null,
    });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 420, maxHeight: "85vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Add asset</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={{ fontSize: 12, color: C.t3 }}>Category
            <Select value={form.category} onChange={set("category")} options={CATEGORIES} style={{ width: "100%", marginTop: 4 }} />
          </label>
          <div style={{ display: "flex", gap: 10 }}>
            <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Brand
              <Input value={form.brand} onChange={set("brand")} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
            </label>
            <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Model
              <Input value={form.model} onChange={set("model")} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
            </label>
          </div>
          <label style={{ fontSize: 12, color: C.t3 }}>Serial number
            <Input value={form.serial} onChange={set("serial")} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3 }}>Site
            <Select value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value, assignedTo: "" })} options={SITES} style={{ width: "100%", marginTop: 4 }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3 }}>Department
            <Input value={form.dept} onChange={set("dept")} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3 }}>Status
            <Select value={form.status} onChange={set("status")} options={Object.keys(STATUS_META)} style={{ width: "100%", marginTop: 4 }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3 }}>Assign to (optional)
            <Input value={form.assignedTo} onChange={set("assignedTo")} placeholder="Type a name — existing or new" listId="all-employees-list-add" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
            <datalist id="all-employees-list-add">
              {employees.map((e) => <option key={e.id} value={e.name} />)}
            </datalist>
          </label>
          {form.assignedTo.trim() && (
            <label style={{ fontSize: 12, color: C.t3 }}>Assigning date
              <input type="date" value={form.assignedDate} onChange={set("assignedDate")} style={{
                width: "100%", marginTop: 4, boxSizing: "border-box", background: C.surface2, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: "8px 10px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
              }} />
            </label>
          )}
          <label style={{ fontSize: 12, color: C.t3 }}>Vendor
            <Input value={form.vendor} onChange={set("vendor")} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3 }}>Purchase date
            <Input value={form.purchaseDate} onChange={set("purchaseDate")} placeholder="YYYY-MM-DD" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>

          <div style={{ background: C.surface2, borderRadius: 10, padding: 12 }}>
            <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 6 }}>Bill / invoice (optional)</label>
            <input type="file" accept="image/*,.pdf" onChange={handleBillChange} style={{ fontSize: 12, color: C.t2, fontFamily: FONT_BODY }} />
            {uploadingBill && <div style={{ fontSize: 11.5, color: C.t3, marginTop: 6 }}>Uploading…</div>}
            {billUrl && !uploadingBill && <div style={{ fontSize: 11.5, color: C.tealText, marginTop: 6 }}>✓ {billFile?.name} uploaded</div>}
            {billError && <div style={{ fontSize: 11.5, color: C.coralText, marginTop: 6 }}>{billError}</div>}
          </div>

          <button
            onClick={() => setShowSystemInfo((v) => !v)}
            style={{ background: "transparent", border: "none", color: C.blueText, fontSize: 12.5, cursor: "pointer", textAlign: "left", padding: 0, fontFamily: FONT_BODY }}
          >
            {showSystemInfo ? "− Hide" : "+ Add"} system configuration (processor, RAM, OS, etc.)
          </button>
          {showSystemInfo && (
            <div style={{ background: C.surface2, borderRadius: 10, padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Processor
                  <Input value={sysInfo.processor} onChange={setSys("processor")} placeholder="e.g. i5-8250U" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>RAM
                  <Input value={sysInfo.ram} onChange={setSys("ram")} placeholder="e.g. 8 GB" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Storage
                  <Input value={sysInfo.storage} onChange={setSys("storage")} placeholder="e.g. SSD 256 GB" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>OS
                  <Input value={sysInfo.osName} onChange={setSys("osName")} placeholder="e.g. Windows 11 Pro" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
              </div>
              <label style={{ fontSize: 11.5, color: C.t3 }}>OS version / build
                <Input value={sysInfo.osVersion} onChange={setSys("osVersion")} placeholder="e.g. 23H2" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
              </label>
              <label style={{ fontSize: 11.5, color: C.t3 }}>Windows product key (optional)
                <Input value={sysInfo.windowsProductKey} onChange={setSys("windowsProductKey")} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
              </label>
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={handleSave}>Save asset</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

function PurchaseModal({ defaultSite, onClose, onSave }) {
  const [vendor, setVendor] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [site, setSite] = useState(defaultSite);
  const [items, setItems] = useState([{ category: CATEGORIES[0], brand: "", model: "", serial: "", cost: "" }]);
  const [billFile, setBillFile] = useState(null);
  const [billUrl, setBillUrl] = useState(null);
  const [uploadingBill, setUploadingBill] = useState(false);
  const [billError, setBillError] = useState("");

  async function handleBillChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBillFile(file);
    setBillError("");
    setUploadingBill(true);
    try {
      const { url } = await storage.uploadFile(file, "bills");
      setBillUrl(url);
    } catch (err) {
      console.error(err);
      setBillError("Could not upload the bill — you can still save these items and add it later.");
    } finally {
      setUploadingBill(false);
    }
  }

  function updateItem(i, field, value) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  }
  function addItemRow() {
    setItems((prev) => [...prev, { category: CATEGORIES[0], brand: "", model: "", serial: "", cost: "" }]);
  }
  function removeItemRow(i) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));
  }

  const validItems = items.filter((it) => it.brand.trim() || it.model.trim());
  const totalCost = validItems.reduce((sum, it) => sum + (Number(it.cost) || 0), 0);

  function handleSave() {
    if (!validItems.length) { alert("Add at least one item with a brand or model."); return; }
    const newAssets = validItems.map((it, idx) => ({
      id: `AST-NEW-${Date.now()}-${idx}`,
      serial: it.serial.trim() || "—",
      category: it.category,
      brand: it.brand.trim() || "Unspecified",
      model: it.model.trim() || "—",
      site,
      dept: "Not recorded",
      status: "Available",
      condition: "Good",
      vendor: vendor.trim() || "Not recorded",
      purchaseDate: purchaseDate || "Not recorded",
      cost: it.cost.trim() ? Number(it.cost) : null,
      warrantyEnd: "Not recorded",
      assignedTo: null,
      assignedEmpId: null,
      assignedDate: null,
      billUrl: billUrl || null,
    }));
    onSave(newAssets);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 560, maxHeight: "88vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Record a purchase</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>
          Add everything from one purchase in a single go — e.g. a laptop and a mouse bought together. Each item becomes a new asset, marked "Available" until you assign it.
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Vendor
            <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="e.g. Khushi Electronics" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Purchase date
            <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} style={{
              width: "100%", marginTop: 4, boxSizing: "border-box", background: C.surface2, border: `1px solid ${C.border}`,
              borderRadius: 8, padding: "8px 10px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
            }} />
          </label>
        </div>
        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 16 }}>Site these items go to
          <Select value={site} onChange={(e) => setSite(e.target.value)} options={SITES} style={{ width: "100%", marginTop: 4 }} />
        </label>

        <div style={{ background: C.surface2, borderRadius: 10, padding: 12, marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 6 }}>Bill / invoice for this purchase (optional)</label>
          <input type="file" accept="image/*,.pdf" onChange={handleBillChange} style={{ fontSize: 12, color: C.t2, fontFamily: FONT_BODY }} />
          {uploadingBill && <div style={{ fontSize: 11.5, color: C.t3, marginTop: 6 }}>Uploading…</div>}
          {billUrl && !uploadingBill && <div style={{ fontSize: 11.5, color: C.tealText, marginTop: 6 }}>✓ {billFile?.name} uploaded — will be attached to every item below</div>}
          {billError && <div style={{ fontSize: 11.5, color: C.coralText, marginTop: 6 }}>{billError}</div>}
        </div>

        <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>Items in this purchase</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
          {items.map((it, i) => (
            <div key={i} style={{ background: C.surface2, borderRadius: 10, padding: 12, position: "relative" }}>
              {items.length > 1 && (
                <button
                  onClick={() => removeItemRow(i)}
                  style={{ position: "absolute", top: 10, right: 10, background: "transparent", border: "none", cursor: "pointer", padding: 0 }}
                >
                  <Trash2 size={14} color={C.coralText} />
                </button>
              )}
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Category
                  <Select value={it.category} onChange={(e) => updateItem(i, "category", e.target.value)} options={CATEGORIES} style={{ width: "100%", marginTop: 3 }} />
                </label>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Cost (₹)
                  <Input value={it.cost} onChange={(e) => updateItem(i, "cost", e.target.value)} placeholder="e.g. 45000" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Brand
                  <Input value={it.brand} onChange={(e) => updateItem(i, "brand", e.target.value)} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
                <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Model
                  <Input value={it.model} onChange={(e) => updateItem(i, "model", e.target.value)} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
                </label>
              </div>
              <label style={{ fontSize: 11.5, color: C.t3 }}>Serial number (optional)
                <Input value={it.serial} onChange={(e) => updateItem(i, "serial", e.target.value)} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
              </label>
            </div>
          ))}
        </div>
        <Btn icon={Plus} onClick={addItemRow} style={{ marginBottom: 16 }}>Add another item</Btn>

        {totalCost > 0 && (
          <div style={{ fontSize: 12.5, color: C.t2, marginBottom: 12 }}>
            Total for this purchase: <span style={{ color: C.t1, fontWeight: 600 }}>₹{totalCost.toLocaleString("en-IN")}</span>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={handleSave}>
            Save purchase ({validItems.length} item{validItems.length !== 1 ? "s" : ""})
          </Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

function AssetsView({ assets, siteFilter, onSelect, initialFilter, employees, onAdd }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(initialFilter?.status || "All statuses");
  const [cat, setCat] = useState(initialFilter?.category || "All categories");
  const [showAdd, setShowAdd] = useState(false);
  const [showPurchase, setShowPurchase] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [systemInfoFor, setSystemInfoFor] = useState(null);

  useEffect(() => {
    if (initialFilter?.status) setStatus(initialFilter.status);
    if (initialFilter?.category) setCat(initialFilter.category);
  }, [initialFilter]);

  const filtered = assets.filter((a) => {
    if (siteFilter !== "All sites" && a.site !== siteFilter) return false;
    if (status !== "All statuses" && a.status !== status) return false;
    if (cat !== "All categories" && a.category !== cat) return false;
    if (q && !`${a.id} ${a.serial} ${a.brand} ${a.model} ${a.assignedTo || ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  function exportToExcel() {
    const rows = filtered.map((a) => ({
      "Asset ID": a.id, Category: a.category, Brand: a.brand, Model: a.model,
      "Serial Number": a.serial, Site: a.site, Department: a.dept, Status: a.status,
      "Assigned To": a.assignedTo || "Unassigned", "Assigned Date": a.assignedDate || "Not recorded",
      "Purchase Date": a.purchaseDate, Vendor: a.vendor,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [{ wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 22 }, { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 16 }];
    const wbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wbook, ws, "Assets");
    const label = siteFilter === "All sites" ? "All_Sites" : siteFilter.replace(/\s+/g, "_");
    XLSX.writeFile(wbook, `${label}_assets_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, gap: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Input icon={Search} placeholder="Search asset ID, serial, model..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 240 }} />
          <Select value={status} onChange={(e) => setStatus(e.target.value)} options={["All statuses", ...Object.keys(STATUS_META)]} />
          <Select value={cat} onChange={(e) => setCat(e.target.value)} options={["All categories", ...CATEGORIES]} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn icon={Download} onClick={exportToExcel}>Export {siteFilter === "All sites" ? "all" : siteFilter} ({filtered.length})</Btn>
          <Btn icon={ShoppingCart} onClick={() => setShowPurchase(true)}>Record purchase</Btn>
          <Btn icon={Plus} primary onClick={() => setShowAdd(true)}>Add asset</Btn>
        </div>
      </div>
      {showAdd && (
        <AddAssetModal
          employees={employees}
          defaultSite={siteFilter !== "All sites" ? siteFilter : SITES[0]}
          onClose={() => setShowAdd(false)}
          onSave={(newAsset) => { onAdd(newAsset); setShowAdd(false); }}
        />
      )}
      {showPurchase && (
        <PurchaseModal
          defaultSite={siteFilter !== "All sites" ? siteFilter : SITES[0]}
          onClose={() => setShowPurchase(false)}
          onSave={(newAssets) => { newAssets.forEach(onAdd); setShowPurchase(false); }}
        />
      )}

      <Card style={{ overflow: "hidden" }}>
        <div style={{ maxHeight: 560, overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ position: "sticky", top: 0, background: C.surface2, zIndex: 1 }}>
                {["Asset", "Category", "Site / dept", "Status", "Condition", "Assigned to", "Warranty ends", ""].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: C.t3, fontWeight: 500, fontSize: 11.5, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase", letterSpacing: "0.03em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => {
                const sm = STATUS_META[a.status];
                return (
                  <tr key={a.id} onClick={() => onSelect(a)} style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = C.surface2}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "10px 14px" }}><AssetTag id={a.id} serial={a.serial} /></td>
                    <td style={{ padding: "10px 14px", color: C.t2 }}>{a.category}</td>
                    <td style={{ padding: "10px 14px", color: C.t2 }}>
                      <div style={{ color: C.t1 }}>{a.site.split(" — ")[0]}</div>
                      <div style={{ fontSize: 11.5, color: C.t3 }}>{a.dept}</div>
                    </td>
                    <td style={{ padding: "10px 14px" }}><Badge bg={sm.bg} fg={sm.fg} dot={sm.dot}>{a.status}</Badge></td>
                    <td style={{ padding: "10px 14px", color: C.t2 }}>{a.condition}</td>
                    <td style={{ padding: "10px 14px", color: a.assignedTo ? C.t1 : C.t3 }}>
                      {a.assignedTo || "—"}
                      {!a.assignedTo && a.lastUser && (
                        <div style={{ fontSize: 11, color: C.t3 }}>Last: {a.lastUser}</div>
                      )}
                    </td>
                    <td style={{ padding: "10px 14px", color: C.t2, fontFamily: FONT_MONO, fontSize: 12 }}>{a.warrantyEnd}</td>
                    <td style={{ padding: "10px 14px", position: "relative" }} onClick={(ev) => ev.stopPropagation()}>
                      <button
                        onClick={() => setMenuOpenId(menuOpenId === a.id ? null : a.id)}
                        style={{
                          background: menuOpenId === a.id ? C.surface3 : "transparent", border: "none", borderRadius: 8,
                          width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
                          cursor: "pointer", padding: 0,
                        }}
                      >
                        <MoreHorizontal size={15} color={C.t3} />
                      </button>
                      {menuOpenId === a.id && (
                        <div style={{
                          position: "absolute", top: 34, right: 12, background: C.surface, border: `1px solid ${C.border}`,
                          borderRadius: 10, boxShadow: SHADOW_MD, zIndex: 20, minWidth: 160, overflow: "hidden",
                        }}>
                          <button
                            onClick={() => { onSelect(a); setMenuOpenId(null); }}
                            style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", fontSize: 12.5, color: C.t1, background: "transparent", border: "none", cursor: "pointer", fontFamily: FONT_BODY }}
                            onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                            onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                          >
                            View asset
                          </button>
                          <button
                            onClick={() => { setSystemInfoFor(a); setMenuOpenId(null); }}
                            style={{ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", fontSize: 12.5, color: C.t1, background: "transparent", border: "none", cursor: "pointer", fontFamily: FONT_BODY, borderTop: `1px solid ${C.border}` }}
                            onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                            onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                          >
                            System details
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <div style={{ fontSize: 12, color: C.t3, marginTop: 10 }}>{filtered.length} of {assets.length} assets</div>
      {menuOpenId && <div onClick={() => setMenuOpenId(null)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />}
      {systemInfoFor && <SystemDetailsModal asset={systemInfoFor} onClose={() => setSystemInfoFor(null)} />}
    </div>
  );
}

function SystemDetailsModal({ asset, onClose }) {
  const si = asset.systemInfo;
  const rows = si ? [
    ["Device name", si.deviceName],
    ["System model", si.systemModel],
    ["System manufacturer", si.systemManufacturer],
    ["System name", si.systemName],
    ["System SKU", si.systemSKU],
    ["Processor", si.processor],
    ["RAM", si.ram],
    ["Storage", si.storage],
    ["OS", si.osName],
    ["OS version", si.osVersion],
    ["System type", si.systemType],
    ["BIOS version", si.biosVersion],
    ["Device ID", si.deviceId],
    ["Product ID", si.productId],
    ["Windows product key", si.windowsProductKey],
    ["Last user", si.lastUser],
    ["Repair notes", si.repairNotes],
    ["Recorded on", si.recordedOn],
  ].filter(([, v]) => v) : [];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 480, maxHeight: "85vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>System details</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>{asset.id} · {asset.serial !== "—" ? asset.serial : "No serial recorded"}</div>
        {rows.length === 0 ? (
          <div style={{ fontSize: 13, color: C.t3 }}>
            No detailed system information has been recorded for this asset yet. This is filled in once a Windows "System Information" export (device name, processor, RAM, OS build, product key, etc.) is captured for the machine.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {rows.map(([label, value]) => (
              <div key={label} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                <div style={{ width: 150, flexShrink: 0, fontSize: 11.5, color: C.t3 }}>{label}</div>
                <div style={{ fontSize: 12.5, color: C.t1, fontFamily: ["Device ID", "Product ID", "Windows product key"].includes(label) ? FONT_MONO : FONT_BODY, wordBreak: "break-word" }}>{value}</div>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", marginTop: 20 }}>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Close</Btn>
        </div>
      </Card>
    </div>
  );
}

function AssetDrawer({ asset, onClose, employees, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [loggingRepair, setLoggingRepair] = useState(false);
  const [showSystemDetails, setShowSystemDetails] = useState(false);

  useEffect(() => {
    setEditing(false);
    setLoggingRepair(false);
    if (asset) {
      setForm({
        dept: asset.dept || "", condition: asset.condition || "Good", status: asset.status,
        vendor: asset.vendor || "", purchaseDate: asset.purchaseDate || "", assignedTo: asset.assignedTo || "",
        site: asset.site, assignedDate: asset.assignedDate || new Date().toISOString().slice(0, 10),
        returnDate: asset.returnDate || new Date().toISOString().slice(0, 10),
      });
    }
  }, [asset?.id]);

  if (!asset || !form) return null;
  const sm = STATUS_META[asset.status] || STATUS_META.Available;

  function save() {
    const assignedNow = form.assignedTo.trim();
    const isReturning = !!asset.assignedTo && !assignedNow;
    onUpdate({
      ...asset,
      dept: form.dept, condition: form.condition, vendor: form.vendor, purchaseDate: form.purchaseDate,
      assignedTo: assignedNow || null, site: form.site,
      assignedDate: assignedNow ? form.assignedDate : null,
      status: assignedNow ? (form.status === "Available" ? "Assigned" : form.status) : (form.status === "Assigned" ? "Available" : form.status),
      lastUser: isReturning ? asset.assignedTo : asset.lastUser,
      returnDate: isReturning ? (form.returnDate || new Date().toISOString().slice(0, 10)) : asset.returnDate,
    });
    setEditing(false);
  }

  function quickReturn() {
    onUpdate({
      ...asset, assignedTo: null, assignedEmpId: null, assignedDate: null, status: "Available",
      lastUser: asset.assignedTo, returnDate: new Date().toISOString().slice(0, 10),
    });
  }

  function addRepair(entry) {
    onUpdate({ ...asset, repairs: [entry, ...(asset.repairs || [])] });
    setLoggingRepair(false);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "flex-end", zIndex: 50 }} onClick={onClose}>
      <div style={{ width: 380, background: C.surface, borderLeft: `1px solid ${C.border}`, height: "100%", padding: 22, overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <AssetTag id={asset.id} serial={asset.serial} />
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: C.t1, marginBottom: 2 }}>{asset.brand} {asset.model}</div>
        <div style={{ fontSize: 13, color: C.t2, marginBottom: 14 }}>{asset.category}</div>
        <Badge bg={sm.bg} fg={sm.fg} dot={sm.dot}>{asset.status}</Badge>

        {!editing ? (
          <>
            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                ["Site", asset.site],
                ["Department", asset.dept],
                ["Condition", asset.condition],
                ["Assigned to", asset.assignedTo || "Unassigned"],
                ...(asset.assignedTo && asset.assignedDate ? [["Assigned on", asset.assignedDate]] : []),
                ...(!asset.assignedTo && asset.lastUser ? [["Last user", asset.lastUser]] : []),
                ...(!asset.assignedTo && asset.returnDate ? [["Returned on", asset.returnDate]] : []),
                ["Vendor", asset.vendor],
                ["Purchase date", asset.purchaseDate],
                ["Purchase cost", asset.cost ? `₹${asset.cost.toLocaleString("en-IN")}` : "Not recorded"],
                ["Warranty ends", asset.warrantyEnd],
                ...(asset.os ? [["Operating system", asset.os]] : []),
                ...(asset.officeVersion ? [["Office edition", asset.officeVersion]] : []),
                ...(asset.remarks ? [["Notes", asset.remarks]] : []),
                ...(asset.billUrl ? [["Bill", "__LINK__"]] : []),
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, borderBottom: `1px solid ${C.border}`, paddingBottom: 10 }}>
                  <span style={{ color: C.t3 }}>{k}</span>
                  {v === "__LINK__" ? (
                    <a href={asset.billUrl} target="_blank" rel="noreferrer" style={{ color: C.blueText }}>View bill</a>
                  ) : (
                    <span style={{ color: C.t1 }}>{v}</span>
                  )}
                </div>
              ))}
            </div>
            {asset.osLicense && (
              <div style={{ marginTop: 12 }}>
                <Badge bg={LICENSE_META[asset.osLicense].bg} fg={LICENSE_META[asset.osLicense].fg} dot={LICENSE_META[asset.osLicense].dot}>OS license: {asset.osLicense}</Badge>
              </div>
            )}
            {asset.systemInfo && (
              <button
                onClick={() => setShowSystemDetails(true)}
                style={{ background: "transparent", border: "none", color: C.blueText, fontSize: 12.5, cursor: "pointer", padding: 0, marginTop: 12, fontFamily: FONT_BODY }}
              >
                View system configuration →
              </button>
            )}

            <div style={{ marginTop: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.t1 }}>Repair history {asset.repairs?.length ? `(${asset.repairs.length})` : ""}</div>
                <Btn icon={Wrench} style={{ padding: "5px 10px", fontSize: 11.5 }} onClick={() => setLoggingRepair(true)}>Log a repair</Btn>
              </div>
              {(!asset.repairs || asset.repairs.length === 0) ? (
                <div style={{ fontSize: 12, color: C.t3 }}>No repairs logged yet for this asset.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {asset.repairs.map((r, i) => (
                    <div key={i} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 12.5, color: C.t1, fontWeight: 500 }}>{r.part}</span>
                        <span style={{ fontSize: 11, color: C.t3, fontFamily: FONT_MONO }}>{r.date}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: C.t2 }}>{r.issue}</div>
                      {(r.cost || r.technician) && (
                        <div style={{ fontSize: 11, color: C.t3, marginTop: 4 }}>
                          {r.technician ? `By ${r.technician}` : ""}{r.technician && r.cost ? " · " : ""}{r.cost ? `₹${Number(r.cost).toLocaleString("en-IN")}` : ""}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
              <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditing(true)}>Edit asset</Btn>
              {asset.assignedTo ? (
                <Btn style={{ flex: 1, justifyContent: "center" }} onClick={quickReturn}>Return to pool</Btn>
              ) : (
                <Btn style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditing(true)}>Assign</Btn>
              )}
            </div>
          </>
        ) : (
          <>
            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
              <label style={{ fontSize: 12, color: C.t3 }}>Site
                <Select value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} options={SITES} style={{ width: "100%", marginTop: 4 }} />
              </label>
              <label style={{ fontSize: 12, color: C.t3 }}>Status
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={Object.keys(STATUS_META)} style={{ width: "100%", marginTop: 4 }} />
              </label>
              <label style={{ fontSize: 12, color: C.t3 }}>Assigned to
                <Input value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} placeholder="Type a name — existing or new" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} listId="all-employees-list" />
                <datalist id="all-employees-list">
                  {employees.map((e) => <option key={e.id} value={e.name} />)}
                </datalist>
                <div style={{ fontSize: 10.5, color: C.t3, marginTop: 3 }}>Not in the list? Just type the name — they'll be added as a new employee.</div>
              </label>
              {form.assignedTo.trim() && (
                <label style={{ fontSize: 12, color: C.t3 }}>Assigning date
                  <input type="date" value={form.assignedDate} onChange={(e) => setForm({ ...form, assignedDate: e.target.value })} style={{
                    width: "100%", marginTop: 4, boxSizing: "border-box", background: C.surface2, border: `1px solid ${C.border}`,
                    borderRadius: 8, padding: "8px 10px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
                  }} />
                </label>
              )}
              {!form.assignedTo.trim() && asset.assignedTo && (
                <label style={{ fontSize: 12, color: C.t3 }}>Return date
                  <input type="date" value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} style={{
                    width: "100%", marginTop: 4, boxSizing: "border-box", background: C.surface2, border: `1px solid ${C.border}`,
                    borderRadius: 8, padding: "8px 10px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
                  }} />
                  <div style={{ fontSize: 10.5, color: C.t3, marginTop: 3 }}>{asset.assignedTo} will be recorded as the last user.</div>
                </label>
              )}
              <label style={{ fontSize: 12, color: C.t3 }}>Department
                <Input value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
              </label>
              <label style={{ fontSize: 12, color: C.t3 }}>Condition
                <Select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} options={["Excellent", "Good", "Fair", "Poor"]} style={{ width: "100%", marginTop: 4 }} />
              </label>
              <label style={{ fontSize: 12, color: C.t3 }}>Vendor
                <Input value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
              </label>
              <label style={{ fontSize: 12, color: C.t3 }}>Purchase date
                <Input value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
              </label>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
              <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={save}>Save changes</Btn>
              <Btn style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditing(false)}>Cancel</Btn>
            </div>
          </>
        )}
      </div>
      {loggingRepair && (
        <RepairLogModal asset={asset} onClose={() => setLoggingRepair(false)} onSave={addRepair} />
      )}
      {showSystemDetails && (
        <SystemDetailsModal asset={asset} onClose={() => setShowSystemDetails(false)} />
      )}
    </div>
  );
}

const REPAIR_PARTS = ["Battery", "Fan / Cooling", "RAM", "SSD / HDD", "Screen / Display", "Keyboard", "Motherboard", "Charger / Adapter", "Touchpad", "Speaker", "Other"];

function RepairLogModal({ asset, onClose, onSave }) {
  const [part, setPart] = useState(REPAIR_PARTS[0]);
  const [customPart, setCustomPart] = useState("");
  const [issue, setIssue] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [technician, setTechnician] = useState("");
  const [cost, setCost] = useState("");

  function handleSave() {
    if (!issue.trim()) { alert("Describe what the problem was."); return; }
    const finalPart = part === "Other" ? (customPart.trim() || "Other") : part;
    onSave({ part: finalPart, issue: issue.trim(), date, technician: technician.trim(), cost: cost.trim() });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 420, padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Log a repair</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>{asset.category} — {asset.brand} {asset.model}{asset.serial !== "—" ? ` (${asset.serial})` : ""}</div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>What did the problem turn out to be? / What was replaced?</label>
        <Select value={part} onChange={(e) => setPart(e.target.value)} options={REPAIR_PARTS} style={{ width: "100%", marginBottom: part === "Other" ? 8 : 12 }} />
        {part === "Other" && (
          <Input value={customPart} onChange={(e) => setCustomPart(e.target.value)} placeholder="Name the part" style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }} />
        )}

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>What was the issue?</label>
        <Input value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="e.g. Laptop wasn't holding charge" style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }} />

        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{
              width: "100%", marginTop: 4, boxSizing: "border-box", background: C.surface2, border: `1px solid ${C.border}`,
              borderRadius: 8, padding: "8px 10px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
            }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Cost (₹, optional)
            <Input value={cost} onChange={(e) => setCost(e.target.value)} placeholder="e.g. 1500" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
        </div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Repaired by (optional)</label>
        <Input value={technician} onChange={(e) => setTechnician(e.target.value)} placeholder="Technician / vendor name" style={{ width: "100%", boxSizing: "border-box", marginBottom: 16 }} />

        <div style={{ display: "flex", gap: 8 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={handleSave}>Save repair</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   LAPTOP ASSIGNMENTS VIEW
--------------------------------------------------------- */
function AssignmentsView({ assets }) {
  const [q, setQ] = useState("");
  const assigned = assets.filter((a) => a.category === "Laptop" || a.category === "Desktop");
  const filtered = assigned.filter((a) =>
    !q || `${a.assignedTo || ""} ${a.dept} ${a.brand} ${a.model} ${a.serial}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ fontSize: 13, color: C.t2, marginBottom: 16 }}>
        Current owner and purchase record for every laptop/desktop, from your Windows_ofiice.xlsx and Asset_list.xlsx registers. Return-history tracking will populate here as devices actually change hands going forward.
      </div>
      <Input icon={Search} placeholder="Search by owner, serial, model..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 300, marginBottom: 16 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((a) => (
          <Card key={a.id} style={{ padding: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <AssetTag id={a.id} serial={a.serial} />
                <div style={{ fontSize: 13, color: C.t1 }}>{a.brand} {a.model}</div>
              </div>
              <Badge bg={STATUS_META[a.status].bg} fg={STATUS_META[a.status].fg} dot={STATUS_META[a.status].dot}>{a.status}</Badge>
            </div>
            <div style={{ position: "relative", paddingLeft: 16, borderLeft: `2px solid ${C.border}`, marginLeft: 4 }}>
              <div style={{ position: "absolute", left: -4.5, top: 3, width: 8, height: 8, borderRadius: "50%", background: a.status === "Missing" ? C.coral : C.blue }} />
              <div style={{ fontSize: 12.5, color: C.t1, fontWeight: 500 }}>
                {a.status === "Missing" ? "Currently missing" : `Assigned to ${a.assignedTo || "pool"}`}
                <span style={{ color: C.t3, fontWeight: 400 }}> · {a.dept} · {a.site}</span>
              </div>
              <div style={{ fontSize: 12, color: C.t3 }}>
                {a.assignedDate ? `Assigned on ${a.assignedDate}` : ""}
                {a.purchaseDate && a.purchaseDate !== "Not recorded" ? `${a.assignedDate ? " · " : ""}Purchased ${a.purchaseDate}` : (a.assignedDate ? "" : "Purchase date not recorded")}
                {a.remarks ? ` — ${a.remarks}` : ""}
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <div style={{ color: C.t3, fontSize: 13 }}>No matches.</div>}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   EMPLOYEES VIEW
--------------------------------------------------------- */
function OffboardModal({ employee, empAssets, employees, onClose, onConfirm }) {
  const [choices, setChoices] = useState(() => Object.fromEntries(empAssets.map((a) => [a.id, ""])));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 460, maxHeight: "85vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Mark {employee.name} as left</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>
          {empAssets.length === 0 ? "They have nothing assigned — this will just mark them as left." : "Decide what happens to each item — hand it to someone new, or return it to the pool."}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {empAssets.map((a) => (
            <div key={a.id} style={{ border: `1px solid ${C.border}`, borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 12.5, color: C.t1, fontWeight: 500, marginBottom: 2 }}>{a.category} — {a.brand} {a.model}</div>
              <div style={{ fontSize: 11, color: C.t3, marginBottom: 8, fontFamily: FONT_MONO }}>{a.serial !== "—" ? a.serial : ""} · {a.site}</div>
              <Input
                value={choices[a.id]}
                onChange={(ev) => setChoices({ ...choices, [a.id]: ev.target.value })}
                placeholder="Reassign to (leave blank to return to pool)"
                listId="offboard-employees-list"
                style={{ width: "100%", boxSizing: "border-box" }}
              />
            </div>
          ))}
          <datalist id="offboard-employees-list">
            {employees.filter((e) => e.id !== employee.id).map((e) => <option key={e.id} value={e.name} />)}
          </datalist>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={() => onConfirm(choices)}>Confirm — mark as left</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

function EmployeesView({ assets, employees, siteFilter, onSelectAsset, onOffboard, onVerify, onQuickAssign, onUnassignAsset, initialQuery }) {
  const [q, setQ] = useState("");
  const [offboarding, setOffboarding] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [detailsFor, setDetailsFor] = useState(null);

  useEffect(() => {
    if (initialQuery) setQ(initialQuery);
  }, [initialQuery]);

  const filtered = employees.filter((e) => {
    if (siteFilter !== "All sites" && e.site !== siteFilter) return false;
    if (q && !`${e.name} ${e.dept} ${e.email}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  function daysSince(dateStr) {
    if (!dateStr) return null;
    return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
  }

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <Input icon={Search} placeholder="Search employees..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 260, marginBottom: 16 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
        {filtered.map((e) => {
          const empAssets = assets.filter((a) => a.assignedEmpId === e.id || normName(a.assignedTo) === normName(e.name));
          const initials = e.name.split(" ").map((n) => n[0]).join("");
          const left = e.status === "Left";
          const dsv = daysSince(e.lastVerified);
          const overdue = !left && (dsv === null || dsv > 30);
          return (
            <Card key={e.id} style={{ padding: 16, opacity: left ? 0.6 : 1, border: left ? `1px solid ${C.coral}55` : `1px solid ${C.border}`, position: "relative" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: C.violetBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: C.violetText, fontWeight: 600, flexShrink: 0 }}>{initials}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                    {e.name}
                    {left && <Badge bg={C.coralBg} fg={C.coralText}>Left</Badge>}
                  </div>
                  <div style={{ fontSize: 12, color: C.t3 }}>{e.designation} · {e.dept}</div>
                </div>
                <button
                  onClick={(ev) => { ev.stopPropagation(); setMenuOpenId(menuOpenId === e.id ? null : e.id); }}
                  style={{
                    background: menuOpenId === e.id ? C.surface3 : "transparent", border: "none", borderRadius: 8,
                    width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", flexShrink: 0, padding: 0,
                  }}
                >
                  <MoreHorizontal size={16} color={C.t3} />
                </button>
                {menuOpenId === e.id && (
                  <div style={{
                    position: "absolute", top: 40, right: 12, background: C.surface, border: `1px solid ${C.border}`,
                    borderRadius: 10, boxShadow: SHADOW_MD, zIndex: 20, minWidth: 170, overflow: "hidden",
                  }}>
                    <button
                      onClick={() => { setDetailsFor(e); setMenuOpenId(null); }}
                      style={{
                        display: "block", width: "100%", textAlign: "left", padding: "9px 14px", fontSize: 12.5,
                        color: C.t1, background: "transparent", border: "none", cursor: "pointer", fontFamily: FONT_BODY,
                      }}
                      onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                      onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                    >
                      Assigning details
                    </button>
                    {!left && (
                      <button
                        onClick={() => { setOffboarding(e); setMenuOpenId(null); }}
                        style={{
                          display: "block", width: "100%", textAlign: "left", padding: "9px 14px", fontSize: 12.5,
                          color: C.coralText, background: "transparent", border: "none", cursor: "pointer", fontFamily: FONT_BODY,
                          borderTop: `1px solid ${C.border}`,
                        }}
                        onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface2}
                        onMouseLeave={(ev) => ev.currentTarget.style.background = "transparent"}
                      >
                        Mark as left
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div style={{ fontSize: 12, color: C.t2, display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}><Mail size={12} color={C.t3} />{e.email}</div>
              <div style={{ fontSize: 12, color: C.t2, display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}><MapPin size={12} color={C.t3} />{e.site}</div>
              {!left && (
                <div style={{ fontSize: 11, color: overdue ? C.amberText : C.t3, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
                  <CheckCircle2 size={12} color={overdue ? C.amber : C.t3} />
                  {dsv === null ? "Never verified with site" : `Verified ${dsv}d ago`}
                  {overdue && <Badge bg={C.amberBg} fg={C.amberText}>Check-in due</Badge>}
                </div>
              )}
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>
                <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 6 }}>
                  {empAssets.length} item{empAssets.length !== 1 ? "s" : ""} assigned
                </div>
                {empAssets.length === 0 ? (
                  <div style={{ fontSize: 12, color: C.t3, marginBottom: 10 }}>Nothing assigned yet.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 10 }}>
                    {empAssets.map((a) => (
                      <div key={a.id} onClick={() => onSelectAsset(a)} style={{
                        display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8,
                        padding: "5px 8px", borderRadius: 6, background: C.surface2, cursor: "pointer",
                      }}
                        onMouseEnter={(ev) => ev.currentTarget.style.background = C.surface3}
                        onMouseLeave={(ev) => ev.currentTarget.style.background = C.surface2}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 10.5, color: C.t3, textTransform: "uppercase" }}>{a.category}</div>
                          <div style={{ fontSize: 12, color: C.t1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.brand} {a.model}</div>
                          {a.assignedDate && <div style={{ fontSize: 10, color: C.t3 }}>Assigned {a.assignedDate}</div>}
                        </div>
                        {a.status === "Missing" ? (
                          <Badge bg={C.coralBg} fg={C.coralText}>Missing</Badge>
                        ) : (
                          a.serial !== "—" && <span style={{ fontFamily: FONT_MONO, fontSize: 10.5, color: C.t3, flexShrink: 0 }}>{a.serial}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {!left && (
                  <Btn style={{ width: "100%", justifyContent: "center", padding: "5px 8px", fontSize: 11.5 }} onClick={() => onVerify(e.id)}>Still here</Btn>
                )}
              </div>
            </Card>
          );
        })}
      </div>
      {menuOpenId && <div onClick={() => setMenuOpenId(null)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />}
      {offboarding && (
        <OffboardModal
          employee={offboarding}
          empAssets={assets.filter((a) => a.assignedEmpId === offboarding.id || normName(a.assignedTo) === normName(offboarding.name))}
          employees={employees}
          onClose={() => setOffboarding(null)}
          onConfirm={(choices) => { onOffboard(offboarding.id, choices); setOffboarding(null); }}
        />
      )}
      {detailsFor && (
        <AssigningDetailsModal
          employee={detailsFor}
          assets={assets}
          empAssets={assets.filter((a) => a.assignedEmpId === detailsFor.id || normName(a.assignedTo) === normName(detailsFor.name))}
          onClose={() => setDetailsFor(null)}
          onSelectAsset={(a) => { setDetailsFor(null); onSelectAsset(a); }}
          onQuickAssign={onQuickAssign}
          onUnassignAsset={onUnassignAsset}
        />
      )}
    </div>
  );
}

function AssigningDetailsModal({ employee, assets, empAssets, onClose, onSelectAsset, onQuickAssign, onUnassignAsset }) {
  const [assignId, setAssignId] = useState("");

  const availableAssets = useMemo(() => {
    return assets
      .filter((a) => a.status === "Available")
      .slice()
      .sort((a, b) => (a.site === employee.site ? -1 : 0) - (b.site === employee.site ? -1 : 0));
  }, [assets, employee.site]);

  function handleAssign() {
    if (!assignId) return;
    onQuickAssign(assignId, employee);
    setAssignId("");
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 480, maxHeight: "85vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Assigning details — {employee.name}</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 14 }}>
          {empAssets.length} item{empAssets.length !== 1 ? "s" : ""} currently assigned to {employee.name}.
        </div>

        <div style={{ background: C.surface2, borderRadius: 10, padding: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>Assign a new item</div>
          {availableAssets.length === 0 ? (
            <div style={{ fontSize: 12, color: C.t3 }}>No available (unassigned) assets in the pool right now.</div>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <select
                value={assignId}
                onChange={(e) => setAssignId(e.target.value)}
                style={{
                  flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 9,
                  padding: "8px 10px", fontSize: 12.5, color: C.t1, fontFamily: FONT_BODY, outline: "none",
                }}
              >
                <option value="">Choose an available item…</option>
                {availableAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.category} — {a.brand} {a.model}{a.serial !== "—" ? ` (${a.serial})` : ""} · {a.site}
                  </option>
                ))}
              </select>
              <Btn primary onClick={handleAssign} style={{ flexShrink: 0 }}>Assign</Btn>
            </div>
          )}
        </div>

        {empAssets.length === 0 ? (
          <div style={{ fontSize: 13, color: C.t3 }}>Nothing assigned to this employee right now.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {empAssets.map((a) => {
              const sm = STATUS_META[a.status] || STATUS_META.Available;
              return (
                <div key={a.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 6 }}>
                    <div style={{ cursor: "pointer", minWidth: 0 }} onClick={() => onSelectAsset(a)}>
                      <div style={{ fontSize: 13, color: C.t1, fontWeight: 500 }}>{a.category} — {a.brand} {a.model}</div>
                      <div style={{ fontSize: 11, color: C.t3, fontFamily: FONT_MONO }}>{a.serial !== "—" ? a.serial : "No serial recorded"}</div>
                    </div>
                    <Badge bg={sm.bg} fg={sm.fg} dot={sm.dot}>{a.status}</Badge>
                  </div>
                  <div style={{ fontSize: 11.5, color: C.t2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={11} color={C.t3} />{a.site}</span>
                    {a.assignedDate && <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={11} color={C.t3} />Assigned {a.assignedDate}</span>}
                    <button
                      onClick={() => onUnassignAsset(a.id)}
                      style={{
                        marginLeft: "auto", background: "transparent", border: "none", color: C.coralText,
                        fontSize: 11.5, cursor: "pointer", fontFamily: FONT_BODY, padding: 0,
                      }}
                    >
                      Unassign
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div style={{ display: "flex", marginTop: 20 }}>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Close</Btn>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   SITE CHECK-INS — the monthly "has anyone left?" workflow.
   No backend here means no real automated monthly popup, but
   this view gives you the tracking + a printable/exportable
   sheet to send each site so nothing goes 50 days unnoticed.
--------------------------------------------------------- */
function daysSinceDate(dateStr) {
  if (!dateStr) return null;
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

function SiteCheckinView({ employees, assets, onVerify, onOffboard }) {
  const [offboarding, setOffboarding] = useState(null);
  const active = employees.filter((e) => e.status !== "Left");
  const overdue = active.filter((e) => {
    const d = daysSinceDate(e.lastVerified);
    return d === null || d > 30;
  });
  const bySite = useMemo(() => {
    const m = {};
    overdue.forEach((e) => { (m[e.site] = m[e.site] || []).push(e); });
    return m;
  }, [overdue]);

  function exportSiteSheet(siteName, list) {
    const rows = list.map((e) => ({
      Name: e.name, Department: e.dept, "Last Verified": e.lastVerified || "Never",
      "Still Employed? (Y/N)": "", "If No — Laptop/Assets Given To": "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [{ wch: 20 }, { wch: 16 }, { wch: 14 }, { wch: 20 }, { wch: 28 }];
    const wbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wbook, ws, "Check-in");
    XLSX.writeFile(wbook, `${siteName.replace(/\s+/g, "_")}_checkin_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ fontSize: 13, color: C.t2, marginBottom: 4 }}>
        {overdue.length} people across {Object.keys(bySite).length} sites haven't been confirmed in the last 30 days (or ever).
      </div>
      <div style={{ fontSize: 12, color: C.t3, marginBottom: 18 }}>
        This app can't send itself a monthly popup automatically — but this list is exactly what goes stale (like Piyush at DLF DC3). Export a sheet per site, send it to whoever's on the ground there once a month, and mark people here as you get answers back.
      </div>

      {Object.keys(bySite).length === 0 ? (
        <div style={{ fontSize: 13, color: C.t3 }}>Everyone's been verified in the last 30 days. Nothing due right now.</div>
      ) : (
        Object.entries(bySite).map(([siteName, list]) => (
          <div key={siteName} style={{ marginBottom: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1 }}>{siteName} <span style={{ color: C.t3, fontWeight: 400 }}>({list.length} due)</span></div>
              <Btn icon={Download} onClick={() => exportSiteSheet(siteName, list)}>Export check-in sheet</Btn>
            </div>
            <Card style={{ overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: C.surface2 }}>
                    {["Name", "Department", "Last verified", "Actions"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "9px 14px", color: C.t3, fontWeight: 500, fontSize: 11, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((e) => {
                    const d = daysSinceDate(e.lastVerified);
                    return (
                      <tr key={e.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                        <td style={{ padding: "8px 14px", color: C.t1 }}>{e.name}</td>
                        <td style={{ padding: "8px 14px", color: C.t2 }}>{e.dept}</td>
                        <td style={{ padding: "8px 14px", color: C.t3 }}>{d === null ? "Never" : `${d}d ago`}</td>
                        <td style={{ padding: "8px 14px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <Btn style={{ padding: "5px 9px", fontSize: 12 }} onClick={() => onVerify(e.id)}>Still here</Btn>
                            <Btn style={{ padding: "5px 9px", fontSize: 12, color: C.coralText, borderColor: C.coral + "55" }} onClick={() => setOffboarding(e)}>Left</Btn>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          </div>
        ))
      )}

      {offboarding && (
        <OffboardModal
          employee={offboarding}
          empAssets={assets.filter((a) => a.assignedEmpId === offboarding.id || normName(a.assignedTo) === normName(offboarding.name))}
          employees={employees}
          onClose={() => setOffboarding(null)}
          onConfirm={(choices) => { onOffboard(offboarding.id, choices); setOffboarding(null); }}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   TICKETS VIEW
--------------------------------------------------------- */
function TicketsView({ tickets, siteFilter, employees, onCreateTicket, onResolveTicket }) {
  const [status, setStatus] = useState("All statuses");
  const [showNew, setShowNew] = useState(false);
  const [resolvingTicket, setResolvingTicket] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const cols = ["Open", "In Progress", "Waiting for User", "Resolved"];

  function handleCopyId(id) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(id).then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }).catch(() => {});
    }
  }

  const filtered = tickets.filter((t) => {
    if (siteFilter !== "All sites" && t.site !== siteFilter) return false;
    if (status !== "All statuses" && t.status !== status) return false;
    return true;
  });

  return (
    <div style={{ padding: 22, overflowY: "auto", height: "100%" }}>
      <div style={{
        background: C.navyBg, border: `1px solid ${C.navy}33`, borderRadius: 12, padding: "12px 16px", marginBottom: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Link2 size={16} color={C.navyText} />
          <div style={{ fontSize: 12.5, color: C.navyText, fontWeight: 600 }}>Give each site its own login ID to raise tickets</div>
        </div>
        <div style={{ fontSize: 11.5, color: C.t2, marginBottom: 10 }}>
          Share this app's link with each site along with their ID below. When they log in with it, they only see their own site's tickets — never anything else.
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {Object.entries(LOGIN_IDS).filter(([, info]) => info.role === "site").map(([id, info]) => (
            <button
              key={id}
              onClick={() => handleCopyId(id)}
              style={{
                display: "flex", alignItems: "center", gap: 6, background: C.surface, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: "6px 10px", fontSize: 12, color: C.t1, cursor: "pointer", fontFamily: FONT_BODY,
              }}
            >
              <span style={{ color: C.t3 }}>{info.site}:</span> <span style={{ fontFamily: FONT_MONO }}>{id}</span>
              <Copy size={12} color={C.t3} />
              {copiedId === id && <span style={{ color: C.tealText }}>Copied!</span>}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} options={["All statuses", ...Object.keys(TICKET_STATUS_META)]} />
        <Btn icon={Plus} primary onClick={() => setShowNew(true)}>New ticket</Btn>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {cols.map((col) => {
          const colTickets = filtered.filter((t) => t.status === col || (col === "Open" && t.status === "Assigned"));
          return (
            <div key={col}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, padding: "0 4px" }}>
                <span style={{ fontSize: 12.5, fontWeight: 500, color: C.t2 }}>{col}</span>
                <span style={{ fontSize: 11.5, color: C.t3 }}>{colTickets.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 100 }}>
                {colTickets.map((t) => (
                  <Card key={t.id} style={{ padding: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.t3 }}>{t.id}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, color: PRIORITY_META[t.priority], textTransform: "uppercase" }}>{t.priority}</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: C.t1, marginBottom: 8, lineHeight: 1.4 }}>{t.subject}</div>
                    <div style={{ fontSize: 11.5, color: C.t1, fontWeight: 500 }}>{t.employee}</div>
                    <div style={{ fontSize: 11, color: C.t3, marginBottom: 6 }}>{t.designation || "Staff"} · {t.site}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: C.t3 }}>Raised {t.created}</span>
                    </div>
                    {t.status === "Resolved" ? (
                      <div style={{ fontSize: 11, color: C.tealText, marginTop: 6, borderTop: `1px solid ${C.border}`, paddingTop: 6 }}>
                        ✓ Resolved{t.resolvedDate ? ` on ${t.resolvedDate}` : ""}{t.engineer ? ` by ${t.engineer}` : ""}
                        {t.resolutionNote && <div style={{ color: C.t2, marginTop: 3 }}>{t.resolutionNote}</div>}
                      </div>
                    ) : (
                      <>
                        {t.engineer && <div style={{ fontSize: 11, color: C.t2, marginTop: 6 }}>→ {t.engineer}</div>}
                        <Btn
                          style={{ width: "100%", justifyContent: "center", marginTop: 8, padding: "5px 8px", fontSize: 11.5 }}
                          onClick={() => setResolvingTicket(t)}
                        >
                          Mark as solved
                        </Btn>
                      </>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      {showNew && (
        <NewTicketModal
          employees={employees}
          defaultSite={siteFilter !== "All sites" ? siteFilter : SITES[0]}
          onClose={() => setShowNew(false)}
          onSave={(ticket) => { onCreateTicket(ticket); setShowNew(false); }}
        />
      )}
      {resolvingTicket && (
        <ResolveTicketModal
          ticket={resolvingTicket}
          onClose={() => setResolvingTicket(null)}
          onSave={(details) => { onResolveTicket(resolvingTicket.id, details); setResolvingTicket(null); }}
        />
      )}
    </div>
  );
}

function ResolveTicketModal({ ticket, onClose, onSave }) {
  const [engineer, setEngineer] = useState(ticket.engineer || "");
  const [note, setNote] = useState("");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 420, padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Mark ticket as solved</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>
          {ticket.id} — {ticket.subject}
          <br />Raised by {ticket.employee} ({ticket.designation || "Staff"}, {ticket.site})
        </div>
        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Solved by (optional)</label>
        <Input value={engineer} onChange={(e) => setEngineer(e.target.value)} placeholder="Your name" style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }} />
        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>What was done (optional)</label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Replaced the charger" style={{ width: "100%", boxSizing: "border-box", marginBottom: 16 }} />
        <div style={{ display: "flex", gap: 8 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={() => onSave({ engineer, note })}>Confirm solved</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

function NewTicketModal({ employees, defaultSite, onClose, onSave, lockSite }) {
  const [employee, setEmployee] = useState("");
  const [designation, setDesignation] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [site, setSite] = useState(defaultSite);

  const matchedEmp = employees.find((e) => normName(e.name) === normName(employee));

  function handleEmployeeChange(value) {
    setEmployee(value);
    const match = employees.find((e) => normName(e.name) === normName(value));
    if (match && !lockSite) setSite(match.site);
  }

  function handleSave() {
    if (!employee.trim()) { alert("Add who this ticket is for."); return; }
    if (!subject.trim()) { alert("Add a short subject describing the issue."); return; }
    const match = employees.find((e) => normName(e.name) === normName(employee));
    onSave({
      employee: employee.trim(), subject: subject.trim(), priority, site,
      designation: match?.designation || designation.trim() || "Staff", dept: match?.dept || "Not recorded",
    });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 440, padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>New helpdesk ticket</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Raised by</label>
        <Input
          value={employee} onChange={(e) => handleEmployeeChange(e.target.value)}
          placeholder="Your name" listId="ticket-employees"
          style={{ width: "100%", boxSizing: "border-box", marginBottom: matchedEmp ? 4 : 12 }}
        />
        {matchedEmp && (
          <div style={{ fontSize: 11, color: C.t3, marginBottom: 12 }}>{matchedEmp.designation} · {matchedEmp.dept} · {matchedEmp.site}</div>
        )}
        <datalist id="ticket-employees">
          {employees.map((e) => <option key={e.id} value={e.name} />)}
        </datalist>

        {lockSite && !matchedEmp && (
          <>
            <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Designation</label>
            <Input
              value={designation} onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. QA Engineer"
              style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }}
            />
          </>
        )}

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>What's the issue?</label>
        <Input
          value={subject} onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Laptop won't turn on"
          style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }}
        />

        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Priority
            <Select value={priority} onChange={(e) => setPriority(e.target.value)} options={Object.keys(PRIORITY_META)} style={{ width: "100%", marginTop: 4 }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Site
            {lockSite ? (
              <div style={{ marginTop: 4, padding: "8px 10px", background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13, color: C.t2 }}>{site}</div>
            ) : (
              <Select value={site} onChange={(e) => setSite(e.target.value)} options={SITES} style={{ width: "100%", marginTop: 4 }} />
            )}
          </label>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={handleSave}>Create ticket</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   SOFTWARE LICENSES VIEW — from the imported spreadsheet
--------------------------------------------------------- */
function CamerasView({ cameras, onAdd, onUpdate, onDelete }) {
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [revealed, setRevealed] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [editingCam, setEditingCam] = useState(null);

  const filtered = cameras.filter((c) => {
    if (typeFilter !== "All types" && c.type !== typeFilter) return false;
    if (q && !`${c.name} ${c.site} ${c.userId} ${c.email || ""} ${c.phone || ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  function toggleReveal(id) {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div style={{ padding: 22, overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, gap: 10 }}>
        <div style={{ display: "flex", gap: 10 }}>
          <Input icon={Search} placeholder="Search by name, site, user ID, email, phone..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 300 }} />
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} options={["All types", "NVR/DVR", "Cloud Camera"]} />
        </div>
        <Btn icon={Plus} primary onClick={() => setShowAdd(true)}>Add camera</Btn>
      </div>
      <div style={{ fontSize: 11.5, color: C.t3, marginBottom: 14 }}>
        Passwords are hidden by default — click the eye icon on a card to reveal one at a time. {filtered.length} of {cameras.length} cameras/logins.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 12 }}>
        {filtered.map((c) => {
          const isRevealed = !!revealed[c.id];
          return (
            <Card key={c.id} style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: 11.5, color: C.t3 }}>{c.site} · {c.model}</div>
                </div>
                <Badge bg={c.type === "NVR/DVR" ? C.blueBg : C.violetBg} fg={c.type === "NVR/DVR" ? C.blueText : C.violetText}>{c.type}</Badge>
              </div>

              <div style={{ fontSize: 12, color: c.status?.toLowerCase().includes("offline") ? C.coralText : C.tealText, marginBottom: 10 }}>
                {c.status}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12, marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: C.t3 }}>User ID</span>
                  <span style={{ color: C.t1, fontFamily: FONT_MONO }}>{c.userId}</span>
                </div>
                {c.password !== "Not recorded" && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: C.t3 }}>Password</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: C.t1, fontFamily: FONT_MONO }}>{isRevealed ? c.password : "••••••••"}</span>
                      <span style={{ cursor: "pointer" }} onClick={() => toggleReveal(c.id)}>
                        {isRevealed ? <EyeOff size={13} color={C.t3} /> : <Eye size={13} color={C.t3} />}
                      </span>
                    </span>
                  </div>
                )}
                {c.loginId && c.loginId !== "Not recorded" && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: C.t3 }}>Login ID</span>
                    <span style={{ color: C.t1, fontFamily: FONT_MONO }}>{c.loginId}</span>
                  </div>
                )}
                {c.loginPassword && c.loginPassword !== "Not recorded" && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: C.t3 }}>Login password</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: C.t1, fontFamily: FONT_MONO }}>{isRevealed ? c.loginPassword : "••••••••"}</span>
                      <span style={{ cursor: "pointer" }} onClick={() => toggleReveal(c.id)}>
                        {isRevealed ? <EyeOff size={13} color={C.t3} /> : <Eye size={13} color={C.t3} />}
                      </span>
                    </span>
                  </div>
                )}
                {c.email && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: C.t3 }}>Email</span>
                    <span style={{ color: C.t1 }}>{c.email}</span>
                  </div>
                )}
                {c.phone && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: C.t3 }}>Phone / SIM</span>
                    <span style={{ color: C.t1, fontFamily: FONT_MONO }}>{c.phone}</span>
                  </div>
                )}
              </div>

              {c.remarks && (
                <div style={{ fontSize: 11, color: C.t3, borderTop: `1px solid ${C.border}`, paddingTop: 8, marginBottom: 10 }}>{c.remarks}</div>
              )}

              <div style={{ display: "flex", gap: 6 }}>
                <Btn style={{ flex: 1, justifyContent: "center", padding: "5px 8px", fontSize: 11.5 }} onClick={() => setEditingCam(c)}>Edit</Btn>
                <Btn style={{ flex: 1, justifyContent: "center", padding: "5px 8px", fontSize: 11.5, color: C.coralText }} onClick={() => { if (window.confirm(`Remove "${c.name}"?`)) onDelete(c.id); }}>Remove</Btn>
              </div>
            </Card>
          );
        })}
      </div>
      {(showAdd || editingCam) && (
        <CameraFormModal
          camera={editingCam}
          onClose={() => { setShowAdd(false); setEditingCam(null); }}
          onSave={(cam) => {
            if (editingCam) onUpdate(editingCam.id, cam);
            else onAdd(cam);
            setShowAdd(false);
            setEditingCam(null);
          }}
        />
      )}
    </div>
  );
}

function CameraFormModal({ camera, onClose, onSave }) {
  const [form, setForm] = useState({
    name: camera?.name || "", type: camera?.type || "NVR/DVR", site: camera?.site || SITES[0],
    model: camera?.model || "", userId: camera?.userId || "", password: camera?.password || "",
    status: camera?.status || "Working", email: camera?.email || "", phone: camera?.phone || "",
    loginId: camera?.loginId || "", loginPassword: camera?.loginPassword || "", remarks: camera?.remarks || "",
  });

  function set(field, value) { setForm((prev) => ({ ...prev, [field]: value })); }

  function handleSave() {
    if (!form.name.trim()) { alert("Give this camera/login a name."); return; }
    onSave({
      ...form,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      loginId: form.loginId.trim() || null,
      loginPassword: form.loginPassword.trim() || null,
      password: form.password.trim() || "Not recorded",
    });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 480, maxHeight: "88vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>{camera ? "Edit camera" : "Add camera"}</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Name</label>
        <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Central Park — Gate Camera" style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }} />

        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Type
            <Select value={form.type} onChange={(e) => set("type", e.target.value)} options={["NVR/DVR", "Cloud Camera"]} style={{ width: "100%", marginTop: 4 }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Site
            <Select value={form.site} onChange={(e) => set("site", e.target.value)} options={SITES} style={{ width: "100%", marginTop: 4 }} />
          </label>
        </div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Model</label>
        <Input value={form.model} onChange={(e) => set("model", e.target.value)} placeholder="e.g. CP-Z32G" style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }} />

        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>User ID
            <Input value={form.userId} onChange={(e) => set("userId", e.target.value)} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Password
            <Input value={form.password} onChange={(e) => set("password", e.target.value)} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Login ID <span style={{ color: C.t3 }}>(optional)</span>
            <Input value={form.loginId} onChange={(e) => set("loginId", e.target.value)} placeholder="For cloud/app login" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Login password <span style={{ color: C.t3 }}>(optional)</span>
            <Input value={form.loginPassword} onChange={(e) => set("loginPassword", e.target.value)} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
        </div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Email ID <span style={{ color: C.t3 }}>(optional)</span></label>
        <Input value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="e.g. site@rsbinfra.com" style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }} />

        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Phone / SIM <span style={{ color: C.t3 }}>(optional)</span>
            <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
          <label style={{ fontSize: 12, color: C.t3, flex: 1 }}>Status
            <Input value={form.status} onChange={(e) => set("status", e.target.value)} placeholder="e.g. Working / Online" style={{ width: "100%", marginTop: 4, boxSizing: "border-box" }} />
          </label>
        </div>

        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Remarks</label>
        <Input value={form.remarks} onChange={(e) => set("remarks", e.target.value)} placeholder="Anything else worth noting" style={{ width: "100%", boxSizing: "border-box", marginBottom: 16 }} />

        <div style={{ display: "flex", gap: 8 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={handleSave}>{camera ? "Save changes" : "Add camera"}</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

function LicensesView({ assets }) {
  const [q, setQ] = useState("");
  const licensedAssets = assets.filter((a) => a.imported && a.osLicense);
  const filtered = licensedAssets.filter((a) =>
    !q || `${a.assignedTo || ""} ${a.dept} ${a.brand} ${a.os} ${a.officeVersion}`.toLowerCase().includes(q.toLowerCase())
  );
  const counts = { Genuine: 0, Licensed: 0, "OEM (BIOS-locked)": 0, "Not activated": 0, Unknown: 0 };
  licensedAssets.forEach((a) => { counts[a.osLicense] = (counts[a.osLicense] || 0) + 1; });

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ fontSize: 13, color: C.t2, marginBottom: 16 }}>
        Imported from your Windows_ofiice.xlsx register — {licensedAssets.length} head-office machines. Product keys are kept out of this view; only license status is shown.
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        {Object.entries(counts).map(([status, n]) => (
          <MetricCard key={status} label={status} value={n} icon={ShieldAlert} accent={LICENSE_META[status].dot} />
        ))}
        <MetricCard label="Antivirus (Quick Heal)" value={ANTIVIRUS_INFO.count} icon={ShieldAlert} accent={C.blue} sub={ANTIVIRUS_INFO.nextExpiry ? `Next expiry ${ANTIVIRUS_INFO.nextExpiry}` : undefined} />
      </div>
      <Input icon={Search} placeholder="Search by owner, department, OS, Office edition..." value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 300, marginBottom: 14 }} />
      <Card style={{ overflow: "hidden" }}>
        <div style={{ maxHeight: 520, overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ position: "sticky", top: 0, background: C.surface2, zIndex: 1 }}>
                {["Device", "Owner", "Department", "Operating system", "Office edition", "OS license", "Purchase date"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", color: C.t3, fontWeight: 500, fontSize: 11.5, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase", letterSpacing: "0.03em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a) => {
                const lm = LICENSE_META[a.osLicense] || LICENSE_META.Unknown;
                return (
                  <tr key={a.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: "10px 14px" }}><AssetTag id={a.id} serial={a.serial} /></td>
                    <td style={{ padding: "10px 14px", color: a.assignedTo ? C.t1 : C.t3 }}>{a.assignedTo || "Unassigned"}</td>
                    <td style={{ padding: "10px 14px", color: C.t2 }}>{a.dept}</td>
                    <td style={{ padding: "10px 14px", color: C.t2, fontFamily: FONT_MONO, fontSize: 12 }}>{a.os}</td>
                    <td style={{ padding: "10px 14px", color: C.t2 }}>{a.officeVersion}</td>
                    <td style={{ padding: "10px 14px" }}><Badge bg={lm.bg} fg={lm.fg} dot={lm.dot}>{a.osLicense}</Badge></td>
                    <td style={{ padding: "10px 14px", color: C.t3, fontFamily: FONT_MONO, fontSize: 12 }}>{a.purchaseDate}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <div style={{ fontSize: 12, color: C.t3, marginTop: 10, marginBottom: 24 }}>{filtered.length} of {licensedAssets.length} devices</div>

      <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 4 }}>Software renewal schedule</div>
      <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 12 }}>From your Asset_list.xlsx "Soft Renewal" sheet</div>
      <Card style={{ overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: C.surface2 }}>
              {["Software / service", "Used by", "Renewal date", "Amount", "Vendor"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "9px 14px", color: C.t3, fontWeight: 500, fontSize: 11.5, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase", letterSpacing: "0.03em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SOFTWARE_RENEWALS.map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: "9px 14px", color: C.t1 }}>{r.name}</td>
                <td style={{ padding: "9px 14px", color: C.t2 }}>{r.user}</td>
                <td style={{ padding: "9px 14px", color: C.t2 }}>{r.renewalDate}</td>
                <td style={{ padding: "9px 14px", color: C.t2, fontFamily: FONT_MONO, fontSize: 12 }}>{r.amount}</td>
                <td style={{ padding: "9px 14px", color: C.t3 }}>{r.vendor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   INVENTORY VIEW
--------------------------------------------------------- */
function classifySpare(item) {
  const l = item.toLowerCase();
  if (l.includes("combo")) return "Combo";
  if (l.includes("keyboard") || l.includes("key board") || l.includes("k/m")) return "Keyboard";
  if (l.includes("mouse")) return "Mouse";
  return null;
}
const ACCESSORY_SPARE_STOCK = IMPORTED_SPARES.filter((s) => classifySpare(s.item)).map((s) => ({ item: s.item, qty: s.qty, category: classifySpare(s.item) }));
const REAL_INVENTORY = IMPORTED_SPARES.filter((s) => !classifySpare(s.item)).map((s) => ({
  item: s.item, stock: s.qty, threshold: Math.max(2, Math.ceil(s.qty * 0.6)), unit: "pcs", imported: true,
}));

const INVENTORY = REAL_INVENTORY;

const CAMERAS_SEED = [
  { id: "CAM-100", name: "DLF 143 Noida", type: "NVR/DVR", site: "Head Office", model: "Not recorded", userId: "admin", password: "Admin@123", status: "Working", email: null, phone: "8826306240", loginId: null, loginPassword: null, remarks: "Prama Online App ID. Verification code: 5os3dY / ZBfOL7. Remark on file: J01060844." },
  { id: "CAM-101", name: "DLF 143 Noida (Labour)", type: "NVR/DVR", site: "Head Office", model: "Not recorded", userId: "admin", password: "Admin@123", status: "Working", email: "ikhlaquebabu@gmail.com", phone: null, loginId: null, loginPassword: "Rsbdata@123", remarks: "Verification code: x90WwE." },
  { id: "CAM-102", name: "D81", type: "NVR/DVR", site: "DLF DC3", model: "Not recorded", userId: "20xdt2_hc", password: "india@1947", status: "Working", email: "it@rsbinfra.com", phone: null, loginId: null, loginPassword: "india@1947", remarks: "Internet: Airtel Wifi. (A second, differently-updated D81 login also exists — see the D81 (updated) entry.)" },
  { id: "CAM-103", name: "D81 (updated)", type: "NVR/DVR", site: "DLF DC3", model: "Not recorded", userId: "7838292373", password: "india@1947", status: "Working", email: null, phone: "7838292373", loginId: "7838292373", loginPassword: "India@1947", remarks: "Marked \"updated 2.3.24\" in the source register." },
  { id: "CAM-104", name: "TVO Site", type: "NVR/DVR", site: "DLF TVO", model: "Not recorded", userId: "admin", password: "india@1947", status: "Working", email: "it@rsbinfra.com", phone: null, loginId: null, loginPassword: "india@1947", remarks: "Verification code: dlftvo. Internet: Airwayes Wifi." },
  { id: "CAM-105", name: "Central Park", type: "NVR/DVR", site: "Central Park", model: "Not recorded", userId: "Admin", password: "india@1947", status: "Working", email: "it@rsbinfra.com", phone: null, loginId: null, loginPassword: "india@1947", remarks: "Verification code: qwerty. Internet: Airtel Wifi." },
  { id: "CAM-106", name: "Alpha Sky 1", type: "NVR/DVR", site: "Alpha Sky 1", model: "Not recorded", userId: "Admin", password: "india@1947", status: "Working", email: "it@rsbinfra.com", phone: null, loginId: null, loginPassword: "india@1947", remarks: "Verification code: qwerty. Internet: Airtel Wifi." },
  { id: "CAM-107", name: "Jwalaji Agarwal Trust — DVR", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "Avtarr767@gmail.com", password: "admin@123", status: "Working", email: null, phone: "8627018058", loginId: null, loginPassword: null, remarks: "Vendor: Jammu Computers. DVR updated 11.1.24. Verification: TUSHAR. Support contact: 7404497886." },
  { id: "CAM-108", name: "Jwalaji Agarwal Trust — NVR", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "Avtarr767@gmail.com", password: "admin@123", status: "Working", email: null, phone: "8627018058", loginId: null, loginPassword: "wx4JCT", remarks: "Vendor: Jammu Computers. NVR updated 11.1.24. Verification: TUSHAR. SIM: 56-day recharge done on 16-9-24." },
  { id: "CAM-109", name: "TVO Plant", type: "NVR/DVR", site: "DLF TVO", model: "Not recorded", userId: "admin", password: "india@1947 / india@123", status: "Working", email: "it@rsbinfra.com", phone: "935567647", loginId: null, loginPassword: "india@1947 / india@123", remarks: "Verification code: dlftvo. Internet via CUG SIM." },
  { id: "CAM-110", name: "Sarurpur", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "admin", password: "Rsbdata@123", status: "Working", email: null, phone: "7838292173", loginId: null, loginPassword: null, remarks: "Verification code: gEYYmQ. SIM: 7838292173 (Cuj). Internet via CUG SIM." },
  { id: "CAM-111", name: "TVO TC", type: "NVR/DVR", site: "DLF TVO", model: "Not recorded", userId: "7838292373", password: "Not recorded", status: "Working", email: null, phone: "9253157741", loginId: null, loginPassword: null, remarks: "Verification code: qwerty. SIM: Vodafone, recharge date 21.6.25, valid for 84 days." },
  { id: "CAM-112", name: "Aditya — Labour Hutment", type: "NVR/DVR", site: "Aditya Kutumb", model: "Not recorded", userId: "Admin", password: "india@1947", status: "Working", email: "it@rsbinfra.com", phone: "7303866733", loginId: null, loginPassword: "india@1947", remarks: "Verification code: qwerty. Internet: Cuj/Airtel." },
  { id: "CAM-113", name: "Aditya", type: "NVR/DVR", site: "Aditya Kutumb", model: "Not recorded", userId: "Admin", password: "india@1947", status: "Working", email: "it@rsbinfra.com", phone: null, loginId: null, loginPassword: "india@1947", remarks: "Verification code: qwerty. Internet: Airtel Wifi. Support: Global Computer 8368904126, Arun (Lakhan) 8375087412." },
  { id: "CAM-114", name: "Alpha Sky 1 — Labour Hutment", type: "NVR/DVR", site: "Alpha Sky 1", model: "Not recorded", userId: "admin", password: "Admin@123", status: "Working", email: "it@rsbinfra.com", phone: "7303866933", loginId: "it@rsbinfra.com", loginPassword: "India@1947", remarks: "Updated 18-9-25. Contact: Tushar. Camera app: ic mob. Serial: 2102011801013200. Internet: Airtel Cuj." },
  { id: "CAM-115", name: "TVO TC (secondary login)", type: "NVR/DVR", site: "DLF TVO", model: "Not recorded", userId: "7838292373", password: "india@1947", status: "Working", email: null, phone: "7838292373", loginId: "7838292373", loginPassword: "India@1947", remarks: "Updated 14-10-23. Camera app: hi look blue." },
  { id: "CAM-116", name: "Sir Home", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "admin", password: "admin@123", status: "Status unclear (marked \"?????\" in source)", email: null, phone: null, loginId: null, loginPassword: null, remarks: "Contact: Tushar. Camera app: no live." },
  { id: "CAM-117", name: "CP Plus IC Mob account", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "Not recorded", password: "Not recorded", status: "Not recorded", email: "hrd@rsbinfra.com", phone: null, loginId: "hrd@rsbinfra.com", loginPassword: "Rsb@123", remarks: "This is the CP Plus \"ic mob\" app account, not a specific site." },
  { id: "CAM-118", name: "RSBIL", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "admin", password: "#Rsbokhla34#", status: "Not Working (per source)", email: null, phone: null, loginId: null, loginPassword: null, remarks: "" },
  { id: "CAM-119", name: "AHWPL", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "admin", password: "admin@123", status: "Working", email: null, phone: null, loginId: null, loginPassword: null, remarks: "Updated 12.10.23. Contact: Tushar. Camera app: icmob." },
  { id: "CAM-120", name: "AHWPL 2", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "admin", password: "admin@321", status: "Working", email: null, phone: null, loginId: null, loginPassword: null, remarks: "Updated 6.2.23. Contact: Tushar. Camera app: icmob. Serial: 2102011801013200." },
  { id: "CAM-121", name: "Jammu", type: "NVR/DVR", site: "Not recorded", model: "Not recorded", userId: "admin", password: "admin@123", status: "Not recorded", email: null, phone: null, loginId: null, loginPassword: null, remarks: "Contact: Tushar." },
  { id: "CAM-122", name: "DLF DC3 — main", type: "Cloud Camera", site: "DLF DC3", model: "CP-V32G (CP Plus)", userId: "AYhjXgC23q", password: "Not recorded", status: "Online", email: "dlfdc2@rsbinfra.com", phone: "7838238963", loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: VI Cuj. SIM router: no." },
  { id: "CAM-123", name: "Aditya — Kutumb", type: "Cloud Camera", site: "Aditya Kutumb", model: "CP-Z32G", userId: "AYMKyX4Q2G", password: "Not recorded", status: "Online", email: "rsbdlfnoida@gmail.com", phone: "7838292175", loginId: "rsbdlfnoida@gmail.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: Vi Cuj. SIM recharge: Cuj. SIM router: no." },
  { id: "CAM-124", name: "Central Park — Tower Crane 1", type: "Cloud Camera", site: "Central Park", model: "CP-Z32G", userId: "AYrs5ULV2a", password: "Not recorded", status: "Online", email: "dlfdc2@rsbinfra.com", phone: "7838292170", loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc3", remarks: "Platform: ezykam+. SIM: Vi Cuj. SIM router: no." },
  { id: "CAM-125", name: "Alpha Sky — TC", type: "Cloud Camera", site: "Alpha Sky 1", model: "CP-Z32G", userId: "AYi9ilX0Bp", password: "Not recorded", status: "Online", email: "dlfdc2@rsbinfra.com", phone: "7303855133", loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: Airtel Cuj, monthly base. SIM router: no. Photo on file: Tower crane Alpha.jpeg." },
  { id: "CAM-126", name: "DLF DC3 — cam A", type: "Cloud Camera", site: "DLF DC3", model: "EZ-R33G", userId: "6645193285", password: "Not recorded", status: "Online", email: "rsbdlfnoida@gmail.com", phone: "9667231143", loginId: "rsbdlfnoida@gmail.com", loginPassword: "Qwerty@1313", remarks: "Platform: ezy-liv. SIM: Airtel Cuj. Serial: 2404013548015920." },
  { id: "CAM-127", name: "DLF DC3 — cam B", type: "Cloud Camera", site: "DLF DC3", model: "EZ-R33G", userId: "6646990348", password: "Not recorded", status: "Online", email: "rsbdlfnoida@gmail.com", phone: "9871091143", loginId: "rsbdlfnoida@gmail.com", loginPassword: "Qwerty@1313", remarks: "Platform: ezy-liv. SIM: Airtel Cuj. Serial: 2404013548033720." },
  { id: "CAM-128", name: "DLF DC3 — cam C", type: "Cloud Camera", site: "DLF DC3", model: "EZ-R33G", userId: "6643934615", password: "Not recorded", status: "Online", email: "rsbdlfnoida@gmail.com", phone: "9871501143", loginId: "rsbdlfnoida@gmail.com", loginPassword: "Qwerty@1313", remarks: "Platform: ezy-liv. SIM: Airtel Cuj. Serial: 2404013648033160." },
  { id: "CAM-129", name: "Aditya TC 2", type: "Cloud Camera", site: "Aditya Kutumb", model: "EZ-S31G", userId: "Not recorded", password: "Not recorded", status: "Online", email: "rsbdlfnoida@gmail.com", phone: "9667271143", loginId: "rsbdlfnoida@gmail.com", loginPassword: "Qwerty@1313", remarks: "Platform: ezy-liv. SIM: Airtel Cuj. Serial: 240401353007065. Photo on file: Aditya tc 2 ezy liv.jpeg." },
  { id: "CAM-130", name: "Central Park — Tower Crane (Ezy Kam)", type: "Cloud Camera", site: "Central Park", model: "CP-Z-32G", userId: "AYyOnclGNJ", password: "Not recorded", status: "Online", email: "dlfdc2@rsbinfra.com", phone: "9871501301", loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: Ezy Kam. SIM: Airtel Cuj. Serial: 2403012912007070. Photo on file: cp tc 1 ezy kam.jpeg." },
  { id: "CAM-131", name: "Noida (DLF-DC2) — Tower Crane Entrance", type: "Cloud Camera", site: "DLF DC3", model: "CP-V33Gn (CP Plus)", userId: "AYll6JBcEd", password: "Not recorded", status: "Online", email: "rsbdlfnoida@gmail.com", phone: "7838292102", loginId: "rsbdlfnoida@gmail.com", loginPassword: "rsbdlfnoida@123", remarks: "Platform: ezykam+. SIM: VI Cuj, valid until 12-Sep-25 (77 days), 28-day validation cycle. Photo on file: tower crane entrance camera.jpeg." },
  { id: "CAM-132", name: "Alpha Sky — Pocket 2", type: "Cloud Camera", site: "Alpha Sky 1", model: "CP-V32G (CP Plus)", userId: "AYs15f00j7", password: "Not recorded", status: "Online", email: "dlfdc2@rsbinfra.com", phone: "7303670225", loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: Airtel, valid until 27-Jan-26 (28 days), monthly based." },
  { id: "CAM-133", name: "Aditya — Tower 3", type: "Cloud Camera", site: "Aditya Kutumb", model: "CP-Z32G (CP Plus)", userId: "AYPQv2k5h7", password: "Not recorded", status: "Online", email: "dlfdc2@rsbinfra.com", phone: null, loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: Ezy Kam+. SIM: VI Cuj (Airtel Cuj noted too). Photo on file: Aditya Tower 3 Camera.jpeg." },
  { id: "CAM-134", name: "Vizag Camera 1", type: "Cloud Camera", site: "Vizag", model: "CP Plus EZ-S35T", userId: "Not recorded", password: "Not recorded", status: "Online", email: null, phone: "8796448975", loginId: "7838292373", loginPassword: "Not recorded", remarks: "Platform: Ezy Liv+. SIM: Airtel Cuj. Photo on file: Vizag camera 1.jpeg." },
  { id: "CAM-135", name: "Vizag Camera 2", type: "Cloud Camera", site: "Vizag", model: "CP Plus EZ-S35T", userId: "Not recorded", password: "Not recorded", status: "Online", email: null, phone: "8796448975", loginId: "7838292373", loginPassword: "Not recorded", remarks: "Platform: Ezy Liv+. SIM: Airtel Cuj. Photo on file: Vizag camera 2.jpeg." },
  { id: "CAM-136", name: "Kanta TVO", type: "Cloud Camera", site: "DLF TVO", model: "CP-V32G (CP Plus)", userId: "AYxmkGORzc", password: "Not recorded", status: "Status blank in source — recharge not done", email: "dlfdc2@rsbinfra.com", phone: "7404497886", loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Location: Panchkula Kanta. Validation noted: Nov 11, 2024. Needs recharge." },
  { id: "CAM-137", name: "Alpha Sky — Pocket 2 (offline)", type: "Cloud Camera", site: "Alpha Sky 1", model: "CP-Z32G", userId: "AYnWnaRKuo", password: "Not recorded", status: "Offline", email: "dlfdc2@rsbinfra.com", phone: null, loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: Airtel Cuj. Problem: needs restart." },
  { id: "CAM-138", name: "Noida (DLF-DC2) — Tower Crane 1 (missing)", type: "Cloud Camera", site: "DLF DC3", model: "Not recorded", userId: "Missing", password: "Not recorded", status: "Offline — reported missing", email: "dlfdc2@rsbinfra.com", phone: null, loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: monthly based." },
  { id: "CAM-139", name: "Central Park — Tower Crane (for replacement)", type: "Cloud Camera", site: "Central Park", model: "CP-Z32G", userId: "Not recorded", password: "Not recorded", status: "Offline — pending SIM replacement", email: "dlfdc2@rsbinfra.com", phone: null, loginId: "dlfdc2@rsbinfra.com", loginPassword: "dlfdc2", remarks: "Platform: ezykam+. SIM: VI Cuj — SIM replacement required." },
];

function InventoryView({ assets, inventory, employees, onIssueSpare, onUpdateSpare, onReassignItem }) {
  const [openCat, setOpenCat] = useState(null);
  const [openSite, setOpenSite] = useState(null);
  const [manageItem, setManageItem] = useState(null);
  const [reassignItem, setReassignItem] = useState(null);
  const availableAtHO = assets.filter((a) => a.site === SITES[0] && (a.status === "Available" || !a.assignedTo));
  const groupedByCat = useMemo(() => {
    const m = {};
    availableAtHO.forEach((a) => {
      if (!m[a.category]) m[a.category] = [];
      m[a.category].push(a);
    });
    return m;
  }, [availableAtHO]);

  const ACCESSORY_CATS = ["Mouse", "Keyboard", "Combo", "TV", "Walkie Talkie", "UPS"];
  const accessoryGroups = useMemo(() => {
    const m = {};
    ACCESSORY_CATS.forEach((c) => { m[c] = assets.filter((a) => a.category === c); });
    return m;
  }, [assets]);

  const openItems = openCat ? accessoryGroups[openCat] || [] : [];
  const openItemsBySite = useMemo(() => {
    const m = {};
    openItems.forEach((a) => {
      if (!m[a.site]) m[a.site] = [];
      m[a.site].push(a);
    });
    return m;
  }, [openItems]);

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <Building2 size={16} color={C.teal} />
        <div style={{ fontSize: 14.5, fontWeight: 600, color: C.t1, fontFamily: FONT_DISPLAY }}>IT Department stock — Head Office</div>
      </div>
      <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 14 }}>
        Everything currently sitting with IT at Head Office and free to hand out — {availableAtHO.length} items across {Object.keys(groupedByCat).length} categories.
      </div>
      {Object.keys(groupedByCat).length === 0 ? (
        <div style={{ fontSize: 13, color: C.t3, marginBottom: 22 }}>Nothing marked "Available" at Head Office right now — everything's currently assigned.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12, marginBottom: 26 }}>
          {Object.entries(groupedByCat).map(([cat, items]) => (
            <Card key={cat} style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 13, color: C.t1, fontWeight: 500 }}>{cat}</div>
                <Badge bg={C.tealBg} fg={C.tealText} dot={C.teal}>{items.length} free</Badge>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                {items.slice(0, 5).map((a) => (
                  <div key={a.id} style={{ fontSize: 12, color: C.t2, display: "flex", justifyContent: "space-between" }}>
                    <span>{a.brand} {a.model}</span>
                    <span style={{ fontFamily: FONT_MONO, color: C.t3 }}>{a.serial !== "—" ? a.serial : ""}</span>
                  </div>
                ))}
                {items.length > 5 && <div style={{ fontSize: 11, color: C.t3 }}>+{items.length - 5} more</div>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 4 }}>Assigned accessories, by category</div>
      <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 12 }}>Click a category to see exactly who has what, with serial number and issue date.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        {ACCESSORY_CATS.filter((c) => accessoryGroups[c].length > 0 || ACCESSORY_SPARE_STOCK.some((s) => s.category === c)).map((cat) => {
          const spareQty = ACCESSORY_SPARE_STOCK.filter((s) => s.category === cat).reduce((sum, s) => sum + s.qty, 0);
          return (
            <button
              key={cat}
              onClick={() => { setOpenCat(openCat === cat ? null : cat); setOpenSite(null); }}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10,
                border: `1px solid ${openCat === cat ? C.teal : C.border}`, background: openCat === cat ? C.surface2 : C.surface,
                cursor: "pointer", fontFamily: FONT_BODY,
              }}
            >
              <span style={{ fontSize: 13, color: C.t1, fontWeight: 500 }}>{cat}</span>
              <Badge bg={C.blueBg} fg={C.blueText}>{accessoryGroups[cat].length} assigned</Badge>
              {spareQty > 0 && <Badge bg={C.tealBg} fg={C.tealText}>{spareQty} in stock</Badge>}
            </button>
          );
        })}
      </div>

      {openCat && (
        <Card style={{ overflow: "hidden", marginBottom: 26 }}>
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500 }}>Category — {openCat}</div>
            <X size={16} color={C.t3} style={{ cursor: "pointer" }} onClick={() => { setOpenCat(null); setOpenSite(null); }} />
          </div>
          {ACCESSORY_SPARE_STOCK.filter((s) => s.category === openCat).length > 0 && (
            <div style={{ padding: "10px 16px", borderBottom: `1px solid ${C.border}`, background: C.surface2 }}>
              <div style={{ fontSize: 11.5, color: C.t3, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.03em" }}>Unassigned in spare stock</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                {ACCESSORY_SPARE_STOCK.filter((s) => s.category === openCat).map((s, i) => (
                  <div key={i} style={{ fontSize: 12.5, color: C.t1 }}>{s.item} <span style={{ color: C.t3 }}>× {s.qty}</span></div>
                ))}
              </div>
            </div>
          )}

          <div style={{ padding: "12px 16px", borderBottom: openSite ? `1px solid ${C.border}` : "none" }}>
            <div style={{ fontSize: 11.5, color: C.t3, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.03em" }}>By site — click one for full details</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {Object.entries(openItemsBySite).map(([siteName, items]) => (
                <button
                  key={siteName}
                  onClick={() => setOpenSite(openSite === siteName ? null : siteName)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: C.t1, cursor: "pointer",
                    background: openSite === siteName ? C.surface2 : C.surface, border: `1px solid ${openSite === siteName ? C.teal : C.border}`,
                    borderRadius: 8, padding: "6px 12px", fontFamily: FONT_BODY,
                  }}
                >
                  {siteName} <span style={{ fontWeight: 700, color: C.t1 }}>{items.length}</span>
                </button>
              ))}
            </div>
          </div>

          {openSite && (
            <div style={{ maxHeight: 400, overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ position: "sticky", top: 0, background: C.surface2 }}>
                    {["Name", "Department", "Location", `${openCat} type`, "Serial number", "Company", "Date", "Action"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "9px 14px", color: C.t3, fontWeight: 500, fontSize: 11, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(openItemsBySite[openSite] || []).map((a) => (
                    <tr key={a.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "8px 14px", color: C.t1 }}>{a.assignedTo || "—"}</td>
                      <td style={{ padding: "8px 14px", color: C.t2 }}>{a.dept}</td>
                      <td style={{ padding: "8px 14px", color: C.t2 }}>{a.site}</td>
                      <td style={{ padding: "8px 14px", color: C.t2 }}>{a.accessoryType || "—"}</td>
                      <td style={{ padding: "8px 14px", color: C.t2, fontFamily: FONT_MONO, fontSize: 11.5 }}>{a.serial !== "—" ? a.serial : "Not recorded"}</td>
                      <td style={{ padding: "8px 14px", color: C.t2 }}>{a.brand}</td>
                      <td style={{ padding: "8px 14px", color: C.t3, fontFamily: FONT_MONO, fontSize: 11.5 }}>{a.purchaseDate !== "Not recorded" ? a.purchaseDate : "—"}</td>
                      <td style={{ padding: "8px 14px" }}>
                        <button
                          onClick={() => setReassignItem(a)}
                          style={{
                            background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 7,
                            padding: "4px 10px", fontSize: 11.5, color: C.t1, cursor: "pointer", fontFamily: FONT_BODY,
                          }}
                        >
                          Reassign
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
      {reassignItem && (
        <ReassignItemModal
          item={reassignItem}
          employees={employees}
          onClose={() => setReassignItem(null)}
          onSave={(newName) => { onReassignItem(reassignItem.id, newName); setReassignItem(null); }}
        />
      )}

      <div style={{ fontSize: 13.5, fontWeight: 500, color: C.t1, marginBottom: 4 }}>Spare parts register</div>
      <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 12 }}>RAM, SSDs, mice, pendrives etc. held by IT — from your Asset_list.xlsx spare register. Click a card to issue an item to someone or see who already has one.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
        {inventory.map((i) => {
          const low = i.stock < i.threshold;
          const issuedCount = (i.issues || []).length;
          return (
            <Card
              key={i.id}
              onClick={() => setManageItem(i)}
              style={{ padding: 16, cursor: "pointer" }}
              onMouseEnter={(e) => e.currentTarget.style.boxShadow = SHADOW_LG}
              onMouseLeave={(e) => e.currentTarget.style.boxShadow = SHADOW_MD}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ fontSize: 13, color: C.t1, fontWeight: 500 }}>{i.item}</div>
                {low && <Badge bg={C.coralBg} fg={C.coralText}>Low stock</Badge>}
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: low ? C.coral : C.t1 }}>{i.stock} <span style={{ fontSize: 12, color: C.t3, fontWeight: 400 }}>{i.unit}</span></div>
              <div style={{ height: 5, background: C.surface2, borderRadius: 3, marginTop: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (i.stock / (i.threshold * 2)) * 100)}%`, background: low ? C.coral : C.teal }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                <div style={{ fontSize: 11, color: C.t3 }}>Reorder below {i.threshold}</div>
                {issuedCount > 0 && <div style={{ fontSize: 11, color: C.blueText }}>{issuedCount} issued</div>}
              </div>
            </Card>
          );
        })}
      </div>
      {manageItem && (
        <SpareStockModal
          item={inventory.find((i) => i.id === manageItem.id) || manageItem}
          employees={employees}
          onClose={() => setManageItem(null)}
          onIssue={(issue) => onIssueSpare(manageItem.id, issue)}
          onUpdate={(updates) => onUpdateSpare(manageItem.id, updates)}
        />
      )}
    </div>
  );
}

function ReassignItemModal({ item, employees, onClose, onSave }) {
  const [name, setName] = useState(item.assignedTo || "");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 420, padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>Reassign item</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>
          {item.category} — {item.brand} {item.model}{item.serial !== "—" ? ` (${item.serial})` : ""}
          <br />Currently with: <strong style={{ color: C.t1 }}>{item.assignedTo || "Nobody"}</strong>
        </div>
        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Assign to</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Type a name — employee or a site team pool"
          listId="reassign-employees"
          style={{ width: "100%", boxSizing: "border-box", marginBottom: 6 }}
        />
        <datalist id="reassign-employees">
          {employees.map((e) => <option key={e.id} value={e.name} />)}
        </datalist>
        <div style={{ fontSize: 11, color: C.t3, marginBottom: 16 }}>Leave this empty and save to return it to "unassigned" instead.</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn primary style={{ flex: 1, justifyContent: "center" }} onClick={() => onSave(name)}>Save</Btn>
          <Btn style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        </div>
      </Card>
    </div>
  );
}

function SpareStockModal({ item, employees, onClose, onIssue, onUpdate }) {
  const [stock, setStock] = useState(item.stock);
  const [threshold, setThreshold] = useState(item.threshold);
  const [issueName, setIssueName] = useState("");
  const [issueQty, setIssueQty] = useState(1);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [issueNotes, setIssueNotes] = useState("");

  function saveStock() {
    onUpdate({ stock: Number(stock) || 0, threshold: Number(threshold) || 1 });
  }

  function handleIssue() {
    if (!issueName.trim()) { alert("Add the name of who's receiving this item."); return; }
    if (issueQty < 1 || issueQty > item.stock) { alert(`Quantity must be between 1 and ${item.stock} (current stock).`); return; }
    onIssue({ employeeName: issueName.trim(), qty: Number(issueQty), date: issueDate, notes: issueNotes });
    setIssueName(""); setIssueQty(1); setIssueNotes("");
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <Card style={{ width: 480, maxHeight: "88vh", overflowY: "auto", padding: 22 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.t1 }}>{item.item}</div>
          <X size={18} color={C.t2} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 16 }}>{item.stock} {item.unit} in stock right now.</div>

        <div style={{ background: C.surface2, borderRadius: 10, padding: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>Correct stock count</div>
          <div style={{ display: "flex", gap: 8 }}>
            <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Current stock
              <Input value={stock} onChange={(e) => setStock(e.target.value)} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
            </label>
            <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Reorder threshold
              <Input value={threshold} onChange={(e) => setThreshold(e.target.value)} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
            </label>
          </div>
          <Btn style={{ marginTop: 8, width: "100%", justifyContent: "center" }} onClick={saveStock}>Save stock count</Btn>
        </div>

        <div style={{ background: C.surface2, borderRadius: 10, padding: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>Issue to someone</div>
          <label style={{ fontSize: 11.5, color: C.t3, display: "block", marginBottom: 8 }}>Employee name
            <Input value={issueName} onChange={(e) => setIssueName(e.target.value)} placeholder="Type a name — existing or new" listId="spare-issue-employees" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
            <datalist id="spare-issue-employees">
              {employees.map((e) => <option key={e.id} value={e.name} />)}
            </datalist>
          </label>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Quantity
              <Input value={issueQty} onChange={(e) => setIssueQty(e.target.value)} style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
            </label>
            <label style={{ fontSize: 11.5, color: C.t3, flex: 1 }}>Date
              <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} style={{
                width: "100%", marginTop: 3, boxSizing: "border-box", background: C.surface, border: `1px solid ${C.border}`,
                borderRadius: 8, padding: "8px 10px", fontSize: 13, color: C.t1, fontFamily: FONT_BODY, outline: "none",
              }} />
            </label>
          </div>
          <label style={{ fontSize: 11.5, color: C.t3, display: "block", marginBottom: 8 }}>Notes (optional)
            <Input value={issueNotes} onChange={(e) => setIssueNotes(e.target.value)} placeholder="e.g. for laptop repair" style={{ width: "100%", marginTop: 3, boxSizing: "border-box" }} />
          </label>
          <Btn primary style={{ width: "100%", justifyContent: "center" }} onClick={handleIssue}>Issue item</Btn>
        </div>

        <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>
          Issue history {item.issues?.length ? `(${item.issues.length})` : ""}
        </div>
        {!item.issues || item.issues.length === 0 ? (
          <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 8 }}>Nothing issued yet.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 8 }}>
            {item.issues.map((iss) => (
              <div key={iss.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12.5, color: C.t1, fontWeight: 500 }}>{iss.employeeName}</span>
                  <span style={{ fontSize: 11.5, color: C.t3 }}>{iss.qty} {item.unit}</span>
                </div>
                <div style={{ fontSize: 11, color: C.t3, marginTop: 2 }}>
                  {iss.date}{iss.notes ? ` · ${iss.notes}` : ""}
                </div>
              </div>
            ))}
          </div>
        )}

        <Btn style={{ width: "100%", justifyContent: "center", marginTop: 8 }} onClick={onClose}>Close</Btn>
      </Card>
    </div>
  );
}

/* ---------------------------------------------------------
   REPORTS VIEW
--------------------------------------------------------- */
function buildReportData(key, { assets, employees, tickets }) {
  switch (key) {
    case "Site report": {
      const rows = SITES.map((s) => {
        const at = assets.filter((a) => a.site === s);
        return {
          Site: s, "Total Assets": at.length,
          Assigned: at.filter((a) => a.status === "Assigned").length,
          Available: at.filter((a) => a.status === "Available").length,
          "Under Repair": at.filter((a) => a.status === "Under Repair").length,
          Missing: at.filter((a) => a.status === "Missing").length,
          Employees: employees.filter((e) => e.site === s).length,
        };
      });
      return { columns: ["Site", "Total Assets", "Assigned", "Available", "Under Repair", "Missing", "Employees"], rows };
    }
    case "Employee report":
      return {
        columns: ["Name", "Department", "Site", "Designation", "Email", "Status"],
        rows: employees.map((e) => ({ Name: e.name, Department: e.dept, Site: e.site, Designation: e.designation, Email: e.email, Status: e.status })),
      };
    case "Department report": {
      const depts = [...new Set(assets.map((a) => a.dept).filter(Boolean))];
      return {
        columns: ["Department", "Total Assets", "Assigned", "Available"],
        rows: depts.map((d) => {
          const ad = assets.filter((a) => a.dept === d);
          return { Department: d, "Total Assets": ad.length, Assigned: ad.filter((a) => a.status === "Assigned").length, Available: ad.filter((a) => a.status === "Available").length };
        }),
      };
    }
    case "Asset report":
    case "Asset lifecycle":
      return {
        columns: ["Asset ID", "Category", "Brand", "Model", "Serial Number", "Site", "Department", "Status", "Condition", "Assigned To", "Purchase Date", "Vendor"],
        rows: assets.map((a) => ({
          "Asset ID": a.id, Category: a.category, Brand: a.brand, Model: a.model, "Serial Number": a.serial,
          Site: a.site, Department: a.dept, Status: a.status, Condition: a.condition,
          "Assigned To": a.assignedTo || "Unassigned", "Purchase Date": a.purchaseDate, Vendor: a.vendor,
        })),
      };
    case "Warranty report": {
      const rows = assets.filter((a) => a.warrantyEnd && a.warrantyEnd !== "Not recorded").map((a) => ({
        "Asset ID": a.id, Model: `${a.brand} ${a.model}`, "Assigned To": a.assignedTo || "Unassigned", "Warranty Ends": a.warrantyEnd,
      }));
      return { columns: ["Asset ID", "Model", "Assigned To", "Warranty Ends"], rows: rows.length ? rows : [{ "Asset ID": "—", Model: "No warranty dates on file yet", "Assigned To": "—", "Warranty Ends": "—" }] };
    }
    case "Vendor report": {
      const vendors = [...new Set(assets.map((a) => a.vendor).filter((v) => v && v !== "Not recorded" && v !== "Unknown"))];
      return {
        columns: ["Vendor", "Total Assets Supplied", "Categories"],
        rows: vendors.map((v) => {
          const av = assets.filter((a) => a.vendor === v);
          return { Vendor: v, "Total Assets Supplied": av.length, Categories: [...new Set(av.map((a) => a.category))].join(", ") };
        }),
      };
    }
    case "Ticket report":
      return {
        columns: ["Ticket ID", "Subject", "Site", "Employee", "Priority", "Status", "Engineer"],
        rows: tickets.length ? tickets.map((t) => ({ "Ticket ID": t.id, Subject: t.subject, Site: t.site, Employee: t.employee, Priority: t.priority, Status: t.status, Engineer: t.engineer || "Unassigned" })) : [{ "Ticket ID": "—", Subject: "No tickets raised yet", Site: "—", Employee: "—", Priority: "—", Status: "—", Engineer: "—" }],
      };
    case "Engineer performance":
      return {
        columns: ["Engineer", "Tickets Handled", "Resolved", "Open"],
        rows: tickets.length ? [] : [{ Engineer: "—", "Tickets Handled": "No ticket data yet", Resolved: "—", Open: "—" }],
      };
    case "Assignment history": {
      const ad = assets.filter((a) => a.category === "Laptop" || a.category === "Desktop");
      return {
        columns: ["Asset ID", "Model", "Serial Number", "Site", "Assigned To", "Assigned Date", "Status", "Purchase Date"],
        rows: ad.map((a) => ({ "Asset ID": a.id, Model: `${a.brand} ${a.model}`, "Serial Number": a.serial, Site: a.site, "Assigned To": a.assignedTo || "Unassigned", "Assigned Date": a.assignedDate || "Not recorded", Status: a.status, "Purchase Date": a.purchaseDate })),
      };
    }
    case "Monthly dashboard":
      return {
        columns: ["Metric", "Value"],
        rows: [
          { Metric: "Total assets", Value: assets.length },
          { Metric: "Assigned", Value: assets.filter((a) => a.status === "Assigned").length },
          { Metric: "Available", Value: assets.filter((a) => a.status === "Available").length },
          { Metric: "Under repair", Value: assets.filter((a) => a.status === "Under Repair").length },
          { Metric: "Missing", Value: assets.filter((a) => a.status === "Missing").length },
          { Metric: "Total employees", Value: employees.length },
          { Metric: "Open tickets", Value: tickets.filter((t) => ["Open", "Assigned", "In Progress"].includes(t.status)).length },
        ],
      };
    default:
      return { columns: [], rows: [] };
  }
}

function ReportsView({ assets, tickets, employees, onPrint }) {
  const reports = [
    "Site report", "Employee report", "Department report", "Asset report",
    "Warranty report", "Vendor report", "Ticket report", "Engineer performance",
    "Assignment history", "Asset lifecycle", "Monthly dashboard",
  ];

  function exportExcel(r) {
    const { rows } = buildReportData(r, { assets, employees, tickets });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wbook, ws, r.slice(0, 28));
    XLSX.writeFile(wbook, `${r.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  function exportPdf(r) {
    const { columns, rows } = buildReportData(r, { assets, employees, tickets });
    onPrint(r, columns, rows);
  }

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
        {reports.map((r) => (
          <Card key={r} style={{ padding: 16, display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: 110 }}>
            <div>
              <FileBarChart size={17} color={C.teal} style={{ marginBottom: 10 }} />
              <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500 }}>{r}</div>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
              <Btn style={{ padding: "5px 9px", fontSize: 12 }} icon={Download} onClick={() => exportExcel(r)}>Excel</Btn>
              <Btn style={{ padding: "5px 9px", fontSize: 12 }} icon={Download} onClick={() => exportPdf(r)}>PDF</Btn>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   SITE DIRECTORY — pick a site, see every person and
   everything assigned to them (laptop, desktop, printer,
   mouse/keyboard) grouped together in one card.
--------------------------------------------------------- */
function normName(n) { return (n || "").toLowerCase().trim(); }
function firstName(n) { return normName(n).split(" ")[0]; }

const CATEGORY_ICON = { Laptop: Laptop, Desktop: Boxes, Printer: FileBarChart, "Mouse/keyboard": MoreHorizontal };

function SiteDirectoryView({ assets, employees, onSelectAsset, onQuickAssign, onUnassignAsset }) {
  const [site, setSite] = useState(SITES[0]);
  const [detailsFor, setDetailsFor] = useState(null);

  const people = useMemo(() => {
    const map = {};
    const ensure = (rawName) => {
      const key = normName(rawName);
      if (!map[key]) map[key] = { name: rawName, items: [] };
      return map[key];
    };

    assets.filter((a) => a.site === site && a.assignedTo).forEach((a) => {
      ensure(a.assignedTo).items.push({ type: a.category, label: `${a.brand || ""} ${a.model || ""}`.trim(), serial: a.serial, status: a.status, assignedDate: a.assignedDate });
    });

    return Object.values(map).sort((a, b) => b.items.length - a.items.length);
  }, [assets, site]);

  const totalItems = people.reduce((s, p) => s + p.items.length, 0);

  const detailsEmployee = detailsFor
    ? (employees.find((e) => normName(e.name) === normName(detailsFor.name)) || { id: null, name: detailsFor.name, site })
    : null;
  const detailsEmpAssets = detailsFor
    ? assets.filter((a) => (detailsEmployee.id && a.assignedEmpId === detailsEmployee.id) || normName(a.assignedTo) === normName(detailsFor.name))
    : [];

  function exportToExcel() {
    const rows = [];
    people.forEach((p) => {
      p.items.forEach((it) => {
        rows.push({ Name: p.name, Site: site, Category: it.type, "Model/Item": it.label || "", "Serial Number": it.serial && it.serial !== "—" ? it.serial : "", "Assigned Date": it.assignedDate || "Not recorded", Status: it.status || "Assigned" });
      });
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [{ wch: 20 }, { wch: 16 }, { wch: 14 }, { wch: 26 }, { wch: 16 }, { wch: 14 }, { wch: 12 }];
    const wbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wbook, ws, "Assignments");
    XLSX.writeFile(wbook, `${site.replace(/\s+/g, "_")}_assignments_${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, color: C.t2 }}>Site</span>
          <Select value={site} onChange={(e) => setSite(e.target.value)} options={SITES} />
        </div>
        <Btn icon={Download} primary onClick={exportToExcel}>Download {site} sheet ({totalItems} items)</Btn>
      </div>
      <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 18 }}>
        {people.length} people · {totalItems} items at {site}.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {people.map((p) => (
          <Card
            key={p.name}
            onClick={() => setDetailsFor(p)}
            style={{ padding: 16, cursor: "pointer" }}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = SHADOW_LG}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = SHADOW_MD}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: C.violetBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, color: C.violetText, fontWeight: 600, flexShrink: 0 }}>
                {p.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500 }}>{p.name}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {p.items.map((it, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8,
                  padding: "6px 9px", borderRadius: 6, background: C.surface2,
                }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: C.t3, textTransform: "uppercase", letterSpacing: "0.03em" }}>{it.type}</div>
                    <div style={{ fontSize: 12.5, color: C.t1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{it.label || "—"}</div>
                    {it.assignedDate && <div style={{ fontSize: 10, color: C.t3 }}>Assigned {it.assignedDate}</div>}
                  </div>
                  {it.status === "Missing" && <Badge bg={C.coralBg} fg={C.coralText} dot={C.coral}>Missing</Badge>}
                </div>
              ))}
            </div>
          </Card>
        ))}
        {people.length === 0 && (
          <div style={{ color: C.t3, fontSize: 13 }}>No assignments recorded for {site} yet.</div>
        )}
      </div>
      {detailsFor && (
        <AssigningDetailsModal
          employee={detailsEmployee}
          assets={assets}
          empAssets={detailsEmpAssets}
          onClose={() => setDetailsFor(null)}
          onSelectAsset={(a) => { setDetailsFor(null); onSelectAsset(a); }}
          onQuickAssign={onQuickAssign}
          onUnassignAsset={onUnassignAsset}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   IMPORT DATA VIEW — real client-side Excel/CSV import
--------------------------------------------------------- */
function normCell(v) { return v === null || v === undefined ? "" : String(v).trim(); }

function findHeaderRow(aoa) {
  const keywords = ["owner", "laptop", "desktop", "serial", "sl. no", "sl no", "s/n", "make", "brand", "windows", "office", "category", "type", "employee", "asset", "department"];
  let best = { idx: 0, score: -1 };
  for (let i = 0; i < Math.min(aoa.length, 15); i++) {
    const row = (aoa[i] || []).map((c) => normCell(c).toLowerCase());
    const score = row.filter((c) => keywords.some((k) => c.includes(k))).length;
    if (score > best.score) best = { idx: i, score };
  }
  return best.idx;
}
function findCol(header, patterns) {
  for (let i = 0; i < header.length; i++) {
    const h = normCell(header[i]).toLowerCase();
    if (patterns.some((p) => h.includes(p))) return i;
  }
  return -1;
}

function parseWorkbook(workbook) {
  const results = [];
  for (const sheetName of workbook.SheetNames) {
    const aoa = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, raw: false, defval: "" });
    if (aoa.length < 2) continue;
    const headerIdx = findHeaderRow(aoa);
    const header = aoa[headerIdx] || [];
    const cols = {
      owner: findCol(header, ["owner", "employee", "name", "user pc"]),
      dept: findCol(header, ["contact", "department", "dept"]),
      cat: findCol(header, ["laptop/desktop", "category", "type"]),
      serial: findCol(header, ["sl. no", "sl no", "serial", "s/n"]),
      make: findCol(header, ["make", "brand"]),
      os: findCol(header, ["windows", "operating system", " os"]),
      office: findCol(header, ["office", "ms office"]),
      lic: findCol(header, ["licenc", "licens"]),
      date: findCol(header, ["date", "purchase"]),
    };
    if (cols.owner === -1 && cols.cat === -1 && cols.serial === -1 && cols.make === -1) continue;

    for (const row of aoa.slice(headerIdx + 1)) {
      if (!row || row.every((c) => normCell(c) === "")) continue;
      const owner = cols.owner >= 0 ? normCell(row[cols.owner]) : "";
      const dept = cols.dept >= 0 ? normCell(row[cols.dept]) : "";
      const catRaw = cols.cat >= 0 ? normCell(row[cols.cat]).toLowerCase() : "";
      const serial = cols.serial >= 0 ? normCell(row[cols.serial]) : "";
      const make = cols.make >= 0 ? normCell(row[cols.make]) : "";
      const os = cols.os >= 0 ? normCell(row[cols.os]) : "";
      const office = cols.office >= 0 ? normCell(row[cols.office]) : "";
      const lic = cols.lic >= 0 ? normCell(row[cols.lic]) : "";
      const date = cols.date >= 0 ? normCell(row[cols.date]) : "";
      if (["owner", "s/n", "name"].includes(owner.toLowerCase())) continue;
      if (!owner && !serial && !make) continue;
      let category = "Other";
      if (catRaw.includes("laptop")) category = "Laptop";
      else if (catRaw.includes("desktop")) category = "Desktop";
      else if (make) category = "Other";
      results.push({ sheet: sheetName, owner, dept, category, serial, make, os, office, lic, date });
    }
  }
  return results;
}

function ImportView({ existingSerials, onImport, defaultSite }) {
  const [parsed, setParsed] = useState(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [site, setSite] = useState(defaultSite);
  const [done, setDone] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(file) {
    setError(""); setDone(0);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: "array" });
        const rows = parseWorkbook(wb);
        if (rows.length === 0) setError("Couldn't find any recognizable asset or employee columns in this file. Expected headers like Owner, Category, Serial, Make, or Windows/Office.");
        setParsed(rows);
      } catch (err) {
        setError("Couldn't read this file — make sure it's a valid .xlsx, .xls, or .csv.");
      }
    };
    reader.readAsArrayBuffer(file);
  }

  const newRows = useMemo(() => (parsed || []).filter((r) => !r.serial || !existingSerials.has(r.serial)), [parsed, existingSerials]);
  const dupeCount = (parsed?.length || 0) - newRows.length;

  function confirmImport() {
    const assets = [];
    const employeeNames = new Set();
    newRows.forEach((r, i) => {
      if (r.owner) employeeNames.add(r.owner);
      assets.push({
        id: `AST-IMP-${Date.now()}-${i}`,
        serial: r.serial || "—",
        category: r.category,
        brand: r.make || "Unspecified",
        model: r.os || r.category,
        site,
        dept: r.dept || "Imported",
        status: r.owner ? "Assigned" : "Available",
        condition: "Fair",
        vendor: r.make ? `${r.make} (imported)` : "Unknown",
        purchaseDate: r.date || "Not recorded",
        cost: null,
        warrantyEnd: "Not recorded",
        assignedTo: r.owner || null,
        assignedEmpId: r.owner ? `EMP-IMP-${r.owner.replace(/\s+/g, "-").toLowerCase()}` : null,
        os: r.os, officeVersion: r.office,
        osLicense: /orign|genuine/i.test(r.lic) ? "Genuine" : /bios/i.test(r.lic) ? "OEM (BIOS-locked)" : /not activ/i.test(r.lic) ? "Not activated" : r.lic ? "Licensed" : "Unknown",
        imported: true,
      });
    });
    const employees = [...employeeNames].map((name) => ({
      id: `EMP-IMP-${name.replace(/\s+/g, "-").toLowerCase()}`,
      name,
      email: `${name.split(" ")[0].toLowerCase()}@company.com`,
      dept: assets.find((a) => a.assignedTo === name)?.dept || "Imported",
      site,
      designation: "Staff",
      status: "Active",
      imported: true,
    }));
    onImport(assets, employees);
    setDone(assets.length);
    setParsed(null);
  }

  return (
    <div style={{ padding: 22, overflowY: "auto" }}>
      <div style={{ fontSize: 13, color: C.t2, marginBottom: 16, maxWidth: 620 }}>
        Upload any spreadsheet — an asset register, laptop list, or license sheet — and the columns are matched automatically. Rows already in the system (matched by serial number) are skipped.
      </div>

      {done > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: C.tealBg, borderRadius: 8, marginBottom: 16, fontSize: 13, color: C.tealText }}>
          <CheckCircle size={16} /> Imported {done} asset{done !== 1 ? "s" : ""} into {site}.
        </div>
      )}

      <label
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
        style={{
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8,
          border: `1.5px dashed ${dragOver ? C.teal : C.border}`, borderRadius: 12, padding: "36px 20px",
          cursor: "pointer", background: dragOver ? C.surface2 : C.surface, marginBottom: 16, maxWidth: 520,
        }}
      >
        <UploadCloud size={26} color={C.teal} />
        <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500 }}>Drop a spreadsheet here, or click to browse</div>
        <div style={{ fontSize: 11.5, color: C.t3 }}>.xlsx, .xls, or .csv</div>
        <input type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
      </label>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: C.coralBg, borderRadius: 8, marginBottom: 16, fontSize: 13, color: C.coralText, maxWidth: 520 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {parsed && parsed.length > 0 && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: C.t1 }}>
              <FileSpreadsheet size={15} color={C.t2} /> {fileName} — {parsed.length} rows detected
              {dupeCount > 0 && <span style={{ color: C.t3 }}>({dupeCount} already in system, will be skipped)</span>}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 13, color: C.t2 }}>Import into site</span>
            <Select value={site} onChange={(e) => setSite(e.target.value)} options={SITES} />
            <Btn primary onClick={confirmImport} icon={UploadCloud}>Import {newRows.length} asset{newRows.length !== 1 ? "s" : ""}</Btn>
          </div>
          <Card style={{ overflow: "hidden" }}>
            <div style={{ maxHeight: 420, overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead>
                  <tr style={{ position: "sticky", top: 0, background: C.surface2 }}>
                    {["Owner", "Dept", "Category", "Serial", "Make", "OS", "Office", "License"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: C.t3, fontSize: 11, fontWeight: 500, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsed.slice(0, 100).map((r, i) => {
                    const isDupe = r.serial && existingSerials.has(r.serial);
                    return (
                      <tr key={i} style={{ borderBottom: `1px solid ${C.border}`, opacity: isDupe ? 0.4 : 1 }}>
                        <td style={{ padding: "7px 12px", color: C.t1 }}>{r.owner || "—"}</td>
                        <td style={{ padding: "7px 12px", color: C.t2 }}>{r.dept || "—"}</td>
                        <td style={{ padding: "7px 12px", color: C.t2 }}>{r.category}</td>
                        <td style={{ padding: "7px 12px", color: C.t2, fontFamily: FONT_MONO, fontSize: 11.5 }}>{r.serial || "—"}</td>
                        <td style={{ padding: "7px 12px", color: C.t2 }}>{r.make || "—"}</td>
                        <td style={{ padding: "7px 12px", color: C.t2 }}>{r.os || "—"}</td>
                        <td style={{ padding: "7px 12px", color: C.t2 }}>{r.office || "—"}</td>
                        <td style={{ padding: "7px 12px", color: C.t2 }}>{r.lic || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          {parsed.length > 100 && <div style={{ fontSize: 11.5, color: C.t3, marginTop: 8 }}>Showing first 100 of {parsed.length} rows — all will be imported.</div>}
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   ROOT APP
--------------------------------------------------------- */
/* ---------------------------------------------------------
   PRINT OVERLAY — used for "PDF" export (browser print → Save as PDF)
--------------------------------------------------------- */
function PrintOverlay({ report, onClose }) {
  useEffect(() => {
    if (!report) return;
    function handleAfterPrint() { onClose(); }
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, [report]);

  if (!report) return null;
  const { title, columns, rows } = report;

  const tableEl = (dark) => (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, color: dark ? "#111" : C.t1 }}>
      <thead>
        <tr>{columns.map((c) => <th key={c} style={{ textAlign: "left", padding: "6px 8px", borderBottom: `2px solid ${dark ? "#333" : C.border}`, fontSize: 11, textTransform: "uppercase" }}>{c}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>{columns.map((c) => <td key={c} style={{ padding: "6px 8px", borderBottom: `1px solid ${dark ? "#eee" : C.border}` }}>{String(row[c])}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <>
      <div className="no-print" style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, maxWidth: 900, width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 15, color: C.t1 }}>{title}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => window.print()} style={{ padding: "8px 16px", borderRadius: 10, border: "none", background: `linear-gradient(155deg, ${C.red}, ${C.redDark})`, color: "#FFFFFF", fontWeight: 600, fontSize: 13, cursor: "pointer", boxShadow: `0 4px 12px ${C.red}40` }}>Print / Save as PDF</button>
              <button onClick={onClose} style={{ padding: "7px 14px", borderRadius: 7, border: `1px solid ${C.border}`, background: "transparent", color: C.t1, fontSize: 13, cursor: "pointer" }}>Close</button>
            </div>
          </div>
          <div style={{ padding: 20, overflow: "auto" }}>
            {tableEl(false)}
          </div>
        </div>
      </div>
      <div className="print-only" style={{ padding: 24, background: "#fff" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 18, color: "#111", marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 11, color: "#555", marginBottom: 16 }}>Generated {new Date().toISOString().slice(0, 10)}</div>
        {tableEl(true)}
      </div>
    </>
  );
}

/* ---------------------------------------------------------
   ROOT APP
--------------------------------------------------------- */
function AdminApp({ onLogout }) {
  useFonts();
  usePrintStyles();
  const [theme, setTheme] = useState("light");
  const [view, setView] = useState("dashboard");
  const [site, setSite] = useState("All sites");
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [assets, setAssets] = useState(ASSETS);
  const [employees, setEmployees] = useState(ALL_EMPLOYEES);
  const [inventory, setInventory] = useState(() => INVENTORY.map((i, idx) => ({ id: `INV-${idx}`, issues: [], ...i })));
  const [tickets, setTickets] = useState(TICKETS);
  const [cameras, setCameras] = useState(CAMERAS_SEED);
  const [assetsFilter, setAssetsFilter] = useState(null);
  const [printReport, setPrintReport] = useState(null);
  const [globalQuery, setGlobalQuery] = useState("");
  const [employeeQuery, setEmployeeQuery] = useState(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [seenTicketIds, setSeenTicketIds] = useState(null); // null = not initialized yet
  const [showNotifications, setShowNotifications] = useState(false);
  const [monthlyReminder, setMonthlyReminder] = useState(null); // set once per month, cleared once dismissed
  const lastTicketsJsonRef = useRef(null);

  // Load any previously saved assets/employees so edits survive a reload or a new session.
  useEffect(() => {
    let cancelled = false;
    async function loadSaved() {
      try {
        if (typeof window !== "undefined" && storage) {
          const savedAssets = await storage.get("assetdesk_assets", false).catch(() => null);
          const savedEmployees = await storage.get("assetdesk_employees", false).catch(() => null);
          const savedInventory = await storage.get("assetdesk_inventory", false).catch(() => null);
          const savedTickets = await storage.get("assetdesk_tickets", true).catch(() => null);
          const savedCameras = await storage.get("assetdesk_cameras", false).catch(() => null);
          const savedReminderMonth = await storage.get("assetdesk_last_reminder_month", false).catch(() => null);
          if (!cancelled) {
            // Always start from whatever was saved (or the built-in defaults if nothing was saved yet),
            // then unconditionally replace the Walkie Talkie entries with the current 44-unit register
            // from source. This guarantees the Walkie Talkie data is always correct on every load,
            // no matter what an older cached session had saved.
            let loadedAssets = savedAssets?.value ? JSON.parse(savedAssets.value) : ASSETS;
            loadedAssets = [...loadedAssets.filter((a) => a.category !== "Walkie Talkie"), ...REAL_ASSETS_WALKIES];
            setAssets(loadedAssets);
            if (savedEmployees?.value) setEmployees(JSON.parse(savedEmployees.value));
            if (savedInventory?.value) setInventory(JSON.parse(savedInventory.value));
            if (savedCameras?.value) setCameras(JSON.parse(savedCameras.value));

            let parsedTickets = [];
            if (savedTickets?.value) {
              parsedTickets = JSON.parse(savedTickets.value);
              setTickets(parsedTickets);
              lastTicketsJsonRef.current = savedTickets.value;
            }
            setSeenTicketIds(new Set(parsedTickets.map((t) => t.id)));

            // Monthly reminder: "check laptop user names" — fires once per calendar month.
            const currentMonthKey = new Date().toISOString().slice(0, 7); // "YYYY-MM"
            if (savedReminderMonth?.value !== currentMonthKey) {
              setMonthlyReminder({
                id: `REMINDER-${currentMonthKey}`,
                text: "Monthly check: review laptop user names/assignments — make sure nobody who's left the company still shows as holding a laptop.",
              });
              storage.set("assetdesk_last_reminder_month", currentMonthKey, false).catch(() => {});
            }
          }
        }
      } catch (err) {
        console.error("Could not load saved AssetDesk data:", err);
      } finally {
        if (!cancelled) setDataLoaded(true);
      }
    }
    loadSaved();
    return () => { cancelled = true; };
  }, []);

  // Save assets/employees any time they change, once the initial load is done
  // (so we don't immediately overwrite saved data with the starting mock data).
  useEffect(() => {
    if (!dataLoaded) return;
    (async () => {
      try {
        if (typeof window !== "undefined" && storage) {
          await storage.set("assetdesk_assets", JSON.stringify(assets), false);
        }
      } catch (err) {
        console.error("Could not save assets:", err);
      }
    })();
  }, [assets, dataLoaded]);

  useEffect(() => {
    if (!dataLoaded) return;
    (async () => {
      try {
        if (typeof window !== "undefined" && storage) {
          await storage.set("assetdesk_employees", JSON.stringify(employees), false);
        }
      } catch (err) {
        console.error("Could not save employees:", err);
      }
    })();
  }, [employees, dataLoaded]);

  useEffect(() => {
    if (!dataLoaded) return;
    (async () => {
      try {
        if (typeof window !== "undefined" && storage) {
          await storage.set("assetdesk_inventory", JSON.stringify(inventory), false);
        }
      } catch (err) {
        console.error("Could not save inventory:", err);
      }
    })();
  }, [inventory, dataLoaded]);

  useEffect(() => {
    if (!dataLoaded) return;
    (async () => {
      try {
        if (typeof window !== "undefined" && storage) {
          const json = JSON.stringify(tickets);
          await storage.set("assetdesk_tickets", json, true);
          lastTicketsJsonRef.current = json;
        }
      } catch (err) {
        console.error("Could not save tickets:", err);
      }
    })();
  }, [tickets, dataLoaded]);

  // Live-watch tickets in Firestore — the moment anyone (any site, or the
  // open no-login ticket link) raises a new ticket, it appears here
  // instantly and lights up the notification bell, no refresh needed.
  useEffect(() => {
    if (!dataLoaded || typeof window === "undefined" || !storage?.watch) return;
    const unsubscribe = storage.watch("assetdesk_tickets", (value) => {
      if (value === lastTicketsJsonRef.current) return; // this is just our own write echoing back
      lastTicketsJsonRef.current = value;
      try {
        setTickets(JSON.parse(value));
      } catch (err) {
        console.error("Could not parse live ticket update:", err);
      }
    });
    return () => unsubscribe && unsubscribe();
  }, [dataLoaded]);

  useEffect(() => {
    if (!dataLoaded) return;
    (async () => {
      try {
        if (typeof window !== "undefined" && storage) {
          await storage.set("assetdesk_cameras", JSON.stringify(cameras), false);
        }
      } catch (err) {
        console.error("Could not save cameras:", err);
      }
    })();
  }, [cameras, dataLoaded]);

  const globalMatches = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return { assetResults: [], employeeResults: [] };
    const assetResults = assets
      .filter((a) => `${a.id} ${a.serial} ${a.brand} ${a.model} ${a.assignedTo || ""}`.toLowerCase().includes(q))
      .slice(0, 6);
    const employeeResults = employees
      .filter((e) => `${e.name} ${e.dept} ${e.email}`.toLowerCase().includes(q))
      .slice(0, 6);
    return { assetResults, employeeResults };
  }, [globalQuery, assets, employees]);

  function handleGlobalSelectAsset(a) {
    setSelectedAsset(a);
    setGlobalQuery("");
  }

  function handleGlobalSelectEmployee(e) {
    setView("employees");
    setEmployeeQuery(e.name);
    setGlobalQuery("");
  }

  function handleNavigate(target, filter) {
    setView(target);
    if (target === "assets") setAssetsFilter(filter || { status: "All statuses", category: "All categories" });
  }

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    applyTheme(next); // recomputes C, SHADOW_*, and the *_META lookups in place
    setTheme(next); // triggers a re-render so every component picks up the new values
  }

  const existingSerials = useMemo(() => new Set(assets.map((a) => a.serial).filter((s) => s && s !== "—")), [assets]);

  function handleImport(newAssets, newEmployees) {
    setAssets((prev) => [...prev, ...newAssets]);
    setEmployees((prev) => {
      const existingNames = new Set(prev.map((e) => e.name.toLowerCase()));
      return [...prev, ...newEmployees.filter((e) => !existingNames.has(e.name.toLowerCase()))];
    });
  }

  function resolveEmployee(name, fallbackSite, fallbackDept) {
    if (!name) return { id: null, newEmp: null };
    const existing = employees.find((e) => e.name.toLowerCase() === name.toLowerCase());
    if (existing) return { id: existing.id, newEmp: null };
    const newEmp = {
      id: `EMP-NEW-${Date.now()}`, name, email: `${name.split(" ")[0].toLowerCase()}@company.com`,
      dept: fallbackDept || "Not recorded", site: fallbackSite, designation: "Staff", status: "Active",
    };
    return { id: newEmp.id, newEmp };
  }

  function handleUpdateAsset(updated) {
    const { id, newEmp } = resolveEmployee(updated.assignedTo, updated.site, updated.dept);
    const finalAsset = { ...updated, assignedEmpId: id };
    setAssets((prev) => prev.map((a) => (a.id === finalAsset.id ? finalAsset : a)));
    if (newEmp) setEmployees((prev) => [...prev, newEmp]);
    setSelectedAsset(finalAsset);
  }

  function handleAddAsset(newAsset) {
    const { id, newEmp } = resolveEmployee(newAsset.assignedTo, newAsset.site, newAsset.dept);
    const finalAsset = { ...newAsset, assignedEmpId: id };
    setAssets((prev) => [finalAsset, ...prev]);
    if (newEmp) setEmployees((prev) => [...prev, newEmp]);
  }

  function handleOffboard(employeeId, choices) {
    const today = new Date().toISOString().slice(0, 10);
    const newEmps = [];
    setAssets((prev) => prev.map((a) => {
      if (!(a.id in choices)) return a;
      const newOwner = (choices[a.id] || "").trim();
      if (newOwner) {
        const { id, newEmp } = resolveEmployee(newOwner, a.site, a.dept);
        if (newEmp) newEmps.push(newEmp);
        return { ...a, assignedTo: newOwner, assignedEmpId: id, assignedDate: today, status: "Assigned" };
      }
      return { ...a, assignedTo: null, assignedEmpId: null, assignedDate: null, status: "Available" };
    }));
    setEmployees((prev) => {
      const updated = prev.map((e) => (e.id === employeeId ? { ...e, status: "Left" } : e));
      return newEmps.length ? [...updated, ...newEmps] : updated;
    });
  }

  function handleIssueSpare(itemId, issue) {
    const fallbackSite = site !== "All sites" ? site : SITES[0];
    const { id: empId, newEmp } = resolveEmployee(issue.employeeName, fallbackSite, "");
    setInventory((prev) => prev.map((i) => (
      i.id === itemId
        ? {
            ...i,
            stock: Math.max(0, i.stock - issue.qty),
            issues: [
              { id: `ISSUE-${Date.now()}`, employeeName: issue.employeeName, employeeId: empId, qty: issue.qty, date: issue.date, notes: issue.notes || "" },
              ...(i.issues || []),
            ],
          }
        : i
    )));
    if (newEmp) setEmployees((prev) => [...prev, newEmp]);
  }

  function handleUpdateSpare(itemId, updates) {
    setInventory((prev) => prev.map((i) => (i.id === itemId ? { ...i, ...updates } : i)));
  }

  function handleQuickAssign(assetId, employee) {
    const today = new Date().toISOString().slice(0, 10);
    setAssets((prev) => prev.map((a) => (
      a.id === assetId
        ? { ...a, assignedTo: employee.name, assignedEmpId: employee.id, assignedDate: today, status: a.status === "Available" ? "Assigned" : a.status }
        : a
    )));
  }

  function handleUnassignAsset(assetId) {
    const today = new Date().toISOString().slice(0, 10);
    setAssets((prev) => prev.map((a) => (
      a.id === assetId
        ? { ...a, assignedTo: null, assignedEmpId: null, assignedDate: null, status: a.status === "Assigned" ? "Available" : a.status, lastUser: a.assignedTo || a.lastUser, returnDate: today }
        : a
    )));
  }

  function handleReassignInventoryItem(assetId, newAssignedTo) {
    const today = new Date().toISOString().slice(0, 10);
    const name = (newAssignedTo || "").trim();
    setAssets((prev) => prev.map((a) => {
      if (a.id !== assetId) return a;
      if (!name) {
        return { ...a, assignedTo: null, assignedEmpId: null, assignedDate: null, status: a.status === "Assigned" ? "Available" : a.status, lastUser: a.assignedTo || a.lastUser, returnDate: today };
      }
      const match = employees.find((e) => normName(e.name) === normName(name));
      return { ...a, assignedTo: name, assignedEmpId: match ? match.id : null, assignedDate: today, status: "Assigned" };
    }));
  }

  function handleVerify(employeeId) {
    const today = new Date().toISOString().slice(0, 10);
    setEmployees((prev) => prev.map((e) => (e.id === employeeId ? { ...e, lastVerified: today } : e)));
  }

  function handleAddCamera(cam) {
    setCameras((prev) => [{ id: `CAM-NEW-${Date.now()}`, ...cam }, ...prev]);
  }

  function handleUpdateCamera(id, updates) {
    setCameras((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  }

  function handleDeleteCamera(id) {
    setCameras((prev) => prev.filter((c) => c.id !== id));
  }

  function handleCreateTicket(ticket) {
    const today = new Date().toISOString().slice(0, 10);
    const newTicket = {
      id: `TCK-${1000 + tickets.length}`,
      employee: ticket.employee,
      designation: ticket.designation || "Staff",
      dept: ticket.dept || "Not recorded",
      subject: ticket.subject,
      priority: ticket.priority,
      status: "Open",
      site: ticket.site,
      created: today,
      engineer: null,
      resolutionNote: null,
      resolvedDate: null,
    };
    setTickets((prev) => [newTicket, ...prev]);
  }

  function handleResolveTicket(ticketId, details) {
    const today = new Date().toISOString().slice(0, 10);
    setTickets((prev) => prev.map((t) => (
      t.id === ticketId
        ? { ...t, status: "Resolved", engineer: details.engineer || t.engineer, resolutionNote: details.note || null, resolvedDate: today }
        : t
    )));
  }

  const titles = {
    dashboard: "Dashboard", assets: "Assets", directory: "Site directory", checkins: "Site check-ins", assignments: "Laptop assignment history",
    employees: "Employees", tickets: "Helpdesk tickets", licenses: "Software licenses",
    inventory: "Inventory", cameras: "Cameras", reports: "Reports", import: "Import data",
  };

  if (!dataLoaded) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "90vh", minHeight: 640, background: C.bg, borderRadius: 20, fontFamily: FONT_BODY, color: C.t2, fontSize: 13 }}>
        Loading your saved data…
      </div>
    );
  }

  return (
    <>
    <div className="no-print" style={{
      display: "flex", height: "90vh", minHeight: 640, background: C.bg,
      fontFamily: FONT_BODY, color: C.t1, borderRadius: 20, overflow: "hidden",
      boxShadow: `0 24px 60px rgba(${C.shadowRgb},0.18), 0 8px 24px rgba(${C.shadowRgb},0.10)`,
    }}>
      <Sidebar view={view} setView={setView} onLogout={onLogout} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopBar
          site={site} setSite={setSite} title={titles[view]} theme={theme} onToggleTheme={toggleTheme}
          query={globalQuery} onQueryChange={setGlobalQuery} results={globalMatches}
          onSelectAsset={handleGlobalSelectAsset} onSelectEmployee={handleGlobalSelectEmployee}
          newTickets={seenTicketIds ? tickets.filter((t) => !seenTicketIds.has(t.id)) : []}
          monthlyReminder={monthlyReminder}
          showNotifications={showNotifications}
          onToggleNotifications={() => {
            const willOpen = !showNotifications;
            setShowNotifications(willOpen);
            if (!willOpen) setSeenTicketIds(new Set(tickets.map((t) => t.id))); // mark ticket notifications seen only when closing
          }}
          onOpenTicket={() => { setView("tickets"); setShowNotifications(false); }}
          onDismissReminder={() => { setMonthlyReminder(null); setShowNotifications(false); }}
          onOpenEmployees={() => { setView("employees"); setShowNotifications(false); setMonthlyReminder(null); }}
        />
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          {view === "dashboard" && <DashboardView assets={assets.filter(a => site === "All sites" || a.site === site)} tickets={tickets.filter(t => site === "All sites" || t.site === site)} employees={employees.filter(e => site === "All sites" || e.site === site)} onNavigate={handleNavigate} />}
          {view === "assets" && <AssetsView assets={assets} siteFilter={site} onSelect={setSelectedAsset} initialFilter={assetsFilter} employees={employees} onAdd={handleAddAsset} />}
          {view === "directory" && <SiteDirectoryView assets={assets} employees={employees} onSelectAsset={setSelectedAsset} onQuickAssign={handleQuickAssign} onUnassignAsset={handleUnassignAsset} />}
          {view === "checkins" && <SiteCheckinView employees={employees} assets={assets} onVerify={handleVerify} onOffboard={handleOffboard} />}
          {view === "assignments" && <AssignmentsView assets={assets} />}
          {view === "employees" && <EmployeesView assets={assets} employees={employees} siteFilter={site} onSelectAsset={setSelectedAsset} onOffboard={handleOffboard} onVerify={handleVerify} onQuickAssign={handleQuickAssign} onUnassignAsset={handleUnassignAsset} initialQuery={employeeQuery} />}
          {view === "tickets" && <TicketsView tickets={tickets} siteFilter={site} employees={employees} onCreateTicket={handleCreateTicket} onResolveTicket={handleResolveTicket} />}
          {view === "licenses" && <LicensesView assets={assets} />}
          {view === "inventory" && <InventoryView assets={assets} inventory={inventory} employees={employees} onIssueSpare={handleIssueSpare} onUpdateSpare={handleUpdateSpare} onReassignItem={handleReassignInventoryItem} />}
          {view === "cameras" && <CamerasView cameras={cameras} onAdd={handleAddCamera} onUpdate={handleUpdateCamera} onDelete={handleDeleteCamera} />}
          {view === "reports" && <ReportsView assets={assets} tickets={tickets} employees={employees} onPrint={(title, columns, rows) => setPrintReport({ title, columns, rows })} />}
          {view === "import" && <ImportView existingSerials={existingSerials} onImport={handleImport} defaultSite={SITES[0]} />}
        </div>
      </div>
      <AssetDrawer asset={selectedAsset} onClose={() => setSelectedAsset(null)} employees={employees} onUpdate={handleUpdateAsset} />
    </div>
    <PrintOverlay report={printReport} onClose={() => setPrintReport(null)} />
    </>
  );
}

/* ---------------------------------------------------------
   LOGIN + SITE-SCOPED TICKET PORTAL
   One ID for the super admin (sees everything), and one ID per
   site — each site's ID only ever sees that site's own tickets:
   how many were raised, what they were about, and lets them
   raise new ones. Nothing else in this app is visible to them.
   IDs are matched client-side (no real backend), so this keeps
   casual/internal access tidy, not bank-grade security — anyone
   determined could read the source and find the ID list.
--------------------------------------------------------- */
const LOGIN_IDS = {
  superadmin: { role: "admin", label: "Super Admin", password: "tushar@1313" },
  headoffice: { role: "site", site: "Head Office", password: "Rsb@123" },
  dlftvo: { role: "site", site: "DLF TVO", password: "Rsb@123" },
  alphasky1: { role: "site", site: "Alpha Sky 1", password: "Rsb@123" },
  centralpark: { role: "site", site: "Central Park", password: "Rsb@123" },
  adityakutumb: { role: "site", site: "Aditya Kutumb", password: "Rsb@123" },
  dlfdc3: { role: "site", site: "DLF DC3", password: "Rsb@123" },
  vizag: { role: "site", site: "Vizag", password: "Rsb@123" },
  yotta: { role: "site", site: "Yotta", password: "Rsb@123" },
};

function LoginScreen({ onLogin }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin() {
    const key = id.trim().toLowerCase().replace(/\s+/g, "");
    const info = LOGIN_IDS[key];
    if (!info) { setError("ID not recognized. Check with your admin."); return; }
    if (password !== info.password) { setError("Incorrect password."); return; }
    onLogin(key);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: C.bg, fontFamily: FONT_BODY, padding: 20 }}>
      <div style={{ background: C.surface, borderRadius: 18, boxShadow: SHADOW_MD, padding: 32, maxWidth: 380, width: "100%" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 19, fontWeight: 700, color: C.t1, marginBottom: 4 }}>AssetDesk</div>
        <div style={{ fontSize: 12.5, color: C.t3, marginBottom: 20 }}>Enter your ID and password to continue.</div>
        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>ID</label>
        <Input
          value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. centralpark"
          style={{ width: "100%", boxSizing: "border-box", marginBottom: 12 }}
        />
        <label style={{ fontSize: 12, color: C.t3, display: "block", marginBottom: 4 }}>Password</label>
        <input
          type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleLogin(); }}
          placeholder="••••••••"
          style={{
            width: "100%", boxSizing: "border-box", background: C.surface2, border: `1px solid ${C.border}`,
            borderRadius: 8, padding: "9px 12px", fontSize: 13.5, color: C.t1, outline: "none", fontFamily: FONT_BODY, marginBottom: 10,
          }}
        />
        {error && <div style={{ fontSize: 12, color: C.coralText, marginBottom: 10 }}>{error}</div>}
        <Btn primary style={{ width: "100%", justifyContent: "center" }} onClick={handleLogin}>Continue</Btn>
      </div>
    </div>
  );
}

function SiteTicketPortal({ site, onLogout }) {
  useFonts();
  const [tickets, setTickets] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [showNew, setShowNew] = useState(false);

  async function refresh() {
    try {
      const saved = await storage.get("assetdesk_tickets", true).catch(() => null);
      const all = saved?.value ? JSON.parse(saved.value) : [];
      setTickets(all.filter((t) => t.site === site));
    } catch (err) {
      console.error(err);
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function handleCreate(ticket) {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const saved = await storage.get("assetdesk_tickets", true).catch(() => null);
      const all = saved?.value ? JSON.parse(saved.value) : [];
      const newTicket = {
        id: `TCK-${1000 + all.length}`,
        employee: ticket.employee, designation: ticket.designation || "Staff", dept: "Not recorded",
        subject: ticket.subject, priority: ticket.priority, status: "Open", site,
        created: today, engineer: null, resolutionNote: null, resolvedDate: null,
      };
      await storage.set("assetdesk_tickets", JSON.stringify([newTicket, ...all]), true);
      setShowNew(false);
      refresh();
    } catch (err) {
      console.error(err);
      alert("Could not submit — please try again.");
    }
  }

  const openCount = tickets.filter((t) => t.status !== "Resolved" && t.status !== "Closed").length;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: FONT_BODY, padding: "32px 20px" }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 19, fontWeight: 700, color: C.t1 }}>{site} — Tickets</div>
            <div style={{ fontSize: 12.5, color: C.t3 }}>{tickets.length} raised · {openCount} still open</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn primary icon={Plus} onClick={() => setShowNew(true)}>New ticket</Btn>
            <Btn onClick={onLogout}>Log out</Btn>
          </div>
        </div>

        {!loaded ? (
          <div style={{ color: C.t3, fontSize: 13 }}>Loading…</div>
        ) : tickets.length === 0 ? (
          <Card style={{ padding: 20, textAlign: "center", color: C.t3, fontSize: 13 }}>No tickets raised yet for {site}.</Card>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {tickets.map((t) => {
              const sm = TICKET_STATUS_META[t.status] || TICKET_STATUS_META.Open;
              return (
                <Card key={t.id} style={{ padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div style={{ fontSize: 13.5, color: C.t1, fontWeight: 500 }}>{t.subject}</div>
                    <Badge bg={sm.bg} fg={sm.fg}>{t.status}</Badge>
                  </div>
                  <div style={{ fontSize: 12, color: C.t2 }}>{t.employee} · {t.designation}</div>
                  <div style={{ fontSize: 11.5, color: C.t3, marginTop: 4 }}>
                    Raised {t.created} · Priority: <span style={{ color: PRIORITY_META[t.priority] }}>{t.priority}</span>
                  </div>
                  {t.status === "Resolved" && (
                    <div style={{ fontSize: 11.5, color: C.tealText, marginTop: 6, borderTop: `1px solid ${C.border}`, paddingTop: 6 }}>
                      ✓ Resolved{t.resolvedDate ? ` on ${t.resolvedDate}` : ""}{t.resolutionNote ? ` — ${t.resolutionNote}` : ""}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
      {showNew && (
        <NewTicketModal
          employees={[]}
          defaultSite={site}
          lockSite
          onClose={() => setShowNew(false)}
          onSave={handleCreate}
        />
      )}
    </div>
  );
}

function LoggedInApp({ loginId, onLogout }) {
  const info = LOGIN_IDS[loginId];
  if (!info) return <LoginScreen onLogin={() => {}} />;
  return info.role === "admin" ? <AdminApp onLogout={onLogout} /> : <SiteTicketPortal site={info.site} onLogout={onLogout} />;
}

export default function AssetDeskApp() {
  const [loginId, setLoginId] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (typeof window !== "undefined" && storage) {
          const saved = await storage.get("assetdesk_login_id", false).catch(() => null);
          if (saved?.value && LOGIN_IDS[saved.value]) setLoginId(saved.value);
        }
      } finally {
        setChecked(true);
      }
    })();
  }, []);

  function handleLogin(id) {
    setLoginId(id);
    if (typeof window !== "undefined" && storage) {
      storage.set("assetdesk_login_id", id, false).catch(() => {});
    }
  }

  function handleLogout() {
    setLoginId(null);
    if (typeof window !== "undefined" && storage) {
      storage.delete("assetdesk_login_id", false).catch(() => {});
    }
  }

  // Auto-logout after 25 minutes with no mouse/keyboard/touch/scroll activity.
  useEffect(() => {
    if (!loginId || typeof window === "undefined") return;
    const INACTIVITY_LIMIT_MS = 25 * 60 * 1000;
    let timer;
    function resetTimer() {
      clearTimeout(timer);
      timer = setTimeout(() => { handleLogout(); }, INACTIVITY_LIMIT_MS);
    }
    const events = ["mousedown", "mousemove", "keydown", "touchstart", "scroll"];
    events.forEach((evt) => window.addEventListener(evt, resetTimer));
    resetTimer();
    return () => {
      clearTimeout(timer);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [loginId]);

  if (!checked) return null;
  if (!loginId) return <LoginScreen onLogin={handleLogin} />;
  return <LoggedInApp loginId={loginId} onLogout={handleLogout} />;
}

/* WYZ Design custom icon set: chamfered, crop-mark, duotone. Drop-in names match react-icons/fi. */
import * as React from "react";

export type IconProps = React.SVGAttributes<SVGElement> & { size?: number | string; title?: string; color?: string };
export type IconType = (props: IconProps) => React.ReactElement;

type Def = { s: string[]; f: string[]; a: string[] };
const DEFS: Record<string, Def> = {
  AlertCircle: { s: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z", "M12 7.500v6", "M12 17h.01"], f: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z"], a: [] },
  AlertTriangle: { s: ["M12 3L22 20.500H2z", "M12 9.500v5", "M12 17.500h.01"], f: ["M12 3L22 20.500H2z"], a: [] },
  ArrowDown: { s: ["M12 3v17", "M6 14l6 6 6-6"], f: ["M10 3L14 3L14 8L10 8Z"], a: [] },
  ArrowLeft: { s: ["M21 12H4", "M10 6l-6 6 6 6"], f: ["M21 10L16 10L16 14L21 14Z"], a: [] },
  ArrowRight: { s: ["M3 12h17", "M14 6l6 6-6 6"], f: ["M3 10L8 10L8 14L3 14Z"], a: [] },
  ArrowUp: { s: ["M12 21V4", "M6 10l6-6 6 6"], f: ["M10 21L10 16L14 16L14 21Z"], a: [] },
  Award: { s: ["M9.5 2.5h5l3.5 3.5v5l-3.5 3.5h-5l-3.5 -3.5v-5z", "M8.500 14L7 22l5-3 5 3-1.500-8", "M12 6.500l1.100 2.300 2.500.3-1.800 1.700.5 2.500L12 12.100 9.700 13.300l.5-2.500-1.800-1.700 2.500-.3z"], f: ["M12 6.500l1.100 2.300 2.500.3-1.800 1.700.5 2.500L12 12.100 9.700 13.300l.5-2.500-1.800-1.700 2.500-.3z"], a: [] },
  BarChart2: { s: ["M4 21V13M10 21V3M16 21v-9M22 21H2", "M20 21v-5"], f: ["M2.5 13L5.5 13L5.5 21L2.5 21Z", "M8.5 3L11.5 3L11.5 21L8.5 21Z", "M14.5 12L17.5 12L17.5 21L14.5 21Z"], a: [] },
  Bookmark: { s: ["M5 2.500h14V22l-7-5-7 5z"], f: ["M5 2.500h14V22l-7-5-7 5z"], a: [] },
  Calendar: { s: ["M5 5h14l2 2v12l-2 2h-14l-2 -2v-12z", "M3 10h18", "M8 3v4M16 3v4", "M7 14h3M7 17.5h3M14 14h3"], f: ["M3 10h18V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"], a: [] },
  Camera: { s: ["M3 7.5h4.500L9 5h6l1.500 2.500H21V19H3z", "M10.5 10.5h3l2 2v3l-2 2h-3l-2 -2v-3z"], f: ["M10.5 10.5h3l2 2v3l-2 2h-3l-2 -2v-3z"], a: [] },
  Check: { s: ["M4 12.5l5 5L20 6.5"], f: [], a: [] },
  ChevronDown: { s: ["M5 9l7 7 7-7"], f: [], a: [] },
  ChevronLeft: { s: ["M15 5l-7 7 7 7"], f: [], a: [] },
  ChevronRight: { s: ["M9 5l7 7-7 7"], f: [], a: [] },
  ChevronUp: { s: ["M5 15l7-7 7 7"], f: [], a: [] },
  Clock: { s: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z", "M12 7v5.500l4 2.500"], f: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z"], a: [] },
  Copy: { s: ["M10 8.5h10l1.5 1.5v10l-1.5 1.5h-10l-1.5 -1.5v-10z", "M15.500 8.500V3.500h-12v12h5"], f: ["M10 8.5h10l1.5 1.5v10l-1.5 1.5h-10l-1.5 -1.5v-10z"], a: [] },
  CornerDownRight: { s: ["M4 4v7a4 4 0 0 0 4 4h12", "M15 10l5 5-5 5"], f: [], a: [] },
  Cpu: { s: ["M7.5 5.5h9l2 2v9l-2 2h-9l-2 -2v-9z", "M10.5 9.5h3l1 1v3l-1 1h-3l-1 -1v-3z", "M9 2v3.500M15 2v3.500M9 18.500V22M15 18.500V22M2 9h3.500M2 15h3.500M18.500 9H22M18.500 15H22"], f: ["M10.5 9.5h3l1 1v3l-1 1h-3l-1 -1v-3z"], a: [] },
  CreditCard: { s: ["M4 5h16l2 2v10l-2 2h-16l-2 -2v-10z", "M2 10h20", "M6 15h4"], f: ["M2 10h20V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"], a: [] },
  Diamond: { s: ["M12 3L21 12 12 21 3 12z"], f: ["M12 3L21 12 12 21 3 12z"], a: [] },
  DollarSign: { s: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z", "M15 9c-.5-1.200-1.600-1.800-3-1.800-1.700 0-3 .9-3 2.300s1.200 1.900 3 2.500 3 1.100 3 2.600-1.300 2.300-3 2.300c-1.400 0-2.600-.6-3-1.800", "M12 5.500v2M12 16.500v2"], f: [], a: [] },
  Dot: { s: [], f: [], a: ["M10 7h4l3 3v4l-3 3h-4l-3 -3v-4z"] },
  Droplet: { s: ["M12 2L5.500 10.500a7.500 7.500 0 1 0 13 0z", "M8.500 15a3.500 3.500 0 0 0 3 3"], f: ["M12 2L5.500 10.500a7.500 7.500 0 1 0 13 0z"], a: [] },
  Edit2: { s: ["M16 3l5 5L8 21H3v-5z", "M13 6l5 5"], f: [], a: [] },
  Edit3: { s: ["M3 21h5L20.500 8.500 15.500 3.500 3 16z", "M13 5.500l5 5", "M12 21h9"], f: [], a: [] },
  ExternalLink: { s: ["M13 3h8v8", "M21 3l-9 9", "M18 14v7H3V6h7"], f: [], a: [] },
  Eye: { s: ["M1.500 12L5 7.500C7 6 9.500 5 12 5s5 1 7 2.500L22.500 12 19 16.500C17 18 14.500 19 12 19s-5-1-7-2.500z", "M11 9h2l2 2v2l-2 2h-2l-2 -2v-2z"], f: ["M11 9h2l2 2v2l-2 2h-2l-2 -2v-2z"], a: [] },
  FileText: { s: ["M14 2.500H5v19h14V8z", "M14 2.500V8h5", "M8.500 13h7M8.500 16.500h5"], f: ["M14 2.500V8h5z"], a: [] },
  Folder: { s: ["M2.500 5h7l2 3h10v12.500h-19z", "M2.500 11h19"], f: ["M2.500 5h7l2 3h10v3h-19z"], a: [] },
  Gift: { s: ["M4 8h16l1 1v3l-1 1h-16l-1 -1v-3z", "M5 13v8h14v-8", "M12 8v13", "M12 8C10 3 6.500 4.500 7.500 6.500 8.200 8 12 8 12 8zm0 0c2-5 5.500-3.500 4.500-1.500C15.800 8 12 8 12 8z"], f: ["M4 8h16l1 1v3l-1 1h-16l-1 -1v-3z"], a: [] },
  Globe: { s: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z", "M2.500 12h19", "M12 2.500c3 3 4.500 6.200 4.500 9.500S15 18.500 12 21.500C9 18.500 7.500 15.300 7.500 12S9 5.500 12 2.500z"], f: [], a: [] },
  Grid: { s: ["M4.5 3h5l1.5 1.5v5l-1.5 1.5h-5l-1.5 -1.5v-5z", "M14.5 3h5l1.5 1.5v5l-1.5 1.5h-5l-1.5 -1.5v-5z", "M4.5 13h5l1.5 1.5v5l-1.5 1.5h-5l-1.5 -1.5v-5z", "M14.5 13h5l1.5 1.5v5l-1.5 1.5h-5l-1.5 -1.5v-5z"], f: ["M4.5 3h5l1.5 1.5v5l-1.5 1.5h-5l-1.5 -1.5v-5z"], a: [] },
  Hash: { s: ["M9 3L7 21M17 3l-2 18M3.500 8.500h17.500M3 15.500h17.500"], f: [], a: [] },
  Heart: { s: ["M12 21L4 13C1.500 10.500 2 6 5.500 5 8 4.300 10.500 5.500 12 8c1.500-2.500 4-3.700 6.500-3 3.500 1 4 5.500 1.500 8z"], f: ["M12 21L4 13C1.500 10.500 2 6 5.500 5 8 4.300 10.500 5.500 12 8c1.500-2.500 4-3.700 6.500-3 3.500 1 4 5.500 1.500 8z"], a: [] },
  HelpCircle: { s: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z", "M9.500 9.500a2.500 2.500 0 0 1 5 0c0 2-2.500 2-2.500 4.500", "M12 17.500h.01"], f: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z"], a: [] },
  Image: { s: ["M4.5 3.5h15l2 2v13l-2 2h-15l-2 -2v-13z", "M8 7.5h1l1 1v1l-1 1h-1l-1 -1v-1z", "M2.500 17l6-5.500 4.500 4 3-2.500 5.500 5"], f: ["M8 7.5h1l1 1v1l-1 1h-1l-1 -1v-1z"], a: [] },
  Layers: { s: ["M12 2.500l10 5.500-10 5.500L2 8z", "M2 12.500l10 5.500 10-5.500", "M2 17l10 5.500L22 17"], f: ["M12 2.500l10 5.500-10 5.500L2 8z"], a: [] },
  Layout: { s: ["M4 3h16l1.5 1.5v15l-1.5 1.5h-16l-1.5 -1.5v-15z", "M2.500 9h19", "M9.500 9v12"], f: ["M9.500 9h12v10.500a1.500 1.500 0 0 1-1.500 1.500H9.500z"], a: [] },
  Link: { s: ["M9 7H4v10h5", "M15 7h5v10h-5", "M8.500 12h7"], f: [], a: [] },
  Lock: { s: ["M6.5 10.5h11l2 2v7l-2 2h-11l-2 -2v-7z", "M8 10.500V7.500a4 4 0 0 1 8 0v3", "M12 14.500v3.500"], f: ["M6.5 10.5h11l2 2v7l-2 2h-11l-2 -2v-7z"], a: [] },
  LogOut: { s: ["M9 3H4v18h5", "M16 7l5 5-5 5", "M21 12H9"], f: [], a: [] },
  Mail: { s: ["M4.5 5h15l2 2v10l-2 2h-15l-2 -2v-10z", "M3.500 7l8.500 7 8.500-7"], f: ["M3 6L12 14L21 6Z"], a: [] },
  MapPin: { s: ["M12 22s7.500-6.500 7.500-12.500a7.500 7.500 0 0 0-15 0C4.500 15.500 12 22 12 22z", "M11 6.5h2l2 2v2l-2 2h-2l-2 -2v-2z"], f: ["M11 6.5h2l2 2v2l-2 2h-2l-2 -2v-2z"], a: [] },
  Maximize: { s: ["M3 9V3h6", "M21 9V3h-6", "M3 15v6h6", "M21 15v6h-6"], f: [], a: [] },
  Menu: { s: ["M3 6h18M3 12h18M3 18h11"], f: [], a: [] },
  MessageCircle: { s: ["M12 3a9 9 0 0 0-7.800 13.500L3 21l4.500-1.200A9 9 0 1 0 12 3z", "M8.500 11h7M8.500 14.500h4"], f: ["M12 3a9 9 0 0 0-7.800 13.500L3 21l4.500-1.200A9 9 0 1 0 12 3z"], a: [] },
  MessageSquare: { s: ["M3 4h18v13H9.500L5 21v-4H3z", "M7 9h10M7 12.500h6"], f: ["M3 4h18v13H9.500L5 21v-4H3z"], a: [] },
  Minus: { s: ["M4 12h16"], f: [], a: [] },
  Monitor: { s: ["M4 3.5h16l2 2v9l-2 2h-16l-2 -2v-9z", "M8 21h8M12 16.500V21", "M2 13h20"], f: ["M2 13h20v1.500a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"], a: [] },
  Moon: { s: ["M21 13.500A9 9 0 1 1 10.500 3a7 7 0 0 0 10.500 10.500z", "M17 4v3M15.500 5.500h3"], f: ["M21 13.500A9 9 0 1 1 10.500 3a7 7 0 0 0 10.500 10.500z"], a: [] },
  PenTool: { s: ["M12 2.500l7 11.500-7 8-7-8z", "M11 9.5h2l1 1v2l-1 1h-2l-1 -1v-2z", "M12 2.500V9.500"], f: ["M12 2.500l7 11.500-7 8-7-8z"], a: [] },
  Phone: { s: ["M4 3h5l2 5.500-2.800 1.800a13 13 0 0 0 5.500 5.500l1.800-2.800L21 15v5a1 1 0 0 1-1 1C10 21 3 14 3 4a1 1 0 0 1 1-1z"], f: [], a: [] },
  Play: { s: ["M6 3.500v17L20.500 12z"], f: ["M6 3.500v17L20.500 12z"], a: [] },
  Plus: { s: ["M12 4v16M4 12h16"], f: [], a: [] },
  Printer: { s: ["M6.500 9V3h11v6", "M4 9h16l1.5 1.5v6l-1.5 1.5h-16l-1.5 -1.5v-6z", "M6.500 14h11v7h-11z"], f: ["M6.500 14h11v7h-11z"], a: [] },
  RefreshCw: { s: ["M21 12a9 9 0 0 0-15.500-6.200L3 8.500", "M3 3v5.500h5.500", "M3 12a9 9 0 0 0 15.500 6.200L21 15.500", "M21 21v-5.500h-5.500"], f: [], a: [] },
  RotateCcw: { s: ["M3.500 12a8.500 8.500 0 1 0 2.700-6.200", "M3.500 3.500v5h5"], f: [], a: [] },
  Search: { s: ["M7 3.5h6l3.5 3.5v6l-3.5 3.5h-6l-3.5 -3.5v-6z", "M15 15l6 6"], f: ["M7 3.5h6l3.5 3.5v6l-3.5 3.5h-6l-3.5 -3.5v-6z"], a: [] },
  Send: { s: ["M21.500 2.500L10 14", "M21.500 2.500l-7 19-4.500-8.500L1.500 8.500z"], f: ["M21.500 2.500l-7 19-4.500-8.500z"], a: [] },
  Share2: { s: ["M16 3L21 3L21 8L16 8Z", "M3 9.5L8 9.5L8 14.5L3 14.5Z", "M16 16L21 16L21 21L16 21Z", "M8 10.500l8-4M8 13.500l8 4"], f: ["M16 3L21 3L21 8L16 8Z", "M3 9.5L8 9.5L8 14.5L3 14.5Z", "M16 16L21 16L21 21L16 21Z"], a: [] },
  Shield: { s: ["M12 2L4 5.500v6.500c0 4.500 3.200 8 8 10 4.800-2 8-5.500 8-10V5.500z", "M8.500 12l2.500 2.500 4.500-5"], f: ["M12 2L4 5.500v6.500c0 4.500 3.200 8 8 10 4.800-2 8-5.500 8-10V5.500z"], a: [] },
  ShoppingBag: { s: ["M4.500 7h15l1 14h-17z", "M8.500 10V6a3.500 3.500 0 0 1 7 0v4"], f: ["M4.500 7h15l1 14h-17z"], a: [] },
  Smartphone: { s: ["M8 2h8l2 2v16l-2 2h-8l-2 -2v-16z", "M10 18.500h4", "M6 5.500h12"], f: ["M6 5.500h12"], a: [] },
  Spark: { s: ["M12 2L14 10 22 12 14 14 12 22 10 14 2 12 10 10z"], f: ["M12 2L14 10 22 12 14 14 12 22 10 14 2 12 10 10z"], a: [] },
  Star: { s: ["M12 2.500l2.800 6.200 6.700.7-5 4.600 1.400 6.700L12 17.300l-5.900 3.400 1.400-6.700-5-4.600 6.700-.7z"], f: ["M12 2.500l2.800 6.200 6.700.7-5 4.600 1.400 6.700L12 17.300l-5.900 3.400 1.400-6.700-5-4.600 6.700-.7z"], a: [] },
  Sun: { s: ["M10 7h4l3 3v4l-3 3h-4l-3 -3v-4z", "M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.500 4.500l2.100 2.100M17.400 17.400l2.100 2.100M4.500 19.500l2.100-2.100M17.400 6.600l2.100-2.100"], f: ["M10 7h4l3 3v4l-3 3h-4l-3 -3v-4z"], a: [] },
  Tag: { s: ["M2.500 3.500h9L21.500 13.500l-8 8-10-10z", "M7 6.5h2l0.5 0.5v2l-0.5 0.5h-2l-0.5 -0.5v-2z"], f: ["M7 6.5h2l0.5 0.5v2l-0.5 0.5h-2l-0.5 -0.5v-2z"], a: [] },
  Target: { s: ["M8.5 2.5h7l6 6v7l-6 6h-7l-6 -6v-7z", "M10 7h4l3 3v4l-3 3h-4l-3 -3v-4z", "M12 1v4M12 19v4M1 12h4M19 12h4"], f: ["M11.5 10.5h1l1 1v1l-1 1h-1l-1 -1v-1z"], a: [] },
  ThumbsUp: { s: ["M2.500 10h5v11h-5z", "M7.500 10l4-7.500a2 2 0 0 1 2.500 2.500L13 9h7.500l-1.500 12H7.500"], f: ["M2.500 10h5v11h-5z"], a: [] },
  Trash2: { s: ["M3 6h18", "M8 6V3h8v3", "M5.500 6l1 15h11l1-15", "M10 10.500v6M14 10.500v6"], f: [], a: [] },
  TrendingUp: { s: ["M3 18l6-7 4 4 8-9", "M15 6h6v6", "M3 21h18"], f: [], a: [] },
  Upload: { s: ["M12 16V3", "M6 9l6-6 6 6", "M3 21h18", "M3 16v5M21 16v5"], f: [], a: [] },
  User: { s: ["M10 3.5h4l2.5 2.5v4l-2.5 2.5h-4l-2.5 -2.5v-4z", "M3.500 21v-3a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v3"], f: ["M10 3.5h4l2.5 2.5v4l-2.5 2.5h-4l-2.5 -2.5v-4z"], a: [] },
  Users: { s: ["M7 3.5h4l2 2v4l-2 2h-4l-2 -2v-4z", "M2.500 21v-3.500a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4V21", "M16.5 5.5h3l1.5 1.5v3l-1.5 1.5h-3l-1.5 -1.5v-3z", "M18 14.500h1.500a2.500 2.500 0 0 1 2 2.500V21"], f: ["M7 3.5h4l2 2v4l-2 2h-4l-2 -2v-4z"], a: [] },
  Video: { s: ["M4 5.5h10l2 2v9l-2 2h-10l-2 -2v-9z", "M16 10l6-3.500v11L16 14"], f: ["M4 5.5h10l2 2v9l-2 2h-10l-2 -2v-9z"], a: [] },
  X: { s: ["M5 5l14 14M19 5L5 19"], f: [], a: [] },
  Zap: { s: ["M13.500 2L3.500 14h7.500l-1.500 8 10.500-13h-7.500z"], f: ["M13.500 2L3.500 14h7.500l-1.500 8 10.500-13h-7.500z"], a: [] },
};

function make(name: string): IconType {
  const def = DEFS[name];
  const Icon: IconType = ({ size = "1em", color, title, className, style, ...rest }) => (
    <svg
      viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color || "currentColor"}
      strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter"
      className={className} style={{ verticalAlign: "-0.14em", ...style }} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} focusable="false" {...rest}
    >
      {title ? <title>{title}</title> : null}
      {def.f.length ? <g fill={color || "currentColor"} fillOpacity={0.16} stroke="none">{def.f.map((p, i) => <path key={"f" + i} d={p} />)}</g> : null}
      {def.a.length ? <g fill={color || "currentColor"} stroke="none">{def.a.map((p, i) => <path key={"a" + i} d={p} />)}</g> : null}
      {def.s.map((p, i) => <path key={"s" + i} d={p} />)}
    </svg>
  );
  return Icon;
}

export const FiAlertCircle = make("AlertCircle");
export const FiAlertTriangle = make("AlertTriangle");
export const FiArrowDown = make("ArrowDown");
export const FiArrowLeft = make("ArrowLeft");
export const FiArrowRight = make("ArrowRight");
export const FiArrowUp = make("ArrowUp");
export const FiAward = make("Award");
export const FiBarChart2 = make("BarChart2");
export const FiBookmark = make("Bookmark");
export const FiCalendar = make("Calendar");
export const FiCamera = make("Camera");
export const FiCheck = make("Check");
export const FiChevronDown = make("ChevronDown");
export const FiChevronLeft = make("ChevronLeft");
export const FiChevronRight = make("ChevronRight");
export const FiChevronUp = make("ChevronUp");
export const FiClock = make("Clock");
export const FiCopy = make("Copy");
export const FiCornerDownRight = make("CornerDownRight");
export const FiCpu = make("Cpu");
export const FiCreditCard = make("CreditCard");
export const FiDiamond = make("Diamond");
export const FiDollarSign = make("DollarSign");
export const FiDot = make("Dot");
export const FiDroplet = make("Droplet");
export const FiEdit2 = make("Edit2");
export const FiEdit3 = make("Edit3");
export const FiExternalLink = make("ExternalLink");
export const FiEye = make("Eye");
export const FiFileText = make("FileText");
export const FiFolder = make("Folder");
export const FiGift = make("Gift");
export const FiGlobe = make("Globe");
export const FiGrid = make("Grid");
export const FiHash = make("Hash");
export const FiHeart = make("Heart");
export const FiHelpCircle = make("HelpCircle");
export const FiImage = make("Image");
export const FiLayers = make("Layers");
export const FiLayout = make("Layout");
export const FiLink = make("Link");
export const FiLock = make("Lock");
export const FiLogOut = make("LogOut");
export const FiMail = make("Mail");
export const FiMapPin = make("MapPin");
export const FiMaximize = make("Maximize");
export const FiMenu = make("Menu");
export const FiMessageCircle = make("MessageCircle");
export const FiMessageSquare = make("MessageSquare");
export const FiMinus = make("Minus");
export const FiMonitor = make("Monitor");
export const FiMoon = make("Moon");
export const FiPenTool = make("PenTool");
export const FiPhone = make("Phone");
export const FiPlay = make("Play");
export const FiPlus = make("Plus");
export const FiPrinter = make("Printer");
export const FiRefreshCw = make("RefreshCw");
export const FiRotateCcw = make("RotateCcw");
export const FiSearch = make("Search");
export const FiSend = make("Send");
export const FiShare2 = make("Share2");
export const FiShield = make("Shield");
export const FiShoppingBag = make("ShoppingBag");
export const FiSmartphone = make("Smartphone");
export const FiSpark = make("Spark");
export const FiStar = make("Star");
export const FiSun = make("Sun");
export const FiTag = make("Tag");
export const FiTarget = make("Target");
export const FiThumbsUp = make("ThumbsUp");
export const FiTrash2 = make("Trash2");
export const FiTrendingUp = make("TrendingUp");
export const FiUpload = make("Upload");
export const FiUser = make("User");
export const FiUsers = make("Users");
export const FiVideo = make("Video");
export const FiX = make("X");
export const FiZap = make("Zap");

export const FiFlame = ({ size = "1em", color, title, className, style, ...rest }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke={color || "currentColor"}
    strokeWidth={1.5}
    strokeLinecap="square"
    strokeLinejoin="miter"
    className={className}
    style={{ verticalAlign: "-0.14em", ...style }}
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    focusable="false"
    {...rest}
  >
    <path d="M12 3l5 13.5L12 23l-5-1.5L12 3zm0-3l.01.03L11.99 2l-.01-.03L12 0zm5.06 11.53L16.5 15H8.16l5.38-7.07L12 4.24l6.88 7.73L12 15z" />
  </svg>
);

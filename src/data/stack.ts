import {
  siSupabase, siPython, siPostgresql, siPandas, siLeaflet, siNextdotjs, siStreamlit, siScikitlearn,
  siQgis, siJavascript, siHtml5, siThreedotjs, siTypescript, siReact, siPlotly, siMaplibre, siLooker,
  siTailwindcss, siPytorch, siNumpy, siHuggingface, siFlask, siChartdotjs, siCss, siVercel, siGithubpages,
  siPwa, siArcgis, siUltralytics, siQt,
} from "simple-icons";
import {
  Sheet, Cloud, BarChart3, Workflow, Database, Boxes, Map, Mountain, Sigma,
  Cuboid, Table2, Layers, Globe, Code2, FileSearch, Network, type LucideIcon,
} from "lucide-react";

export type Group = "Frontend" | "Backend & Data" | "Data Science & AI" | "GIS & Mining Software" | "Office & Automation" | "Hosting & Platform";
export const GROUP_ORDER: Group[] = ["Frontend", "Backend & Data", "Data Science & AI", "GIS & Mining Software", "Office & Automation", "Hosting & Platform"];

export type TechInfo = { name: string; group: Group; note: string; path?: string; color: string; lucide?: LucideIcon };

type SI = { path: string; hex: string };
const si = (i: SI, name: string, group: Group, note: string): TechInfo => ({ name, group, note, path: i.path, color: "#" + i.hex });
const lu = (icon: LucideIcon, color: string, name: string, group: Group, note: string): TechInfo => ({ name, group, note, lucide: icon, color });

const T: Record<string, TechInfo> = {
  "Supabase": si(siSupabase, "Supabase", "Backend & Data", "Managed PostgreSQL with auth, row-level security and file storage"),
  "Python": si(siPython, "Python", "Data Science & AI", "Scripting, ETL pipelines and modelling"),
  "PostgreSQL": si(siPostgresql, "PostgreSQL", "Backend & Data", "Relational and spatial database"),
  "SQL": lu(Database, "#336791", "SQL", "Backend & Data", "Queries, views and server-side validation"),
  "Pandas": si(siPandas, "Pandas", "Data Science & AI", "Table cleaning and transformation"),
  "NumPy": si(siNumpy, "NumPy", "Data Science & AI", "Numerical computing"),
  "Leaflet": si(siLeaflet, "Leaflet", "Frontend", "Interactive web maps"),
  "MapLibre": si(siMaplibre, "MapLibre", "Frontend", "Vector map rendering in the browser"),
  "Turf.js": lu(Globe, "#2b8a3e", "Turf.js", "Frontend", "Geospatial analysis in the browser"),
  "Next.js": si(siNextdotjs, "Next.js", "Frontend", "React framework with static export"),
  "React": si(siReact, "React", "Frontend", "Component-based interface"),
  "TypeScript": si(siTypescript, "TypeScript", "Frontend", "Typed JavaScript for safer code"),
  "JavaScript": si(siJavascript, "JavaScript", "Frontend", "Browser logic and offline core"),
  "HTML": si(siHtml5, "HTML", "Frontend", "Page structure"),
  "CSS": si(siCss, "CSS", "Frontend", "Styling and layout"),
  "Tailwind": si(siTailwindcss, "Tailwind CSS", "Frontend", "Utility-first styling"),
  "three.js": si(siThreedotjs, "three.js", "Frontend", "3D drill hole rendering with WebGL"),
  "Chart.js": si(siChartdotjs, "Chart.js", "Frontend", "Charts and QAQC plots"),
  "Plotly": si(siPlotly, "Plotly", "Data Science & AI", "Interactive charts"),
  "Dexie": lu(Layers, "#1f6feb", "Dexie", "Backend & Data", "IndexedDB storage and outbox queue for offline use"),
  "PWA": si(siPwa, "PWA", "Frontend", "Installable, offline-capable web app"),
  "Streamlit": si(siStreamlit, "Streamlit", "Data Science & AI", "Python data apps"),
  "Flask": si(siFlask, "Flask", "Backend & Data", "Lightweight Python web backend"),
  "PySide6": si(siQt, "PySide6", "Frontend", "Qt desktop interface"),
  "Scikit-learn": si(siScikitlearn, "Scikit-learn", "Data Science & AI", "Classical machine learning"),
  "Random Forest": lu(Network, "#2e7d32", "Random Forest", "Data Science & AI", "Ensemble classifier for prospectivity"),
  "PyTorch": si(siPytorch, "PyTorch", "Data Science & AI", "Deep learning framework"),
  "YOLOv11": si(siUltralytics, "YOLOv11", "Data Science & AI", "Real-time object detection model"),
  "Ultralytics": si(siUltralytics, "Ultralytics", "Data Science & AI", "Training and inference toolkit"),
  "HuggingFace": si(siHuggingface, "Hugging Face", "Data Science & AI", "Model hosting and demo"),
  "Geostatistics": lu(Sigma, "#7b4a2b", "Geostatistics", "GIS & Mining Software", "Variography and kriging"),
  "GeoTIFF": lu(Map, "#2b6a8a", "GeoTIFF", "GIS & Mining Software", "Raster data exchange"),
  "PDF parsing": lu(FileSearch, "#c0392b", "PDF parsing", "Data Science & AI", "Reading lab report tables from PDFs"),
  "QGIS": si(siQgis, "QGIS", "GIS & Mining Software", "Open-source GIS analysis and maps"),
  "ArcGIS": si(siArcgis, "ArcGIS", "GIS & Mining Software", "Desktop GIS and geodatabase"),
  "Surpac": lu(Mountain, "#b4651e", "Surpac", "GIS & Mining Software", "Geological modelling and mine design"),
  "Leapfrog": lu(Cuboid, "#1c7ed6", "Leapfrog", "GIS & Mining Software", "3D implicit geological modelling"),
  "Minescape": lu(Boxes, "#6a4c93", "Minescape", "GIS & Mining Software", "Coal seam modelling and mine planning"),
  "Excel": lu(Sheet, "#1d6f42", "Excel", "Office & Automation", "Source workbooks and report templates"),
  "Excel COM": lu(Table2, "#1d6f42", "Excel COM", "Office & Automation", "Excel automation from Python"),
  "OneDrive": lu(Cloud, "#0f6cbd", "OneDrive", "Office & Automation", "Shared file source and sync"),
  "Power Query": lu(Workflow, "#c19a00", "Power Query", "Office & Automation", "Data shaping inside Excel and Power BI"),
  "Power BI": lu(BarChart3, "#d9a800", "Power BI", "Office & Automation", "Business dashboards"),
  "Power Automate": lu(Workflow, "#0066ff", "Power Automate", "Office & Automation", "Scheduled flow automation"),
  "Looker Studio": si(siLooker, "Looker Studio", "Office & Automation", "Shareable live dashboards"),
  "Vercel": si(siVercel, "Vercel", "Hosting & Platform", "Hosting and continuous deployment"),
  "GitHub Pages": si(siGithubpages, "GitHub Pages", "Hosting & Platform", "Static hosting"),
};

const ALIAS: Record<string, string> = {
  "React 19": "React", "Next.js 16": "Next.js", "Tailwind v4": "Tailwind", "Vanilla JS": "JavaScript", "Looker": "Looker Studio",
};

export function techInfo(name: string): TechInfo {
  const k = ALIAS[name] ?? name;
  return T[k] ?? lu(Code2, "#6b5a4b", name, "Backend & Data", "");
}

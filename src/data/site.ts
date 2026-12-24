export const LINKS = {
  cv: "https://drive.google.com/file/d/1xvpgeGOotegKobKHBiclrJzAO6aY4xPs/view?usp=sharing",
  linkedin: "https://www.linkedin.com/in/alifyadhiva/",
  github: "https://github.com/alifyadhiva",
  email: "alifyadhivaa@gmail.com",
  emailCompose:
    "https://mail.google.com/mail/u/0/?view=cm&tf=1&fs=1&to=alifyadhivaa@gmail.com",
  whatsapp: "http://wa.me/6287734828411",
  instagram: "https://www.instagram.com/alifyaaw/",
  phone: "(+62) 851-6280-0027",
  whatsappNumber: "(+62) 877-3482-8411",
  courseFolder:
    "https://drive.google.com/drive/folders/12JkXeQYWUQOL0Xo0EhUhJAc7lYrqXyyE?usp=sharing",
  appreciationFolder:
    "https://drive.google.com/drive/folders/12R3WEYaD6_Q-_16c7yu_9P54Bw7LdXm0?usp=sharing",
  ipaPaper:
    "https://virtualipa.s3.ap-southeast-1.amazonaws.com/abstract/2024/Abstract-the-utilization-of-seismic-geomorphology-in-identifying-the-architecture-and-evolution-of-fluvio-deltaic-environmental-systems-in-the-f3-north-sea-field-netherlands-20240514103653.pdf",
  coalPaper:
    "https://scholar.ui.ac.id/en/publications/a-novel-approach-in-estimating-coal-resources-using-machine-learn/",
  goldPaper:
    "https://www.researchgate.net/publication/383621353_Unlocking_the_Hidden_Gold_Potential_A_Machine_Learning_Approach_for_Brownfield_Exploration",
};

export const PERSON = {
  name: "Alifya Awalia Dhiva",
  role: "Geospatial Data Engineer | Mining Data Systems",
  roles: "Geospatial Data Engineer & Geologist for mining data",
  tagline:
    "I build data-driven solutions through dashboards, database systems, WebGIS and spatial analysis to support operational, geological, and mining decision-making",
};

export const STATS = [
  { value: 14, suffix: "", label: "Documented Projects", icon: "folder" },
  { value: 0, text: "Database & ETL", label: "Systems", icon: "db" },
  { value: 0, text: "GIS & WebGIS", label: "Applications", icon: "layers" },
  { value: 3, suffix: "+", label: "Years of Experience", icon: "trend" },
];

export const ABOUT = {
  headline: "Geology Background. Data-Driven Mindset.",
  intro:
    "With a background in Geology and experience in data management, database development, dashboard creation, and GIS analysis, I enjoy turning complex data into meaningful insights and visual solutions that help teams make better decisions.",
  summary:
    "A proactive and analytical Data Engineer with experience in database management, dashboard development, ETL processes, and data analytics. Skilled in SQL, cloud-based database infrastructure, and data visualization to support operational monitoring and business decision-making. Experienced in developing centralized data systems, automating reporting workflows, and transforming complex datasets into actionable insights. Strong ability to collaborate across teams, optimize data processes, and deliver scalable data-driven solutions.",
  education: {
    degree: "Bachelor's degree in Geology",
    school: "Universitas Indonesia",
    gpa: "3.63",
    finalProject:
      "Geological Modeling and Comparison of Estimation Methods for Coal Resources Using Geostatistics and Deep Learning",
  },
  strengths: [
    "Data Analysis & Visualisation",
    "Database Design & Management",
    "GIS and Spatial Analysis",
    "Problem Solving & Automation",
  ],
  skills: [
    {
      key: "DATA & ANALYTICS",
      items: ["SQL", "Python", "Excel", "Data Cleaning", "ETL"],
    },
    {
      key: "DATABASE",
      items: ["PostgreSQL", "MySQL", "Supabase", "Database Design"],
    },
    {
      key: "GIS & SPATIAL",
      items: ["QGIS", "ArcGIS", "WebGIS", "PostGIS"],
    },
    {
      key: "TOOLS & TECHNOLOGIES",
      items: ["Looker Studio", "Power BI", "Tableau"],
    },
  ],
};

export type Job = {
  id: string;
  period: string;
  title: string;
  org: string;
  tab: string;
  blurb: string;
  responsibilities: string[];
  achievements: string[];
  stack: string[];
};

export const JOBS: Job[] = [
  {
    id: "db",
    tab: "Database Engineering",
    period: "Dec 2025 - Present",
    title: "Database Engineer",
    org: "Zhejiang Huayou Cobalt Co., Ltd",
    blurb:
      "I build and maintain the cloud databases, ETL pipelines and dashboards behind the One Portal Data platform, and also perform geologist duties across nickel laterite exploration, development and production.",
    responsibilities: [
      "Build and maintain cloud-based PostgreSQL infrastructure on Supabase and Neon for the portal, dashboards and data pipelines.",
      "Design and manage ETL processes that check required fields, value ranges and duplicates before loading.",
      "Develop interactive dashboards and automated reporting for monitoring, operational analysis and management decisions.",
      "Perform geological modeling and resource estimation in Surpac, and plan and track exploration progress.",
      "Evaluate 4 mining permit (IUP) assets with remote sensing and interpolation maps.",
      "Support mine planning with long-term mine scheduling and basic pit design.",
    ],
    achievements: [
      "Cut daily reporting time from about 1 hour to under 1 minute by automating a manual process.",
      "Built One Portal Data's document control workflows: role assignment, access requests, and approvals with sign-off.",
      "Built WebGIS tools for measurement, drillhole visualization and exploration progress tracking.",
      "500+ drillholes logged alongside the database role.",
    ],
    stack: ["PostgreSQL", "Supabase", "Neon", "Python", "PostGIS", "GeoServer", "Leaflet", "Surpac"],
  },
  {
    id: "geo",
    tab: "Geology & Mining",
    period: "Jul 2025 - Dec 2025",
    title: "Geologist and Mining Development",
    org: "Aneka Sinergi Investama (Hastari Corporation)",
    blurb:
      "I evaluated nickel and quarry mining permit (IUP) assets, from exploration and drilling through to design, and integrated geological data across multiple mining assets.",
    responsibilities: [
      "Conducted geological interpretation, resource assessment and early-stage project evaluations.",
      "Carried out field exploration, including geological mapping, rock, soil and laterite sampling, and fly camp exploration.",
      "Used Landsat, Sentinel and high-resolution imagery with DEMs to assess mining permit assets.",
      "Designed and managed geological database systems and automated workflows for data processing and reporting.",
      "Delivered technical support to field geologists on complex geological and exploration challenges.",
    ],
    achievements: [
      "Led end-to-end desk-study evaluations that gave technical recommendations for acquisitions and capital allocation.",
      "Produced isopach, isograde and other parameter maps using ordinary kriging, IDW and neural network interpolation.",
      "Standardized geological modeling workflows in line with international reporting standards, including JORC.",
    ],
    stack: ["Remote sensing", "DEM", "Ordinary kriging", "IDW", "ANN", "JORC"],
  },
  {
    id: "geodb",
    tab: "Geological Database",
    period: "Feb 2024 - Jun 2025",
    title: "Database Geology and Mining Administrator",
    org: "Aneka Sinergi Investama (Hastari Corporation)",
    blurb:
      "I managed large-scale geological, drilling, topographic and mining datasets across multiple assets to support exploration planning and project evaluation.",
    responsibilities: [
      "Managed and optimized datasets using SQL, ArcGIS, QGIS and Global Mapper.",
      "Designed and maintained geological database structures and integrated datasets from multiple mining assets.",
      "Coordinated geological data with supply chain and operational teams for equipment planning and production.",
      "Operated drones and processed drone imagery in Agisoft and DroneDeploy into GIS datasets.",
    ],
    achievements: [
      "Developed and implemented geological database standards and SOPs that improved data consistency and governance.",
      "Ran the company land-bank database in PostGIS and GeoServer, so edits reached all users in real time.",
      "Built document request and approval systems, automated with Power Automate and Google Apps Script.",
      "Built web maps and WebGIS applications with Leaflet, GeoServer and QGIS Cloud.",
    ],
    stack: ["SQL", "PostGIS", "GeoServer", "ArcGIS", "QGIS", "Global Mapper", "Leaflet"],
  },
  {
    id: "lab",
    tab: "Laboratory Data",
    period: "Sep 2023 - Jan 2024",
    title: "Laboratory Data Processor and Administration",
    org: "Research and Development Directorate, Universitas Indonesia",
    blurb:
      "I developed and managed a laboratory database system for data traceability, document control and daily operations, following ISO/IEC 17025:2017 and Good Laboratory Practice (GLP).",
    responsibilities: [
      "Designed and maintained the database structure for end-to-end traceability of laboratory forms and records.",
      "Built request and approval workflows for laboratory records with Power Automate and Google Apps Script.",
      "Organized lab schedules, managed inventories and coordinated laboratory operations.",
    ],
    achievements: [
      "Contributed to the ISO/IEC 17025:2017 accreditation achieved during my tenure.",
      "Automated laboratory queue management to streamline sample processing.",
    ],
    stack: ["Database design", "Power Automate", "Google Apps Script", "GLP"],
  },
];

export const BRING = [
  { t: "Data Engineering Expertise", d: "Designing data systems, ETL pipelines, dashboards, and automation" },
  { t: "Geological & GIS Knowledge", d: "Managing geological data, spatial analysis, and resource evaluation" },
  { t: "Data-driven Decision Support", d: "Delivering integrated data platforms for better decision making and operational excellence" },
  { t: "Collaboration & Communication", d: "Building a strong foundation in data management and quality assurance" },
];

export const CERTS = {
  course: [
    "Certified Data Scientist - BNSP",
    "GEOVIA Surpac, Whittle & MineSched",
    "Spatial Database with PostgreSQL & PostGIS",
    "Deep Learning for Geoscience",
    "SQL",
    "Data Analyst",
    "Operasional Keselamatan Pertambangan",
    "Resource Estimation",
    "Mineral Exploration",
  ],
  appreciation: [
    "Peer Reviewing",
    "Representative Finalist",
    "Representative",
    "Speaker",
  ],
  honors: [
    {
      event: "IPA 48th Convention and Exhibition",
      what: "Paper Co-Author",
      detail:
        "The Utilization of Seismic Geomorphology in Identifying the Architecture and Evolution of Fluvio-Deltaic Environmental Systems in the F3 North Sea Field, Netherlands",
      img: "ipa-poster",
    },
    {
      event: "MGEI 15th Annual Convention 2023",
      what: "Student Research Poster Contest",
      detail:
        "Unlocking the Hidden Gold Potential: A Machine Learning Approach for Brownfield Exploration in Kabupaten Luwu, South Sulawesi",
      img: "mgei1",
    },
    {
      event: "BP International",
      what: "Peer Reviewer",
      detail:
        "Reviewer for manuscript: Geostatistical modelling of geotechnical parameters in TRIAS-age formations",
      img: "bp-cert",
    },
    {
      event: "Joint Convention Pangkalpinang 2023",
      what: "Paper Presenter",
      detail: "A Novel Approach in Estimating Coal Resources Using Machine Learning Algorithm",
      img: "mgei2",
    },
    {
      event: "MGEI 14th Annual Convention 2022",
      what: "Student Research Poster Contest",
      detail:
        "Re-evaluating the Ex-Colonial Gold Mining: Study of Gold Mineralization Potential in Lebong Tandai, North Bengkulu, Indonesia",
      img: "poster2",
    },
  ],
  papers: [
    {
      title:
        "The Utilization of Seismic Geomorphology in Identifying the Architecture and Evolution of Fluvio-Deltaic Environmental Systems in the F3 North Sea Field, Netherlands",
      venue: "Proceedings, Indonesian Petroleum Association 48th Annual Convention & Exhibition",
      text: "Seismic geomorphology helps analyze deltaic depositional environments and subsurface structures. This study used 3D seismic data, stratigraphy, spectral decomposition, and attribute analysis in the F3 field (North Sea, Netherlands) to identify channel deposits, deltaic patterns, and faults, supporting hydrocarbon reservoir evaluation and shallow gas potential mapping.",
      href: LINKS.ipaPaper,
      img: "paper1",
    },
    {
      title: "A Novel Approach in Estimating Coal Resources Using Machine Learning Algorithm",
      venue: "Proceeding of Joint Convention Pangkalpinang 2023",
      text: "Accurate coal seam thickness prediction is crucial for coal exploration. This study compares Artificial Neural Networks (ANN) with geostatistical methods like Ordinary Kriging and IDW in East Kalimantan. ANN showed better performance, with lower RMSE and higher R², proving its accuracy in modeling coal thickness compared to conventional methods.",
      href: LINKS.coalPaper,
      img: "paper2",
    },
    {
      title: "Unlocking the Hidden Gold Potential: A Machine Learning Approach for Brownfield Exploration",
      venue: "MGEI Annual Convention 2023",
      text: "Inactive gold exploration sites in Kabupaten Luwu, Sulawesi may still hold untapped resources. This study built a mineral prospectivity workflow for mesothermal gold that combines hyperspectral remote sensing, DPCA and a Back-Propagation Neural Network (BPNN), backed by geological analysis. DPCA and BPNN targets covered only 1.5% and 2% of the study area while capturing 80-90% of the mineralizing processes, showing these brownfield sites remain prospective.",
      href: LINKS.goldPaper,
    },
  ],
};

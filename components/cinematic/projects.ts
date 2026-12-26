export type ProjectData = {
  id: string;
  number: string;
  title: string;
  displayTitle: string;
  subtitle?: string;
  repoName: string;
  category: string;
  shortDesc: string;
  longDesc: string;
  problem?: string;
  implementation?: string;
  outcome?: string;
  tech: string[];
  features: string[];
  githubUrl: string;
  achievement?: string;
  visualKind: "modelflow" | "engagement" | "ecodrive" | "machining" | "radiology" | "atlas" | "conditioning" | "bloodbank" | "profile";
  accent: string;
  coordinate: string;
  tagline: string;
  featured?: boolean;
};

export const PROJECTS: ProjectData[] = [
  {
    id: "ModelFlow-AI-Model-Generation-Platform-Tech-Stack",
    number: "01",
    title: "ModelFlow-AI-Model-Generation-Platform-Tech-Stack",
    displayTitle: "ModelFlow",
    subtitle: "AI Model Generation & Training Platform",
    repoName: "ModelFlow-AI-Model-Generation-Platform-Tech-Stack",
    category: "AI / MACHINE LEARNING",
    shortDesc: "A no-code/low-code AI platform that converts natural-language prompts into machine-learning workflows.",
    longDesc: "ModelFlow aims to democratize AI by removing the barrier of entry for complex coding. This repository outlines the technical stack and architecture for generating machine-learning models using natural-language concepts.",
    problem: "Building, training, and tracking machine-learning workflows across image, text, and tabular data typically requires writing substantial boilerplate code.",
    implementation: "Python and Flask backend workflows integrating TensorFlow, PyTorch, Hugging Face, and OpenCV for computer vision, NLP, and transfer learning.",
    outcome: "Supports natural-language model conceptualization, real-time training-progress tracking architecture, and model export workflows.",
    tech: ["Python", "Flask", "TensorFlow", "PyTorch", "Hugging Face", "OpenCV"],
    features: [
      "Natural-language AI model conceptualization",
      "Real-time training-progress tracking architecture",
      "Image, text, and tabular data workflow support",
      "Computer vision, NLP, and transfer learning pipelines",
    ],
    githubUrl: "https://github.com/nichol8s/ModelFlow-AI-Model-Generation-Platform-Tech-Stack",
    visualKind: "modelflow",
    accent: "#F5E642",
    coordinate: "01 / GENERATIVE PIPELINE",
    tagline: "From natural language to ML workflow.",
    featured: true,
  },
  {
    id: "E-Learning-Engagement-Detection-System",
    number: "02",
    title: "E-Learning-Engagement-Detection-System",
    displayTitle: "E-Learning Engagement Detection System",
    subtitle: "Multimodal Learner Engagement AI",
    repoName: "E-Learning-Engagement-Detection-System",
    category: "AI / COMPUTER VISION",
    achievement: "Best Mini Project Award",
    shortDesc: "A multimodal AI system for evaluating learner engagement across digital environments.",
    longDesc: "An AI-based multimodal system designed for evaluating learner engagement in digital environments. It processes facial expressions, eye movement, mouse behavior, and audio signals to assess user focus and interaction.",
    problem: "Digital classrooms lack the subtle non-verbal feedback cues educators rely on to understand when learners lose focus.",
    implementation: "Combines machine-learning and deep-learning components for behavioral signal analysis with Flask and MongoDB for application-level processing and data management.",
    outcome: "Recognized with the Best Mini Project Award for practical multimodal signal fusion and evaluation heuristics.",
    tech: ["Python", "TensorFlow", "Machine Learning", "Computer Vision", "MongoDB", "Flask"],
    features: [
      "Multimodal signal processing across vision, behavior, and audio",
      "Facial expression, eye movement, and mouse behavior analysis",
      "Behavioral analysis heuristics and real-time evaluation metrics",
    ],
    githubUrl: "https://github.com/nichol8s/E-Learning-Engagement-Detection-System",
    visualKind: "engagement",
    accent: "#FFF45C",
    coordinate: "02 / MULTIMODAL SIGNAL",
    tagline: "Perception, made computational.",
    featured: true,
  },
  {
    id: "ECODRIVE",
    number: "03",
    title: "ECODRIVE",
    displayTitle: "EcoDrive",
    subtitle: "Sustainable Driving & Emission Tracker",
    repoName: "ECODRIVE",
    category: "SUSTAINABILITY / MATLAB",
    achievement: "Runner-Up — Srishti 2025 National Level Technical Project Exhibition & Competition",
    shortDesc: "A sustainable driving application that tracks driving behavior and estimates fuel and CO₂ impact.",
    longDesc: "EcoDrive is designed to minimize environmental impact by optimizing driving habits. It tracks trips and provides data-driven feedback on efficiency, fuel usage, and emissions.",
    problem: "Everyday drivers rarely receive actionable feedback on how trip patterns affect fuel consumption and carbon emissions.",
    implementation: "Built with MATLAB and GPS tracking to monitor trip distance, apply driving efficiency heuristics, and estimate fuel and CO₂ impact.",
    outcome: "Awarded Runner-Up at Srishti 2025 National Level Technical Project Exhibition & Competition (SAINTGITS College of Engineering, Feb 2025).",
    tech: ["MATLAB", "GPS Tracking"],
    features: [
      "Tracks trip distance via GPS telemetry",
      "Estimates fuel consumption & CO₂ emissions",
      "Data-driven driving efficiency heuristics",
    ],
    githubUrl: "https://github.com/nichol8s/ECODRIVE",
    visualKind: "ecodrive",
    accent: "#FFB52E",
    coordinate: "03 / EFFICIENT MOTION",
    tagline: "Small shifts. Measurable impact.",
    featured: true,
  },
  {
    id: "machining-fault-detection",
    number: "04",
    title: "AI-Powered Fault Detection for Machining Processes",
    displayTitle: "Machining Fault Detection",
    subtitle: "Real-Time Industrial Monitoring System",
    repoName: "",
    category: "ML / COMPUTER VISION",
    shortDesc: "A real-time monitoring system for cutting, drilling, and milling using vibration, temperature, and camera data.",
    longDesc: "Developed a real-time monitoring system for machining operations including cutting, drilling, and milling by combining vibration, temperature, and camera data with machine-learning models.",
    problem: "Unexpected tool wear, overheating, and abnormal vibration during machining operations cause defects and costly downtime.",
    implementation: "Applied machine-learning and computer vision models across multi-sensor streams (vibration, temperature, camera) to flag anomalies early.",
    outcome: "Designed to identify early warning signs of tool wear, overheating, and abnormal vibration for industrial fault detection.",
    tech: ["Machine Learning", "Computer Vision"],
    features: [
      "Real-time monitoring for cutting, drilling, and milling",
      "Multi-sensor fusion across vibration, temperature, and camera data",
      "Early anomaly detection for tool wear and overheating",
    ],
    githubUrl: "",
    visualKind: "machining",
    accent: "#B88A24",
    coordinate: "04 / INDUSTRIAL TELEMETRY",
    tagline: "Seeing failure before it stops the line.",
  },
  {
    id: "radiology",
    number: "05",
    title: "Radiology Report Generation",
    displayTitle: "Radiology Report Generation",
    repoName: "Radiology-Kaggle-Project",
    category: "AI / HEALTHCARE",
    shortDesc: "An AI-generated radiology report pipeline.",
    longDesc: "Exploring AI-powered report generation for radiology through an automated reporting pipeline.",
    tech: [],
    features: [],
    githubUrl: "https://github.com/nichol8s/Radiology-Kaggle-Project",
    visualKind: "radiology",
    accent: "#F5E642",
    coordinate: "05 / HEALTHCARE AI",
    tagline: "Automated reporting exploration.",
  },
  {
    id: "Atlas-Financial-Intelligence",
    number: "06",
    title: "Atlas-Financial-Intelligence",
    displayTitle: "Atlas Financial Intelligence",
    repoName: "Atlas-Financial-Intelligence",
    category: "AI / FINANCE",
    shortDesc: "AI-powered financial intelligence platform for market analysis, document RAG, and conversational assistance.",
    longDesc: "Atlas is an AI-powered financial intelligence platform for market analysis, personal finance, document RAG, alerts, and conversational assistance.",
    tech: ["Python", "JavaScript", "HTML", "CSS"],
    features: [
      "Market analysis",
      "Document RAG",
      "Conversational assistance",
    ],
    githubUrl: "https://github.com/nichol8s/Atlas-Financial-Intelligence",
    visualKind: "atlas",
    accent: "#FFB52E",
    coordinate: "06 / DOCUMENT RAG",
    tagline: "Retrieval-augmented market insight.",
  },
  {
    id: "Conditioning-System",
    number: "07",
    title: "Conditioning-System",
    displayTitle: "Conditioning System",
    repoName: "Conditioning-System",
    category: "SYSTEMS / WEB",
    shortDesc: "A functional interface and backend architecture for environmental conditioning.",
    longDesc: "A technical repository focused on the software architecture for managing and monitoring a conditioning system, implementing robust interfaces and data flows.",
    tech: ["React", "Next.js", "Node.js"],
    features: [
      "System monitoring interface",
      "State management",
      "Responsive web architecture",
    ],
    githubUrl: "https://github.com/nichol8s/Conditioning-System",
    visualKind: "conditioning",
    accent: "#B88A24",
    coordinate: "07 / WEB SYSTEMS",
    tagline: "Structured monitoring interfaces.",
  },
  {
    id: "Blood-Bank",
    number: "08",
    title: "Blood-Bank",
    displayTitle: "Blood Bank",
    repoName: "Blood-Bank",
    category: "DATABASE / WEB",
    shortDesc: "A web application for managing blood donations and inventory.",
    longDesc: "A comprehensive database and web interface solution for tracking blood donations, managing donor information, and maintaining secure inventory records.",
    tech: ["SQL", "Web Technologies", "Database Management"],
    features: [
      "Donor registration system",
      "Inventory tracking",
      "Secure data management",
    ],
    githubUrl: "https://github.com/nichol8s/Blood-Bank",
    visualKind: "bloodbank",
    accent: "#F5E642",
    coordinate: "08 / RELATIONAL DATA",
    tagline: "Structured donor & inventory records.",
  },
  {
    id: "nichol8s",
    number: "09",
    title: "nichol8s",
    displayTitle: "Developer profile",
    repoName: "nichol8s",
    category: "PROFILE / ARCHITECTURE",
    shortDesc: "The personal branding and profile architecture repository.",
    longDesc: "The central repository acting as the GitHub profile README, orchestrating the public-facing developer persona, statistics, and organizational structure.",
    tech: ["Markdown", "GitHub Actions"],
    features: [
      "Profile architecture",
      "Dynamic statistics",
    ],
    githubUrl: "https://github.com/nichol8s/nichol8s",
    visualKind: "profile",
    accent: "#FFF45C",
    coordinate: "09 / IDENTITY",
    tagline: "Public engineering index.",
  },
];

export type EducationItem = {
  id: string;
  phase: string;
  period: string;
  title: string;
  subtitle: string;
  institution: string;
  location: string;
  status: "completed" | "current";
  highlights: string[];
  detail: string;
  subMilestone?: {
    period: string;
    role: string;
    org: string;
    detail: string;
  };
};

export const EDUCATION: EducationItem[] = [
  {
    id: "school",
    phase: "01 / Foundation",
    period: "2020 — 2022",
    title: "Higher Secondary Education",
    subtitle: "Science Stream",
    institution: "Kendriya Vidyalaya Puranattukara",
    location: "Kerala, India",
    status: "completed",
    highlights: ["Physics", "Chemistry", "Mathematics", "Biology"],
    detail: "Built a strong analytical and mathematical grounding across core sciences before specializing in artificial intelligence and data science.",
  },
  {
    id: "btech",
    phase: "02 / Degree",
    period: "Oct 2022 — May 2026",
    title: "Bachelor of Technology",
    subtitle: "Artificial Intelligence & Data Science",
    institution: "Viswajyothi College of Engineering and Technology",
    location: "Kerala, India",
    status: "completed",
    highlights: ["Machine Learning", "Computer Vision", "NLP", "Data Structures", "Databases"],
    detail: "Hands-on engineering degree focused on Python-based AI/ML systems, deep learning workflows, multimodal signal processing, and full-stack software architecture.",
    subMilestone: {
      period: "Jul 2023 — Aug 2023",
      role: "Python Development Intern",
      org: "Ociuz Infotech, Thrissur, Kerala",
      detail: "Completed hands-on Python training covering variables, loops, functions, file handling, and scripting fundamentals; built CLI applications including a calculator and to-do app.",
    },
  },
  {
    id: "current",
    phase: "03 / Current Focus",
    period: "Present",
    title: "Data Analytics Professional",
    subtitle: "with Generative AI Integration",
    institution: "Ducat",
    location: "Delhi, India",
    status: "current",
    highlights: ["Data Analytics", "Generative AI", "AI-assisted data workflows"],
    detail: "Deepening applied analytics workflows by combining structured data exploration with modern generative AI tooling and retrieval-augmented techniques.",
  },
];

export const CERTIFICATIONS = [
  { title: "The Joy of Computing Using Python", issuer: "NPTEL, IIT Madras" },
  { title: "Introduction to Data Science", issuer: "Infosys" },
  { title: "Introduction to OpenAI GPT Models", issuer: "Infosys" },
  { title: "Probability and Statistics Using Python", issuer: "Infosys" },
];

export const EXPERTISE = [
  {
    title: "Artificial intelligence",
    description: "Teaching machines to see, learn, and make sense of complexity.",
    tools: "Machine learning · Deep learning · Computer vision · CNN · LSTM · LLMs",
    code: "Learning / perception",
    accent: "#F5E642",
    nodes: ["TensorFlow", "PyTorch", "Scikit-learn", "OpenCV", "Keras", "Hugging Face"],
  },
  {
    title: "Data science",
    description: "Finding the signal in the noise. Turning raw data into useful understanding.",
    tools: "Python · SQL · Pandas · NumPy · Analysis & visualization",
    code: "Patterns / understanding",
    accent: "#FFB52E",
    nodes: ["Python", "SQL", "Pandas", "NumPy", "MySQL", "Jupyter"],
  },
  {
    title: "Software engineering",
    description: "Connecting intelligent ideas to thoughtful, reliable software people can use.",
    tools: "React · Next.js · Flask · Django · APIs · Git · MongoDB",
    code: "Systems / experience",
    accent: "#B88A24",
    nodes: ["React", "Next.js", "Flask", "Django", "MongoDB", "Git & GitHub"],
  },
  {
    title: "Generative AI",
    description: "Exploring what comes next through language models and agentic workflows.",
    tools: "Agentic workflows · Prompting · Local LLMs · Document RAG",
    code: "Language / possibility",
    accent: "#FFF45C",
    nodes: ["LLMs", "RAG", "Prompting", "Hugging Face", "GPT Models", "Workflows"],
  },
];

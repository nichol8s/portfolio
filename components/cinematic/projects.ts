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
  visualKind: "modelflow" | "jarvis" | "engagement" | "ecodrive" | "radiology" | "machining" | "atlas" | "bloodbank" | "profile";
  accent: string;
  coordinate: string;
  tagline: string;
  featured?: boolean;
  outcomeShort?: string;
  architectureFlow?: { step: string; detail: string }[];
  challenges?: { challenge: string; solution: string }[];
  roadmap?: string[];
  statusNote?: string;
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
    id: "JARVIS",
    number: "02",
    title: "JARVIS",
    displayTitle: "JARVIS",
    subtitle: "Intelligent Desktop AI Assistant",
    repoName: "JARVIS",
    category: "LOCAL AI / DESKTOP AGENT",
    shortDesc: "A locally powered intelligent desktop assistant designed to combine conversational AI, desktop automation, voice interaction, contextual assistance and productivity workflows within a unified interface.",
    longDesc: "JARVIS is a local-first Windows 11 desktop AI companion built with Python 3.12, PySide6 / Qt Quick (QQuickView), Ollama local inference, faster-whisper and Vosk speech recognition, Playwright browser automation, and schema-validated Windows UI Automation. Active development continues on the feature/gemini-development branch.",
    problem: "Cloud AI assistants leave private workspace context off-device, steal keyboard focus, and lack safe, structured control over local files, desktop apps, and developer workflows.",
    implementation: "Combines a non-activating Obsidian Aurora Glass QML overlay with a deterministic-first Python router, RAM-aware Ollama model routing (qwen3:4b / qwen3.5:9b), CPU INT8 faster-whisper + Vosk wake word, schema-validated tool execution, filtered SQLite memory, and a bearer-token-authenticated 127.0.0.1 VS Code bridge.",
    outcome: "Delivers private, local-first voice and text assistance, opt-in Global Desktop Copilot (Ctrl+Alt+K) with writing/coding help, verified document artifact generation (PDF, DOCX, XLSX, PPTX, CSV, MD, TXT), and strict permission gates with confirmation prompts.",
    tech: ["Python 3.12", "PySide6 / QML", "Ollama", "faster-whisper", "Vosk", "Playwright", "SQLite", "Windows UIA"],
    features: [
      "Local LLM inference via Ollama loopback with serialized lease and RAM-aware model routing (Auto, Fast, Balanced, Deep, Offline)",
      "Offline voice recognition (faster-whisper CPU INT8 + Vosk wake word) and interruptible Windows SAPI TTS",
      "Non-activating floating Aurora Glass companion overlay (Edges.qml, Capsule.qml, Orb.qml, CopilotMenu.qml) with dedicated HitZone",
      "Opt-in Global Desktop Copilot (Ctrl+Alt+K) for writing fixes and coding assistance, with password-manager & InPrivate exclusion",
      "Schema-validated tool registry with shell blocklists, protected filesystem guards, and confirmation prompts",
      "Dedicated Playwright browser automation thread (isolated from personal profiles) and Windows UIA / Shell COM file control",
      "On-request screen context inspection (selected text → UIA → optional local vision) with expiring in-memory screenshots",
      "Verified artifact export for PDF, DOCX, XLSX, PPTX, CSV, MD, and TXT plus filtered local SQLite memory",
      "Authenticated loopback HTTP bridge (127.0.0.1) connecting the companion VS Code extension",
    ],
    architectureFlow: [
      { step: "Input", detail: "Voice (Ctrl+Space), text (Ctrl+Alt+Space), Copilot (Ctrl+Alt+K), or VS Code bridge" },
      { step: "Intent & Router", detail: "Deterministic Python router resolves common app, file, system & math commands first" },
      { step: "Model Routing", detail: "RAM-aware selector picks qwen3:4b, qwen3.5:9b, or local vision over Ollama loopback" },
      { step: "Local Inference", detail: "Serialized Ollama lease streams structured replies with privacy-first local execution" },
      { step: "Tool Execution", detail: "Allowlisted JSON schemas & confirmations drive UIA, Playwright, filesystem & artifacts" },
      { step: "Response & Voice", detail: "Expandable dark-glass Markdown panel, code copy, export & ticketed offline TTS" },
    ],
    challenges: [
      {
        challenge: "Ambient overlays stealing focus from active apps",
        solution: "Layered WS_EX_TRANSPARENT + WS_EX_NOACTIVATE QML windows with a tiny non-activating HitZone exclusively over compact action pills.",
      },
      {
        challenge: "Running local LLMs and speech recognition within 4 GB VRAM",
        solution: "Kept faster-whisper on CPU INT8, prioritized deterministic handlers before waking any LLM, and enforced RAM headroom checks via psutil.",
      },
      {
        challenge: "Preventing unsafe or arbitrary LLM-driven commands",
        solution: "Replaced free-form execution with a typed tool registry, shell blocklist, protected OS path guards, and explicit confirmation prompts.",
      },
      {
        challenge: "Long response clipping and speech interruption locks",
        solution: "Removed mask clipping in favor of an expandable dark-glass RichText Markdown surface with ticketed TTS cancellation.",
      },
    ],
    roadmap: [
      "VS Code inline ghost-text completion provider via EditorBridge",
      "Native human evaluation and custom glossaries for Hindi & Malayalam translations",
      "Live microphone endpointing calibration and credentialed streaming TTS verification",
      "OAuth email & calendar integrations preserving confirmation gates",
      "Supervised coding agent workflows with diff previews and test verification",
    ],
    statusNote: "Verified against nichol8s/JARVIS (feature/gemini-development branch). Planned roadmap items are separated below.",
    githubUrl: "https://github.com/nichol8s/JARVIS",
    visualKind: "jarvis",
    accent: "#FFF45C",
    coordinate: "02 / DESKTOP AI REACTOR",
    tagline: "Local-first intelligence, voice & safe automation.",
    featured: true,
  },
  {
    id: "E-Learning-Engagement-Detection-System",
    number: "03",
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
    accent: "#FFB52E",
    coordinate: "03 / MULTIMODAL SIGNAL",
    tagline: "Perception, made computational.",
    featured: true,
  },
  {
    id: "ECODRIVE",
    number: "04",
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
    accent: "#B88A24",
    coordinate: "04 / EFFICIENT MOTION",
    tagline: "Small shifts. Measurable impact.",
    featured: true,
  },
  {
    id: "radiology",
    number: "05",
    title: "Radiology Report Generation",
    displayTitle: "Radiology Report Generation",
    repoName: "Radiology-Kaggle-Project",
    category: "AI / HEALTHCARE",
    shortDesc: "An automated RAG + LLM pipeline for template-constrained radiology report generation.",
    longDesc: "Kaggle research notebook implementing a retrieval-augmented radiology reporting pipeline using TF-IDF cosine similarity retrieval over historical FINDINGS and IMPRESSION templates, OpenRouter LLM generation with fallback models, and a rule-based fallback for output validation.",
    outcome: "Reported evaluation result: mean RES 0.3547, approximately 42% improvement over the baseline. Automated research evaluation only — not clinically validated or intended for clinical use.",
    outcomeShort: "Mean RES 0.3547 · ~42% vs baseline",
    tech: ["Python", "RAG / TF-IDF", "LLM Pipeline", "Jupyter"],
    features: [
      "Template-constrained FINDINGS and IMPRESSION parsing and validation",
      "TF-IDF cosine similarity retrieval over historical training cases",
      "OpenRouter LLM generation with fallback model array and rule-based fallback",
    ],
    githubUrl: "https://github.com/nichol8s/Radiology-Kaggle-Project",
    visualKind: "radiology",
    accent: "#F5E642",
    coordinate: "05 / HEALTHCARE AI",
    tagline: "Automated reporting exploration.",
  },
  {
    id: "machining-fault-detection",
    number: "06",
    title: "AI-Powered Fault Detection for Machining Processes",
    displayTitle: "Machining Fault Detection",
    subtitle: "Real-Time Industrial Monitoring System",
    repoName: "Conditioning-System",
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
    githubUrl: "https://github.com/nichol8s/Conditioning-System",
    visualKind: "machining",
    accent: "#B88A24",
    coordinate: "06 / INDUSTRIAL TELEMETRY",
    tagline: "Seeing failure before it stops the line.",
  },
  {
    id: "Atlas-Financial-Intelligence",
    number: "07",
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
    coordinate: "07 / DOCUMENT RAG",
    tagline: "Retrieval-augmented market insight.",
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

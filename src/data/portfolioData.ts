export type ProjectCategory = 'Generative AI' | 'Computer Vision' | 'Machine Learning';

export interface WalkthroughStep {
  title: string;
  duration: string;
  summary: string;
  detail: string;
}

export interface PipelineStage {
  step: string;
  title: string;
  subtitle: string;
  highlight?: 'violet' | 'cyan';
}

export interface ProjectItem {
  id: string;
  indexLabel?: string;
  title: string;
  shortTitle: string;
  category: ProjectCategory;
  featured: boolean;
  headlineMetric: string;
  summary: string;
  highlights: string[];
  tech: string[];
  githubRepo: string;
  image?: string;
  imageAlt?: string;
  pipelineStages?: PipelineStage[];
  pipelineFooter?: string;
  metrics: Array<{ label: string; value: string }>;
  walkthrough: WalkthroughStep[];
}

export interface SkillCardGroup {
  name: string;
  items: string[];
}

export interface CertificationEntry {
  title: string;
  provider: string;
  year: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  outcome: string;
  isDraft: boolean;
}

import medicalCnnImg from '../assets/images/medical_cnn_imaging_1798127317218.jpg';
import fraudAnalyticsImg from '../assets/images/ml_fraud_analytics_1798127317769.jpg';
import loanApprovalImg from '../assets/images/loan_approval_ml_1798135505154.jpg';
import employeeAttritionImg from '../assets/images/employee_attrition_tree_1798135505752.jpg';
import spamEmailImg from '../assets/images/spam_email_nlp_1798135506551.jpg';
import housePriceImg from '../assets/images/house_price_regression_1798135506294.jpg';
import movieRecommenderImg from '../assets/images/movie_recommender_knn_1798135506881.jpg';
import economicKnnImg from '../assets/images/economic_knn_analysis_1798135507629.jpg';

const withBase = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const RESUME_PDF_PATH = withBase('assets/aistudio/KAVI_Gen_AI_resume_392e0a9b.pdf');
export const HONEY_HUD_IMAGE = withBase('assets/aistudio/H.O.N.E.Y._Cyberpunk_AI_Dashboard_ef6c4660.png');
export const DRIVERGUARD_HUD_IMAGE = withBase('assets/aistudio/de181bfa-06a0-4dce-afc5-f4439000ce6e_d60c77d8.png');

export const PROFILE = {
  name: 'Kaviarasan P',
  role: 'Generative AI Engineer',
  location: 'Pondicherry, India',
  altLocation: 'Chennai, India',
  email: 'kaviarasan021104@gmail.com',
  phone: '+91-6379414284',
  githubUsername: 'kaviarasan-genai',
  githubUrl: 'https://github.com/kaviarasan-genai',
  linkedinUrl: 'https://www.linkedin.com/in/kavi0211',
  availability: 'Immediate Joiner · Open to Full-Time & Internship Roles',
  headline: 'Building modular AI assistants, computer vision safety systems, and production ML pipelines.',
  bio: 'B.Tech Information Technology graduate (2022–2026) specializing in Python, Generative AI, Deep Learning, and Computer Vision. Focused on turning speech, vision, and tabular models into reliable, modular software.',
  targetRoles: [
    'Generative AI',
    'Large Language Models (LLMs)',
    'RAG Pipelines',
    'Prompt Engineering & AI Agents',
    'Computer Vision',
    'Deep Learning',
    'Machine Learning Engineer',
  ],
  languages: ['English', 'Tamil'],
  interests: [
    'Generative AI',
    'LLMs',
    'RAG Pipelines',
    'Prompt Engineering',
    'AI Agents',
    'Computer Vision',
    'Machine Learning',
  ],
};

export const CERTIFICATIONS: CertificationEntry[] = [
  {
    title: 'Generative AI, Machine Learning & Deep Learning',
    provider: 'Techpanda',
    year: '2026',
  },
  {
    title: 'Python Programming',
    provider: 'Techpanda',
    year: '2026',
  },
  {
    title: 'Python Course for Beginners',
    provider: 'SCALER',
    year: 'Certified',
  },
];

export const EDUCATION = [
  {
    period: '2022 – 2026',
    degree: 'B.Tech — Information Technology',
    institution: 'RAAK College of Engineering and Technology · Pondicherry, India',
  },
  {
    period: 'HSC · 71%',
    degree: 'Higher Secondary Certificate',
    institution: 'Bonne Nehru Higher Secondary School',
  },
  {
    period: 'SSLC · 80%',
    degree: 'Secondary School Leaving Certificate',
    institution: 'Santa Clara Convent School',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'honey-assistant',
    indexLabel: '01',
    title: 'H.O.N.E.Y. — Personal AI Voice Assistant',
    shortTitle: 'H.O.N.E.Y. Voice Assistant',
    category: 'Generative AI',
    featured: true,
    headlineMetric: '80% faster task completion',
    summary:
      'Modular, voice-enabled desktop AI assistant that accepts spoken commands, interprets user intent, generates intelligent LLM responses, and executes permission-checked desktop workflows.',
    highlights: [
      'End-to-end conversational pipeline integrating speech recognition, wake-word detection, text-to-speech, LLM response generation, and command execution.',
      'Independent Python modules for voice processing, AI reasoning, command interpretation, permission control, and desktop automation.',
      'Explicit permission-management layer gating sensitive actions across local workflows, achieving an 80% improvement in task completion time.',
    ],
    tech: ['Python', 'Generative AI', 'Speech Recognition', 'Desktop Automation', 'Wake-Word Detection', 'LLM APIs'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: HONEY_HUD_IMAGE,
    imageAlt: 'H.O.N.E.Y. cyberpunk voice assistant HUD dashboard with voice waveform, system telemetry, and quick app launcher',
    pipelineStages: [
      { step: '01. INPUT', title: 'Wake-Word & STT', subtitle: 'Speech capture' },
      { step: '02. REASONING', title: 'LLM Intent Parser', subtitle: 'Task & TTS reply' },
      { step: '03. GUARDRAIL', title: 'Permission Layer', subtitle: 'Sensitive action check', highlight: 'violet' },
      { step: '04. EXECUTE', title: 'Desktop Modules', subtitle: 'Files, Apps, Tasks' },
    ],
    pipelineFooter: 'Future-ready hooks: RAG Retrieval · Contextual Memory · Multi-step Tool Calling',
    metrics: [
      { label: 'Task speed gain', value: '80%' },
      { label: 'Pipeline layers', value: '4 core' },
      { label: 'Safety gate', value: 'Permissioned' },
      { label: 'Roadmap', value: 'RAG + Tools' },
    ],
    walkthrough: [
      {
        title: 'Wake-Word & STT',
        duration: '01 · INPUT',
        summary: 'Continuous low-overhead listener captures spoken requests after the wake phrase.',
        detail: 'Decoupling wake-word sensing from LLM reasoning avoids redundant API calls and keeps local resource usage low.',
      },
      {
        title: 'LLM Intent Parser',
        duration: '02 · REASONING',
        summary: 'Classifies natural speech into conversational queries or structured desktop commands.',
        detail: 'Prompt routing separates read-only answers from state-changing automations before passing downstream.',
      },
      {
        title: 'Permission Layer',
        duration: '03 · GUARDRAIL',
        summary: 'Validates command safety rules and allowlists before touching local system actions.',
        detail: 'Any sensitive operation triggers explicit confirmation rather than executing blindly.',
      },
      {
        title: 'Desktop Modules & TTS',
        duration: '04 · EXECUTE',
        summary: 'Runs permitted workflows and replies naturally via text-to-speech.',
        detail: 'Extensible Python adapters are structured for RAG retrieval, contextual memory, and multi-step tool calling.',
      },
    ],
  },
  {
    id: 'driver-drowsiness',
    indexLabel: '02',
    title: 'Driver Drowsiness Detection System',
    shortTitle: 'Driver Drowsiness CV',
    category: 'Computer Vision',
    featured: true,
    headlineMetric: '98.07% detection accuracy',
    summary:
      'Real-time driver-safety computer vision system detecting eye closure and yawning from live video frames, using consecutive-frame risk scoring to suppress false alarms and trigger automated safety alerts.',
    highlights: [
      'Trained a TensorFlow/Keras CNN classifier to evaluate eye state (open vs. closed) and detect yawning events at 98.07% accuracy.',
      'Processed live 12 FPS camera streams with OpenCV and prepared augmented training datasets via ImageDataGenerator.',
      'Implemented consecutive-frame risk accumulation to filter transient blinks and fire audio warnings and a parking-trigger safety workflow.',
    ],
    tech: ['Python', 'Deep Learning', 'Computer Vision', 'CNN', 'TensorFlow', 'Keras', 'OpenCV'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: DRIVERGUARD_HUD_IMAGE,
    imageAlt: 'DriverGuard AI real-time driver drowsiness monitoring UI showing live video feed, CNN pipeline, and attention level gauge',
    pipelineStages: [
      { step: '01. CAPTURE', title: 'OpenCV Stream', subtitle: 'ROI crop & norm' },
      { step: '02. CLASSIFY', title: 'Keras CNN Model', subtitle: 'Eye state & yawn' },
      { step: '03. MONITOR', title: 'Frame Risk Buffer', subtitle: 'Suppresses blinks', highlight: 'cyan' },
      { step: '04. SAFETY', title: 'Alert & Park Trigger', subtitle: 'Audio + response' },
    ],
    pipelineFooter: 'Augmentation: ImageDataGenerator · Inference: Real-time TensorFlow/Keras CNN (12 FPS)',
    metrics: [
      { label: 'Detection accuracy', value: '98.07%' },
      { label: 'Frame throughput', value: '12 FPS' },
      { label: 'Alert logic', value: 'Multi-frame' },
      { label: 'Core stack', value: 'TF · OpenCV' },
    ],
    walkthrough: [
      {
        title: 'OpenCV Stream',
        duration: '01 · CAPTURE',
        summary: 'Captures 12 FPS camera frames and extracts normalized eye and mouth ROIs.',
        detail: 'Consistent resizing and contrast handling sustain real-time throughput on standard hardware.',
      },
      {
        title: 'Keras CNN Model',
        duration: '02 · CLASSIFY',
        summary: 'Classifies open/closed eyes and yawning with 98.07% test accuracy.',
        detail: 'Trained with ImageDataGenerator augmentation to handle lighting shifts and head angle variance.',
      },
      {
        title: 'Frame Risk Buffer',
        duration: '03 · MONITOR',
        summary: 'Tracks consecutive fatigue frames so normal blinks never trigger false alerts.',
        detail: 'Configurable consecutive-frame thresholds distinguish genuine drowsiness from quick blinks.',
      },
      {
        title: 'Alert & Park Trigger',
        duration: '04 · SAFETY',
        summary: 'Fires configurable audio warnings and models a parking-trigger escalation path.',
        detail: 'Demonstrates safe automotive intervention when sustained fatigue persists.',
      },
    ],
  },
  {
    id: 'lung-cancer-cnn',
    title: 'Lung Cancer Image Classification',
    shortTitle: 'Lung Cancer CNN',
    category: 'Computer Vision',
    featured: false,
    headlineMetric: '89% accuracy · 40,000 images',
    summary: 'Deep convolutional neural network built with TensorFlow/Keras and trained across 40,000 medical images to classify lung scan patterns.',
    highlights: [
      'Trained and evaluated on a large dataset of 40,000 medical images.',
      'Achieved 89% classification accuracy using CNN feature extraction.',
    ],
    tech: ['Python', 'TensorFlow', 'Keras', 'CNN', 'ImageDataGenerator'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: medicalCnnImg,
    imageAlt: 'Isometric 3D visualization of translucent glass neural network layers',
    metrics: [
      { label: 'Accuracy', value: '89%' },
      { label: 'Dataset size', value: '40,000 imgs' },
      { label: 'Architecture', value: 'CNN' },
    ],
    walkthrough: [
      { title: 'Medical Image Preprocessing', duration: 'Step 1', summary: 'Rescaled scans and normalized pixel tensors.', detail: 'Consistent augmentation balanced lighting and orientation variation across 40k scans.' },
      { title: 'CNN Training & Evaluation', duration: 'Step 2', summary: 'Optimized convolution blocks and validation splits.', detail: 'Reached 89% test accuracy with clear precision/recall monitoring.' },
    ],
  },
  {
    id: 'credit-card-fraud',
    title: 'Credit Card Fraud Detection',
    shortTitle: 'Fraud Detection RF',
    category: 'Machine Learning',
    featured: false,
    headlineMetric: '87% F1-score · imbalanced data',
    summary: 'Random Forest classification workflow engineered with preprocessing, class-imbalance handling, and precision/recall/F1 evaluation.',
    highlights: [
      'Balanced extreme class skew typical of financial transaction datasets.',
      'Reported 85% precision, 80% recall, and 87% F1-score on held-out evaluations.',
    ],
    tech: ['Python', 'Scikit-learn', 'Random Forest', 'Pandas', 'EDA'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: fraudAnalyticsImg,
    imageAlt: 'Isometric render of crystalline data prisms on a dark matte grid',
    metrics: [
      { label: 'Precision', value: '85%' },
      { label: 'Recall', value: '80%' },
      { label: 'F1-score', value: '87%' },
    ],
    walkthrough: [
      { title: 'Class-Imbalance Mitigation', duration: 'Step 1', summary: 'Handled rare fraud cases before model fitting.', detail: 'Evaluated beyond raw accuracy using precision, recall, and F1-score.' },
      { title: 'Random Forest Tuning', duration: 'Step 2', summary: 'Tuned tree depth and estimators for clean separation.', detail: 'Achieved 85% precision, 80% recall, and 87% F1-score.' },
    ],
  },
  {
    id: 'loan-approval',
    title: 'Loan Approval Prediction',
    shortTitle: 'Loan Approval Model',
    category: 'Machine Learning',
    featured: false,
    headlineMetric: '94% accuracy',
    summary: 'Logistic Regression workflow delivering interpretable approval probability estimates for structured lending applications.',
    highlights: [
      'Clean feature preprocessing and missing-value imputation.',
      'Achieved 94% classification accuracy.',
    ],
    tech: ['Python', 'Scikit-learn', 'Logistic Regression', 'Pandas'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: loanApprovalImg,
    imageAlt: 'Isometric 3D translucent sigmoid ribbon separating violet and cyan nodes over a dark obsidian pedestal',
    metrics: [
      { label: 'Accuracy', value: '94%' },
      { label: 'Algorithm', value: 'Logistic Reg.' },
    ],
    walkthrough: [
      { title: 'Feature Encoding & Scaling', duration: 'Step 1', summary: 'Prepared categorical and numeric borrower signals.', detail: 'Ensured stable convergence and interpretable coefficients.' },
      { title: 'Threshold Calibration', duration: 'Step 2', summary: 'Verified decision boundary against test splits.', detail: 'Reached 94% accuracy on approval classification.' },
    ],
  },
  {
    id: 'employee-attrition',
    title: 'Employee Attrition Prediction',
    shortTitle: 'Attrition Decision Tree',
    category: 'Machine Learning',
    featured: false,
    headlineMetric: '92% accuracy',
    summary: 'Decision Tree classifier surfacing interpretable workplace factors associated with employee retention and attrition patterns.',
    highlights: [
      'Produces transparent decision rules suitable for HR stakeholders.',
      'Achieved 92% accuracy on validation datasets.',
    ],
    tech: ['Python', 'Scikit-learn', 'Decision Tree', 'Seaborn', 'EDA'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: employeeAttritionImg,
    imageAlt: 'Isometric 3D decision tree with glowing violet branches and crystalline glass leaf nodes on dark matte blocks',
    metrics: [
      { label: 'Accuracy', value: '92%' },
      { label: 'Algorithm', value: 'Decision Tree' },
    ],
    walkthrough: [
      { title: 'Exploratory Data Analysis', duration: 'Step 1', summary: 'Mapped turnover drivers with Matplotlib and Seaborn.', detail: 'Isolated the strongest retention splits across roles and tenure.' },
      { title: 'Tree Pruning & Validation', duration: 'Step 2', summary: 'Balanced depth to avoid overfitting.', detail: 'Attained 92% classification accuracy.' },
    ],
  },
  {
    id: 'spam-email-detection',
    title: 'Spam Email Detection',
    shortTitle: 'Spam Classifier',
    category: 'Generative AI',
    featured: false,
    headlineMetric: '5,472 text samples',
    summary: 'Comparative NLP text classification pipeline evaluating Naive Bayes and SVM models across 5,472 labeled email messages.',
    highlights: [
      'Side-by-side benchmarking of Naive Bayes vs. Support Vector Machines.',
      'End-to-end tokenization, vectorization, and evaluation on 5,472 samples.',
    ],
    tech: ['Python', 'NLP', 'Naive Bayes', 'SVM', 'Scikit-learn'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: spamEmailImg,
    imageAlt: 'Isometric 3D optical prism pipeline separating frosted glass messages into magenta flagged and cyan verified bins',
    metrics: [
      { label: 'Corpus', value: '5,472 msgs' },
      { label: 'Models', value: 'NB + SVM' },
    ],
    walkthrough: [
      { title: 'Text Cleaning & Vectorization', duration: 'Step 1', summary: 'Transformed raw email prose into numeric feature vectors.', detail: 'Standardized casing, stopwords, and token frequencies.' },
      { title: 'Model Comparison', duration: 'Step 2', summary: 'Benchmarked Naive Bayes and SVM classifiers.', detail: 'Selected optimal trade-offs between precision and false positives.' },
    ],
  },
  {
    id: 'house-price-prediction',
    title: 'House Price Prediction',
    shortTitle: 'House Price Regression',
    category: 'Machine Learning',
    featured: false,
    headlineMetric: '20,000 properties',
    summary: 'Linear Regression model estimating residential property valuations across 20,000 listings using structured feature engineering.',
    highlights: [
      'Cleaned outliers and scaled continuous housing metrics.',
      'Evaluated regression fit across 20,000 property records.',
    ],
    tech: ['Python', 'Linear Regression', 'NumPy', 'Pandas', 'Scikit-learn'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: housePriceImg,
    imageAlt: 'Isometric 3D smoked obsidian and frosted glass houses crossed by a glowing cyan and violet regression line',
    metrics: [
      { label: 'Dataset', value: '20,000 rows' },
      { label: 'Algorithm', value: 'Linear Reg.' },
    ],
    walkthrough: [
      { title: 'Feature Engineering', duration: 'Step 1', summary: 'Prepared area, bedroom, and location predictors.', detail: 'Normalized numeric columns for consistent residual tracking.' },
      { title: 'Regression Diagnostics', duration: 'Step 2', summary: 'Inspected prediction error spread.', detail: 'Validated stable estimates across property price tiers.' },
    ],
  },
  {
    id: 'movie-recommender',
    title: 'Movie Recommendation System',
    shortTitle: 'Movie Recommender KNN',
    category: 'Machine Learning',
    featured: false,
    headlineMetric: 'Top 10 recommendations',
    summary: 'K-Nearest Neighbors similarity engine returning the top 10 relevant movie recommendations based on vectorized preference profiles.',
    highlights: [
      'Computes distance-based nearest neighbors across movie attributes.',
      'Surfaces top 10 curated matches instantaneously per query title.',
    ],
    tech: ['Python', 'KNN', 'Scikit-learn', 'Pandas', 'NumPy'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: movieRecommenderImg,
    imageAlt: 'Isometric 3D glass film reels and crystal nodes linked to a central glowing violet hub in a KNN cluster',
    metrics: [
      { label: 'Output', value: 'Top 10' },
      { label: 'Algorithm', value: 'KNN' },
    ],
    walkthrough: [
      { title: 'Similarity Matrix', duration: 'Step 1', summary: 'Encoded genres and rating attributes into feature space.', detail: 'Enabled fast nearest-neighbor lookup across titles.' },
      { title: 'Top-K Ranking', duration: 'Step 2', summary: 'Filtered and sorted the 10 closest matches.', detail: 'Delivered responsive personalized recommendations.' },
    ],
  },
  {
    id: 'country-economic-analysis',
    title: 'Country Economic Analysis',
    shortTitle: 'Economic KNN Study',
    category: 'Machine Learning',
    featured: false,
    headlineMetric: '6 economic patterns',
    summary: 'KNN classification and exploratory visualization pipeline categorizing macroeconomic indicators into 6 distinct economic patterns.',
    highlights: [
      'Visualized multi-indicator clusters with Matplotlib and Seaborn.',
      'Grouped global data cleanly across 6 recognizable economic regimes.',
    ],
    tech: ['Python', 'KNN', 'Matplotlib', 'Seaborn', 'EDA'],
    githubRepo: 'https://github.com/kaviarasan-genai',
    image: economicKnnImg,
    imageAlt: 'Isometric 3D grid displaying six crystalline glass macroeconomic cluster formations over dark slate',
    metrics: [
      { label: 'Patterns', value: '6 classes' },
      { label: 'Algorithm', value: 'KNN' },
    ],
    walkthrough: [
      { title: 'Indicator Normalization', duration: 'Step 1', summary: 'Standardized macroeconomic ratios prior to clustering.', detail: 'Ensured distance metrics stayed balanced across scales.' },
      { title: 'Pattern Visualization', duration: 'Step 2', summary: 'Plotted 6 economic regimes clearly.', detail: 'Simplified comparative country analysis for readers.' },
    ],
  },
];

export const SKILL_CARDS: SkillCardGroup[] = [
  {
    name: 'Programming & Libraries',
    items: ['Python', 'OOPs', 'SQL', 'Scikit-learn', 'Pandas', 'NumPy', 'TensorFlow / PyTorch', 'PyQt6', 'LangChain'],
  },
  {
    name: 'Generative AI',
    items: ['LLM-based Applications', 'Prompt Engineering', 'Speech Recognition', 'Tokenization', 'NLP', 'Transformers'],
  },
  {
    name: 'Deep Learning',
    items: ['ANN', 'CNN', 'RNN', 'TensorFlow', 'Keras', 'ImageDataGenerator'],
  },
  {
    name: 'Computer Vision',
    items: ['OpenCV', 'Image Classification', 'Video-Frame Processing', 'Real-Time Inference'],
  },
  {
    name: 'Machine Learning',
    items: ['Random Forest', 'Decision Tree', 'Logistic Regression', 'Linear Regression', 'KNN', 'Naive Bayes', 'SVM', 'Model Evaluation', 'Hyperparameter Tuning'],
  },
  {
    name: 'Data & Visualization',
    items: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'EDA', 'Data Cleaning'],
  },
  {
    name: 'AI Engineering',
    items: ['Modular Python Architecture', 'API Integration', 'Inference Optimization', 'Batch Processing'],
  },
  {
    name: 'Tools & Platforms',
    items: ['Git', 'GitHub', 'VS Code', 'Jupyter Notebook', 'Google Colab'],
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'slot-1',
    quote:
      'Replace this slot with a verified quote from a faculty mentor or project guide describing your H.O.N.E.Y. assistant architecture and problem-solving speed.',
    author: 'Faculty Mentor',
    role: 'Project Guide',
    organization: 'RAAK College of Engineering',
    outcome: 'Editable placeholder slot',
    isDraft: true,
  },
  {
    id: 'slot-2',
    quote:
      'Replace this slot with feedback from a peer reviewer, hackathon teammate, or instructor who tested the Driver Drowsiness Detection prototype.',
    author: 'Engineering Reviewer',
    role: 'Peer Collaborator',
    organization: 'AI / CV Study Group',
    outcome: 'Editable placeholder slot',
    isDraft: true,
  },
  {
    id: 'slot-3',
    quote:
      'Add a future client or hiring manager testimonial here once you complete your next internship or freelance Generative AI engagement.',
    author: 'Hiring Manager / Client',
    role: 'Engineering Lead',
    organization: 'Your Next Team',
    outcome: 'Editable placeholder slot',
    isDraft: true,
  },
];

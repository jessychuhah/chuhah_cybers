import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, Bot, Cpu, Cloud, Shield, Code2, Radio, BarChart3,
  Users, FolderKanban, Mail, Settings, LogOut, Search, Bell,
  CheckCircle2, Building2, Smartphone, BrainCircuit, MessageCircle, Send, X,
  Play, Save, Upload, Move, RotateCw, Maximize2, Terminal, CircuitBoard, Layout
} from 'lucide-react';
import './styles.css';

const services = [
  { icon: Code2, title: 'Software Development', text: 'Web, mobile and desktop applications built for real-world scale.' },
  { icon: Cpu, title: 'Computer Engineering', text: 'Hardware systems, embedded platforms and IoT architectures.' },
  { icon: BrainCircuit, title: 'AI & Machine Learning', text: 'Intelligent systems, automation and neural applications.' },
  { icon: Cloud, title: 'Cloud Solutions', text: 'Secure infrastructure, scalable APIs and connected platforms.' },
  { icon: Shield, title: 'Cybersecurity', text: 'Security assessments, audits and resilient system design.' },
  { icon: Bot, title: 'Creative Technology', text: 'Robotics, prototypes and experimental digital products.' },
];

const serviceExamples = {
  'Software Development': [
    { image: 'projects.png', title: 'Focus App', type: 'Mobile + Web Platform', description: 'Church fellowship app featured in the supplied project design.', kind: 'app', url: '' },
    { image: 'home.png', title: 'Kyabula Kids Centre', type: 'Education Website', description: 'A website for Kyabula Kids Centre.', kind: 'website', url: 'https://kayabulakidscentre.org' },
  ],
  'Computer Engineering': [
    { image: 'systems.png', title: 'Smart IoT Monitor', type: 'Remote Monitoring', description: 'IoT monitoring demonstration featured in the supplied design.', kind: 'demo', url: '' },
  ],
  'AI & Machine Learning': [
    { image: 'projects.png', title: 'Face Recognition Attendance System', type: 'AI Demonstration', description: 'Face recognition attendance example shown in the supplied design.', kind: 'demo', url: '' },
    { image: 'studio.png', title: 'AI Art Generator', type: 'Creative AI Demonstration', description: 'Creative AI experiment featured in the studio design.', kind: 'demo', url: '' },
  ],
  'Cloud Solutions': [
    { image: 'projects.png', title: 'Focus App', type: 'Connected Platform', description: 'Mobile and web application featured in the supplied project design.', kind: 'app', url: '' },
    { image: 'systems.png', title: 'Smart IoT Monitor', type: 'Connected Systems', description: 'IoT monitoring demonstration featured in the supplied design.', kind: 'demo', url: '' },
  ],
  Cybersecurity: [],
  'Creative Technology': [
    { image: 'studio.png', title: 'AI Art Generator', type: 'Creative AI Demonstration', description: 'An experimental creative coding concept shown in the studio reference.', kind: 'demo', url: '' },
    { image: 'studio.png', title: '3D Simulations', type: 'Simulation Demonstration', description: 'A 3D simulation concept shown in the studio reference.', kind: 'demo', url: '' },
    { image: 'studio.png', title: 'Smart Robotics', type: 'Robotics Demonstration', description: 'A robotics concept shown in the studio reference.', kind: 'demo', url: '' },
  ],
};

const projectCategories = ['All', 'Web Apps', 'AI / ML', 'IoT', 'Embedded'];
const projects = [
  { image: 'projects.png', title: 'Connected Engineering Hub', type: 'Focus App · Mobile + Web Platform', category: 'Web Apps' },
  { image: 'studio.png', title: 'Creative AI Generator', type: 'AI · Generative Interface', category: 'AI / ML' },
  { image: 'systems.png', title: 'IoT Device Monitor', type: 'IoT · Remote Telemetry', category: 'IoT' },
  { image: 'home.png', title: 'Embedded Control System', type: 'Hardware · Real-time System', category: 'Embedded' },
];

const systemDemonstrations = {
  'IoT Monitor': {
    title: 'IoT Device Monitor',
    status: 'Demonstration',
    metrics: [
      { icon: Radio, value: '26°C', label: 'Temperature' },
      { icon: BarChart3, value: '62%', label: 'Humidity' },
      { icon: Radio, value: 'Strong', label: 'Signal' },
    ],
  },
  'AI Demo': {
    title: 'AI Inference Demo',
    status: 'Simulation',
    metrics: [
      { icon: BrainCircuit, value: '98.4%', label: 'Confidence' },
      { icon: BarChart3, value: '124ms', label: 'Response time' },
      { icon: Bot, value: 'Ready', label: 'Model status' },
    ],
  },
  Hardware: {
    title: 'Hardware Bench',
    status: 'Simulation',
    metrics: [
      { icon: Cpu, value: '3.2GHz', label: 'Processor' },
      { icon: Radio, value: 'Online', label: 'Board status' },
      { icon: BarChart3, value: '38°C', label: 'Core temperature' },
    ],
  },
};

function ExampleCard({ example, onUnavailable }) {
  const actionText = example.kind === 'website'
    ? 'Visit website'
    : example.kind === 'app'
      ? 'Download app'
      : 'View project';
  const isAvailable = Boolean(example.url);
  const action = isAvailable
    ? (
      <a
        className="example-action"
        href={example.url}
        target={example.kind === 'website' ? '_blank' : undefined}
        rel={example.kind === 'website' ? 'noopener noreferrer' : undefined}
        download={example.kind === 'app'}
      >
        {actionText} <ArrowRight size={14} />
      </a>
    )
    : <button className="example-action unavailable" onClick={() => onUnavailable(example.title)}>{actionText} <ArrowRight size={14} /></button>;

  return (
    <article className="service-example-card">
      <img src={`/assets/${example.image}`} alt={example.title} />
      <div className="example-card-copy">
        <strong>{example.title}</strong>
        <span>{example.type}</span>
        <p>{example.description}</p>
        {action}
      </div>
    </article>
  );
}

function ServiceDetailPane({ service, onUnavailable, onConsult }) {
  if (!service) {
    return (
      <div className="service-placeholder">
        <Cpu />
        <h3>Choose an engineering service</h3>
        <p>Select a service to see its examples and available destinations.</p>
      </div>
    );
  }

  const selected = services.find((item) => item.title === service);
  const examples = serviceExamples[service] || [];

  return (
    <div className="service-detail-pane">
      <div className="service-detail-heading">
        <span>Selected service</span>
        <h3>{service}</h3>
        <p>{selected?.text}</p>
      </div>
      {examples.length ? (
        <div className="service-example-grid">
          {examples.map((example) => (
            <ExampleCard
              key={`${service}-${example.title}`}
              example={example}
              onUnavailable={onUnavailable}
            />
          ))}
        </div>
      ) : (
        <div className="no-service-examples">No examples have been published for this service yet.</div>
      )}
      <button className="service-consult-cta" onClick={onConsult}>Consult about this service <ArrowRight size={15} /></button>
      <p className="admin-content-note">Only destinations configured for an example can be opened or downloaded.</p>
    </div>
  );
}

function Logo({ compact = false }) {
  return (
    <div className="logo">
      <div className="logo-mark"><Cpu size={compact ? 24 : 30} /></div>
      <div>
        <strong>Chuhah<span>Cybers</span></strong>
        {!compact && <small>Engineering Precision. Creative Code.</small>}
      </div>
    </div>
  );
}

const studioApiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const studioWorkspaceKey = 'chuhahcybers-studio-workspace-id';
const studioStarterFiles = [
  {
    id: 'hardware-top-module',
    name: 'top_module.v',
    category: 'hardware',
    language: 'verilog',
    content: `module top_module(
  input wire clk,
  input wire reset,
  input wire signal_in,
  output reg signal_out
);
  always @(posedge clk) begin
    if (reset)
      signal_out <= 1'b0;
    else
      signal_out <= signal_in;
  end
endmodule
`,
  },
  {
    id: 'hardware-firmware',
    name: 'main_firmware.cpp',
    category: 'hardware',
    language: 'cpp',
    content: `#include <Arduino.h>

constexpr int statusLedPin = LED_BUILTIN;

void setup() {
  pinMode(statusLedPin, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(statusLedPin, !digitalRead(statusLedPin));
  Serial.println("Firmware example running");
  delay(500);
}
`,
  },
  {
    id: 'hardware-schematic',
    name: 'board-sketch.svg',
    category: 'hardware',
    language: 'svg',
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <rect width="640" height="360" rx="18" fill="#0b172a"/>
  <rect x="110" y="58" width="420" height="244" rx="14" fill="#145d52" stroke="#76d7bd" stroke-width="4"/>
  <rect x="250" y="120" width="140" height="112" rx="8" fill="#17283c" stroke="#d1e8ee" stroke-width="4"/>
  <text x="320" y="172" text-anchor="middle" fill="#eefaff" font-size="20">MCU</text>
  <text x="320" y="200" text-anchor="middle" fill="#a6c2d7" font-size="13">Editable board sketch</text>
</svg>
`,
  },
  {
    id: 'software-main-js',
    name: 'main.js',
    category: 'software',
    language: 'javascript',
    content: `const readings = [12, 18, 15, 21];
const average = readings.reduce((sum, value) => sum + value, 0) / readings.length;

console.log("Readings:", readings);
console.log("Average:", average);
`,
  },
  {
    id: 'software-index-html',
    name: 'index.html',
    category: 'software',
    language: 'html',
    content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Studio software preview</title>
  </head>
  <body>
    <main>
      <h1>Studio software preview</h1>
      <p>Edit this HTML and the stylesheet, then preview it here.</p>
    </main>
  </body>
</html>
`,
  },
  {
    id: 'software-style-css',
    name: 'style.css',
    category: 'software',
    language: 'css',
    content: `body {
  margin: 0;
  padding: 2rem;
  color: #e8f4ff;
  background: #0b172a;
  font: 16px system-ui, sans-serif;
}

main {
  max-width: 40rem;
  margin: 3rem auto;
  padding: 2rem;
  border: 1px solid #2c6682;
  border-radius: 1rem;
  background: #122541;
}
`,
  },
  {
    id: 'assets-brand-mark',
    name: 'brand-mark.svg',
    category: 'assets',
    language: 'svg',
    content: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
  <rect width="320" height="180" rx="20" fill="#0b172a"/>
  <circle cx="160" cy="72" r="36" fill="#123a5a" stroke="#35d3f3" stroke-width="3"/>
  <path d="M142 72h36M160 54v36M134 46l12 12M186 46l-12 12M134 98l12-12M186 98l-12-12" stroke="#75e8ff" stroke-width="3"/>
  <text x="160" y="140" text-anchor="middle" fill="#edf6ff" font-family="sans-serif" font-size="17">CHUHAHCYBERS</text>
</svg>
`,
  },
  {
    id: 'assets-project-data',
    name: 'asset-data.json',
    category: 'assets',
    language: 'json',
    content: `{
  "name": "Studio asset",
  "description": "Edit this metadata for the current project.",
  "tags": ["engineering", "prototype"]
}
`,
  },
];

const studioFileForMode = {
  'FPGA & Digital Logic': ['Hardware', 'hardware-top-module'],
  'PCB & Circuit Schematics': ['Hardware', 'hardware-schematic'],
  'Embedded Firmware (C++)': ['Hardware', 'hardware-firmware'],
  '2D/3D CAD & UI Graphics': ['Assets', 'assets-brand-mark'],
};

function staticPreviewDocument(file, files) {
  const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; connect-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'">`;
  if (file.language === 'svg') {
    return `<!doctype html>${csp}<style>html,body{margin:0;min-height:100%;background:#101a31}body{display:grid;place-items:center}svg{max-width:100%;max-height:100vh}</style>${file.content}`;
  }
  if (file.language === 'html') {
    const stylesheet = files.find((item) => item.category === 'software' && item.language === 'css');
    return `<!doctype html>${csp}<style>${stylesheet?.content || ''}</style>${file.content}`;
  }
  if (file.language === 'css') {
    const html = files.find((item) => item.category === 'software' && item.language === 'html');
    return `<!doctype html>${csp}<style>${file.content}</style>${html?.content || '<main>HTML preview file not found.</main>'}`;
  }
  return '';
}

function sandboxRunnerDocument() {
  const workerSource = `
  let outputCount = 0;
self.onmessage = ({ data: code }) => {
  const stringify = (value) => {
    if (typeof value === "string") return value;
    try { return JSON.stringify(value) ?? String(value); }
    catch { return "[unserializable value]"; }
  };
  const write = (type, values) => {
    if (outputCount >= 100) return;
    outputCount += 1;
    self.postMessage({ type, message: values.map(stringify).join(" ").slice(0, 2000) });
  };
  const safeConsole = Object.freeze({
    log: (...values) => write("log", values),
    info: (...values) => write("log", values),
    warn: (...values) => write("log", values),
    error: (...values) => write("log", values)
  });
  try {
    const result = Function("console", '"use strict";\\n' + code)(safeConsole);
    Promise.resolve(result).then((value) => {
      if (value !== undefined) write("log", ["Result:", value]);
      self.postMessage({ type: "done" });
    }, (error) => {
      self.postMessage({ type: "error", message: String(error).slice(0, 2000) });
    });
  } catch (error) {
    self.postMessage({ type: "error", message: String(error).slice(0, 2000) });
  }
};
`;
  const csp = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'; img-src data:; style-src 'unsafe-inline'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="${csp}"><script>
const workerSource = ${JSON.stringify(workerSource)};
let activeWorker;
let workerUrl;
addEventListener("message", (event) => {
  if (event.source !== parent || event.data?.type !== "studio-run" || typeof event.data.code !== "string") return;
  workerUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
  activeWorker = new Worker(workerUrl);
  activeWorker.onmessage = ({ data }) => {
    parent.postMessage({ channel: "studio-run", ...data }, "*");
    if (data.type === "done" || data.type === "error") {
      activeWorker.terminate();
      URL.revokeObjectURL(workerUrl);
    }
  };
  activeWorker.onerror = (error) => {
    parent.postMessage({ channel: "studio-run", type: "error", message: error.message }, "*");
    activeWorker.terminate();
    URL.revokeObjectURL(workerUrl);
  };
  activeWorker.postMessage(event.data.code);
});
</script>`;
}

async function studioRequest(resource, options = {}) {
  const response = await fetch(`${studioApiBase}${resource}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || `Studio API request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result;
}

function studioAssetUrl(path) {
  const apiOrigin = new URL(studioApiBase, window.location.href).origin;
  return new URL(path, apiOrigin).toString();
}

let studioInitializationPromise;
function initializeStudio() {
  if (!studioInitializationPromise) {
    studioInitializationPromise = (async () => {
      const health = await studioRequest('/health');
      let cachedId = window.localStorage.getItem(studioWorkspaceKey);
      let workspace;
      if (cachedId) {
        try {
          ({ workspace } = await studioRequest(`/studio/workspaces/${encodeURIComponent(cachedId)}`));
        } catch (error) {
          if (error.status !== 404) throw error;
          cachedId = '';
        }
      }
      if (!workspace) {
        ({ workspace } = await studioRequest('/studio/workspaces', {
          method: 'POST',
          body: JSON.stringify({
            title: 'Cybernetic Assembly & Website UI Mockup',
            mode: '2D/3D CAD & UI Graphics',
            prompt: '',
          }),
        }));
        window.localStorage.setItem(studioWorkspaceKey, workspace.id);
      }
      const { assets } = await studioRequest(`/studio/workspaces/${encodeURIComponent(workspace.id)}/assets`);
      const filesPath = `/studio/workspaces/${encodeURIComponent(workspace.id)}/files`;
      const { files: existingFiles } = await studioRequest(filesPath);
      const existingFileIds = new Set(existingFiles.map((file) => file.id));
      for (const file of studioStarterFiles) {
        if (existingFileIds.has(file.id)) continue;
        await studioRequest(`${filesPath}/${encodeURIComponent(file.id)}`, {
          method: 'PUT',
          body: JSON.stringify(file),
        });
      }
      const { files } = await studioRequest(filesPath);
      return { health, workspace, assets, files };
    })().catch((error) => {
      studioInitializationPromise = undefined;
      throw error;
    });
  }
  return studioInitializationPromise;
}

function StudioLab() {
  const [studioMode, setStudioMode] = useState('2D/3D CAD & UI Graphics');
  const [gizmo, setGizmo] = useState('Move');
  const [projectTitle, setProjectTitle] = useState('Cybernetic Assembly & Website UI Mockup');
  const [prompt, setPrompt] = useState('');
  const [terminalLine, setTerminalLine] = useState('');
  const [terminalTab, setTerminalTab] = useState('Terminal Output');
  const [explorerTab, setExplorerTab] = useState('Hardware');
  const [files, setFiles] = useState([]);
  const [selectedFileId, setSelectedFileId] = useState('');
  const [dirtyFileIds, setDirtyFileIds] = useState([]);
  const [newFileName, setNewFileName] = useState('');
  const [fileBusy, setFileBusy] = useState(false);
  const [runOutput, setRunOutput] = useState([]);
  const [runStatus, setRunStatus] = useState('');
  const [apiStatus, setApiStatus] = useState('connecting');
  const [integrations, setIntegrations] = useState(null);
  const [persistence, setPersistence] = useState('');
  const [workspaceId, setWorkspaceId] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedAssets, setGeneratedAssets] = useState([]);
  const [generationError, setGenerationError] = useState('');
  const [submissionId, setSubmissionId] = useState('');
  const modes = [
    ['FPGA & Digital Logic', CircuitBoard],
    ['PCB & Circuit Schematics', Cpu],
    ['Embedded Firmware (C++)', Code2],
    ['2D/3D CAD & UI Graphics', Layout],
    ['Oscilloscope & Diagnostics', BarChart3],
  ];

  useEffect(() => {
    let active = true;
    initializeStudio().then(({ health, workspace, assets, files: savedFiles }) => {
      if (!active) return;
      setWorkspaceId(workspace.id);
      setProjectTitle(workspace.title);
      setStudioMode(workspace.mode);
      setPrompt(workspace.prompt);
      setIntegrations(health.integrations);
      setPersistence(health.persistence);
      setGeneratedAssets(assets.map((asset) => ({ ...asset, url: studioAssetUrl(asset.url) })));
      setFiles(savedFiles);
      const [initialCategory, initialFileId] = studioFileForMode[workspace.mode] || ['Hardware', ''];
      setExplorerTab(initialCategory);
      setSelectedFileId(savedFiles.some((file) => file.id === initialFileId) ? initialFileId : savedFiles[0]?.id || '');
      setApiStatus('online');
      setSaved(true);
      setTerminalLine(`Workspace loaded from backend • ${new Date(workspace.updatedAt).toLocaleString()}`);
    }).catch((error) => {
      if (!active) return;
      setApiStatus('offline');
      setTerminalLine(`Backend unavailable: ${error.message}`);
    });
    return () => { active = false; };
  }, []);

  const selectedFile = files.find((file) => file.id === selectedFileId);
  const filesInExplorer = files.filter((file) => file.category === explorerTab.toLowerCase());
  const isSelectedFileDirty = selectedFile && dirtyFileIds.includes(selectedFile.id);
  const workspaceIsSaved = saved && dirtyFileIds.length === 0;
  const previewDocument = selectedFile && ['html', 'css', 'svg'].includes(selectedFile.language)
    ? staticPreviewDocument(selectedFile, files)
    : '';

  const selectStudioMode = (mode) => {
    setStudioMode(mode);
    setSaved(false);
    const selection = studioFileForMode[mode];
    if (selection) {
      setExplorerTab(selection[0]);
      setSelectedFileId(selection[1]);
    } else {
      setSelectedFileId('');
    }
  };

  const saveDirtyFiles = async () => {
    const pendingFiles = files.filter((file) => dirtyFileIds.includes(file.id));
    for (const file of pendingFiles) {
      const { file: savedFile } = await studioRequest(
        `/studio/workspaces/${encodeURIComponent(workspaceId)}/files/${encodeURIComponent(file.id)}`,
        { method: 'PUT', body: JSON.stringify(file) },
      );
      setFiles((current) => current.map((item) => item.id === savedFile.id ? savedFile : item));
      setDirtyFileIds((current) => current.filter((id) => id !== savedFile.id));
    }
  };

  const saveCurrentWorkspace = async () => {
    const { workspace } = await studioRequest(`/studio/workspaces/${encodeURIComponent(workspaceId)}`, {
      method: 'PUT',
      body: JSON.stringify({ title: projectTitle, mode: studioMode, prompt }),
    });
    await saveDirtyFiles();
    return workspace;
  };

  const saveSelectedFile = async () => {
    if (!selectedFile || !isSelectedFileDirty || fileBusy) return;
    setFileBusy(true);
    try {
      const { file } = await studioRequest(
        `/studio/workspaces/${encodeURIComponent(workspaceId)}/files/${encodeURIComponent(selectedFile.id)}`,
        { method: 'PUT', body: JSON.stringify(selectedFile) },
      );
      setFiles((current) => current.map((item) => item.id === file.id ? file : item));
      setDirtyFileIds((current) => current.filter((id) => id !== file.id));
      setTerminalLine(`Saved ${file.name} to the workspace.`);
    } catch (error) {
      setTerminalLine(`File save failed: ${error.message}`);
    } finally {
      setFileBusy(false);
    }
  };

  const createStudioFile = async () => {
    const name = newFileName.trim();
    if (!workspaceId || !name || fileBusy || /[\\/:*?"<>|\u0000-\u001f]/.test(name)) return;
    const extension = name.split('.').pop().toLowerCase();
    const languageByExtension = {
      cpp: 'cpp', css: 'css', h: 'cpp', html: 'html', js: 'javascript',
      json: 'json', md: 'markdown', svg: 'svg', v: 'verilog',
    };
    setFileBusy(true);
    try {
      const { file } = await studioRequest(
        `/studio/workspaces/${encodeURIComponent(workspaceId)}/files`,
        {
          method: 'POST',
          body: JSON.stringify({
            name,
            category: explorerTab.toLowerCase(),
            language: languageByExtension[extension] || 'text',
            content: '',
          }),
        },
      );
      setFiles((current) => [...current, file].sort((left, right) => left.name.localeCompare(right.name)));
      setSelectedFileId(file.id);
      setNewFileName('');
      setTerminalLine(`Created ${file.name} in ${explorerTab}.`);
    } catch (error) {
      setTerminalLine(`File creation failed: ${error.message}`);
    } finally {
      setFileBusy(false);
    }
  };

  const runSelectedJavaScript = () => {
    if (!selectedFile || selectedFile.category !== 'software' || selectedFile.language !== 'javascript' || runStatus.startsWith('Running')) return;
    setRunOutput([]);
    setRunStatus('Running in isolated sandbox…');
    let finished = false;
    const frame = document.createElement('iframe');
    frame.title = 'Isolated JavaScript runner';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-10000px;top:-10000px';
    const finish = (status) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timeout);
      window.removeEventListener('message', onMessage);
      frame.remove();
      setRunStatus(status);
      setTerminalLine(status.startsWith('Run completed')
        ? `JavaScript finished in the browser sandbox.`
        : `JavaScript sandbox: ${status}`);
    };
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow || event.data?.channel !== 'studio-run') return;
      if (event.data.type === 'log') {
        setRunOutput((current) => current.length >= 50
          ? current
          : [...current, String(event.data.message || '').slice(0, 2000)]);
      } else if (event.data.type === 'error') {
        setRunOutput((current) => [...current, `Error: ${String(event.data.message || 'Execution failed').slice(0, 2000)}`]);
        finish('Run failed.');
      } else if (event.data.type === 'done') {
        finish('Run completed in isolated browser sandbox.');
      }
    };
    const timeout = window.setTimeout(() => finish('Timed out after 2 seconds.'), 2000);
    window.addEventListener('message', onMessage);
    frame.addEventListener('load', () => {
      frame.contentWindow.postMessage({ type: 'studio-run', code: selectedFile.content }, '*');
    }, { once: true });
    frame.srcdoc = sandboxRunnerDocument();
    document.body.appendChild(frame);
  };

  const saveWorkspace = async () => {
    if (!workspaceId || busy) return;
    setBusy(true);
    try {
      const { workspace } = await saveCurrentWorkspace();
      setSaved(true);
      setTerminalLine(`Workspace saved to backend • ${new Date(workspace.updatedAt).toLocaleString()}`);
    } catch (error) {
      setSaved(false);
      setTerminalLine(`Save failed: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const submitWorkspace = async () => {
    if (!workspaceId || busy) return;
    setBusy(true);
    try {
      const { workspace } = await saveCurrentWorkspace();
      setSaved(true);
      const { submission } = await studioRequest('/studio/submissions', {
        method: 'POST',
        body: JSON.stringify({ workspaceId: workspace.id }),
      });
      setSubmissionId(submission.id);
      setTerminalLine(`Submission recorded in this backend • ${submission.id}`);
    } catch (error) {
      setTerminalLine(`Submission failed: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  const generateAsset = async () => {
    if (!workspaceId || !prompt.trim() || generating) return;
    setGenerating(true);
    setGenerationError('');
    try {
      await saveCurrentWorkspace();
      setSaved(true);
      const { asset } = await studioRequest('/studio/assets/generate', {
        method: 'POST',
        body: JSON.stringify({ workspaceId, prompt }),
      });
      const savedAsset = {
        ...asset,
        url: studioAssetUrl(asset.url),
      };
      setGeneratedAssets((assets) => [savedAsset, ...assets]);
      setTerminalLine(`Image generated with Gemini and saved • ${asset.id}`);
    } catch (error) {
      setGenerationError(error.message);
      setTerminalLine(`Image generation failed: ${error.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const renderWorkspace = () => {
    if (selectedFile) {
      return (
        <div className="studio-editor-workspace">
          <div className="studio-editor-toolbar">
            <div>
              <strong>{selectedFile.name}</strong>
              <span>{selectedFile.category} · {selectedFile.language} · {isSelectedFileDirty ? 'unsaved' : 'saved'}</span>
            </div>
            <div>
              {selectedFile.language === 'javascript' && selectedFile.category === 'software' && (
                <button onClick={runSelectedJavaScript} disabled={runStatus.startsWith('Running')}><Play /> Run JS</button>
              )}
              <button onClick={saveSelectedFile} disabled={!isSelectedFileDirty || fileBusy || busy}>
                <Save /> {fileBusy ? 'Saving…' : 'Save File'}
              </button>
            </div>
          </div>
          <textarea
            aria-label={`Edit ${selectedFile.name}`}
            className="studio-code-editor"
            spellCheck={false}
            value={selectedFile.content}
            disabled={fileBusy || busy}
            onChange={(event) => {
              const content = event.target.value;
              setFiles((current) => current.map((file) => file.id === selectedFile.id ? { ...file, content } : file));
              setDirtyFileIds((current) => current.includes(selectedFile.id) ? current : [...current, selectedFile.id]);
            }}
          />
          {selectedFile.category === 'hardware' && ['cpp', 'verilog'].includes(selectedFile.language) && (
            <div className="studio-editor-note">Editable starter source · compiler and board are not connected, so this file cannot be built or uploaded yet.</div>
          )}
          {selectedFile.category === 'software' && selectedFile.language === 'javascript' && (
            <div className="studio-run-output" aria-live="polite">
              <strong>{runStatus || 'Run output · network and DOM access blocked'}</strong>
              {runOutput.map((line, index) => <pre key={`${index}-${line}`}>{line}</pre>)}
            </div>
          )}
          {previewDocument && (
            <div className="studio-static-preview">
              <strong>Isolated preview · scripts and network disabled</strong>
              <iframe title={`Preview of ${selectedFile.name}`} sandbox="" srcDoc={previewDocument} />
            </div>
          )}
        </div>
      );
    }

    if (studioMode === 'FPGA & Digital Logic') {
      return (
        <div className="studio-mode-workspace fpga-workspace">
          <div className="studio-code-pane">
            <div className="studio-mini-head"><strong>top_module.v</strong><span>Verilog</span></div>
            <pre>{`module top_module(
  input clk, rst,
  input spi_clk,
  output reg [3:0] pwm
);
  always @(posedge clk) begin
    if (rst) pwm <= 4'b0000;
    else pwm <= {spi_clk,
                 pwm[2:0]};
  end
endmodule`}</pre>
          </div>
          <div className="studio-drawing-pane">
            <div className="studio-mini-head"><strong>Digital Logic Schematic</strong><Maximize2 /></div>
            <div className="logic-gates" aria-label="Digital logic schematic">
              <span className="logic-input">A</span><i className="logic-wire w1"></i><span className="logic-gate gate-and">AND</span>
              <i className="logic-wire w2"></i><span className="logic-gate gate-or">OR</span><i className="logic-wire w3"></i><span className="logic-output">Y</span>
              <span className="logic-input input-b">B</span><i className="logic-wire w4"></i>
              <span className="logic-gate gate-not">NOT</span>
            </div>
          </div>
        </div>
      );
    }

    if (studioMode === 'PCB & Circuit Schematics') {
      return (
        <div className="studio-mode-workspace pcb-workspace">
          <div className="studio-pcb-pane">
            <div className="studio-mini-head"><strong>main_board_v1.2.sch</strong><span>PCB 2-Layer</span></div>
            <div className="pcb-board">
              <div className="pcb-chip"><strong>ESP32-S3</strong><span>WROOM-1</span></div>
              <div className="pcb-port pcb-port-left"></div><div className="pcb-port pcb-port-right"></div>
              <div className="pcb-pins pins-left"></div><div className="pcb-pins pins-right"></div>
            </div>
          </div>
          <div className="studio-inspector">
            <div className="studio-mini-head"><strong>Netlist &amp; Component Inspector</strong></div>
            <p><b>Components</b><span>ESP32-S3</span><span>GD32F3</span><span>CP2102</span><span>GPIO Header</span></p>
            <p><b>Layers</b><span>L1: Signal</span><span>L2: Ground</span><span>S: Silkscreen</span></p>
          </div>
        </div>
      );
    }

    if (studioMode === 'Embedded Firmware (C++)') {
      return (
        <div className="studio-mode-workspace firmware-workspace">
          <div className="studio-code-pane">
            <div className="studio-mini-head"><strong>main_firmware.cpp</strong><span>C++17</span></div>
            <pre>{`#include "motor_pwm.h"
#include "sensor_spi.h"

void setup() {
  Serial.begin(115200);
  spi.begin();
  pwm.begin(1200);
}

void loop() {
  int32_t reading =
    sensors.read_channel(CH1);
  motor.output(reading);
  delay(20);
}`}</pre>
          </div>
          <div className="studio-memory-pane">
            <div className="studio-mini-head"><strong>Build Information</strong></div>
            <div className="integration-unavailable">Compiler not connected.<br />No build or memory metrics are available.</div>
          </div>
        </div>
      );
    }

    if (studioMode === 'Oscilloscope & Diagnostics') {
      return (
        <div className="studio-mode-workspace oscilloscope-workspace">
          <div className="studio-scope-pane">
            <div className="studio-mini-head"><strong>Sample waveform • not live</strong><span>No device</span></div>
            <div className="scope-grid"><svg viewBox="0 0 520 180" preserveAspectRatio="none" aria-label="Oscilloscope signal"><polyline className="scope-line ch1" points="0,105 25,105 25,55 55,55 55,105 85,105 85,55 115,55 115,105 145,105 145,55 175,55 175,105 205,105 205,55 235,55 235,105 265,105 265,55 295,55 295,105 325,105 325,55 355,55 355,105 385,105 385,55 415,55 415,105 445,105 445,55 475,55 475,105 520,105"/><polyline className="scope-line ch2" points="0,150 70,150 70,120 100,120 100,150 150,150 150,100 190,100 190,150 240,150 240,120 300,120 300,150 360,150 360,100 420,100 420,150 520,150"/></svg></div>
          </div>
          <div className="studio-telemetry">
            <div className="studio-mini-head"><strong>Device Telemetry</strong></div>
            <div className="integration-unavailable">No hardware device is connected. Telemetry will appear here when a real device integration is configured.</div>
          </div>
        </div>
      );
    }

    return (
      <div className="studio-cad-body">
        <div className="studio-tools">
          <span>3D Gizmos</span>
          <button className={gizmo === 'Move' ? 'active' : ''} onClick={() => setGizmo('Move')}><Move /> Move</button>
          <button className={gizmo === 'Rotate' ? 'active' : ''} onClick={() => setGizmo('Rotate')}><RotateCw /> Rotate</button>
          <button className={gizmo === 'Scale' ? 'active' : ''} onClick={() => setGizmo('Scale')}><Maximize2 /> Scale</button>
          <span>2D Vector</span><button><Layout /> Shapes</button><span>Text</span><button><Terminal /> Text</button>
        </div>
        <div className="cyber-model" aria-label="Interactive 3D cybernetic assembly preview">
          <div className="cad-grid"></div>
          <div className="robot-head"><div className="robot-face"></div><div className="robot-eye"></div></div>
          <div className="robot-neck"></div><div className="robot-body"><i></i><i></i><i></i></div>
          <div className="robot-arm robot-arm-left"></div><div className="robot-arm robot-arm-right"></div>
          <div className="cad-axis axis-x"></div><div className="cad-axis axis-y"></div>
        </div>
        <div className="studio-preview">
          <img src="/assets/studio.png" alt="Cybernetic website preview" />
          <div className="studio-preview-metrics">
            <strong>Logic Analyzer &amp; Oscilloscope: CH1 SPI CLK (3.3V)</strong>
            <div className="studio-wave">{Array.from({ length: 8 }, (_, i) => <i key={i}></i>)}</div>
            <div className="studio-signal"><span>CH1</span><b></b></div><div className="studio-signal"><span>CH2</span><b></b></div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="studio-lab">
      <header className="studio-lab-top">
        <div className="studio-lab-brand"><Cpu /><div><strong>ChuhahCybers Studio</strong><span>Computer Engineering &amp; Creative Lab</span></div></div>
        <div className={`studio-online ${apiStatus === 'online' ? '' : 'studio-offline'}`}><i></i> {apiStatus === 'connecting' ? 'CONNECTING TO STUDIO API' : apiStatus === 'online' ? `STUDIO API ONLINE • ${persistence.toUpperCase()}` : 'STUDIO API UNAVAILABLE'}</div>
        <div className="studio-actions"><button onClick={saveWorkspace} disabled={!workspaceId || busy}><Save /> {busy ? 'Saving…' : workspaceIsSaved ? 'Saved' : 'Save'}</button><button className="studio-submit" onClick={submitWorkspace} disabled={!workspaceId || busy}><Send /> Save Submission</button><div className="studio-avatar" aria-label="Guest workspace">G</div></div>
      </header>

      <nav className="studio-mode-tabs" aria-label="Studio modes">
        {modes.map(([name, Icon]) => (
          <button key={name} className={studioMode === name ? 'active' : ''} onClick={() => selectStudioMode(name)}>
            <Icon /><span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="studio-workbench">
        <aside className="studio-explorer">
          <div className="studio-panel-title"><strong>LAB EXPLORER</strong><Upload /></div>
          <div className="studio-explorer-tabs">{['Hardware', 'Software', 'Assets'].map((tab) => <button key={tab} className={explorerTab === tab ? 'active' : ''} onClick={() => {
            setExplorerTab(tab);
            const firstFile = files.find((file) => file.category === tab.toLowerCase());
            setSelectedFileId(firstFile?.id || '');
          }}>{tab}</button>)}</div>
          <div className="studio-tree">
            <details open>
              <summary>{explorerTab.toUpperCase()} WORKSPACE FILES</summary>
              {filesInExplorer.map((file) => (
                <button
                  key={file.id}
                  className={file.id === selectedFileId ? 'selected' : ''}
                  onClick={() => setSelectedFileId(file.id)}
                >
                  {file.name}{dirtyFileIds.includes(file.id) ? ' •' : ''}
                </button>
              ))}
              {!filesInExplorer.length && <span className="studio-empty-files">No files in this category.</span>}
            </details>
            <div className="studio-new-file">
              <input
                aria-label={`New ${explorerTab} file name`}
                maxLength={120}
                placeholder="New file name"
                value={newFileName}
                onChange={(event) => setNewFileName(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') createStudioFile(); }}
              />
              <button onClick={createStudioFile} disabled={!newFileName.trim() || !workspaceId || fileBusy}>New</button>
            </div>
          </div>
        </aside>

        <main className="studio-center">
          <div className="studio-cad">
            <div className="studio-cad-head"><input aria-label="Studio project title" value={projectTitle} maxLength={120} onChange={(event) => { setProjectTitle(event.target.value); setSaved(false); }} /><div><Maximize2 /><span>{studioMode} • {workspaceIsSaved ? 'SAVED' : 'UNSAVED'}</span></div></div>
            {renderWorkspace()}
          </div>

          <div className="studio-terminal">
            <div className="studio-terminal-head"><strong>LAB SIMULATION &amp; TERMINAL</strong><X /></div>
            <div className="studio-terminal-tabs">{['Terminal Output', 'FPGA & Verilog Synthesis', 'Oscilloscope Diagnostics', 'Firmware Compiler', 'System Logs'].map((tab) => <button key={tab} className={terminalTab === tab ? 'active' : ''} onClick={() => setTerminalTab(tab)}>{tab}</button>)}</div>
            <div className="studio-terminal-output">
              {terminalTab === 'Terminal Output' && <>
                <p><b>[BACKEND]</b> {apiStatus === 'online' ? 'Connected • workspace, files and submissions are persisted by the configured backend.' : apiStatus === 'offline' ? 'Not connected • workspace changes cannot be saved.' : 'Connecting…'}</p>
                <p><b>[DATABASE]</b> {integrations?.database?.available ? 'Connected' : integrations?.database?.configured ? 'Configured but unavailable' : 'Not configured'}</p>
                <p><b>[AI]</b> {integrations?.generativeAi?.available ? 'Gemini generation enabled; provider checked on request' : integrations?.generativeAi?.configured ? 'Credentials configured; generation disabled' : 'Not configured'}</p>
                <p><b>[FPGA]</b> {integrations?.fpgaCompiler?.available ? 'Compiler available' : 'No compiler integration'}</p>
                <p><b>[HARDWARE]</b> {integrations?.hardwareTelemetry?.available ? 'Device connected' : integrations?.hardwareTelemetry?.configured ? 'Endpoint configured; device adapter not installed' : 'Not configured'}</p>
              </>}
              {terminalTab !== 'Terminal Output' && <p><b>[{terminalTab.toUpperCase()}]</b> {terminalTab === 'Oscilloscope Diagnostics' ? 'No hardware device connected; no live readings are available.' : terminalTab === 'System Logs' ? 'Only this browser session’s API connection and save events are shown.' : 'No compiler/toolchain is configured; builds are not run.'}</p>}
              {terminalLine && <p><b>[STATUS]</b> {terminalLine}</p>}
              {submissionId && <p><b>[SUBMISSION]</b> Saved to local backend queue: {submissionId}</p>}
            </div>
          </div>
        </main>

        <aside className="studio-right">
          <div className="studio-panel-title"><strong>LAB TOOLS &amp; AI GRAPHICS</strong></div>
          <button onClick={() => selectStudioMode('FPGA & Digital Logic')}><CircuitBoard /> Logic Gate View</button>
          <button onClick={() => selectStudioMode('PCB & Circuit Schematics')}><Cpu /> PCB Layout View</button>
          <button onClick={() => selectStudioMode('2D/3D CAD & UI Graphics')}><Layout /> CAD / UI Workspace</button>
          <button onClick={() => selectStudioMode('Oscilloscope & Diagnostics')}><Layout /> Diagnostics View</button>
          <div className="studio-ai"><strong>GEMINI IMAGE GENERATION</strong><span>Prompt (stored with this workspace)</span><textarea value={prompt} placeholder="Describe the image to generate..." onChange={(event) => { setPrompt(event.target.value); setSaved(false); }} /><button onClick={generateAsset} disabled={!integrations?.generativeAi?.available || generating || !prompt.trim()}>{generating ? 'Generating…' : integrations?.generativeAi?.available ? 'Generate Image' : 'Configure Gemini to enable'}</button>{generationError && <small className="studio-ai-error">{generationError}</small>}{!integrations?.generativeAi?.available && <small>Set AI_PROVIDER=gemini, AI_API_KEY, AI_MODEL and AI_GENERATION_ENABLED=true on the server.</small>}{generatedAssets.map((asset) => <figure className="studio-ai-generated" key={asset.id}><img src={asset.url} alt="Generated Studio asset" /><figcaption>Generated asset · {asset.mimeType}</figcaption><a href={asset.url} download={`studio-${asset.id}`}>Download image</a></figure>)}</div>
          <div className="studio-ready"><strong>PROJECT BACKEND</strong><small>{apiStatus === 'online' ? 'API connected' : apiStatus === 'connecting' ? 'Connecting…' : 'API unavailable'}</small><p>Workspace: {workspaceIsSaved ? 'saved' : 'unsaved changes'}</p><p>Submission endpoint stores records through the configured backend.</p><p>No company delivery or notifications are configured.</p><button onClick={submitWorkspace} disabled={!workspaceId || busy}>Save Submission</button></div>
        </aside>
      </div>
    </div>
  );
}

function PublicSite() {
  const [consultOpen, setConsultOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('Landing');
  const [selectedService, setSelectedService] = useState(null);
  const [projectFilter, setProjectFilter] = useState('All');
  const [activeSystem, setActiveSystem] = useState('IoT Monitor');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [destinationNotice, setDestinationNotice] = useState('');
  const [installNotice, setInstallNotice] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  const nav = ['Home', 'Services', 'Projects', 'Systems', 'Studio', 'About'];

  const goTo = (screen) => setCurrentScreen(screen);
  const unavailableDestination = (title) => {
    setDestinationNotice(`${title}: destination not available yet. An administrator can add the link when publishing this example.`);
  };
  const visitStudioProjects = () => {
    setProjectFilter('AI / ML');
    goTo('Projects');
  };
  const visibleProjects = projectFilter === 'All'
    ? projects
    : projects.filter((project) => project.category === projectFilter);
  const selectedDemonstration = systemDemonstrations[activeSystem];
  const installApp = async () => {
    if (!installPrompt) {
      setInstallNotice('Use your browser menu to install the app or add it to your home screen.');
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallNotice(choice.outcome === 'accepted' ? 'App installation started.' : 'App installation was dismissed.');
    setInstallPrompt(null);
  };

  useEffect(() => {
    const handleInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setInstallNotice('ChuhahCybers has been installed.');
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <button className="brand-home" onClick={() => goTo('Landing')} aria-label="Return to landing screen"><Logo /></button>
        <nav>
          {nav.map((item) => <button className={currentScreen === item ? 'selected' : ''} key={item} onClick={() => goTo(item)}>{item}</button>)}
        </nav>
        <button className="consult-button" onClick={() => goTo('Consult')}>Consult</button>
      </header>

      <main className="desktop-site">
        <section className={`landing-screen ${currentScreen === 'Landing' ? '' : 'screen-hidden'}`}>
          <div className="landing-copy">
            <h1>Drive Innovation,<br />Elevate Your Business</h1>
            <p>ChuhahCybers provides the engineering and technology solutions you need to thrive in a competitive landscape.</p>
            <div className="landing-actions">
              <button onClick={() => goTo('Consult')}>Let’s Get Building</button>
              <button onClick={() => goTo('Home')}>Learn More</button>
              <button onClick={installApp}>Install app</button>
            </div>
          </div>
          <svg className="landing-wave" viewBox="0 0 1440 540" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="wave-stroke" x1="0" x2="1">
                <stop offset="0%" stopColor="#d922ff" />
                <stop offset="48%" stopColor="#9257ff" />
                <stop offset="100%" stopColor="#1cd8ff" />
              </linearGradient>
              <filter id="wave-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <g fill="none" stroke="url(#wave-stroke)" strokeWidth="1.5" opacity=".8" filter="url(#wave-glow)">
              {Array.from({ length: 21 }, (_, i) => <path key={`h${i}`} d={`M ${-80 + i * 3} ${300 + i * 12} C ${180 + i * 2} ${250 + i * 9}, ${310 + i * 3} ${330 + i * 8}, ${520 + i * 2} ${265 + i * 8} S ${930 + i * 2} ${350 + i * 7}, ${1510} ${120 + i * 10}`} />)}
              {Array.from({ length: 27 }, (_, i) => <path key={`v${i}`} d={`M ${i * 58 - 220} 560 C ${i * 52 - 90} 425, ${i * 50 + 10} 315, ${i * 54 - 10} 300 C ${i * 58 + 10} 275, ${i * 54 + 10} 240, ${i * 58 + 250} 170`} />)}
            </g>
          </svg>
        </section>

        <section className={`hero ${currentScreen === 'Home' ? '' : 'screen-hidden'}`} id="home">
          <div className="hero-bg"></div>
          <div className="hero-copy">
            <span className="eyebrow">Engineering precision. Creative code.</span>
            <h1><span>ChuhahCybers</span><br />Build Intelligent<br />Systems.</h1>
            <p>A software and computer engineering studio bridging hardware, intelligent systems and creative digital architecture.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => goTo('Projects')}>Explore Projects <ArrowRight size={16} /></button>
              <button className="secondary" onClick={() => goTo('Consult')}>Consult Engineering</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="chip"><Cpu /></div>
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>
          </div>
        </section>

        <section className={`trust-strip ${currentScreen === 'Home' ? '' : 'screen-hidden'}`}>
          <div><strong>🚀 12+</strong><span>Projects</span></div>
          <div><strong>👥 50+</strong><span>Clients</span></div>
          <div><strong>◉ 99.9%</strong><span>Uptime</span></div>
          <div><strong>★ 5.0</strong><span>Rating</span></div>
        </section>

        <section className={`section ${currentScreen === 'Services' ? '' : 'screen-hidden'}`} id="services">
          <div className="section-heading">
            <span>01 / Capabilities</span>
            <h2>Our Services</h2>
            <p>Comprehensive engineering solutions for a smarter future.</p>
          </div>
          <div className="services-split">
            <div className="service-list" aria-label="Engineering services">
              {services.map(({ icon: Icon, title, text }) => (
                <button className={selectedService === title ? 'selected' : ''} key={title} onClick={() => setSelectedService(title)}>
                  <Icon /><span><strong>{title}</strong><small>{text}</small></span><ArrowRight className="service-list-arrow" />
                </button>
              ))}
            </div>
            <ServiceDetailPane service={selectedService} onUnavailable={unavailableDestination} onConsult={() => goTo('Consult')} />
          </div>
        </section>

        <section className={`section dark-section ${currentScreen === 'Projects' ? '' : 'screen-hidden'}`} id="projects">
          <div className="section-heading">
            <span>02 / Portfolio</span>
            <h2>Our Projects</h2>
            <p>Innovative solutions. Real-world impact.</p>
          </div>
          <div className="filter-row" aria-label="Filter projects">
            {projectCategories.map((category) => (
              <button
                type="button"
                key={category}
                className={projectFilter === category ? 'active' : ''}
                aria-pressed={projectFilter === category}
                onClick={() => setProjectFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="project-grid">
            {visibleProjects.map(({ image, title, type }) => (
              <article className="project-card" key={title}>
                <div className="project-image"><img src={`/assets/${image}`} alt={title} /></div>
                <div><h3>{title}</h3><span>{type}</span></div>
              </article>
            ))}
          </div>
        </section>

        <section className={`section ${currentScreen === 'Systems' ? '' : 'screen-hidden'}`} id="systems">
          <div className="systems-layout">
            <div>
              <div className="section-heading left">
                <span>03 / Live Systems</span>
                <h2>Engineering Systems</h2>
                <p>Explore demonstrations and technical interfaces.</p>
              </div>
              <div className="tabs" aria-label="System demonstrations">
                {Object.keys(systemDemonstrations).map((system) => (
                  <button
                    type="button"
                    key={system}
                    className={activeSystem === system ? 'active' : ''}
                    aria-pressed={activeSystem === system}
                    onClick={() => setActiveSystem(system)}
                  >
                    {system}
                  </button>
                ))}
              </div>
            </div>
            <div className="monitor">
              <div className="monitor-head"><strong>{selectedDemonstration.title}</strong><span>{selectedDemonstration.status}</span></div>
              <div className="monitor-stats">
                {selectedDemonstration.metrics.map(({ icon: Icon, value, label }) => (
                  <div key={label}><Icon /><b>{value}</b><small>{label}</small></div>
                ))}
              </div>
              <div className="chart"><div className="chart-line"></div></div>
            </div>
          </div>
        </section>

        <section className={`section dark-section ${currentScreen === 'Studio' ? '' : 'screen-hidden'}`} id="studio">
          <StudioLab />
        </section>

        <section className={`section ${currentScreen === 'About' ? '' : 'screen-hidden'}`} id="about">
          <div className="about-layout">
            <div>
              <span>05 / Company</span>
              <h2>About ChuhahCybers</h2>
              <p>Building smarter, more connected technology through innovative engineering. ChuhahCybers unites software development, computer engineering and creative problem-solving.</p>
              <ul><li><CheckCircle2 /> Engineering Excellence</li><li><CheckCircle2 /> Creative Innovation</li><li><CheckCircle2 /> Global Impact</li></ul>
            </div>
            <div className="team-panel">
              <div className="team-orb"><BrainCircuit /></div>
              <strong>One multidisciplinary team.</strong>
              <p>Hardware. Software. Intelligence. Design.</p>
            </div>
          </div>
        </section>

        <section className={`section consult-section ${currentScreen === 'Consult' ? '' : 'screen-hidden'}`} id="consult">
          <div className="consult-layout">
            <div className="consult-form">
              <span>Start Your Journey</span>
              <h2>Consult Engineering</h2>
              {sent ? (
                <div className="success"><CheckCircle2 /><h3>Inquiry received</h3><p>Our engineering team will review your requirements.</p></div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <div className="form-grid">
                    <label>Company or client name *<input required placeholder="Acme Corporation" /></label>
                    <label>Email address *<input required type="email" placeholder="you@company.com" /></label>
                    <label>Phone number<input placeholder="+1 (555) 123-4567" /></label>
                    <label>Service interest *<select required><option value="">Select a service</option><option>Embedded and IoT Systems</option><option>Full-Stack and Cloud</option><option>AI and Neural Systems</option><option>Cybersecurity and Audits</option></select></label>
                    <label>Budget range<select><option>Undecided</option><option>$5k – $15k</option><option>$15k – $50k</option><option>$50k+</option></select></label>
                    <label>Timeline<select><option>1–3 Months</option><option>3–6 Months</option><option>6–12 Months</option></select></label>
                  </div>
                  <label>Project description *<textarea required placeholder="Tell us about your challenge or opportunity..." /></label>
                  <button className="submit" type="submit">Submit Inquiry <ArrowRight size={16} /></button>
                </form>
              )}
            </div>
            <aside className="intake">
              <div className="bot-icon"><Bot /></div>
              <h3>Intake Specialist</h3>
              <p>Automated assistance to help identify the right engineering service.</p>
              <button onClick={() => setConsultOpen(!consultOpen)}>What services do you offer?</button>
              {consultOpen && <div className="bot-response">We support embedded systems, full-stack software, cloud infrastructure, AI, cybersecurity and creative engineering.</div>}
              <div className="chat-input"><input placeholder="Ask about our services..." /><button><ArrowRight /></button></div>
            </aside>
          </div>
        </section>
      </main>

      <div className="mobile-app">
        <header className="mobile-topbar">
          <button className="mobile-brand-home" onClick={() => goTo('Landing')} aria-label="Return to landing screen"><Logo compact /></button>
          <div className="mobile-header-actions">
            <div className="mobile-text-links">
              <button onClick={() => goTo('About')}>About</button>
              <button onClick={() => goTo('Consult')}>Consult</button>
            </div>
          </div>
        </header>

        {currentScreen === 'Landing' && (
          <section className="mobile-screen mobile-landing">
            <div className="mobile-status">CHUHAHCYBERS · ENGINEERING & INNOVATION</div>
            <h1>Drive Innovation,<br /><span>Elevate Your Business</span></h1>
            <p>ChuhahCybers provides the engineering and technology solutions you need to thrive in a competitive landscape.</p>
            <div className="mobile-wave" aria-hidden="true"></div>
            <div className="mobile-actions">
              <button onClick={() => goTo('Consult')}>Let’s Get Building <ArrowRight /></button>
              <button onClick={() => goTo('Home')}>Learn More</button>
              <button onClick={installApp}>Install app</button>
            </div>
          </section>
        )}

        {currentScreen === 'Home' && (
          <section className="mobile-screen mobile-home">
            <div className="mobile-status">Engineering Precision. Creative Code.</div>
            <h1><span>ChuhahCybers</span><br />Build Intelligent<br />Systems.</h1>
            <p>Software, computer engineering and creative digital architecture.</p>
            <div className="mobile-chip"><Cpu /></div>
            <div className="mobile-actions">
              <button onClick={() => goTo('Projects')}>Explore Projects <ArrowRight /></button>
              <button onClick={() => goTo('Consult')}>Consult Engineering</button>
            </div>
            <div className="mobile-pillar-grid">
              <button onClick={() => goTo('Services')}><Cpu /><span>Engineering</span></button>
              <button onClick={() => goTo('Services')}><Code2 /><span>Software</span></button>
              <button onClick={() => goTo('Systems')}><BrainCircuit /><span>Intelligence</span></button>
              <button onClick={() => goTo('Studio')}><Bot /><span>Creativity</span></button>
            </div>
            <div className="mobile-home-stats">
              <div><strong>🚀 12+</strong><span>Projects</span></div>
              <div><strong>👥 50+</strong><span>Clients</span></div>
              <div><strong>◉ 99.9%</strong><span>Uptime</span></div>
              <div><strong>★ 5.0</strong><span>Rating</span></div>
            </div>
          </section>
        )}

        {currentScreen === 'Services' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>01 / Capabilities</span><h1>Our Services</h1><p>Engineering solutions for a smarter future.</p></div>
            <div className="mobile-services-split">
              <div className="mobile-service-list" aria-label="Engineering services">
              {services.map(({ icon: Icon, title, text }) => (
                <button className={selectedService === title ? 'selected' : ''} key={title} onClick={() => setSelectedService(title)}>
                  <Icon /><span>{title}</span>
                </button>
              ))}
              </div>
              <ServiceDetailPane service={selectedService} onUnavailable={unavailableDestination} onConsult={() => goTo('Consult')} />
            </div>
          </section>
        )}

        {currentScreen === 'Projects' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>02 / Portfolio</span><h1>Our Projects</h1><p>Innovative solutions. Real-world impact.</p></div>
            <div className="mobile-filter" aria-label="Filter projects">
              {projectCategories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={projectFilter === category ? 'active' : ''}
                  aria-pressed={projectFilter === category}
                  onClick={() => setProjectFilter(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="mobile-project-grid">
              {visibleProjects.map(({ image, title, type }) => (
                <article className="mobile-project-card" key={title}>
                  <img src={`/assets/${image}`} alt={title} />
                  <div><strong>{title}</strong><span>{type}</span></div>
                </article>
              ))}
            </div>
          </section>
        )}

        {currentScreen === 'Systems' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>03 / Live Systems</span><h1>Engineering Systems</h1><p>Interactive system demonstrations.</p></div>
            <div className="tabs mobile-system-tabs" aria-label="System demonstrations">
              {Object.keys(systemDemonstrations).map((system) => (
                <button
                  type="button"
                  key={system}
                  className={activeSystem === system ? 'active' : ''}
                  aria-pressed={activeSystem === system}
                  onClick={() => setActiveSystem(system)}
                >
                  {system}
                </button>
              ))}
            </div>
            <div className="mobile-monitor">
              <div className="mobile-monitor-head"><strong>{selectedDemonstration.title}</strong><span>{selectedDemonstration.status}</span></div>
              <div className="mobile-monitor-stats">
                {selectedDemonstration.metrics.map(({ icon: Icon, value, label }) => (
                  <div key={label}><Icon /><strong>{value}</strong><small>{label}</small></div>
                ))}
              </div>
              <div className="chart"><div className="chart-line"></div></div>
            </div>
          </section>
        )}

        {currentScreen === 'Studio' && (
          <section className="mobile-screen mobile-studio-lab">
            <StudioLab />
          </section>
        )}

        {currentScreen === 'About' && (
          <section className="mobile-screen">
            <div className="mobile-heading"><span>05 / Company</span><h1>About ChuhahCybers</h1></div>
            <div className="mobile-about-visual"><BrainCircuit /></div>
            <p className="mobile-studio-copy">Building smarter, more connected technology through multidisciplinary engineering.</p>
            <div className="mobile-values">
              <div><CheckCircle2 /><span>Engineering Excellence</span></div>
              <div><CheckCircle2 /><span>Creative Innovation</span></div>
              <div><CheckCircle2 /><span>Global Impact</span></div>
            </div>
          </section>
        )}

        {currentScreen === 'Consult' && (
          <section className="mobile-screen mobile-consult">
            <div className="mobile-heading"><span>Start Your Journey</span><h1>Consult Engineering</h1></div>
            {sent ? (
              <div className="success"><CheckCircle2 /><h3>Inquiry received</h3><p>Our engineering team will review your requirements.</p></div>
            ) : (
              <form className="mobile-consult-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                <label>Company or client name *<input required placeholder="Acme Corporation" /></label>
                <label>Email address *<input required type="email" placeholder="you@company.com" /></label>
                <label>Phone number<input placeholder="+1 (555) 123-4567" /></label>
                <label>Service interest *<select required><option value="">Select a service</option><option>Embedded and IoT Systems</option><option>Full-Stack and Cloud</option><option>AI and Neural Systems</option><option>Cybersecurity and Audits</option></select></label>
                <label>Budget range<select><option>Undecided</option><option>$5k – $15k</option><option>$15k – $50k</option><option>$50k+</option></select></label>
                <label>Project description *<textarea required placeholder="Tell us about your project..." /></label>
                <button type="submit">Submit Inquiry <ArrowRight /></button>
              </form>
            )}
          </section>
        )}

        {currentScreen === 'Consult' && !assistantOpen && (
          <button className="mobile-chat-fab" onClick={() => setAssistantOpen(true)} aria-label="Open AI Intake Specialist">
            <MessageCircle />
          </button>
        )}

        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          {[
            ['Home', Cpu],
            ['Services', Code2],
            ['Projects', FolderKanban],
            ['Systems', Radio],
            ['Studio', Bot],
          ].map(([name, Icon]) => (
            <button key={name} className={currentScreen === name ? 'active' : ''} onClick={() => goTo(name)}>
              <Icon /><span>{name}</span>
            </button>
          ))}
        </nav>

        {assistantOpen && (
          <div className="mobile-chat-fullscreen" role="dialog" aria-modal="true" aria-label="AI Intake Specialist">
            <header className="mobile-chat-fullscreen-header">
              <div><Bot /><span><strong>AI Intake Specialist</strong><small>Automated guidance</small></span></div>
              <button onClick={() => setAssistantOpen(false)} aria-label="Close chat"><X /></button>
            </header>
            <div className="mobile-chat-content">
              <p className="assistant-intro">{assistantReply || 'Hi! I can help you choose a service or explain how consultation works.'}</p>
              <div className="mobile-assistant-prompts">
                <button onClick={() => setAssistantReply('We offer software development, computer engineering, IoT, AI, cloud services, cybersecurity and creative technology.')}>What services do you offer?</button>
                <button onClick={() => setAssistantReply('Choose the service that best matches your project, then share your requirements in the Consult form.')}>How do I get started?</button>
              </div>
            </div>
            <form className="mobile-chat-fullscreen-form" onSubmit={(event) => {
              event.preventDefault();
              if (!assistantInput.trim()) return;
              setAssistantReply('Thanks for your question. This automated assistant can guide you to a service; use the Consult form to share project details with the team.');
              setAssistantInput('');
            }}>
              <input aria-label="Ask the AI Intake Specialist" placeholder="Ask about our services..." value={assistantInput} onChange={(event) => setAssistantInput(event.target.value)} />
              <button aria-label="Send message" type="submit"><Send /></button>
            </form>
          </div>
        )}
      </div>

      {(destinationNotice || installNotice) && (
        <div className="site-notice" role="status" onClick={() => { setDestinationNotice(''); setInstallNotice(''); }}>
          {destinationNotice || installNotice}
          <button aria-label="Dismiss message">×</button>
        </div>
      )}

      <footer><Logo compact /><p>Engineering precision. Creative code.</p><span>© 2026 ChuhahCybers</span></footer>
    </>
  );
}

function Admin() {
  const [active, setActive] = useState('Dashboard');
  const items = [
    ['Dashboard', BarChart3], ['Clients', Users], ['Inquiries', Mail], ['Projects', FolderKanban],
    ['Services', Code2], ['Systems', Cpu], ['Content', Building2], ['Analytics', BarChart3],
    ['Team', Users], ['Settings', Settings]
  ];
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Logo compact />
        <nav>{items.map(([name, Icon]) => <button className={active === name ? 'active' : ''} key={name} onClick={() => setActive(name)}><Icon />{name}</button>)}</nav>
        <button className="logout"><LogOut />Logout</button>
      </aside>
      <main className="admin-main">
        <header className="admin-top"><button className="search"><Search />Search anything...</button><button className="icon-button"><Bell /><i>3</i></button><div className="profile"><div>JC</div><p><strong>Jessy Chuhah</strong><small>Administrator</small></p></div></header>
        <div className="admin-content">
          <div className="admin-heading"><div><h1>{active === 'Dashboard' ? 'Welcome back, Jessy!' : active}</h1><p>{active === 'Dashboard' ? "Here's what's happening with ChuhahCybers today." : `Manage ${active.toLowerCase()} across the ChuhahCybers platform.`}</p></div><div className="online"><span></span>System Online</div></div>
          {active === 'Dashboard' ? (
            <>
              <div className="stat-grid">
                <div><Users /><strong>248</strong><span>Total Clients</span></div>
                <div><Mail /><strong>36</strong><span>New Inquiries</span></div>
                <div><FolderKanban /><strong>24</strong><span>Active Projects</span></div>
                <div><Shield /><strong>99.9%</strong><span>System Uptime</span></div>
              </div>
              <div className="admin-panels">
                <div className="panel"><h3>Analytics Overview</h3><div className="large-chart"><span></span><span></span><span></span><span></span></div></div>
                <div className="panel"><h3>Recent Inquiries</h3>{['TechNova Ltd','SmartFarm UG','EduPlus Academy','Global Tech'].map((x,i)=><div className="inquiry-row" key={x}><span>{i+1}</span><b>{x}</b><em>{['New','In Review','Contacted','Approved'][i]}</em></div>)}</div>
              </div>
            </>
          ) : (
            <div className="admin-data-panel">
              <div className="panel-toolbar"><input placeholder={`Search ${active.toLowerCase()}...`} /><button>Add {active.slice(0,-1)}</button></div>
              <div className="data-table"><div className="data-row heading"><b>Name</b><b>Type</b><b>Status</b><b>Action</b></div>{[1,2,3,4,5].map(i=><div className="data-row" key={i}><span>{active} item {i}</span><span>Engineering</span><em>Active</em><button>View</button></div>)}</div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [route] = useState(() => window.location.pathname);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js')
      .catch((error) => console.error('Unable to register the ChuhahCybers service worker.', error));
  }, []);
  return route.startsWith('/admin') ? <Admin /> : <PublicSite />;
}

createRoot(document.getElementById('root')).render(<App />);

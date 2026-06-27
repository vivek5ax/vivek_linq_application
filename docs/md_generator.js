const fs = require('fs');
let content = fs.readFileSync('linq_guide.js', 'utf8');

const mocks = `
const BorderStyle = { SINGLE: 'SINGLE', NONE: 'NONE' };
const WidthType = { DXA: 'DXA' };
const ShadingType = { CLEAR: 'CLEAR' };
const AlignmentType = { CENTER: 'CENTER', LEFT: 'LEFT' };
const HeadingLevel = { HEADING_1: 'H1', HEADING_2: 'H2' };
`;

const helpers = `
// ─── HELPERS ───────────────────────────────────────────────────────────────
function pageBreak() { return '\\n---\\n\\n'; }
function spacer(pts) { return '\\n'; }
function h1(text) { return '# ' + text + '\\n\\n'; }
function h2(text) { return '## ' + text + '\\n\\n'; }
function h3(text) { return '### ' + text + '\\n\\n'; }
function body(text, opts) { return text + '\\n\\n'; }
function bodyMixed(runs) { return runs.map(r => (r && r.bold) ? '**'+r.text+'**' : (r?r.text:'')).join('') + '\\n\\n'; }
function bullet(text, level = 0) { return '- ' + text + '\\n'; }
function bulletMixed(runs, level = 0) { return '- ' + runs.map(r => (r && r.bold) ? '**'+r.text+'**' : (r?r.text:'')).join('') + '\\n'; }
function numbered(text, level = 0) { return '1. ' + text + '\\n'; }
function numberedMixed(runs, level = 0) { return '1. ' + runs.map(r => (r && r.bold) ? '**'+r.text+'**' : (r?r.text:'')).join('') + '\\n'; }
function code(text) { return '\`\`\`\\n' + text + '\\n\`\`\`\\n\\n'; }
function noteBox(text, bgColor, labelText = 'NOTE') { return '> **' + labelText + ':** ' + text + '\\n\\n'; }
function codeBox(lines) { 
  const codeLines = Array.isArray(lines) ? lines : [lines];
  return '\`\`\`\\n' + codeLines.join('\\n') + '\\n\`\`\`\\n\\n'; 
}
function memberBanner(num, name) { return '\\n---\\n# MEMBER ' + num + ': ' + name + '\\n---\\n\\n'; }
function stepTable(steps) {
  let md = '';
  steps.forEach((step, i) => {
    const [title, ...descLines] = Array.isArray(step) ? step : [step];
    md += (i + 1) + '. **' + title + '**\\n';
    descLines.forEach(d => {
       if (typeof d === 'string') md += '   ' + d + '\\n';
       else if (d && d.children) {
         md += '   [Complex content omitted]\\n';
       }
    });
  });
  return md + '\\n';
}
function fieldTable(fields) {
  let md = '| Field Name | Type | Notes |\\n|---|---|---|\\n';
  fields.forEach(([name, type, notes]) => {
    md += '| \`' + (name && name.text ? name.text : name) + '\` | ' + type + ' | ' + notes + ' |\\n';
  });
  return md + '\\n';
}
function dividerLine(color) { return '\\n---\\n\\n'; }
`;

let newContent = content.replace(/const \{[\s\S]*?\} = require\('docx'\);/g, mocks);
newContent = newContent.replace(/\/\/ ─── HELPERS ───────────────────────────────────────────────────────────────[\s\S]*?\/\/ ─── DOCUMENT CONTENT ──────────────────────────────────────────────────────/g, helpers + '\n// ─── DOCUMENT CONTENT ──────────────────────────────────────────────────────');

const assemble = `
// ─── ASSEMBLE DOCUMENT ─────────────────────────────────────────────────────
let allMarkdown = '';
const add = (arr) => {
  if (Array.isArray(arr)) {
    arr.forEach(item => {
      if (typeof item === 'string') allMarkdown += item;
    });
  }
};
add(coverPage);
add(commonSetup);
add(member1);
add(member2);
add(member3);
add(member4);
add(member5);
add(integration);
fs.writeFileSync('servicenow_implementation.md', allMarkdown);
console.log('Done');
`;
newContent = newContent.replace(/\/\/ ─── ASSEMBLE DOCUMENT ─────────────────────────────────────────────────────[\s\S]*$/g, assemble);

const coverPageMd = `
const coverPage = [
  '# linq\\n\\n',
  '## College Club Event Platform on ServiceNow\\n\\n',
  '### Team Implementation Guide\\n\\n',
  'Step-by-step build instructions for all 5 team members\\n\\n',
  '| Member | Role |\\n',
  '|---|---|\\n',
  '| Member 1 | College + Club Governance |\\n',
  '| Member 2 | Event Lifecycle + Approvals |\\n',
  '| Member 3 | Registration + Dynamic Forms |\\n',
  '| Member 4 | QR Attendance + Scanner |\\n',
  '| Member 5 | Dashboards + Student Portal |\\n\\n',
  '**Platform:** ServiceNow PDI | **Scope:** Portfolio Project | **Team Size:** 5\\n\\n'
];
`;
newContent = newContent.replace(/const coverPage = \[[\s\S]*?\/\/ ── COMMON SETUP ──/g, coverPageMd + '\n// ── COMMON SETUP ──');

fs.writeFileSync('generated_md.js', newContent);

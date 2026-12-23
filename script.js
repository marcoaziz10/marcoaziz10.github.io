const $ = (id) => document.getElementById(id);

/* Terminal. Files are read from the page itself, so the text lives in one place. */
const files = {
  'about.txt': 'about',
  'skills.txt': 'skills',
  'education.txt': 'education',
  'contact.txt': 'contact',
  'experience/church.txt': 'church',
  'experience/treasury.txt': 'treasury',
  'projects/mesh.txt': 'mesh',
  'projects/mobile-moallem.txt': 'mobile-moallem',
  'projects/pentest-labs.txt': 'pentest-labs',
  'projects/car-rental.txt': 'car-rental',
  'projects/java-game.txt': 'java-game',
  'projects/phishing-lab.txt': 'phishing-lab',
  'projects/kithouse.txt': 'kithouse',
};
const links = {
  resume: 'Marco-Aziz-Resume.pdf',
  linkedin: 'https://www.linkedin.com/in/marcogaziz/',
  github: 'https://github.com/marcoaziz10',
  moallem: 'https://mobilemoallem.com/',
  kithouse: 'https://marcoaziz10.github.io/KitHouse/',
};
const output = $('output'), input = $('command'), screen = $('screen');
const history = [];
let position = 0;

function print(text, className = '') {
  const line = document.createElement('p');
  line.className = className;
  line.textContent = text;
  output.append(line);
}
function printLink(text, command) {
  const entry = document.createElement('button');
  entry.type = 'button';
  entry.textContent = text;
  entry.dataset.run = command;
  output.append(entry);
}
/* Jobs and projects that mention a word. Whole words only, so Java doesn't match JavaScript. */
function search(word) {
  const pattern = new RegExp(`(?<![a-z0-9])${word.replace(/[^a-z0-9 ]/gi, '\\$&')}(?![a-z0-9])`, 'i');
  return Object.keys(files).filter((f) => f.includes('/') && pattern.test($(files[f]).textContent.replace(/\s+/g, ' ')));
}
function reveal(file) {
  const target = $(files[file]);
  if (target.matches('#panes article')) openProject(target.id);
  if (target.matches('details')) target.open = true;
  (target.closest('.window') || target).scrollIntoView();
}
const clean = (path = '') => path.replace(/^(~|\.)?\//, '').replace(/^~$|^\.$/, '').replace(/\/$/, '');
const findFile = (path) => {
  const name = clean(path);
  return Object.keys(files).find((f) => f === name || f === name + '.txt' || f.split('/').pop().replace('.txt', '') === name);
};

const commands = {
  help() {
    print('whoami          who I am\nls [folder]     list files\ncat <file>      read a file\ngoto <file>     jump to it on the page\ngrep <word>     find where I used a skill\nnmap marco      scan my skills\nopen <site>     resume, linkedin, github, moallem\nclear           clear the screen');
    print('Tab completes. Up and down recall commands.\nNot a terminal person? Click any file below.');
    commands.ls();
  },
  whoami() { commands.cat('about'); },
  ls(path) {
    const folder = clean(path);
    const names = Object.keys(files)
      .filter((f) => !folder || f.startsWith(folder + '/'))
      .map((f) => (folder ? f.slice(folder.length + 1) : f.replace(/\/.*/, '/')));
    if (!names.length) return print(`ls: ${path}: No such folder`, 'error');
    for (const name of new Set(names)) {
      printLink(name, name.endsWith('/') ? `ls ${name}` : `cat ${folder ? folder + '/' : ''}${name}`);
    }
  },
  cat(path) {
    if (!path) return print('usage: cat <file>', 'error');
    const file = findFile(path);
    if (!file) return print(`cat: ${path}: No such file`, 'error');
    for (const el of $(files[file]).querySelectorAll('h1, h2, h3, p, .tags, li:not(.tags li)')) {
      const text = el.matches('.tags') ? [...el.children].map((li) => li.textContent).join(', ') : el.textContent.replace(/\s+/g, ' ').trim();
      print(el.matches('li') ? '- ' + text : text, el.matches('h1, h2, h3') ? 'open' : '');
    }
  },
  goto(path) {
    const file = path && findFile(path);
    if (!file) return print(`goto: ${path || 'missing file'}: No such file`, 'error');
    reveal(file);
  },
  grep(...words) {
    const word = words.join(' ').replace(/["']/g, '');
    if (!word) return print('usage: grep <word>', 'error');
    const found = search(word);
    if (!found.length) return print(`No job or project mentions ${word}.`);
    found.forEach((file) => printLink(file, `cat ${file}`));
  },
  nmap(target) {
    if (target !== 'marco') return print('This scanner only has permission to scan: marco', 'error');
    print('Scan report for marco\nHost is up.\n\nPORT       STATE  SERVICE');
    [['22/tcp', 'linux, bash'], ['67/udp', 'dhcp, wireless'], ['80/tcp', 'html, css, js, php'],
      ['161/udp', 'network monitoring'], ['443/tcp', 'security'], ['3306/tcp', 'mysql']]
      .forEach(([port, service]) => print(`${port.padEnd(11)}open   ${service}`, 'open'));
  },
  open(site) {
    if (!Object.hasOwn(links, site)) return print('usage: open resume | linkedin | github | moallem | kithouse', 'error');
    print(`Opening ${links[site]}`);
    window.open(links[site], '_blank', 'noopener');
  },
  sudo() { print('marco is not giving you root. Try LinkedIn.', 'error'); },
  clear() { output.replaceChildren(); },
};

function run(line) {
  const [name, ...args] = line.trim().split(/\s+/);
  print(line, 'typed');
  if (name) {
    history.push(line);
    if (Object.hasOwn(commands, name)) commands[name](...args);
    else print(`${name}: command not found. Try help.`, 'error');
  }
  position = history.length;
  screen.scrollTop = screen.scrollHeight;
}

$('prompt').addEventListener('submit', (event) => {
  event.preventDefault();
  run(input.value);
  input.value = '';
});
input.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    position = Math.max(0, Math.min(history.length, position + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[position] || '';
  } else if (event.key === 'Tab' && !event.shiftKey && input.value) {
    const words = input.value.split(' ');
    const last = words.pop();
    const options = words.length ? [...Object.keys(files), ...Object.keys(links), 'projects/', 'experience/', 'marco'] : Object.keys(commands);
    const matches = last ? options.filter((o) => o.startsWith(last)) : [];
    // With nothing to complete, Tab moves on, so keyboard users are never trapped.
    if (!matches.length || matches.includes(last)) return;
    event.preventDefault();
    let shared = matches[0];
    while (!matches.every((m) => m.startsWith(shared))) shared = shared.slice(0, -1);
    input.value = [...words, shared].join(' ');
  }
});
screen.addEventListener('click', () => { if (!String(getSelection())) input.focus({ preventScroll: true }); });
output.addEventListener('click', (event) => { if (event.target.dataset.run) run(event.target.dataset.run); });
$('keys').addEventListener('click', (event) => { if (event.target.matches('button')) run(event.target.textContent); });
run('nmap marco');

/* Projects: a file list that opens one project at a time. Without JavaScript, all of them show. */
const projects = [...$('panes').children];
function openProject(id) {
  for (const project of projects) {
    const tab = $('tab-' + project.id), selected = project.id === id;
    project.hidden = !selected;
    tab.setAttribute('aria-selected', selected);
    tab.tabIndex = selected ? 0 : -1;
  }
}
$('files').setAttribute('role', 'tablist');
$('files').setAttribute('aria-label', 'Projects');
for (const project of projects) {
  const tab = document.createElement('button');
  const name = document.createElement('b');
  name.textContent = project.id + '.txt';
  tab.append(name, project.dataset.about);
  tab.type = 'button';
  tab.id = 'tab-' + project.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', project.id);
  tab.addEventListener('click', () => openProject(project.id));
  project.setAttribute('role', 'tabpanel');
  project.setAttribute('aria-labelledby', tab.id);
  $('files').append(tab);
}
$('files').addEventListener('keydown', (event) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const next = projects.at((projects.findIndex((p) => !p.hidden) + step) % projects.length);
  openProject(next.id);
  $('tab-' + next.id).focus();
});
openProject('mesh');

/* Skills that a job or project mentions become buttons that list where. */
for (const skill of document.querySelectorAll('.tags li')) {
  const word = skill.textContent, found = search(word);
  if (!found.length) continue;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = word;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    document.querySelector('.tags [aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    $('found').replaceChildren(`grep -rl "${word}" ~`, ...found.map((file) => {
      const link = document.createElement('button');
      link.type = 'button';
      link.textContent = file;
      link.addEventListener('click', () => reveal(file));
      return link;
    }));
  });
  skill.replaceChildren(button);
}
console.assert(!search('Java').includes('projects/car-rental.txt'), 'Java is not JavaScript');

/* Mesh demo: shortest route between the two PCs through whichever nodes are up. */
const mesh = {
  'PC 1': [11, 32], 'ESP32 A': [38, 13], 'ESP32 B': [34, 50], 'ESP32 C': [66, 46], 'PC 2': [89, 26],
};
const wires = [['PC 1', 'ESP32 A'], ['PC 1', 'ESP32 B'], ['ESP32 A', 'ESP32 C'], ['ESP32 B', 'ESP32 C'], ['ESP32 A', 'PC 2'], ['ESP32 C', 'PC 2']];
const down = new Set();

function findRoute(offline) {
  const queue = [['PC 1']], seen = new Set(['PC 1', ...offline]);
  for (const path of queue) {
    const here = path.at(-1);
    if (here === 'PC 2') return path;
    for (const wire of wires) {
      const next = wire.includes(here) && wire.find((n) => n !== here);
      if (next && !seen.has(next)) { seen.add(next); queue.push([...path, next]); }
    }
  }
  return null;
}
console.assert(findRoute(new Set()).length === 3, 'direct route');
console.assert(findRoute(new Set(['ESP32 A'])).join() === 'PC 1,ESP32 B,ESP32 C,PC 2', 'reroute');
console.assert(findRoute(new Set(['ESP32 A', 'ESP32 B'])) === null, 'no route');

function drawMesh() {
  const route = findRoute(down) || [];
  $('map').querySelector('svg').innerHTML = wires.map(([a, b]) => {
    const live = route.includes(a) && Math.abs(route.indexOf(a) - route.indexOf(b)) === 1 && route.includes(b);
    const state = live ? 'live' : down.has(a) || down.has(b) ? 'down' : '';
    return `<line class="${state}" x1="${mesh[a][0]}" y1="${mesh[a][1]}" x2="${mesh[b][0]}" y2="${mesh[b][1]}"/>`;
  }).join('');
  $('route').textContent = route.length ? route.join(' → ') : 'No route. Bring a node back online.';
}
for (const [name, [x, y]] of Object.entries(mesh)) {
  const node = document.createElement(name.startsWith('PC') ? 'span' : 'button');
  node.textContent = name;
  node.style.left = x + '%';
  node.style.top = (y / 60) * 100 + '%';
  if (node.matches('button')) {
    node.type = 'button';
    node.setAttribute('aria-label', `${name} offline`);
    node.setAttribute('aria-pressed', 'false');
    node.addEventListener('click', () => {
      if (!down.delete(name)) down.add(name);
      node.setAttribute('aria-pressed', down.has(name));
      drawMesh();
    });
  }
  $('map').append(node);
}
drawMesh();

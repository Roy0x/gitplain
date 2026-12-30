(() => {
  const STORAGE_KEY = "gitplain_history_v1";
  const MAX_HISTORY = 8;

  const form = document.getElementById("analyze-form");
  const input = document.getElementById("repo-url");
  const clearBtn = document.getElementById("clear-btn");
  const submitBtn = document.getElementById("submit-btn");
  const errorBox = document.getElementById("error-box");
  const loadingBox = document.getElementById("loading-box");
  const loadingText = document.getElementById("loading-text");
  const resultEl = document.getElementById("result");
  const copyBtn = document.getElementById("copy-btn");
  const historySection = document.getElementById("history-section");
  const historyList = document.getElementById("history-list");
  const clearHistoryBtn = document.getElementById("clear-history-btn");

  let lastSummaryText = "";

  const LANGUAGE_COLORS = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#3572A5",
    Java: "#b07219",
    "C++": "#f34b7d",
    C: "#555555",
    "C#": "#178600",
    Go: "#00ADD8",
    Rust: "#dea584",
    Ruby: "#701516",
    PHP: "#4F5D95",
    Swift: "#F05138",
    Kotlin: "#A97BFF",
    Shell: "#89e051",
    HTML: "#e34c26",
    CSS: "#563d7c",
    SCSS: "#c6538c",
    Vue: "#41b883",
    Dart: "#00B4AB",
    "Jupyter Notebook": "#DA5B0B",
    Markdown: "#083fa1",
  };

  // Everyday descriptions of programming languages
  const LANGUAGE_SIMPLE = {
    JavaScript: "the main language behind interactive websites",
    TypeScript: "a stricter, safer version of JavaScript used for big websites and apps",
    Python: "an easy-to-read language widely used for automation, websites, and AI",
    Java: "a popular language for big company software and Android apps",
    "C++": "a super-fast language used for games, browsers, and heavy-duty apps",
    C: "a very fast language that talks closely to computer hardware",
    "C#": "Microsoft's language for Windows apps, websites, and games",
    Go: "a fast, simple language used for online services and tools",
    Rust: "a modern language built to be both very fast and hard to break",
    Ruby: "a friendly language often used to build websites",
    PHP: "a language that powers a huge portion of websites behind the scenes",
    Swift: "Apple's language for iPhone, iPad, and Mac apps",
    Kotlin: "a modern language used to build Android apps",
    Shell: "short text instructions that tell a computer to do chores automatically",
    HTML: "the basic building blocks (text, buttons, sections) of a web page",
    CSS: "the colors, fonts, and layout of a web page",
    Dart: "a language mainly used to make phone apps for both iPhone and Android",
    "Jupyter Notebook": "an interactive page that mixes explanations, code, and charts",
  };

  // Simple license meanings
  const LICENSE_SIMPLE = {
    MIT: "Yes — it's free for almost any use (even business), as long as you keep the creator's credit notice.",
    "Apache-2.0": "Yes — it's free to use, change, and share, with extra legal protection for patents.",
    "GPL-3.0": "Yes, for personal use — if you change it and share your version, yours must stay free and open too.",
    "GPL-2.0": "Yes, for personal use — modified versions that you share must also stay open.",
    "BSD-3-Clause": "Yes — free to use and share, just give credit to the original authors.",
    "BSD-2-Clause": "Yes — free to use and share, just give credit to the original authors.",
    ISC: "Yes — free to use, change, and share with almost no rules.",
    Unlicense: "Yes — the creators gave away all rights, so anyone can use it freely.",
    "CC0-1.0": "Yes — completely public domain, free for any use.",
    "MPL-2.0": "Yes — free to use; if you edit the original files, those edits must stay open.",
    NOASSERTION: "It has custom rules — check the LICENSE file on GitHub to be sure.",
  };

  // Non-technical descriptions of top-level folders/files
  const FILE_SIMPLE = {
    "readme.md": "The welcome page and instruction manual you see on GitHub",
    "readme.rst": "The welcome page and instruction manual you see on GitHub",
    "license": "The rules explaining how you are allowed to use this work",
    "license.md": "The rules explaining how you are allowed to use this work",
    "license.txt": "The rules explaining how you are allowed to use this work",
    "package.json": "A shopping list of outside helpers this JavaScript project needs",
    "package-lock.json": "Locks in exact versions so the project doesn't break later",
    "yarn.lock": "Locks in exact versions so the project doesn't break later",
    "pnpm-lock.yaml": "Locks in exact versions so the project doesn't break later",
    "requirements.txt": "A shopping list of outside Python tools this project needs",
    "pyproject.toml": "Main settings and shopping list for this Python project",
    "setup.py": "Helps install this Python project on a computer",
    "cargo.toml": "Main settings and shopping list for this Rust project",
    "go.mod": "Main settings and shopping list for this Go project",
    "pom.xml": "Settings that tell the computer how to assemble this Java project",
    "build.gradle": "Settings that tell the computer how to assemble this app",
    "gemfile": "A shopping list of outside Ruby tools this project needs",
    "composer.json": "A shopping list of outside PHP tools this project needs",
    "dockerfile": "A recipe that packs the app in a neat box so it runs anywhere",
    "docker-compose.yml": "Starts multiple app parts together automatically",
    "docker-compose.yaml": "Starts multiple app parts together automatically",
    "makefile": "Handy shortcuts the creators use to build or test the project",
    ".github": "Behind-the-scenes GitHub helpers that run automatic checks",
    "src": "The main folder where the creators keep the core code",
    "app": "The main folder for the app itself",
    "lib": "Reusable building blocks used by the rest of the project",
    "packages": "Smaller sub-projects grouped together in one place",
    "docs": "Extra guides, manuals, and help pages",
    "doc": "Extra guides, manuals, and help pages",
    "tests": "Automatic practice checks that catch mistakes before release",
    "test": "Automatic practice checks that catch mistakes before release",
    "__tests__": "Automatic practice checks that catch mistakes before release",
    "examples": "Sample projects showing how others can use this",
    "example": "Sample projects showing how others can use this",
    "scripts": "Small helper shortcuts that do repetitive chores",
    "assets": "Pictures, icons, and other media files",
    "public": "Files that visitors' browsers can see directly (like images)",
    "bin": "Ready-to-run helper programs",
    "cmd": "Starting points for text-based commands",
  };

  // Context-aware jargon glossary — only shown if the word actually applies to this repo
  const GLOSSARY = [
    {
      term: "Open source",
      match: () => true,
      meaning: "The recipe (code) is public, so anyone can read it, learn from it, or suggest improvements for free.",
    },
    {
      term: "Repository (Repo)",
      match: () => true,
      meaning: "Just a fancy word for a project's online folder on GitHub.",
    },
    {
      term: "API",
      match: (ctx) => /\bapi\b|\bendpoint|\brest\b|\bgraphql\b/.test(ctx.text),
      meaning: "A waiter between two apps — it lets one program politely ask another program for data or actions.",
    },
    {
      term: "CLI / Command-line tool",
      match: (ctx) => /\bcli\b|\bcommand[- ]line\b|\bterminal\b/.test(ctx.text),
      meaning: "A program you control by typing short text commands instead of clicking buttons.",
    },
    {
      term: "Framework",
      match: (ctx) => /\bframework\b/.test(ctx.text),
      meaning: "A starter kit or blueprint that gives programmers ready-made structure so they don't start from zero.",
    },
    {
      term: "Library / Package",
      match: (ctx) => /\blibrary\b|\bpackage\b|\bmodule\b|\bsdk\b/.test(ctx.text),
      meaning: "A toolbox of ready-made code pieces that programmers drop into their own apps.",
    },
    {
      term: "UI / Frontend",
      match: (ctx) => /\bui\b|\buser interface\b|\bfrontend\b|\bcomponent\b/.test(ctx.text),
      meaning: "The visual part of a website or app — buttons, menus, text, and layouts that you actually see and click.",
    },
    {
      term: "Backend / Server",
      match: (ctx) => /\bbackend\b|\bserver\b|\bweb framework\b|\bfastapi\b|\bdjango\b|\bflask\b|\bexpress\b/.test(ctx.text),
      meaning: "The behind-the-scenes engine running on another computer that stores data and powers an app.",
    },
    {
      term: "Docker / Container",
      match: (ctx) => /\bdocker\b|\bcontainer\b/.test(ctx.text) || ctx.files.includes("dockerfile"),
      meaning: "A sealed shipping box for software so it runs the exact same way on any computer.",
    },
    {
      term: "Machine Learning / AI",
      match: (ctx) => /\bmachine learning\b|\bdeep learning\b|\bneural network\b|\bllm\b|\btransformer\b/.test(ctx.text),
      meaning: "Software that learns patterns from lots of examples instead of following hand-written rules.",
    },
    {
      term: "Self-hosted",
      match: (ctx) => /\bself[- ]host/.test(ctx.text),
      meaning: "An app or service you can run on your own computer or private server instead of paying a company to host it.",
    },
    {
      term: "Python",
      match: (ctx) => ctx.topLangs.some((l) => l.name === "Python"),
      meaning: "A popular, beginner-friendly coding language used for automation, websites, and AI.",
    },
    {
      term: "JavaScript / TypeScript",
      match: (ctx) => ctx.topLangs.some((l) => l.name === "JavaScript" || l.name === "TypeScript"),
      meaning: "The coding languages that make websites interactive (TypeScript adds extra safety checks).",
    },
  ];

  // Human-readable docs worth highlighting for non-technical visitors
  const USEFUL_DOC_MAP = [
    { re: /^security(\.md|\.txt)?$/i, title: "Security Policy", desc: "How to report safety problems or vulnerabilities." },
    { re: /^changelog(\.md|\.txt)?$|^history(\.md|\.txt)?$|^releases?(\.md|\.txt)?$/i, title: "What's New (Changelog)", desc: "A diary of updates and improvements over time." },
    { re: /^contributing(\.md|\.txt)?$/i, title: "How to Help (Contributing)", desc: "Rules and steps if someone wants to suggest changes." },
    { re: /^code[_-]of[_-]conduct(\.md|\.txt)?$/i, title: "Community Rules", desc: "Guidelines on how people should treat each other here." },
    { re: /^faq(\.md|\.txt)?$/i, title: "Common Questions (FAQ)", desc: "Quick answers to questions people ask most often." },
    { re: /^install(\.md|\.txt)?$|^setup(\.md|\.txt)?$|^getting[_-]started(\.md|\.txt)?$/i, title: "Setup Guide", desc: "Extra step-by-step instructions for installing it." },
    { re: /^troubleshooting(\.md|\.txt)?$/i, title: "Troubleshooting Guide", desc: "Fixes for common problems if something goes wrong." },
    { re: /^support(\.md|\.txt)?$/i, title: "Where to Get Help", desc: "How to reach the creators or community for support." },
    { re: /^roadmap(\.md|\.txt)?$/i, title: "Future Plans (Roadmap)", desc: "Features the creators plan to add next." },
    { re: /^architecture(\.md|\.txt)?$/i, title: "How It Fits Together", desc: "A big-picture diagram or explanation of the design." },
    { re: /^license(\.md|\.txt)?$/i, title: "Permission Rules (License)", desc: "What you are legally allowed to do with this project." },
  ];

  // Inline hover/tap tooltips for jargon words inside the plain-English summary
  const INLINE_TIPS = [
    { re: /\bopen[- ]source\b/i, tip: "The code is public, so anyone can inspect, use, or help improve it for free." },
    { re: /\brepository\b/i, tip: "A project's online folder on GitHub." },
    { re: /\bframework\b/i, tip: "A starter blueprint that helps programmers build apps faster instead of starting from zero." },
    { re: /\blibrary\b/i, tip: "A toolbox of ready-made code pieces programmers reuse inside their own apps." },
    { re: /\bapis?\b/i, tip: "A bridge that lets two apps talk to each other and share information." },
    { re: /\bsdk\b/i, tip: "A starter kit of tools that helps programmers build apps for a specific service or device." },
    { re: /\bcli\b/i, tip: "A program you control by typing short text commands instead of clicking buttons." },
    { re: /\bcommand[- ]line\b/i, tip: "A text-only screen where people type short commands to run programs." },
    { re: /\buser interfaces?\b/i, tip: "The visual part of an app — buttons, menus, text, and layouts you see and click." },
    { re: /\bui\b/i, tip: "Short for User Interface — the buttons, menus, and screens you actually see." },
    { re: /\bfrontend\b/i, tip: "The part of a website or app that visitors see and interact with." },
    { re: /\bbackend\b/i, tip: "The behind-the-scenes engine running on a server that handles data and logic." },
    { re: /\bservers?\b/i, tip: "A computer that stays online to store data and send web pages or info to users." },
    { re: /\bjavascript\b/i, tip: "The main coding language that makes websites interactive." },
    { re: /\btypescript\b/i, tip: "A stricter, safer version of JavaScript used for larger websites and apps." },
    { re: /\bpython\b/i, tip: "A popular, beginner-friendly coding language used for automation, websites, and AI." },
    { re: /\bdocker\b/i, tip: "A tool that packs an app inside a neat box so it runs the same way on any computer." },
    { re: /\bcontainers?\b/i, tip: "A sealed software box that carries everything an app needs to run anywhere." },
    { re: /\bmachine learning\b/i, tip: "Software that learns patterns from examples instead of only fixed rules." },
    { re: /\bneural networks?\b/i, tip: "An AI system loosely inspired by how brain cells connect to spot patterns." },
    { re: /\bllms?\b/i, tip: "Large Language Model — the type of AI behind chatbots like ChatGPT and Gemini." },
    { re: /\bdatabases?\b/i, tip: "An organized digital filing cabinet where an app saves information." },
    { re: /\bplugins?\b/i, tip: "A small add-on that gives an app an extra feature." },
    { re: /\bextensions?\b/i, tip: "An add-on that adds extra features to a browser or app." },
    { re: /\bjson\b/i, tip: "A neat, text-based format apps use to pass data back and forth." },
    { re: /\bhttp\b/i, tip: "The standard rulebook web browsers use to load pages over the internet." },
    { re: /\bsql\b/i, tip: "A language used to ask questions and pull records from a database." },
    { re: /\bcompiler\b/i, tip: "A translator that turns human-written code into instructions a computer can run." },
    { re: /\bruntime\b/i, tip: "The helper environment a computer needs in order to run a program." },
    { re: /\bmetadata\b/i, tip: "Basic label info about something (like its title, author, or date)." },
  ];

  // --- Event wiring ---
  input.addEventListener("input", () => {
    clearBtn.classList.toggle("hidden", !input.value.trim());
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    clearBtn.classList.add("hidden");
    input.focus();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    analyzeInput(input.value);
  });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const repoUrl = chip.getAttribute("data-repo");
      input.value = repoUrl;
      clearBtn.classList.remove("hidden");
      analyzeInput(repoUrl);
    });
  });

  copyBtn.addEventListener("click", async () => {
    if (!lastSummaryText) return;
    try {
      await navigator.clipboard.writeText(lastSummaryText);
      const original = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = original;
      }, 1800);
    } catch {
      showError("Couldn't copy automatically. You can highlight and copy the text instead.");
    }
  });

  clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    renderHistory();
  });

  renderHistory();

  // --- Core flow ---
  async function analyzeInput(raw) {
    hideError();
    const parsed = parseGitHubUrl(raw);
    if (!parsed) {
      showError("That doesn't look like a GitHub link. Try pasting something like https://github.com/facebook/react");
      return;
    }

    const { owner, repo } = parsed;
    setLoading(true, `Opening ${owner}/${repo} on GitHub...`);
    resultEl.classList.add("hidden");

    try {
      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Accept: "application/vnd.github+json" },
      });

      if (repoRes.status === 404) {
        throw new Error(`We couldn't find "${owner}/${repo}". Double-check the link and make sure it's a public page (not private).`);
      }
      if (repoRes.status === 403) {
        const remaining = repoRes.headers.get("X-RateLimit-Remaining");
        if (remaining === "0") {
          throw new Error("GitHub puts a small hourly limit on free lookups, and we hit it. Please wait a little while and try again.");
        }
        throw new Error("GitHub wouldn't let us read that page. Make sure it's publicly visible.");
      }
      if (!repoRes.ok) {
        throw new Error(`GitHub returned an unexpected problem (${repoRes.status}). Please try again.`);
      }

      const repoData = await repoRes.json();
      setLoading(true, `Reading the welcome page and translating tech words for ${repoData.name}...`);

      const [languages, readmeText, contents, latestRelease] = await Promise.all([
        fetchJsonSafe(`https://api.github.com/repos/${owner}/${repo}/languages`),
        fetchReadmeSafe(owner, repo),
        fetchJsonSafe(`https://api.github.com/repos/${owner}/${repo}/contents`),
        fetchJsonSafe(`https://api.github.com/repos/${owner}/${repo}/releases/latest`),
      ]);

      const safeContents = Array.isArray(contents) ? contents : [];
      const hasDocsDir = safeContents.some((item) => item.type === "dir" && /^(docs?|documentation)$/i.test(item.name));
      const docsFolder = hasDocsDir
        ? safeContents.find((item) => item.type === "dir" && /^(docs?|documentation)$/i.test(item.name))
        : null;
      const docsDirContents = docsFolder
        ? await fetchJsonSafe(`https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(docsFolder.name)}`)
        : [];

      const analysis = buildAnalysis({
        repo: repoData,
        languages: languages || {},
        readme: readmeText || "",
        contents: safeContents,
        docsDirContents: Array.isArray(docsDirContents) ? docsDirContents : [],
        latestRelease: latestRelease || null,
      });

      renderAnalysis(repoData, analysis);
      saveToHistory(repoData.full_name, repoData.html_url);
      renderHistory();
      resultEl.classList.remove("hidden");
    } catch (err) {
      showError(err.message || "Something went wrong while reading that link.");
    } finally {
      setLoading(false);
    }
  }

  function parseGitHubUrl(raw) {
    if (!raw) return null;
    let text = raw.trim();

    if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(text)) {
      const [owner, repo] = text.split("/");
      return { owner, repo: repo.replace(/\.git$/i, "") };
    }

    if (/^(www\.)?github\.com\//i.test(text)) {
      text = "https://" + text;
    }

    try {
      const url = new URL(text);
      if (!/(^|\.)github\.com$/i.test(url.hostname)) return null;
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length < 2) return null;
      const owner = parts[0];
      const repo = parts[1].replace(/\.git$/i, "");
      if (!owner || !repo) return null;
      return { owner, repo };
    } catch {
      return null;
    }
  }

  async function fetchJsonSafe(url) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async function fetchReadmeSafe(owner, repo) {
    const data = await fetchJsonSafe(`https://api.github.com/repos/${owner}/${repo}/readme`);
    if (!data || !data.content) return "";
    try {
      const base64 = data.content.replace(/\s/g, "");
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      return new TextDecoder("utf-8").decode(bytes);
    } catch {
      return "";
    }
  }

  // --- Friendly non-technical analysis ---
  function buildAnalysis({ repo, languages, readme, contents, docsDirContents, latestRelease }) {
    const fileNames = contents.map((item) => item.name.toLowerCase());
    const langEntries = Object.entries(languages).sort((a, b) => b[1] - a[1]);
    const totalBytes = langEntries.reduce((sum, [, b]) => sum + b, 0);
    const topLangs = langEntries.map(([name, bytes]) => ({
      name,
      bytes,
      pct: totalBytes > 0 ? Math.round((bytes / totalBytes) * 1000) / 10 : 0,
    }));

    const projectInfo = classifyProject(repo, readme, fileNames, topLangs);
    const downloadInfo = analyzeReleaseDownload(latestRelease, repo);
    const usefulDocs = findUsefulDocs(contents, docsDirContents);
    const safetyInfo = analyzeSafety(repo, fileNames, usefulDocs);
    const localRunInfo = analyzeLocalRun(repo, fileNames, topLangs, downloadInfo, readme);
    const intro = extractIntroSentences(readme, repo.description || "");
    const plainSummary = composeTwoSentenceSummary(repo, projectInfo, intro);
    const fiveAnswers = buildFiveAnswers({ repo, projectInfo, downloadInfo, safetyInfo, localRunInfo, fileNames, topLangs, readme });
    const features = extractFeatures(readme);
    const quickStart = extractQuickStart(readme);
    const stackNotes = buildStackNotes(topLangs, fileNames);
    const structureItems = buildStructureItems(contents);
    const activityNote = describeActivity(repo);
    const trustNote = describeTrust(repo);
    const madeWithSimple = describeMadeWith(topLangs);

    const glossaryCtx = {
      text: [repo.name, repo.description || "", (repo.topics || []).join(" "), intro, readme.slice(0, 2000)]
        .join(" ")
        .toLowerCase(),
      files: fileNames,
      topLangs,
    };
    const glossaryItems = GLOSSARY.filter((g) => g.match(glossaryCtx)).slice(0, 5);

    return {
      projectInfo,
      downloadInfo,
      usefulDocs,
      safetyInfo,
      localRunInfo,
      fiveAnswers,
      plainSummary,
      features,
      topLangs,
      madeWithSimple,
      stackNotes,
      structureItems,
      quickStart,
      activityNote,
      trustNote,
      glossaryItems,
    };
  }

  function findUsefulDocs(contents, docsDirContents) {
    const found = [];
    const seenUrls = new Set();

    for (const item of contents) {
      if (item.type !== "file" || !item.html_url) continue;
      for (const spec of USEFUL_DOC_MAP) {
        if (spec.re.test(item.name)) {
          found.push({ title: spec.title, file: item.name, desc: spec.desc, url: item.html_url });
          seenUrls.add(item.html_url);
          break;
        }
      }
    }

    // Add up to 3 readable guide files from docs/ folder
    let extraCount = 0;
    for (const item of docsDirContents) {
      if (extraCount >= 3) break;
      if (item.type !== "file" || !item.html_url || seenUrls.has(item.html_url)) continue;
      if (!/\.(md|mdx|rst|txt)$/i.test(item.name)) continue;
      if (/^index\./i.test(item.name)) continue;
      const pretty = item.name.replace(/\.(md|mdx|rst|txt)$/i, "").replace(/[-_]+/g, " ");
      const title = pretty.charAt(0).toUpperCase() + pretty.slice(1);
      found.push({ title: `Guide: ${title}`, file: item.path || item.name, desc: "Extra documentation inside the docs folder.", url: item.html_url });
      seenUrls.add(item.html_url);
      extraCount++;
    }

    return found.slice(0, 8);
  }

  function analyzeSafety(repo, fileNames, usefulDocs) {
    const checks = [];
    let score = 0;
    const daysAgo = Math.max(0, Math.floor((Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24)));
    const ageYears = (Date.now() - new Date(repo.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365);

    if (repo.stargazers_count >= 5000) {
      score += 2;
      checks.push({ tone: "good", text: `Widely reviewed by the public (${formatNumber(repo.stargazers_count)} bookmarks).` });
    } else if (repo.stargazers_count >= 250) {
      score += 1;
      checks.push({ tone: "good", text: `Has a solid community watching it (${formatNumber(repo.stargazers_count)} bookmarks).` });
    } else {
      checks.push({ tone: "warn", text: `Few people have bookmarked it yet (${formatNumber(repo.stargazers_count)}), so be extra careful.` });
    }

    if (repo.owner?.type === "Organization") {
      score += 1;
      checks.push({ tone: "good", text: `Run by an organization (${repo.owner.login}) rather than a single anonymous account.` });
    } else {
      checks.push({ tone: "info", text: `Shared by an individual creator (${repo.owner.login}).` });
    }

    if (repo.license?.spdx_id) {
      score += 1;
      checks.push({ tone: "good", text: `Clearly states its legal permission rules (${repo.license.spdx_id}).` });
    } else {
      checks.push({ tone: "warn", text: "No clear license file listed — check before reusing or trusting it." });
    }

    const hasSecurity = fileNames.some((f) => /^security(\.md|\.txt)?$/.test(f)) || usefulDocs.some((d) => d.title === "Security Policy");
    if (hasSecurity) {
      score += 1;
      checks.push({ tone: "good", text: "Includes a Security Policy explaining how to report safety issues." });
    }

    if (fileNames.includes(".github")) {
      score += 1;
      checks.push({ tone: "good", text: "Uses automated GitHub checks to catch mistakes." });
    }

    if (repo.archived) {
      score -= 1;
      checks.push({ tone: "warn", text: "Retired (archived) — old software no longer gets security fixes." });
    } else if (daysAgo <= 90) {
      score += 1;
      checks.push({ tone: "good", text: `Actively maintained (last updated ${formatRelativeDays(daysAgo)}).` });
    } else if (daysAgo > 365) {
      score -= 1;
      checks.push({ tone: "warn", text: `Hasn't been updated in over a year (${formatRelativeDays(daysAgo)}).` });
    } else {
      checks.push({ tone: "info", text: `Last updated ${formatRelativeDays(daysAgo)}.` });
    }

    if (ageYears >= 1) {
      checks.push({ tone: "good", text: `Has been around for over ${Math.floor(ageYears)} ${Math.floor(ageYears) === 1 ? "year" : "years"}.` });
    }

    let verdict = "Mixed signals — check carefully";
    let verdictTone = "info";
    if (repo.archived) {
      verdict = "Caution: retired project";
      verdictTone = "warn";
    } else if (score >= 5) {
      verdict = "Strong public trust signals";
      verdictTone = "good";
    } else if (score <= 1) {
      verdict = "Be cautious — limited history";
      verdictTone = "warn";
    }

    return { verdict, verdictTone, checks: checks.slice(0, 6) };
  }

  function analyzeLocalRun(repo, fileNames, topLangs, downloadInfo, readme) {
    const readmeLow = readme.toLowerCase();
    const notes = [];
    let verdict = "Possible with setup";
    let verdictTone = "info";
    let summary = "This isn't a one-click app, but a tech-savvy person can usually run it on a computer.";

    const hasDocker = fileNames.includes("dockerfile") || fileNames.includes("docker-compose.yml") || fileNames.includes("docker-compose.yaml");
    const hasNode = fileNames.includes("package.json");
    const hasPython = fileNames.includes("requirements.txt") || fileNames.includes("pyproject.toml") || fileNames.includes("setup.py");
    const hasRust = fileNames.includes("cargo.toml");
    const hasGo = fileNames.includes("go.mod");
    const hasJava = fileNames.includes("pom.xml") || fileNames.includes("build.gradle");
    const hasEnvExample = fileNames.some((f) => f.includes(".env.example") || f.includes(".env.sample"));
    const isDocsOnly = topLangs.length === 0 || /awesome[- ]/.test(repo.name.toLowerCase());

    if (isDocsOnly) {
      verdict = "No need to run anything";
      verdictTone = "good";
      summary = "This is just readable text, links, or notes — you can view everything straight in your web browser.";
      notes.push({ tone: "good", text: "Works on any phone or computer with zero installation." });
    } else if (downloadInfo.hasDownload) {
      verdict = "Yes — ready download available";
      verdictTone = "good";
      summary = "You likely can download and run this directly on your own computer without coding.";
      notes.push({ tone: "good", text: downloadInfo.desc });
    } else if (hasDocker) {
      verdict = "Yes — via Docker (sealed box)";
      verdictTone = "info";
      summary = "It includes a Docker setup so a tech-savvy user can run it privately on a laptop or home server.";
      notes.push({ tone: "info", text: "Requires installing the free Docker app first." });
    } else if (hasNode || hasPython || hasRust || hasGo || hasJava) {
      verdict = "Yes — needs a developer setup";
      verdictTone = "info";
      summary = "It can run locally on a computer, though it requires installing a helper tool and typing a few setup commands.";
    } else {
      verdict = "Unclear — check the welcome page";
      verdictTone = "warn";
      summary = "We didn't spot a standard installer or setup file. Check the original GitHub page for instructions.";
    }

    if (!isDocsOnly) {
      if (hasNode) notes.push({ tone: "info", text: "Needs Node.js (a free JavaScript tool) to run locally." });
      if (hasPython) notes.push({ tone: "info", text: "Needs Python installed on the computer." });
      if (hasRust) notes.push({ tone: "info", text: "Needs Rust (Cargo) to build from the raw code." });
      if (hasGo) notes.push({ tone: "info", text: "Needs Go installed to build from the raw code." });
      if (hasJava) notes.push({ tone: "info", text: "Needs Java installed on the computer." });
      if (hasEnvExample || /\bapi[_ ]?key\b/.test(readmeLow)) {
        notes.push({ tone: "warn", text: "May require a personal API key or settings file (.env) to work fully." });
      }
      if (/\b(cuda|nvidia|gpu|vram)\b/.test(readmeLow)) {
        notes.push({ tone: "warn", text: "Mentions a graphics card (GPU) — may need a powerful computer." });
      }
    }

    const steps = [];
    const cloneCmd = `git clone ${repo.html_url}.git`;

    if (isDocsOnly) {
      steps.push("Nothing to install — just click 'Open original GitHub page' above and read.");
    } else if (downloadInfo.hasDownload) {
      steps.push("Click the 'View Downloads' button near the top of this page.");
      steps.push("Pick the file that matches your device (Windows, Mac, Linux, or Android).");
      steps.push("Open the downloaded file to install or launch it like a normal app.");
    } else if (hasDocker) {
      steps.push("Install Docker Desktop (free) on your computer.");
      steps.push(`Download this project with Git: <code>${escapeHtml(cloneCmd)}</code>`);
      steps.push(fileNames.some((f) => f.startsWith("docker-compose"))
        ? "Open that folder in your terminal and run <code>docker compose up</code>."
        : "Follow the Docker instructions inside the project's welcome page (README).");
    } else if (hasNode) {
      steps.push("Install Node.js (free) on your computer.");
      steps.push(`Download this project: <code>${escapeHtml(cloneCmd)}</code>`);
      steps.push("Inside the folder, run <code>npm install</code> to grab its helper tools.");
      steps.push("Check the project's README for the final start command (usually <code>npm start</code> or <code>npm run dev</code>).");
    } else if (hasPython) {
      steps.push("Install Python (free) on your computer.");
      steps.push(`Download this project: <code>${escapeHtml(cloneCmd)}</code>`);
      steps.push(fileNames.includes("requirements.txt")
        ? "Inside the folder, run <code>pip install -r requirements.txt</code>."
        : "Follow the Python install step in the project's welcome page (README).");
      steps.push("Run the start command listed in the README.");
    } else if (hasRust) {
      steps.push("Install Rust (free, includes Cargo) on your computer.");
      steps.push(`Download this project: <code>${escapeHtml(cloneCmd)}</code>`);
      steps.push("Inside the folder, run <code>cargo run</code> (or <code>cargo build --release</code>).");
    } else if (hasGo) {
      steps.push("Install Go (free) on your computer.");
      steps.push(`Download this project: <code>${escapeHtml(cloneCmd)}</code>`);
      steps.push("Inside the folder, run <code>go run .</code> or follow the README.");
    } else {
      steps.push("Open the original GitHub page and read the 'Getting Started' or 'Install' section in the README.");
    }

    return { verdict, verdictTone, summary, notes: notes.slice(0, 5), steps };
  }

  function analyzeReleaseDownload(release, repo) {
    if (!release || !release.html_url) {
      return {
        hasDownload: false,
        title: "No ready-made installer found",
        desc: "There isn't a packaged download in GitHub's Releases section. This is mostly source code or a page you read online.",
        url: null,
      };
    }

    const assets = Array.isArray(release.assets) ? release.assets : [];
    const platforms = new Set();
    for (const asset of assets) {
      const name = String(asset.name || "").toLowerCase();
      if (/\.(exe|msi)$/.test(name) || /win(dows|32|64)?/.test(name)) platforms.add("Windows");
      if (/\.(dmg|pkg)$/.test(name) || /mac(os)?|darwin/.test(name)) platforms.add("Mac");
      if (/\.(appimage|deb|rpm)$/.test(name) || /linux/.test(name)) platforms.add("Linux");
      if (/\.apk$/.test(name)) platforms.add("Android");
    }

    const version = release.tag_name ? ` (${release.tag_name})` : "";
    if (platforms.size > 0) {
      return {
        hasDownload: true,
        title: `Ready-to-download version found${version}!`,
        desc: `Available files look compatible with: ${Array.from(platforms).join(", ")}.`,
        url: release.html_url,
      };
    }

    if (assets.length > 0) {
      return {
        hasDownload: true,
        title: `Latest download available${version}`,
        desc: `The creators published ${assets.length} downloadable ${assets.length === 1 ? "file" : "files"} on GitHub.`,
        url: release.html_url,
      };
    }

    return {
      hasDownload: false,
      title: `No ready-made installer found`,
      desc: `There is a release note${version}, but no easy installer file to double-click.`,
      url: release.html_url,
    };
  }

  function classifyProject(repo, readme, fileNames, topLangs) {
    const text = [
      repo.name,
      repo.description || "",
      (repo.topics || []).join(" "),
      readme.slice(0, 2500),
    ]
      .join(" ")
      .toLowerCase();

    if (/awesome[- ]/.test(repo.name.toLowerCase()) || /\bcurated list\b/.test(text)) {
      return {
        badge: "Collection of Links",
        tone: "good",
        analogy: "a carefully organized bookmark folder or magazine recommending the best resources on a topic.",
        usabilityTitle: "Yes — you can read this right on GitHub (no coding needed!)",
        usabilityDesc: "This isn't software you have to install. It's a hand-picked list of helpful links, tools, or articles that anyone can browse.",
        nextStep: "Open the original GitHub page and scroll down to browse the links.",
        friendRole: "a curated directory of useful links",
      };
    }
    if (/\b(tutorial|course|handbook|cheatsheet|roadmap|learn|guide|interview)\b/.test(text)) {
      return {
        badge: "Guide / Learning Material",
        tone: "good",
        analogy: "a free online textbook, recipe book, or step-by-step study guide.",
        usabilityTitle: "Yes — you can read and learn from this right away (no coding needed!)",
        usabilityDesc: "Think of it like a free online book, checklist, or study guide.",
        nextStep: "Open the GitHub page and read through the guide at your own pace.",
        friendRole: "a free guide or learning resource",
      };
    }
    if (/\b(video|audio|downloader|youtube|media|ffmpeg|streaming)\b/.test(text)) {
      return {
        badge: "Media / Download Tool",
        tone: "info",
        analogy: "a Swiss Army knife for saving, converting, or playing video and audio files.",
        usabilityTitle: "It's a real tool you can use — usually with a small setup step",
        usabilityDesc: "People use this to work with videos or audio files. It may run through typed commands rather than a normal app window.",
        nextStep: "Check if there is a download below — otherwise ask a tech-savvy friend to help set it up.",
        friendRole: "a handy tool for working with video or audio",
      };
    }
    if (/\b(browser extension|chrome extension|firefox addon)\b/.test(text)) {
      return {
        badge: "Browser Add-on",
        tone: "good",
        analogy: "a tiny gadget you clip onto Chrome or Firefox to give it a new trick.",
        usabilityTitle: "An add-on for your web browser (like Chrome or Firefox)",
        usabilityDesc: "Once added to your browser, it adds an extra feature to the websites you visit.",
        nextStep: "Check the project's website or README for a Chrome/Firefox store link.",
        friendRole: "a browser add-on",
      };
    }
    if (/\b(cli|command[- ]line|terminal tool)\b/.test(text) || fileNames.includes("cmd")) {
      return {
        badge: "Text-Command Tool",
        tone: "info",
        analogy: "an assistant you text short orders to instead of clicking icons with a mouse.",
        usabilityTitle: "It's a real tool, but it doesn't have normal buttons or windows",
        usabilityDesc: "You run it by typing short commands into a text box (called a terminal). Mostly used by tech-savvy folks.",
        nextStep: "If you don't use typed commands, look for a visual app version or check the official website.",
        friendRole: "a tool controlled by typing short commands",
      };
    }
    if (/\b(rest api|graphql api|web framework|http server|backend framework|fastapi|express|django|flask)\b/.test(text)) {
      return {
        badge: "Behind-the-Scenes Kit",
        tone: "warn",
        analogy: "the engine and plumbing inside a building — essential, but you don't click on it directly.",
        usabilityTitle: "Made for programmers — not a regular app you open",
        usabilityDesc: "Software developers use this behind the scenes to build websites and online apps faster.",
        nextStep: "Unless you are building software (or hiring someone who is), you can safely bookmark or move on.",
        friendRole: "a behind-the-scenes toolkit that programmers use to build websites and apps",
      };
    }
    if (/\b(ui library|javascript library|component library|frontend framework|building user interfaces|react)\b/.test(text)) {
      return {
        badge: "Website Building Block",
        tone: "warn",
        analogy: "a box of LEGO bricks for building websites — programmers snap the pieces together into real apps.",
        usabilityTitle: "Made for programmers — not a regular app you download",
        usabilityDesc: "Think of it like LEGO bricks for building websites and apps. Developers use it so they don't have to build every button from scratch.",
        nextStep: "You don't need to install this yourself — it's something websites use under the hood.",
        friendRole: "a set of building blocks that programmers use to design websites and apps",
      };
    }
    if (/\b(machine learning|deep learning|neural network|llm|transformer|dataset|nlp)\b/.test(text)) {
      return {
        badge: "AI Project",
        tone: "info",
        analogy: "a trained digital brain or recipe for teaching computers to recognize patterns.",
        usabilityTitle: "An AI / smart-software project",
        usabilityDesc: "Some AI projects include a web page you can try, while others are meant for programmers and researchers to run on their own computers.",
        nextStep: "Look for an 'Official website' link below to see if there's an easy demo you can try.",
        friendRole: "an AI or machine-learning project",
      };
    }
    if (/\b(mobile app|ios|android|flutter|react native)\b/.test(text)) {
      return {
        badge: "Phone App / Kit",
        tone: "info",
        analogy: "either a phone app itself or the toolkit used to build one.",
        usabilityTitle: "Related to phone apps (iPhone or Android)",
        usabilityDesc: "It's either a mobile app itself or a kit developers use to build mobile apps.",
        nextStep: "Check the download box below (for Android .apk files) or the official website for App Store links.",
        friendRole: "a phone-app project",
      };
    }
    if (/\b(game|engine|unity|godot|opengl|vulkan)\b/.test(text)) {
      return {
        badge: "Game / Game Tool",
        tone: "info",
        analogy: "a playable game or the workshop tools creators use to build games.",
        usabilityTitle: "Built for making or playing games",
        usabilityDesc: "Check the project's website or Downloads section if you just want to play it.",
        nextStep: "Check the download box below for a ready-to-play file.",
        friendRole: "a game or game-making tool",
      };
    }
    if (fileNames.includes("dockerfile")) {
      return {
        badge: "Self-Hosted App",
        tone: "info",
        analogy: "a website or app you can run on your own computer instead of paying a monthly subscription.",
        usabilityTitle: "An app people run on their own computer or private server",
        usabilityDesc: "Instead of signing up on a company's website, tech-savvy users can run their own copy of this.",
        nextStep: "Look for a hosted website link, or ask a developer friend if you want your own private copy.",
        friendRole: "an app you can run on your own server",
      };
    }
    if (topLangs.length === 0) {
      return {
        badge: "Reading / Notes",
        tone: "good",
        analogy: "a shared notebook or digital binder of information.",
        usabilityTitle: "Looks like text, notes, or links you can read right here",
        usabilityDesc: "There isn't heavy programming code here — mostly documentation or resources.",
        nextStep: "Open the GitHub page and scroll down to read the notes.",
        friendRole: "a collection of notes or documents",
      };
    }

    return {
      badge: "Open-Source Project",
      tone: "info",
      analogy: "a shared kitchen recipe — anyone can see how it's made and cook their own copy.",
      usabilityTitle: "A shared software project",
      usabilityDesc: "GitHub stores the raw recipe (code) for this project. If it's an app meant for everyday users, there is usually a website link or a download button.",
      nextStep: "Check the download box below or click the official website link if one is listed.",
      friendRole: "a free, public software project",
    };
  }

  function composeTwoSentenceSummary(repo, info, intro) {
    // Strictly 2 simple, jargon-free sentences
    let first = "";
    let second = "";

    if (intro) {
      const split = softenJargon(intro).match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
      const clean = split.map((s) => s.trim()).filter((s) => s.length >= 15);
      if (clean[0]) first = ensurePeriod(clean[0]);
      if (clean[1]) second = ensurePeriod(clean[1]);
    }

    if (!first) {
      first = repo.description
        ? ensurePeriod(softenJargon(repo.description))
        : `${repo.name} is ${info.friendRole} shared publicly by ${repo.owner.login}.`;
    }

    if (!second) {
      if (repo.archived) {
        second = "The creators retired this project, so it is no longer getting updates.";
      } else {
        second = `In short, it is ${info.friendRole} that you can explore for free on GitHub.`;
      }
    }

    return `${first} ${second}`;
  }

  function buildFiveAnswers({ repo, projectInfo, downloadInfo, safetyInfo, localRunInfo, fileNames, topLangs, readme }) {
    const readmeLow = readme.toLowerCase();
    const isDocsOnly = topLangs.length === 0 || /awesome[- ]/.test(repo.name.toLowerCase());
    const hasDocker = fileNames.includes("dockerfile") || fileNames.includes("docker-compose.yml") || fileNames.includes("docker-compose.yaml");
    const hasNode = fileNames.includes("package.json");
    const hasPython = fileNames.includes("requirements.txt") || fileNames.includes("pyproject.toml") || fileNames.includes("setup.py");
    const hasRust = fileNames.includes("cargo.toml");
    const hasGo = fileNames.includes("go.mod");
    const hasJava = fileNames.includes("pom.xml") || fileNames.includes("build.gradle");
    const hasGpu = /\b(cuda|nvidia|gpu|vram)\b/.test(readmeLow);
    const needsKey = fileNames.some((f) => f.includes(".env.example") || f.includes(".env.sample")) || /\b(api[_ ]?key|access token|openai_api_key|gemini_api_key)\b/.test(readmeLow);
    const mentionsPaid = /\b(paid plan|pricing|subscription|pro plan|enterprise plan|billing)\b/.test(readmeLow);

    // 2. Who is it for, and a real example
    const badge = projectInfo.badge;
    let who = "Curious readers and people who want to explore or use this software.";
    let example = `Example: Someone interested in ${repo.name} opens the page to read what it does or grab a download.`;

    if (badge === "Collection of Links") {
      who = "Anyone looking for trustworthy, hand-picked links on this topic — no coding needed.";
      example = "Example: You open the page, scroll to a category you care about, and click straight to the best free tools or articles people recommend.";
    } else if (badge === "Guide / Learning Material") {
      who = "Beginners, students, or anyone trying to learn a new topic step by step.";
      example = "Example: You bookmark this link like a free online textbook and read one section at a time.";
    } else if (badge === "Media / Download Tool") {
      who = "People who save, convert, or organize videos, music, or media files.";
      example = "Example: You paste a video link into the tool to save a copy for offline watching.";
    } else if (badge === "Browser Add-on") {
      who = "Everyday web users who want an extra feature inside Chrome, Firefox, or similar browsers.";
      example = "Example: You add it to your browser once, and it automatically adds a handy button or filter on websites you visit.";
    } else if (badge === "Text-Command Tool") {
      who = "Tech-savvy users and programmers who are comfortable typing short text commands.";
      example = "Example: Instead of clicking through menus, a user types one short command to finish a repetitive computer chore in seconds.";
    } else if (badge === "Behind-the-Scenes Kit") {
      who = "Software developers who build websites, apps, or online services.";
      example = "Example: A developer uses this behind the scenes so a login page, booking system, or mobile app can save and load data reliably.";
    } else if (badge === "Website Building Block") {
      who = "Web and app developers designing screens, buttons, and layouts.";
      example = "Example: A programmer building an online store uses this so the shopping cart updates instantly without reloading the whole page.";
    } else if (badge === "AI Project") {
      who = "Researchers, developers, or curious users exploring smart software and AI.";
      example = "Example: Someone tries the demo website (if offered) or runs the AI model on a computer to summarize text, generate images, or answer questions.";
    } else if (badge === "Phone App / Kit") {
      who = "Phone users (if there's a download) or developers building iPhone and Android apps.";
      example = "Example: You install the app on your phone, or a developer reuses its pieces to build a new mobile app faster.";
    } else if (badge === "Game / Game Tool") {
      who = "Gamers looking to play, or creators building their own games.";
      example = "Example: You download the latest release to play, or open the tools to design levels and characters.";
    } else if (badge === "Self-Hosted App") {
      who = "Privacy-minded people or small teams who prefer running their own copy of an app.";
      example = "Example: Instead of paying a monthly fee for an online service, someone runs this on their own computer or home server.";
    }

    // 3. What do I need to use it? (Computer, accounts, cost)
    let computer = "A regular Windows, Mac, or Linux computer.";
    if (isDocsOnly) {
      computer = "Any phone, tablet, or computer with a web browser.";
    } else if (downloadInfo.hasDownload) {
      computer = downloadInfo.desc.replace(/^Available files look compatible with:\s*/i, "Compatible with: ");
    } else if (hasGpu) {
      computer = "A powerful computer with a dedicated graphics card (GPU) is likely needed.";
    }

    let accounts = "No account needed just to read or download on GitHub.";
    if (needsKey) {
      accounts = "You'll likely need an account and a secret API key from an outside service to unlock all features.";
    } else if (/\b(sign up|log in|login|oauth)\b/.test(readmeLow)) {
      accounts = "May ask you to sign in or connect an account depending on which features you use.";
    }

    let cost = repo.license?.spdx_id
      ? "Free to download and use (open-source)."
      : "Free to view on GitHub — check the license file before commercial use.";
    if (mentionsPaid) {
      cost = "The code here is free to view, though the creators may also offer a paid hosted plan or extra paid features.";
    } else if (needsKey) {
      cost += " Outside services (like AI APIs) may charge their own usage fees.";
    }

    // 4. Is it hard to install? (Easy, Medium, Hard + reason)
    let difficulty = "Medium";
    let difficultyClass = "medium";
    let reason = "You don't need to be an expert, though it takes a few setup steps.";

    if (isDocsOnly) {
      difficulty = "Easy";
      difficultyClass = "easy";
      reason = "There is nothing to install — you just open the page and read.";
    } else if (downloadInfo.hasDownload) {
      difficulty = "Easy";
      difficultyClass = "easy";
      reason = "There is a ready-made download file you can grab without touching any code.";
    } else if (badge === "Browser Add-on") {
      difficulty = "Easy";
      difficultyClass = "easy";
      reason = "Browser add-ons usually install in one or two clicks from Chrome or Firefox's store.";
    } else if (hasDocker) {
      difficulty = "Medium";
      difficultyClass = "medium";
      reason = "You need to install Docker first and run one or two typed commands.";
    } else if (hasNode || hasPython) {
      difficulty = "Medium";
      difficultyClass = "medium";
      reason = `It has standard setup files, so you install ${hasNode ? "Node.js" : "Python"} and run a couple of typed commands.`;
    } else if (hasGpu || hasRust || hasGo || hasJava || needsKey) {
      difficulty = "Hard";
      difficultyClass = "hard";
      const extras = [];
      if (hasGpu) extras.push("a graphics card setup");
      if (needsKey) extras.push("API keys/accounts");
      if (hasRust || hasGo || hasJava) extras.push("compiling the code from scratch");
      reason = `It usually requires ${extras.length > 0 ? extras.join(" and ") : "technical developer tools"} to get running.`;
    } else {
      difficulty = "Hard";
      difficultyClass = "hard";
      reason = "There is no ready-made installer or simple setup file, so a programmer would likely need to help.";
    }

    // 5. Can I trust it? (Last update, license, warnings)
    const updatedDate = new Date(repo.pushed_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    const daysAgo = Math.max(0, Math.floor((Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24)));
    const lastUpdate = `${updatedDate} (${formatRelativeDays(daysAgo)})`;
    const licenseShort = repo.license?.spdx_id
      ? `${repo.license.spdx_id} — ${repo.license.spdx_id === "MIT" || repo.license.spdx_id === "Apache-2.0" || repo.license.spdx_id === "BSD-3-Clause" ? "generally free to use with credit" : "check the LICENSE file for rules"}`
      : "No license listed (be careful before reusing it)";

    const warnings = [];
    if (repo.archived) warnings.push("Retired project — no more updates or security fixes.");
    else if (daysAgo > 365) warnings.push("Hasn't been updated in over a year.");
    if (!repo.license?.spdx_id) warnings.push("Missing a clear license.");
    if (repo.stargazers_count < 100) warnings.push("Very few people have bookmarked it so far.");
    if (needsKey) warnings.push("Asks for API keys or passwords — never share yours publicly.");
    if (safetyInfo.checks.every((c) => !/Security Policy/i.test(c.text))) {
      warnings.push("No separate Security Policy file listed.");
    }

    return {
      who,
      example,
      computer,
      accounts,
      cost,
      difficulty,
      difficultyClass,
      reason,
      lastUpdate,
      licenseShort,
      warnings,
    };
  }

  function composeFriendlySummary(repo, info, intro) {
    if (intro) {
      const softened = softenJargon(intro);
      if (repo.archived) {
        return `${softened} Heads up: the creators retired this project, so it's no longer getting updates.`;
      }
      return softened;
    }

    const base = repo.description
      ? ensurePeriod(softenJargon(repo.description))
      : `${repo.name} is ${info.friendRole} shared publicly on GitHub by ${repo.owner.login}.`;

    return repo.archived
      ? `${base} Heads up: the creators retired this project, so it's no longer getting updates.`
      : base;
  }

  // Lightly clarifies the most confusing developer words inside extracted sentences
  function softenJargon(text) {
    return text
      .replace(/\bopen[- ]source\b/gi, "free and open-source")
      .replace(/\brepository\b/gi, "project")
      .replace(/\bcommand[- ]line program\b/gi, "text-command tool")
      .replace(/\bcommand[- ]line interface\b/gi, "text-command tool")
      .replace(/\bfeature[- ]rich\b/gi, "packed with useful features")
      .replace(/\s+/g, " ")
      .trim();
  }

  function extractIntroSentences(readme, fallbackDesc) {
    if (!readme) return fallbackDesc ? ensurePeriod(fallbackDesc) : "";

    const cleaned = stripMarkdownNoise(readme);
    const blocks = cleaned
      .split(/\n{2,}/)
      .map((b) => b.replace(/\s+/g, " ").trim())
      .filter((b) => isUsefulParagraph(b));

    const sentences = [];
    let totalLen = 0;

    for (const block of blocks.slice(0, 3)) {
      const split = block.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
      for (const rawS of split) {
        const s = rawS.trim();
        if (s.length < 25) continue;
        if (isBoilerplateSentence(s)) continue;
        sentences.push(ensurePeriod(s));
        totalLen += s.length;
        if (sentences.length >= 2 || totalLen >= 250) break;
      }
      if (sentences.length >= 2 || totalLen >= 250) break;
    }

    if (sentences.length === 0 && fallbackDesc) {
      return ensurePeriod(fallbackDesc);
    }
    return sentences.join(" ");
  }

  function stripMarkdownNoise(md) {
    return md
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/```[\s\S]*?```/g, "\n\n")
      .replace(/<(img|picture|source|br|hr)[^>]*>/gi, "")
      .replace(/<\/?(div|p|span|a|h[1-6]|center|strong|em|b|i|sup|sub|small|table|thead|tbody|tr|td|th|details|summary)[^>]*>/gi, " ")
      .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/^\s*\[[^\]]+\]:\s*\S+.*$/gm, "")
      .replace(/^#{1,6}\s+.*$/gm, "\n\n")
      .replace(/^[-*_]{3,}\s*$/gm, "\n\n")
      .replace(/[`*_~]+/g, "")
      .replace(/^\s*>\s?/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function isUsefulParagraph(text) {
    if (text.length < 35) return false;
    if (/^[-*•|]\s/.test(text)) return false;
    const urlCount = (text.match(/https?:\/\//g) || []).length;
    if (urlCount >= 2 && text.length < 180) return false;
    const letterRatio = (text.match(/[a-zA-Z]/g) || []).length / text.length;
    if (letterRatio < 0.55) return false;
    return true;
  }

  function isBoilerplateSentence(s) {
    const low = s.toLowerCase();
    return (
      low.startsWith("table of contents") ||
      low.startsWith("contents") ||
      low.startsWith("read this in") ||
      low.startsWith("english |") ||
      low.includes("star this repo") ||
      low.includes("buy me a coffee") ||
      low.includes("pull request") ||
      low.includes("license:") ||
      /^\s*\d+\.\s/.test(s)
    );
  }

  function extractFeatures(readme) {
    if (!readme) return [];
    const lines = readme.split(/\r?\n/);
    const featureHeadingRe = /^#{1,4}\s+(features?|highlights?|key features?|what it does|capabilities|why\b|about)/i;
    const anyHeadingRe = /^#{1,4}\s+/;

    let inSection = false;
    const bullets = [];

    for (const line of lines) {
      if (featureHeadingRe.test(line)) {
        inSection = true;
        continue;
      }
      if (inSection && anyHeadingRe.test(line)) {
        break;
      }
      if (inSection) {
        const match = line.match(/^\s*[-*•]\s+(.+)/);
        if (match) {
          const cleaned = softenJargon(cleanInlineMarkdown(match[1]));
          if (cleaned.length >= 10 && cleaned.length <= 180) {
            bullets.push(cleaned);
          }
          if (bullets.length >= 5) break;
        }
      }
    }
    return bullets;
  }

  function extractQuickStart(readme) {
    if (!readme) return null;
    const sectionRe = /^#{1,4}\s+(install|installation|getting started|quick\s*start|usage|how to use|setup)/i;
    const anyHeadingRe = /^#{1,4}\s+/;
    const lines = readme.split(/\r?\n/);

    let inSection = false;
    let inCode = false;
    let codeLines = [];

    for (const line of lines) {
      if (!inSection && sectionRe.test(line)) {
        inSection = true;
        continue;
      }
      if (inSection) {
        if (!inCode && anyHeadingRe.test(line)) break;
        if (line.trim().startsWith("```")) {
          if (!inCode) {
            inCode = true;
            continue;
          } else {
            break;
          }
        }
        if (inCode) {
          codeLines.push(line);
          if (codeLines.length >= 8) break;
        }
      }
    }

    const code = codeLines.join("\n").trim();
    if (!code) return null;
    return {
      note: "These are commands programmers type into their computer to install or try it. You can safely skip this if you're just browsing.",
      code,
    };
  }

  function describeMadeWith(topLangs) {
    if (topLangs.length === 0) {
      return "This page is mostly plain text, links, or notes — not a traditional computer program.";
    }
    const main = topLangs[0].name;
    const desc = LANGUAGE_SIMPLE[main];
    if (desc) {
      return `Mostly written in ${main}, which is ${desc}.`;
    }
    return `Mostly written in a coding language called ${main}.`;
  }

  function buildStackNotes(topLangs, fileNames) {
    const notes = [];
    if (fileNames.includes("package.json")) {
      notes.push("It runs on JavaScript tools that web developers commonly use.");
    }
    if (fileNames.includes("requirements.txt") || fileNames.includes("pyproject.toml") || fileNames.includes("setup.py")) {
      notes.push("It's packaged as a Python project.");
    }
    if (fileNames.includes("dockerfile") || fileNames.includes("docker-compose.yml") || fileNames.includes("docker-compose.yaml")) {
      notes.push("It includes a Docker recipe so it can run reliably on almost any computer.");
    }
    if (fileNames.includes(".github")) {
      notes.push("The creators set up automatic checks to help keep mistakes out.");
    }
    return notes;
  }

  function buildStructureItems(contents) {
    if (!contents.length) return [];
    return contents
      .map((item) => {
        const desc = FILE_SIMPLE[item.name.toLowerCase()];
        return desc ? { name: item.name + (item.type === "dir" ? "/" : ""), desc } : null;
      })
      .filter(Boolean)
      .slice(0, 7);
  }

  function describeActivity(repo) {
    const daysAgo = Math.max(0, Math.floor((Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24)));
    if (repo.archived) return `No — it was retired. (Last updated ${formatRelativeDays(daysAgo)}.)`;
    if (daysAgo <= 14) return `Yes, very active! (Last updated ${formatRelativeDays(daysAgo)}.)`;
    if (daysAgo <= 90) return `Yes, actively cared for. (Last updated ${formatRelativeDays(daysAgo)}.)`;
    if (daysAgo <= 365) return `Occasionally updated. (Last updated ${formatRelativeDays(daysAgo)}.)`;
    return `Quiet — it hasn't changed in a while (last updated ${formatRelativeDays(daysAgo)}).`;
  }

  function describeTrust(repo) {
    const s = repo.stargazers_count;
    if (s >= 50000) return `Very well-known and trusted — over ${formatNumber(s)} people bookmarked it.`;
    if (s >= 10000) return `Very popular and widely used — ${formatNumber(s)} people bookmarked it.`;
    if (s >= 1000) return `Well-liked by a solid community — ${formatNumber(s)} people bookmarked it.`;
    if (s >= 100) return `A smaller, growing project — ${formatNumber(s)} people bookmarked it.`;
    return `A small or newer project — ${formatNumber(s)} people bookmarked it so far.`;
  }

  function cleanInlineMarkdown(text) {
    return text
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/[`*_~]+/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function ensurePeriod(s) {
    const trimmed = s.trim();
    if (!trimmed) return "";
    return /[.!?]$/.test(trimmed) ? trimmed : trimmed + ".";
  }

  function formatNumber(n) {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "k";
    return String(n);
  }

  function formatRelativeDays(days) {
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 30) return `${days} days ago`;
    const months = Math.floor(days / 30);
    if (months === 1) return "1 month ago";
    if (months < 12) return `${months} months ago`;
    const years = Math.floor(days / 365);
    return years === 1 ? "1 year ago" : `${years} years ago`;
  }

  // --- Render ---
  function renderAnalysis(repo, a) {
    document.getElementById("repo-avatar").src = repo.owner.avatar_url;
    document.getElementById("repo-avatar").alt = `${repo.owner.login} avatar`;
    document.getElementById("repo-name").textContent = repo.name;
    document.getElementById("repo-type-badge").textContent = a.projectInfo.badge;
    document.getElementById("repo-archived-badge").classList.toggle("hidden", !repo.archived);
    document.getElementById("repo-creator").textContent = `Created by ${repo.owner.login}`;

    const link = document.getElementById("repo-link");
    link.href = repo.html_url;
    link.textContent = "Open original GitHub page";

    // 1. What is this? (2 plain sentences with hover/tap tooltips)
    const { html: annotatedSummary, count: tipCount } = annotateTermsWithTooltips(a.plainSummary);
    document.getElementById("q-what").innerHTML = annotatedSummary;
    document.getElementById("tooltip-hint").classList.toggle("hidden", tipCount === 0);

    // 2. Who is it for, and what can I do with it?
    document.getElementById("q-who").textContent = a.fiveAnswers.who;
    document.getElementById("q-example").textContent = a.fiveAnswers.example;

    // 3. What do I need to use it?
    const needList = document.getElementById("q-need-list");
    needList.innerHTML = "";
    [
      { label: "Computer:", val: a.fiveAnswers.computer },
      { label: "Accounts:", val: a.fiveAnswers.accounts },
      { label: "Cost:", val: a.fiveAnswers.cost },
    ].forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${escapeHtml(item.label)}</strong> ${escapeHtml(item.val)}`;
      needList.appendChild(li);
    });

    // 4. Is it hard to install?
    const diffBadge = document.getElementById("q-install-badge");
    diffBadge.textContent = a.fiveAnswers.difficulty;
    diffBadge.className = `difficulty-badge ${a.fiveAnswers.difficultyClass}`;
    document.getElementById("q-install-reason").textContent = a.fiveAnswers.reason;

    // 5. Can I trust it?
    const qTrustList = document.getElementById("q-trust-list");
    qTrustList.innerHTML = "";
    const trustRows = [
      { label: "Last update:", val: a.fiveAnswers.lastUpdate },
      { label: "License:", val: a.fiveAnswers.licenseShort },
      {
        label: "Warnings:",
        val: a.fiveAnswers.warnings.length > 0 ? a.fiveAnswers.warnings.join(" ") : "No major warning signs spotted in public info.",
      },
    ];
    trustRows.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${escapeHtml(item.label)}</strong> ${escapeHtml(item.val)}`;
      qTrustList.appendChild(li);
    });

    // Everyday analogy
    const analogyBox = document.getElementById("analogy-box");
    if (a.projectInfo.analogy) {
      document.getElementById("analogy-text").textContent = a.projectInfo.analogy;
      analogyBox.classList.remove("hidden");
    } else {
      analogyBox.classList.add("hidden");
    }

    // Usability banner
    const banner = document.getElementById("usability-banner");
    banner.className = "usability-banner" + (a.projectInfo.tone === "good" ? " tone-good" : a.projectInfo.tone === "warn" ? " tone-warn" : "");
    document.getElementById("usability-title").textContent = a.projectInfo.usabilityTitle;
    document.getElementById("usability-desc").textContent = a.projectInfo.usabilityDesc;

    // Ready-to-download check
    const downloadBox = document.getElementById("download-box");
    const downloadLink = document.getElementById("download-link");
    downloadBox.className = "download-box" + (a.downloadInfo.hasDownload ? " has-download" : "");
    document.getElementById("download-title").textContent = a.downloadInfo.title;
    document.getElementById("download-desc").textContent = a.downloadInfo.desc;
    if (a.downloadInfo.url) {
      downloadLink.href = a.downloadInfo.url;
      downloadLink.classList.remove("hidden");
    } else {
      downloadLink.classList.add("hidden");
    }
    downloadBox.classList.remove("hidden");

    // What should you do next?
    const nextStepBox = document.getElementById("next-step-box");
    if (a.projectInfo.nextStep) {
      document.getElementById("next-step-text").textContent = a.projectInfo.nextStep;
      nextStepBox.classList.remove("hidden");
    } else {
      nextStepBox.classList.add("hidden");
    }

    // Friendly stats pills (translated GitHub terms)
    const statsRow = document.getElementById("stats-row");
    statsRow.innerHTML = "";
    const stats = [
      { label: "people bookmarked it (Stars)", value: formatNumber(repo.stargazers_count) },
      { label: "made their own copy (Forks)", value: formatNumber(repo.forks_count) },
      { label: "open questions or bugs", value: formatNumber(repo.open_issues_count) },
    ];
    if (repo.homepage) {
      stats.push({
        label: "Official website",
        value: repo.homepage.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        href: repo.homepage,
      });
    }
    stats.forEach((st) => {
      const el = document.createElement("span");
      el.className = "stat-pill";
      if (st.href) {
        el.innerHTML = `${escapeHtml(st.label)}: <a class="repo-link" href="${escapeAttr(st.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(st.value)}</a>`;
      } else {
        el.innerHTML = `<strong>${escapeHtml(st.value)}</strong> ${escapeHtml(st.label)}`;
      }
      statsRow.appendChild(el);
    });

    // Safety card
    const safetyVerdict = document.getElementById("safety-verdict");
    safetyVerdict.textContent = a.safetyInfo.verdict;
    safetyVerdict.className = "mini-verdict" + (a.safetyInfo.verdictTone === "good" ? " tone-good" : a.safetyInfo.verdictTone === "warn" ? " tone-warn" : "");
    const safetyList = document.getElementById("safety-list");
    safetyList.innerHTML = "";
    a.safetyInfo.checks.forEach((c) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="signal-dot ${c.tone}" aria-hidden="true"></span><span>${escapeHtml(c.text)}</span>`;
      safetyList.appendChild(li);
    });

    // Can it run locally card
    const localVerdict = document.getElementById("local-verdict");
    localVerdict.textContent = a.localRunInfo.verdict;
    localVerdict.className = "mini-verdict" + (a.localRunInfo.verdictTone === "good" ? " tone-good" : a.localRunInfo.verdictTone === "warn" ? " tone-warn" : "");
    document.getElementById("local-summary").textContent = a.localRunInfo.summary;
    const localList = document.getElementById("local-list");
    localList.innerHTML = "";
    a.localRunInfo.notes.forEach((n) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="signal-dot ${n.tone}" aria-hidden="true"></span><span>${escapeHtml(n.text)}</span>`;
      localList.appendChild(li);
    });

    const localStepsDetails = document.getElementById("local-steps-details");
    const localStepsList = document.getElementById("local-steps-list");
    localStepsList.innerHTML = "";
    if (a.localRunInfo.steps && a.localRunInfo.steps.length > 0) {
      a.localRunInfo.steps.forEach((stepHtml) => {
        const li = document.createElement("li");
        li.innerHTML = stepHtml;
        localStepsList.appendChild(li);
      });
      localStepsDetails.classList.remove("hidden");
    } else {
      localStepsDetails.classList.add("hidden");
    }

    // Useful docs included in GitHub
    const docsCard = document.getElementById("docs-card");
    const docsList = document.getElementById("docs-list");
    docsList.innerHTML = "";
    if (a.usefulDocs.length > 0) {
      a.usefulDocs.forEach((d) => {
        const li = document.createElement("li");
        li.innerHTML = `<a class="doc-link" href="${escapeAttr(d.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.title)}</a><span class="doc-desc">${escapeHtml(d.desc)}</span>`;
        docsList.appendChild(li);
      });
      docsCard.classList.remove("hidden");
    } else {
      docsCard.classList.add("hidden");
    }

    // Trust / active card
    const glanceList = document.getElementById("glance-list");
    glanceList.innerHTML = "";
    const licenseId = repo.license?.spdx_id;
    const licenseText = licenseId
      ? LICENSE_SIMPLE[licenseId] || `It has a "${licenseId}" license — check the LICENSE file on GitHub for the exact rules.`
      : "No permission rules are listed. Ask or check carefully before reusing it.";

    const glanceItems = [
      { label: "Is it still being updated?", value: a.activityNote },
      { label: "Do people know and trust it?", value: a.trustNote },
      { label: "Can you use it for free?", value: licenseText },
      {
        label: "How old is it?",
        value: `First shared on ${new Date(repo.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}.`,
      },
    ];
    glanceItems.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="glance-label">${escapeHtml(item.label)}</span><span class="glance-value">${escapeHtml(item.value)}</span>`;
      glanceList.appendChild(li);
    });

    // Features
    const featuresCard = document.getElementById("features-card");
    const featuresList = document.getElementById("features-list");
    featuresList.innerHTML = "";
    if (a.features.length > 0) {
      a.features.forEach((f) => {
        const li = document.createElement("li");
        li.textContent = f;
        featuresList.appendChild(li);
      });
      featuresCard.classList.remove("hidden");
    } else {
      featuresCard.classList.add("hidden");
    }

    // Glossary
    const glossaryCard = document.getElementById("glossary-card");
    const glossaryList = document.getElementById("glossary-list");
    glossaryList.innerHTML = "";
    if (a.glossaryItems.length > 0) {
      a.glossaryItems.forEach((g) => {
        const box = document.createElement("div");
        box.className = "glossary-item";
        box.innerHTML = `<dt>${escapeHtml(g.term)}</dt><dd>${escapeHtml(g.meaning)}</dd>`;
        glossaryList.appendChild(box);
      });
      glossaryCard.classList.remove("hidden");
    } else {
      glossaryCard.classList.add("hidden");
    }

    // How it was made
    document.getElementById("made-with-simple").textContent = a.madeWithSimple;
    const bar = document.getElementById("languages-bar");
    const legend = document.getElementById("languages-list");
    bar.innerHTML = "";
    legend.innerHTML = "";

    const shownLangs = a.topLangs.slice(0, 5);
    if (shownLangs.length === 0) {
      bar.classList.add("hidden");
    } else {
      bar.classList.remove("hidden");
      shownLangs.forEach((lang, idx) => {
        const color = LANGUAGE_COLORS[lang.name] || fallbackColor(idx);
        const seg = document.createElement("div");
        seg.className = "lang-segment";
        seg.style.width = `${Math.max(lang.pct, 1.5)}%`;
        seg.style.backgroundColor = color;
        seg.title = `${lang.name}: ${lang.pct}%`;
        bar.appendChild(seg);

        const li = document.createElement("li");
        li.className = "lang-item";
        li.innerHTML = `<span class="lang-dot" style="background:${color}"></span><span><strong>${escapeHtml(lang.name)}</strong> (${lang.pct}%)</span>`;
        legend.appendChild(li);
      });
    }

    const stackNotes = document.getElementById("stack-notes");
    stackNotes.innerHTML = "";
    a.stackNotes.forEach((note) => {
      const p = document.createElement("p");
      p.textContent = note;
      stackNotes.appendChild(p);
    });

    // Folder guide
    const structureCard = document.getElementById("structure-card");
    const structureList = document.getElementById("structure-list");
    structureList.innerHTML = "";
    if (a.structureItems.length > 0) {
      a.structureItems.forEach((item) => {
        const li = document.createElement("li");
        li.innerHTML = `<span class="file-name">${escapeHtml(item.name)}</span><span class="file-desc">${escapeHtml(item.desc)}</span>`;
        structureList.appendChild(li);
      });
      structureCard.classList.remove("hidden");
    } else {
      structureCard.classList.add("hidden");
    }

    // Quick start (collapsed by default)
    const quickCard = document.getElementById("quickstart-card");
    if (a.quickStart) {
      document.getElementById("quickstart-note").textContent = a.quickStart.note;
      document.querySelector("#quickstart-code code").textContent = a.quickStart.code;
      quickCard.classList.remove("hidden");
    } else {
      quickCard.classList.add("hidden");
    }

    lastSummaryText = [
      `${repo.name} — ${a.projectInfo.badge}`,
      `Link: ${repo.html_url}`,
      "",
      `1. What is this?\n${a.plainSummary}`,
      "",
      `2. Who is it for, and what can I do with it?\n${a.fiveAnswers.who}\n${a.fiveAnswers.example}`,
      "",
      `3. What do I need to use it?\n- Computer: ${a.fiveAnswers.computer}\n- Accounts: ${a.fiveAnswers.accounts}\n- Cost: ${a.fiveAnswers.cost}`,
      "",
      `4. Is it hard to install?\n${a.fiveAnswers.difficulty} — ${a.fiveAnswers.reason}`,
      "",
      `5. Can I trust it?\n- Last update: ${a.fiveAnswers.lastUpdate}\n- License: ${a.fiveAnswers.licenseShort}\n- Warnings: ${a.fiveAnswers.warnings.length > 0 ? a.fiveAnswers.warnings.join(" ") : "No major warning signs spotted in public info."}\n(A popular project isn't automatically safe.)`,
    ].join("\n");
  }

  // --- History ---
  function getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveToHistory(fullName, url) {
    const items = getHistory().filter((item) => item.fullName !== fullName);
    items.unshift({ fullName, url });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
    } catch {
      // Ignore storage quota issues
    }
  }

  function renderHistory() {
    const items = getHistory();
    historyList.innerHTML = "";
    if (items.length === 0) {
      historySection.classList.add("hidden");
      return;
    }
    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = item.fullName;
      btn.addEventListener("click", () => {
        input.value = item.url;
        clearBtn.classList.remove("hidden");
        analyzeInput(item.url);
      });
      historyList.appendChild(btn);
    });
    historySection.classList.remove("hidden");
  }

  // --- UI helpers ---
  function setLoading(isLoading, message) {
    loadingBox.classList.toggle("hidden", !isLoading);
    if (message) loadingText.textContent = message;
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? "Reading..." : "Explain Simply";
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
  }

  function hideError() {
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
  }

  function fallbackColor(idx) {
    const palette = ["#2563eb", "#0f766e", "#7c3aed", "#d97706", "#db2777"];
    return palette[idx % palette.length];
  }

  function annotateTermsWithTooltips(text) {
    // Wrap the first match of each jargon term safely without breaking HTML
    const used = new Set();
    const matches = [];

    for (const entry of INLINE_TIPS) {
      const m = entry.re.exec(text);
      if (!m) continue;
      const start = m.index;
      const end = start + m[0].length;
      if (used.has(entry.tip)) continue;
      const overlaps = matches.some((x) => !(end <= x.start || start >= x.end));
      if (overlaps) continue;
      used.add(entry.tip);
      matches.push({ start, end, raw: m[0], tip: entry.tip });
    }

    matches.sort((a, b) => a.start - b.start);

    let out = "";
    let cursor = 0;
    for (const m of matches) {
      out += escapeHtml(text.slice(cursor, m.start));
      out += `<span class="term-tip" tabindex="0" data-tip="${escapeHtml(m.tip)}">${escapeHtml(m.raw)}</span>`;
      cursor = m.end;
    }
    out += escapeHtml(text.slice(cursor));
    return { html: out, count: matches.length };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    if (!/^https?:\/\//i.test(str)) return "#";
    return escapeHtml(str);
  }
})();

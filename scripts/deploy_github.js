'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const readline = require('readline');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'build', 'Payload', '.idea', '.vscode']);
const SKIP_FILES = new Set(['CarefulDetective-unsigned.ipa', 'CarefulDetective-unsigned-ipa.zip', '一键上传并打包IPA.bat']);

function collectFiles(dir, prefix) {
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    if (ent.name === '.DS_Store' || ent.name === 'Thumbs.db') continue;
    const rel = prefix ? prefix + '/' + ent.name : ent.name;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      out.push(...collectFiles(full, rel));
    } else {
      if (SKIP_FILES.has(ent.name) || ent.name.endsWith('.ipa') || ent.name.endsWith('.zip')) continue;
      out.push({ rel, full });
    }
  }
  return out;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function apiRequest(method, apiPath, token, bodyObj) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const headers = {
      'User-Agent': 'CarefulDetective-Deployer/1.0',
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Authorization': 'Bearer ' + token
    };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = https.request({
      hostname: 'api.github.com',
      path: apiPath,
      method,
      headers
    }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let data = null;
        try { data = raw ? JSON.parse(raw) : null; } catch (e) { data = raw; }
        resolve({ status: res.statusCode, headers: res.headers, data });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function downloadArtifactZip(artifactZipApiPath, token, destFile) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.github.com',
      path: artifactZipApiPath,
      method: 'GET',
      headers: {
        'User-Agent': 'CarefulDetective-Deployer/1.0',
        'Accept': 'application/vnd.github+json',
        'Authorization': 'Bearer ' + token
      }
    }, res => {
      if ((res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307) && res.headers.location) {
        // Follow redirect WITHOUT Authorization header (Azure Blob rejects GitHub Bearer token)
        res.resume();
        const urlObj = new URL(res.headers.location);
        const dlReq = https.request({
          hostname: urlObj.hostname,
          path: urlObj.pathname + urlObj.search,
          method: 'GET',
          headers: { 'User-Agent': 'CarefulDetective-Deployer/1.0' }
        }, dlRes => {
          if (dlRes.statusCode !== 200) {
            return reject(new Error('下载 IPA 压缩包失败，HTTP ' + dlRes.statusCode));
          }
          const ws = fs.createWriteStream(destFile);
          dlRes.pipe(ws);
          ws.on('finish', () => ws.close(resolve));
          ws.on('error', reject);
        });
        dlReq.on('error', reject);
        dlReq.end();
        return;
      }
      if (res.statusCode !== 200) {
        return reject(new Error('获取制品下载链接失败，HTTP ' + res.statusCode));
      }
      const ws = fs.createWriteStream(destFile);
      res.pipe(ws);
      ws.on('finish', () => ws.close(resolve));
      ws.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

function ask(rl, question) {
  return new Promise(resolve => rl.question(question, ans => resolve(ans.trim())));
}

async function main() {
  if (process.argv.includes('--dry-run')) {
    const files = collectFiles(ROOT, '');
    console.log(`[DRY RUN] Found ${files.length} files to upload:`);
    files.forEach(f => console.log('  -', f.rel));
    const hasWorkflow = files.some(f => f.rel === '.github/workflows/build-ipa.yml');
    const hasProject = files.some(f => f.rel === 'project.yml');
    const hasIndex = files.some(f => f.rel === 'CarefulDetective/Resources/Game/index.html');
    const hasIcon = files.some(f => f.rel === 'CarefulDetective/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png');
    if (!hasWorkflow || !hasProject || !hasIndex || !hasIcon) {
      throw new Error('Missing essential files in upload list!');
    }
    console.log('[DRY RUN] All essential files verified!');
    return;
  }

  console.log('====================================================');
  console.log('   放大镜小神探 · 一键上传 GitHub 并云端打包 IPA');
  console.log('====================================================\n');

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  let token = (process.env.GITHUB_TOKEN || '').trim();
  if (!token) {
    console.log('请先在您已登录 GitHub 的 Chrome 中打开以下网址，勾选 repo 和 workflow 后生成 Token：');
    console.log('  https://github.com/settings/tokens/new?scopes=repo,workflow&description=CarefulDetectiveDeploy\n');
    token = await ask(rl, '请粘贴生成的 GitHub Token（以 ghp_ 开头）并按回车: ');
  }
  if (!token) {
    rl.close();
    console.error('❌ 未输入 Token，已取消。');
    process.exit(1);
  }

  // 1. Verify identity & scopes
  console.log('\n[1/5] 正在验证 GitHub 账号...');
  const userRes = await apiRequest('GET', '/user', token);
  if (userRes.status !== 200 || !userRes.data || !userRes.data.login) {
    rl.close();
    console.error('❌ Token 无效或网络无法连接 GitHub（HTTP ' + userRes.status + '）。请检查是否完整复制。');
    process.exit(1);
  }
  const owner = userRes.data.login;
  const scopes = String(userRes.headers['x-oauth-scopes'] || '');
  console.log('✅ 已登录 GitHub 账号：' + owner);
  if (scopes && (!scopes.includes('repo') || !scopes.includes('workflow'))) {
    console.log('⚠️ 检测到当前 Token 权限为 [' + scopes + ']。上传 workflow 文件需要同时勾选 repo 和 workflow！');
  }

  const repoInput = process.env.GITHUB_REPO || await ask(rl, '仓库名称（直接按回车默认 CarefulDetective-iOS）: ');
  const repo = repoInput || 'CarefulDetective-iOS';
  rl.close();

  // 2. Create or reuse repository
  console.log('\n[2/5] 正在准备 GitHub 仓库 ' + owner + '/' + repo + ' ...');
  let repoRes = await apiRequest('GET', `/repos/${owner}/${repo}`, token);
  let defaultBranch = 'main';
  if (repoRes.status === 404) {
    const createRes = await apiRequest('POST', '/user/repos', token, {
      name: repo,
      description: '放大镜小神探 - 7岁儿童语数英防粗心iOS离线游戏',
      private: false,
      auto_init: true
    });
    if (createRes.status !== 201) {
      console.error('❌ 创建仓库失败：', createRes.status, createRes.data);
      process.exit(1);
    }
    defaultBranch = createRes.data.default_branch || 'main';
    console.log('✅ 已新建公开仓库：https://github.com/' + owner + '/' + repo);
    await sleep(2000);
  } else if (repoRes.status === 200) {
    defaultBranch = repoRes.data.default_branch || 'main';
    console.log('✅ 已找到现有仓库，将更新到分支：' + defaultBranch);
  } else {
    console.error('❌ 读取仓库失败：', repoRes.status, repoRes.data);
    process.exit(1);
  }

  // Wait for branch ref to exist; if repository is empty, auto-initialize with README.md
  let headSha = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const refRes = await apiRequest('GET', `/repos/${owner}/${repo}/git/ref/heads/${defaultBranch}`, token);
    if (refRes.status === 200 && refRes.data && refRes.data.object) {
      headSha = refRes.data.object.sha;
      break;
    }
    if (refRes.status === 409 || refRes.status === 404) {
      console.log('ℹ️ 检测到仓库还是空的，正在自动初始化分支...');
      const initRes = await apiRequest('PUT', `/repos/${owner}/${repo}/contents/README.md`, token, {
        message: 'Initialize repository',
        content: Buffer.from('# CarefulDetective-iOS\n', 'utf8').toString('base64')
      });
      if ((initRes.status === 201 || initRes.status === 200) && initRes.data && initRes.data.commit) {
        headSha = initRes.data.commit.sha;
        console.log('✅ 空仓库已自动初始化成功！');
        break;
      }
    }
    await sleep(1500);
  }
  if (!headSha) {
    console.error('❌ 无法初始化仓库默认分支，请检查 Token 权限是否包含 repo 和 workflow。');
    process.exit(1);
  }

  // 3. Upload all files as blobs -> single atomic commit (with retry)
  const files = collectFiles(ROOT, '');
  console.log(`\n[3/5] 正在上传全部 ${files.length} 个工程文件（含 .github 工作流和图标）...`);
  const treeItems = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const b64 = fs.readFileSync(f.full).toString('base64');
    let blobRes = null;
    for (let retry = 0; retry < 3; retry++) {
      try {
        blobRes = await apiRequest('POST', `/repos/${owner}/${repo}/git/blobs`, token, {
          content: b64,
          encoding: 'base64'
        });
        if (blobRes.status === 201 && blobRes.data && blobRes.data.sha) break;
      } catch (e) {
        if (retry === 2) throw e;
      }
      await sleep(1000);
    }
    if (!blobRes || blobRes.status !== 201 || !blobRes.data || !blobRes.data.sha) {
      console.error('❌ 上传文件失败：' + f.rel, blobRes && blobRes.status, blobRes && blobRes.data);
      process.exit(1);
    }
    treeItems.push({
      path: f.rel,
      mode: '100644',
      type: 'blob',
      sha: blobRes.data.sha
    });
    process.stdout.write(`   已上传 ${i + 1}/${files.length}: ${f.rel}\n`);
  }

  const treeRes = await apiRequest('POST', `/repos/${owner}/${repo}/git/trees`, token, {
    tree: treeItems
  });
  if (treeRes.status !== 201) {
    console.error('❌ 创建 Git Tree 失败：', treeRes.status, treeRes.data);
    process.exit(1);
  }

  const commitRes = await apiRequest('POST', `/repos/${owner}/${repo}/git/commits`, token, {
    message: 'Deploy CarefulDetective iOS project & build-ipa workflow',
    tree: treeRes.data.sha,
    parents: [headSha]
  });
  if (commitRes.status !== 201) {
    console.error('❌ 创建 Commit 失败：', commitRes.status, commitRes.data);
    process.exit(1);
  }

  const patchRes = await apiRequest('PATCH', `/repos/${owner}/${repo}/git/refs/heads/${defaultBranch}`, token, {
    sha: commitRes.data.sha,
    force: true
  });
  if (patchRes.status !== 200) {
    console.error('❌ 推送分支失败（请检查 Token 是否勾选了 workflow 权限）：', patchRes.status, patchRes.data);
    process.exit(1);
  }

  const commitSha = commitRes.data.sha;
  console.log('✅ 代码推送成功！Commit: ' + commitSha.slice(0, 7));

  // 4. Poll GitHub Actions build until complete
  console.log('\n[4/5] 正在等待 GitHub macOS 服务器自动编译 IPA（大约需要 2~4 分钟）...');
  console.log('   您也可以在浏览器打开实时查看：https://github.com/' + owner + '/' + repo + '/actions\n');

  let targetRun = null;
  const startTime = Date.now();
  while (Date.now() - startTime < 15 * 60 * 1000) {
    await sleep(10000);
    const runsRes = await apiRequest('GET', `/repos/${owner}/${repo}/actions/runs?per_page=5`, token);
    if (runsRes.status === 200 && runsRes.data && Array.isArray(runsRes.data.workflow_runs)) {
      targetRun = runsRes.data.workflow_runs.find(r => r.head_sha === commitSha) || runsRes.data.workflow_runs[0];
    }
    if (!targetRun) {
      console.log('   等待触发编译任务...');
      continue;
    }
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    console.log(`   [${elapsed}s] 状态: ${targetRun.status}${targetRun.conclusion ? ' (' + targetRun.conclusion + ')' : ''}`);
    if (targetRun.status === 'completed') break;
  }

  if (!targetRun || targetRun.conclusion !== 'success') {
    console.error('\n❌ 云端编译未成功，请打开查看详细日志：');
    console.error('   ' + (targetRun ? targetRun.html_url : `https://github.com/${owner}/${repo}/actions`));
    process.exit(1);
  }

  // 5. Download IPA artifact & unzip!
  console.log('\n[5/5] 编译成功！正在自动下载 CarefulDetective-unsigned.ipa 到本地...');
  const artRes = await apiRequest('GET', `/repos/${owner}/${repo}/actions/runs/${targetRun.id}/artifacts`, token);
  const artifact = artRes.data && artRes.data.artifacts && artRes.data.artifacts.find(a => a.name === 'CarefulDetective-unsigned-ipa');
  if (!artifact) {
    console.error('❌ 未找到 IPA 制品，请直接打开网页下载：' + targetRun.html_url);
    process.exit(1);
  }

  const zipPath = path.join(ROOT, 'CarefulDetective-unsigned-ipa.zip');
  await downloadArtifactZip(`/repos/${owner}/${repo}/actions/artifacts/${artifact.id}/zip`, token, zipPath);

  // Unzip using built-in Windows PowerShell Expand-Archive
  execFileSync('powershell.exe', [
    '-NoProfile',
    '-Command',
    `Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${ROOT.replace(/'/g, "''")}' -Force`
  ], { stdio: 'inherit' });

  const ipaPath = path.join(ROOT, 'CarefulDetective-unsigned.ipa');
  if (fs.existsSync(ipaPath)) {
    try { fs.unlinkSync(zipPath); } catch (e) {}
    console.log('\n🎉 全部完成！IPA 文件已自动下载并保存在：');
    console.log('   ' + ipaPath);
    console.log('\n下一步：把该 .ipa 拖进 Sideloadly / 爱思助手 / 巨魔商店 即可自签名安装到 iPhone / iPad！');
  } else {
    console.log('✅ 已下载压缩包：' + zipPath + '，请手动解压获得 .ipa 文件。');
  }
}

main().catch(err => {
  console.error('❌ 运行出错：', err.message || err);
  process.exit(1);
});

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const BACKUP_DIR = path.join(ROOT, 'backups');
const AUDITORIA_FILE = path.join(ROOT, 'auditoria.md');
const ULTIMA_AUDITORIA_FILE = path.join(ROOT, 'ultima-auditoria.md');
const EXCLUDES = ['node_modules', '.next', '.git', 'backups', '.turbo', 'dist', 'build'];

const now = new Date();
const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
const dataHora = now.toLocaleString('pt-BR', { timeZone: 'America/Fortaleza' });
const backupName = `backup-${now.toISOString().slice(0, 10)}_${now.toTimeString().slice(0, 8).replace(/:/g, '-')}.tar.gz`;
const backupPath = path.join(BACKUP_DIR, backupName);

// Garante pasta backups
fs.mkdirSync(BACKUP_DIR, { recursive: true });

// Monta argumentos de exclusão para tar
const excludeArgs = EXCLUDES.map((d) => `--exclude=${d}`).join(' ');

// Cria o backup compactado
try {
  execSync(
    `tar -czf "${backupPath}" ${excludeArgs} -C "${ROOT}" .`,
    { stdio: 'pipe' }
  );
} catch (err) {
  console.error('Erro ao criar backup:', err.message);
  process.exit(1);
}

// Mapeia estrutura de arquivos (excluindo pastas grandes)
function listarArquivos(dir, prefixo = '') {
  const entries = [];
  try {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      if (EXCLUDES.includes(item.name)) continue;
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        entries.push(`${prefixo}${item.name}/`);
        entries.push(...listarArquivos(full, `${prefixo}${item.name}/`));
      } else {
        entries.push(`${prefixo}${item.name}`);
      }
    }
  } catch {}
  return entries;
}

const arvore = listarArquivos(ROOT);

// Detecta arquivos modificados recentemente (últimas 24h via git, se existir)
let modificados = [];
try {
  const gitStatus = execSync('git status --porcelain', { cwd: ROOT, encoding: 'utf8' });
  modificados = gitStatus
    .split('\n')
    .filter(Boolean)
    .map((line) => line.trim().slice(3))
    .filter(Boolean);
} catch {
  // Não é git repo, usa data de modificação das pastas principais
  modificados = arvore.filter((f) => !f.endsWith('/'));
}

// Conteúdo da última auditoria
const ultimaConteudo = `# Última Auditoria — Fábrica de Espetos (Pentecoste - CE)

## Execução: ${dataHora}
- Backup gerado: \`${backupPath}\`
- Status: ✅ SUCESSO

## Arquivos envolvidos nesta rodada
${modificados.map((f) => `- ${f}`).join('\n') || '- Nenhum arquivo modificado detectado'}

## Árvore de diretórios e arquivos
\`\`\`
${arvore.join('\n')}
\`\`\`

## Verificações realizadas
- [x] Pasta \`backups/\` criada
- [x] Backup compactado gerado: \`${backupName}\`
- [x] Estrutura de pastas mapeada
- [x] Arquivos modificados listados
- [x] \`ultima-auditoria.md\` atualizado
- [x] \`auditoria.md\` anexado com histórico

## Próxima execução
Rode \`npm run auditoria\` sempre que criar, editar, mover ou excluir arquivos.
`;

fs.writeFileSync(ULTIMA_AUDITORIA_FILE, ultimaConteudo, 'utf8');

// Anexa ao auditoria.md (histórico completo)
const entradaHistorico = `

---

## 📋 Registro — ${dataHora}

**Backup:** \`${backupPath}\`

**Arquivos alterados nesta rodada:**
${modificados.map((f) => `- ${f}`).join('\n') || '- Nenhum'}

**Status:** ✅ Backup e auditoria realizados com sucesso.
`;

fs.appendFileSync(AUDITORIA_FILE, entradaHistorico, 'utf8');

// Git: adicionar e commitar se houver repositório com remote configurado
try {
  const hasGit = execSync('git rev-parse --is-inside-work-tree', {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: 'pipe',
  }).trim() === 'true'

  if (hasGit) {
    const remotes = execSync('git remote -v', { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' }).trim()
    if (remotes) {
      // Adicionar todos os arquivos modificados
      execSync('git add -A', { cwd: ROOT, stdio: 'pipe' })

      // Verificar se há mudanças staged
      const diffStatus = execSync('git diff --cached --name-only', { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' }).trim()
      if (diffStatus) {
        const commitMessage = `chore(auditoria): backup e auditoria — ${dataHora}`
        execSync(`git commit -m "${commitMessage}"`, { cwd: ROOT, stdio: 'pipe' })
        console.log(`✅ Git commit realizado: "${commitMessage}"`)
      } else {
        console.log('ℹ️  Git: nenhuma mudança para commitar')
      }
    } else {
      console.log('ℹ️  Git: sem remote configurado, pulando commit')
    }
  } else {
    console.log('ℹ️  Git: não é um repositório Git, pulando commit')
  }
} catch (err: any) {
  console.warn(`⚠️  Git: não foi possível fazer commit automático (${err.message})`)
}

console.log(`✅ Backup criado: ${backupPath}`);
console.log(`✅ Última auditoria: ${ULTIMA_AUDITORIA_FILE}`);
console.log(`✅ Histórico anexado: ${AUDITORIA_FILE}`);
// Mise en forme du contenu affiché par View, selon le type de fichier.
const MAX_ROWS = 200
const CHUNK = 8000

export const extension = (path: string) => /\.([^.\\/]+)$/.exec(path)?.[1]?.toLowerCase() ?? ''

// Coupe un long document aux fins de ligne, en morceaux qu'un seul élément accepte.
export const chunks = (text: string): string[] => {
  const out: string[] = []
  let part = ''
  for (const line of text.split('\n')) {
    for (let i = 0; i === 0 || i < line.length; i += CHUNK) {
      const piece = line.slice(i, i + CHUNK)
      if (part && part.length + piece.length > CHUNK) {
        out.push(part)
        part = piece
      } else {
        part = part ? `${part}\n${piece}` : piece
      }
    }
  }
  if (part) out.push(part)
  return out
}

export const prettyJson = (text: string) => {
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return text
  }
}

const cells = (line: string, sep: string) => {
  const out = ['']
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!
    if (c === '"' && quoted && line[i + 1] === '"') out[out.length - 1] = `${out[out.length - 1]!}${line[++i]!}`
    else if (c === '"') quoted = !quoted
    else if (c === sep && !quoted) out.push('')
    else out[out.length - 1] = `${out[out.length - 1]!}${c}`
  }
  return out
}

// CSV / TSV vers un tableau Markdown (les cellules sur plusieurs lignes ne sont pas gérées).
export const table = (text: string, ext: string) => {
  const lines = text.split('\n').filter(line => line.trim() !== '')
  if (lines.length === 0) return ''
  const first = lines[0]!
  const sep = ext === 'tsv' ? '\t' : first.split(';').length > first.split(',').length ? ';' : ','
  const rows = lines.slice(0, MAX_ROWS + 1).map(line => cells(line, sep))
  const width = Math.max(...rows.map(row => row.length))
  const draw = (row: string[]) =>
    `| ${Array.from({ length: width }, (_, i) => (row[i] ?? '').replaceAll('|', '\\|')).join(' | ')} |`
  const body = [draw(rows[0]!), `|${' --- |'.repeat(width)}`, ...rows.slice(1).map(draw)].join('\n')
  return lines.length > MAX_ROWS + 1 ? `${body}\n\n… (${MAX_ROWS} premières lignes)` : body
}

const BADGES: [RegExp, string, string][] = [
  [/^(md|markdown|txt|docx|pdf)$/, '📝', 'suggestion'],
  [/^(csv|tsv|xlsx)$/, '📊', 'success'],
  [/^(json|ya?ml|toml|ini)$/, '⚙️', 'warning'],
  [/^(png|jpe?g|gif|webp|svg)$/, '🖼️', 'claude'],
  [/^(ts|tsx|js|jsx|py|ps1|sh|rs|html|css)$/, '💻', 'permission'],
]

export const badge = (path: string) => {
  const ext = extension(path)
  const found = BADGES.find(([pattern]) => pattern.test(ext))
  return { icon: found?.[1] ?? '📄', color: found?.[2] ?? 'inactive', label: ext.toUpperCase() || 'FILE' }
}

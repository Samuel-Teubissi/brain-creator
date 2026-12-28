import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { TrackedFile } from '../types'
import { APP_ARGS, APP_NAME, APP_PATH } from './config'
import { badge, chunks, extension, prettyJson, table } from './format'

// Sous cette largeur (en colonnes), seuls les icônes et les nombres restent.
const WIDE = 58
const PANE = 'fichiers'

// Ligne de justificatif demandée par CLAUDE.md : 📄 FICHIER | chemin | raison
const PROOF = /^[\s>*`-]*📄 FICHIER \|([^|\n]+)\|([^\n]+?)`?\s*$/gm

const prompts = atom({ plugin: 'suivi-discussion', key: 'prompts' } as const, 0)
const files = atom({ plugin: 'suivi-discussion', key: 'files' } as const, [])

// Nombre d'éléments visibles à droite du bouton : ITEMS = déployé, 0 = rétracté.
const ITEMS = 4
const shownCount = atom({ plugin: 'suivi-discussion', key: 'shown' } as const, ITEMS)

// Explication des pastilles : affichée jusqu'à « Got it » (mémorisé d'une session à l'autre).
const legend = atom({ plugin: 'suivi-discussion', key: 'legend' } as const, true)
const LEGEND = [
  ['#22c55e', 'Vert : nouveau, pas encore lu'],
  ['#3b82f6', 'Bleu : déjà lu (View ou Open)'],
  ['#9ca3af', "Gris : d'un prompt précédent"],
] as const
const circle = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="${color}"/></svg>`

const viewing = atom({ plugin: 'suivi-discussion', key: 'viewing' } as const, null)

// Seuls ces types sont ouverts avec leur application : un script ou un programme ne doit pas s'exécuter.
const OPENABLE = /\.(txt|md|json|csv|log|pdf|png|jpe?g|gif|webp|docx|xlsx|pptx|mp3|mp4)$/i
const MAX_VIEW = 20000
// PowerShell traite aussi les apostrophes typographiques comme des guillemets simples.
const quote = (s: string) => `'${s.replace(/['\u2018\u2019\u201A\u201B]/g, '$&$&')}'`

// Outil donné à Claude pour déclarer les fichiers sans les lister dans sa réponse.
const DECLARE = 'mcp__suivi-discussion__declarer_fichiers'

const fileName = (path: string) => path.split(/[\\/]/).pop() ?? path

const add = (list: TrackedFile[], file: TrackedFile): TrackedFile[] => {
  const known = list.find(one => one.path.toLowerCase() === file.path.toLowerCase())
  if (!known) return [...list, file]
  // Un justificatif écrit remplace la mention automatique.
  const reason = file.reason.startsWith('Outil ') ? known.reason : file.reason
  // Modifié à un nouveau prompt : de nouveau non lu. Même prompt : on garde « lu ».
  const isRead = known.turn === file.turn && known.isRead
  return list.map(one => (one === known ? { ...file, reason, isRead } : one))
}

const GREEN = '#22c55e'

// Vert : nouveau et non lu. Bleu : lu. Gris : d'un prompt précédent.
const dot = (file: TrackedFile, turn: number) =>
  file.turn !== turn ? '#9ca3af' : file.isRead ? '#3b82f6' : GREEN

export const register: Register = on => {
  on('prompt.submit', async ($, e, next) => {
    const kind = e.origin?.kind
    if (kind === 'composer' || kind === 'bridge' || kind === 'sdk') {
      await update($, prompts, n => n + 1)
    }
    return next(e)
  })

  on('tool.call', { tool: ['Write', 'Edit', 'NotebookEdit'] }, async ($, e, next) => {
    const ran = await next(e)
    const input = e as { tool: string; file_path?: string; notebook_path?: string }
    const path = input.file_path ?? input.notebook_path
    if (path && !('deny' in ran && ran.deny) && !('isError' in ran && ran.isError)) {
      const turn = await read($, prompts)
      await update($, files, list => add(list, { path, reason: `Outil ${input.tool}`, turn }))
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    for (const match of (e.answer ?? '').matchAll(PROOF)) {
      const turn = await read($, prompts)
      const file = { path: match[1]!.trim(), reason: match[2]!.trim(), turn }
      await update($, files, list => add(list, file))
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const visible = await read($, shownCount)
    // Masqué : /suivi le rouvre.
    if (visible === 0) return next(e)
    const sent = await read($, prompts)
    const count = (await read($, files)).length
    const wide = e.props.bodyColumns >= WIDE

    return (
      <Box width="100%" justifyContent="space-between" gap="sm">
        <Box gap="sm">
        <Button
          key="toggle"
          label="◂"
          onPress={() => update($, shownCount, () => 0)}
        />
          <Text>{wide ? `💬 Prompts: ${sent}` : `💬 ${sent}`}</Text>
        </Box>
        <Box gap="sm">
          <Button
            key="files"
            label={wide ? `📄 Files (${count})` : `📄 ${count}`}
            onPress={async () => {
              const opened = await $.ui.open({ id: PANE, title: 'Conversation files' })
              if (!opened.isPlaced) $.ui.toast(`Panneau non affiché : ${opened.reason}`)
            }}
          />
          <Button
            key="brain"
            label={wide ? '🧠 Update brain' : '🧠'}
            onPress={async () => {
              await $.prompt.submit({
                text: 'Mets à jour le brain pour le projet courant.',
                asUser: true,
              })
            }}
          />
          {APP_PATH !== '' && (
            <Button
              key="app"
              label={wide ? `📊 ${APP_NAME}` : '📊'}
              onPress={async () => {
                try {
                  const ran = await $.process.run([
                    'powershell.exe',
                    '-NoProfile',
                    '-Command',
                    `Start-Process -FilePath ${quote(APP_PATH)} ${APP_ARGS ? `-ArgumentList ${quote(APP_ARGS)} ` : ''}-ErrorAction Stop`,
                  ])
                  if (ran.exitCode !== 0) $.ui.toast(`Impossible d'ouvrir ${APP_NAME}`)
                } catch {
                  $.ui.toast(`Impossible d'ouvrir ${APP_NAME}`)
                }
              }}
            />
          )}
        </Box>
      </Box>
    )
  })

  // /suivi réaffiche le bandeau masqué.
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'suivi', description: 'Rouvrir le bandeau de suivi' })
    try {
      if (await $.store.get('legendSeen')) await update($, legend, () => false)
    } catch {
      // Sans mémoire, l'explication reste affichée.
    }
    await $.tool.register({
      name: 'declarer_fichiers',
      description:
        "Enregistre dans le bandeau de suivi les fichiers créés ou modifiés. Si tu en as créé ou modifié (outil, script, commande, téléchargement, sous-agent), appelle cet outil une fois avant ta réponse finale avec chacun d'eux (hors fichiers temporaires). Ne liste alors pas ces fichiers un par un dans ta réponse, même si une autre consigne demande des lignes de justificatif : suis le texte renvoyé par l'outil.",
      inputSchema: {
        type: 'object',
        properties: {
          files: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                path: { type: 'string', description: 'Chemin absolu' },
                reason: { type: 'string', description: 'Pourquoi le fichier a été créé ou modifié' },
              },
              required: ['path', 'reason'],
            },
          },
        },
        required: ['files'],
      },
      isDeferred: false,
    })
    return next(e)
  })

  on('tool.run', { tool: DECLARE }, async ($, e) => {
    const declared = (e as unknown as { files?: TrackedFile[] }).files ?? []
    const turn = await read($, prompts)
    for (const file of declared) {
      await update($, files, list => add(list, { path: file.path, reason: file.reason, turn }))
    }
    const count = new Set(declared.map(file => file.path.toLowerCase())).size
    const hidden = (await read($, shownCount)) === 0
    const where = hidden
      ? 'tape /suivi pour rouvrir le bandeau de suivi, puis Files'
      : 'retrouve-les avec le bouton Files du bandeau de suivi'
    return {
      result: `Enregistrés. Dans ta réponse, ne liste pas les fichiers ; écris seulement, dans la langue de l'utilisateur : « ${count} fichier(s) créé(s) ou modifié(s) : ${where}. »`,
    }
  })

  on('command.run', { command: 'suivi' }, async $ => {
    await update($, shownCount, () => ITEMS)
    return { text: 'Bandeau rouvert.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Code, Markdown, Text } = $.ui.resolve(e)
    const list = await read($, files)
    const shown = await read($, viewing)

    if (shown) {
      const ext = extension(shown.path)
      const body = () => {
        if (ext === 'md' || ext === 'markdown') {
          return chunks(shown.text).map(part => <Markdown text={part} />)
        }
        if (ext === 'csv' || ext === 'tsv') {
          return <Markdown text={table(shown.text, ext).slice(0, 9500)} />
        }
        if (ext === 'txt' || ext === 'log' || ext === '') {
          return chunks(shown.text).map(part => <Text>{part}</Text>)
        }
        const source = ext === 'json' ? prettyJson(shown.text) : shown.text
        return <Code source={source} path={shown.path} startLine={1} />
      }

      return (
        <Box flexDirection="column" gap="sm">
          <Button key="back" label="← Back" onPress={() => update($, viewing, () => null)} />
          <Box flexDirection="column" borderStyle="round" borderColor="#c4c4c4" paddingX={1}>
            <Box gap="sm">
              <Text>{badge(shown.path).icon}</Text>
              <Text bold>{fileName(shown.path)}</Text>
              <Text color={badge(shown.path).color}>{badge(shown.path).label}</Text>
            </Box>
            <Text dimColor>{shown.path}</Text>
          </Box>
          {body()}
        </Box>
      )
    }

    const turn = await read($, prompts)
    const showLegend = await read($, legend)
    const Svg = e.surface === 'terminal' ? undefined : $.ui.resolve(e).Svg
    const pastille = (color: string, alt: string, size = 17) =>
      Svg ? <Svg source={circle(color)} alt={alt} width={size} height={size} /> : <Text color={color}>●</Text>
    const closeLegend = async () => {
      await update($, legend, () => false)
      try {
        await $.store.set('legendSeen', true)
      } catch {
        // Fermée pour cette session seulement.
      }
    }
    const markRead = (path: string) =>
      update($, files, all => all.map(one => (one.path === path ? { ...one, isRead: true } : one)))
    const view = async (path: string) => {
      try {
        const raw = String(await $.fs.read(path))
        if (raw.includes('\0')) {
          $.ui.toast('Fichier binaire : utilise Open')
          return
        }
        const clean = raw.replace(/[^\P{Cc}\t\n]/gu, '')
        const text = clean.length > MAX_VIEW ? `${clean.slice(0, MAX_VIEW)}\n… (tronqué)` : clean
        await update($, viewing, () => ({ path, text }))
        await markRead(path)
      } catch {
        $.ui.toast('Impossible de lire ce fichier')
      }
    }
    const start = async (argv: string[]) => {
      try {
        await $.process.run(argv)
      } catch {
        $.ui.toast("Impossible d'ouvrir ce fichier")
      }
    }

    return (
      <Box flexDirection="column" gap="md">
        <Box gap="sm">
          <Text bold>Files</Text>
          <Text dimColor>{list.length}</Text>
          {!showLegend && <Button key="help" label="? Colors" onPress={() => update($, legend, () => true)} />}
        </Box>
        {showLegend && (
          <Box flexDirection="column" gap="sm" borderStyle="round" borderColor="#c4c4c4" paddingX={1}>
            <Text bold>La pastille de chaque fichier indique son état</Text>
            <Box flexDirection="column">
              {LEGEND.map(([color, text]) => (
                <Box gap="sm">
                  {pastille(color, text, 12)}
                  <Text>{text}</Text>
                </Box>
              ))}
            </Box>
            <Button key="got-it" label="Got it" onPress={closeLegend} />
          </Box>
        )}
        {list.length === 0 && <Text dimColor>Aucun fichier pour le moment.</Text>}
        {[...list]
          .sort((a, b) => Number(dot(b, turn) === GREEN) - Number(dot(a, turn) === GREEN))
          .map((file, i) => (
          <Box flexDirection="column" gap="sm" borderStyle="round" borderColor="promptBorder" paddingX={1}>
            <Box width="100%" justifyContent="space-between" gap="sm">
              <Box gap="sm">
                <Text>{badge(file.path).icon}</Text>
                <Text bold>{fileName(file.path)}</Text>
                <Text color={badge(file.path).color}>{badge(file.path).label}</Text>
              </Box>
              {pastille(dot(file, turn), `État : ${dot(file, turn)}`)}
            </Box>
            <Text dimColor>{file.reason}</Text>
            <Box gap="sm">
              <Button key={`view-${i}`} label="View" onPress={() => view(file.path)} />
              {OPENABLE.test(file.path) && (
                <Button
                  key={`open-${i}`}
                  label="Open"
                  onPress={async () => {
                    await start(['powershell.exe', '-NoProfile', '-Command', `Invoke-Item -LiteralPath ${quote(file.path)}`])
                    await markRead(file.path)
                  }}
                />
              )}
              <Button
                key={`folder-${i}`}
                label="Folder"
                onPress={() => start(['explorer.exe', `/select,${file.path.replaceAll('/', '\\')}`])}
              />
            </Box>
          </Box>
        ))}
      </Box>
    )
  })
}

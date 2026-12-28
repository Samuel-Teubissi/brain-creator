import { expect, test } from 'claude-code/testing'

const band = (bodyColumns: number) =>
  ({
    plugin: 'suivi-discussion',
    component: 'AbovePrompt',
    requestId: 'band',
    surface: 'desktop',
    props: {
      hasSurvey: false,
      isCollapsed: false,
      isWorking: false,
      maxRows: 5,
      bodyColumns,
      scroll: { offset: 0, bodyRows: 5 },
      view: {},
    },
  }) as const

test('les labels disparaissent quand la fenêtre est étroite', async $ => {
  const wide = await $.ui.mount(band(120))
  expect((await wide.find({ type: 'Button', text: /Files/ }))?.text).toBe('📄 Files (0)')
  await wide.unmount()

  const narrow = await $.ui.mount(band(40))
  expect((await narrow.find({ type: 'Button', text: /📄/ }))?.text).toBe('📄 0')
  await narrow.unmount()
})

test('un justificatif écrit dans la réponse ajoute le fichier', async ($, on) => {
  on('turn.complete', () => ({ text: '' }))
  await $.turn.complete({
    reason: 'answer',
    answer: 'Voici.\n📄 FICHIER | C:\\tmp\\a.pdf | Rapport demandé',
    durationMs: 1,
  } as never)

  const ui = await $.ui.mount(band(120))
  expect((await ui.find({ type: 'Button', text: /Files/ }))?.text).toBe('📄 Files (1)')
  await ui.unmount()
})

test('◂ masque le bandeau et /suivi le réaffiche', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  const ui = await $.ui.mount(band(120))
  await ui.press({ key: 'toggle' })
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await $.command.run({ command: 'suivi', args: '' } as never)
  expect(await ui.find({ type: 'Button', text: /Update brain/ })).toBeDefined()
  await ui.unmount()
})

test('un fichier créé par un outil est compté', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\b.txt', content: 'x' })
  const ui = await $.ui.mount(band(120))
  expect((await ui.find({ type: 'Button', text: /Files/ }))?.text).toBe('📄 Files (1)')
  await ui.unmount()
})

test('View affiche le contenu du fichier dans le panneau', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: 'bonjour' }))
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\c.txt', content: 'x' })
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: {
      title: 'Conversation files',
      isFocused: false,
      bodyColumns: 60,
      placement: 'dock',
      scroll: { offset: 0, bodyRows: 20 },
      view: {},
    },
  } as never)
  await ui.press({ key: 'view-0' })
  expect(await ui.find({ type: 'Text', text: /bonjour/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /tmp/ })).toBeDefined()
  await ui.press({ key: 'back' })
  expect(await ui.find({ type: 'Button', text: /View/ })).toBeDefined()
  await ui.unmount()
})

test('View met en forme un fichier .md', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: '# Titre\n' + 'ligne de texte\n'.repeat(1500) }))
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\d.md', content: 'x' })
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: { title: 'f', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  await ui.press({ key: 'view-0' })
  expect(await ui.find({ type: 'Markdown' })).toBeDefined()
  await ui.unmount()
})

test('View met en forme un fichier .csv', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: 'nom;age\n"a|b";3' }))
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\d.csv', content: 'x' })
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: { title: 'f', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  await ui.press({ key: 'view-0' })
  expect(await ui.find({ type: 'Markdown' })).toBeDefined()
  await ui.unmount()
})

test('View met en forme un fichier .json', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: '{"a":1}' }))
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\d.json', content: 'x' })
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: { title: 'f', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  await ui.press({ key: 'view-0' })
  expect(await ui.find({ type: 'Code' })).toBeDefined()
  await ui.unmount()
})

test('View met en forme un fichier .py', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: 'print(1)' }))
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\d.py', content: 'x' })
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: { title: 'f', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  await ui.press({ key: 'view-0' })
  expect(await ui.find({ type: 'Code' })).toBeDefined()
  await ui.unmount()
})

test('les fichiers déclarés sont comptés et le message dépend du bandeau', async $ => {
  const call = () =>
    $.tool.call({
      tool: 'mcp__suivi-discussion__declarer_fichiers',
      files: [{ path: 'C:\\tmp\\e.pdf', reason: 'Rapport' }],
    } as never)
  expect(JSON.stringify(await call())).toContain('bouton Files')
  const ui = await $.ui.mount(band(120))
  expect((await ui.find({ type: 'Button', text: /Files/ }))?.text).toBe('📄 Files (1)')
  await ui.press({ key: 'toggle' })
  expect(JSON.stringify(await call())).toContain('/suivi')
  await ui.unmount()
})

test('pastille : verte à la création, bleue après lecture, grise au prompt suivant', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: 'x' }))
  on('prompt.submit', () => ({ text: 'x' }) as never)
  await $.tool.call({ tool: 'Write', file_path: 'C:\\tmp\\f.txt', content: 'x' })
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: { title: 'f', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  await ui.press({ key: 'got-it' })
  expect(await ui.find({ key: 'got-it' })).toBeUndefined()
  const color = async () => /fill="(#\w+)"/.exec(((await ui.find({ type: 'Svg' })) as any)?.props.source)?.[1]
  expect(await color()).toBe('#22c55e')
  await ui.press({ key: 'view-0' })
  await ui.press({ key: 'back' })
  expect(await color()).toBe('#3b82f6')
  await $.prompt.submit({ text: 'suite', origin: { kind: 'composer' } } as never)
  expect(await color()).toBe('#9ca3af')
  await ui.unmount()
})

test('les fichiers verts passent en tête de liste', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('fs.read', () => ({ value: 'contenu' }))
  for (const name of ['un', 'deux']) {
    await $.tool.call({ tool: 'Write', file_path: `C:\\tmp\\${name}.txt`, content: 'x' })
  }
  const ui = await $.ui.mount({
    plugin: 'suivi-discussion',
    component: 'Pane',
    requestId: 'fichiers',
    surface: 'desktop',
    props: { title: 'f', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  await ui.press({ key: 'view-0' })
  await ui.press({ key: 'back' })
  await ui.press({ key: 'view-0' })
  expect(await ui.find({ type: 'Text', text: /deux\.txt/ })).toBeDefined()
  await ui.unmount()
})

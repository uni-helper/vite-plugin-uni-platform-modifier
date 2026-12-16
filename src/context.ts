import type { SourceMap } from 'magic-string'
import { parse } from '@vue/compiler-dom'
import MagicString from 'magic-string'
import { createFilter } from 'vite'
import { getRootTemplate, transformProps } from './utils'

export class Context {
  filter: (id: unknown) => boolean
  constructor() {
    // 接受 .vue、.nvue 和 .uvue。.uts 不匹配，因此插件不改写 UTS 文件。
    this.filter = createFilter('**/*.{vue,nvue,uvue}')
  }

  transform(code: string, id: string): {
    code: string
    map: SourceMap
  } | undefined {
    const ast = parse(code)
    const templateNode = getRootTemplate(ast)
    if (!templateNode)
      return
    const ms = new MagicString(code)

    transformProps(templateNode, ms, id)

    if (ms.hasChanged()) {
      return {
        code: ms.toString(),
        map: ms.generateMap({
          file: id,
          source: id,
        }),
      }
    }
  }
}

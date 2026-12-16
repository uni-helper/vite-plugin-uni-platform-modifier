import type { TemplateNode } from '@vue/compiler-core'
import type { Prop } from '../src/utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computedPropSource, createActivePlatforms, getRootTemplate, groupPropsByName, hasMultipleDefaultProps, hasMultiplePlatformProps, hasPlatformModifier, logger, matchesPlatform, normalizeVueProps } from '../src/utils'

vi.mock('@uni-helper/uni-env', () => {
  return {
    platform: 'mp-weixin',
    builtInPlatforms: ['h5', 'web', 'mp-weixin', 'app', 'app-plus'],
    appPlatform: undefined,
    utsPlatform: undefined,
    subPlatform: undefined,
  }
})

describe('hasPlatformModifier', () => {
  it('should return true when array includes a platform modifier', () => {
    const modifiers = ['modifier1', 'mp-weixin', 'modifier3']
    const result = hasPlatformModifier(modifiers)
    expect(result).toBe(true)
  })

  it('should return false when array does not include a platform modifier', () => {
    const modifiers = ['modifier1', 'modifier2', 'modifier3']
    const result = hasPlatformModifier(modifiers)
    expect(result).toBe(false)
  })
})

describe('createActivePlatforms', () => {
  it('should treat h5 and web as the same browser target', () => {
    expect(createActivePlatforms({ platform: 'h5' })).toEqual(new Set(['h5', 'web']))
    expect(createActivePlatforms({ platform: 'web' })).toEqual(new Set(['h5', 'web']))
  })

  it('should include the app target from UNI_APP_PLATFORM and UNI_UTS_PLATFORM', () => {
    const active = createActivePlatforms({ platform: 'app', appPlatform: 'android', utsPlatform: 'app-android' })
    expect(active).toEqual(new Set(['app', 'app-android']))
  })

  it('should include quickapp sub platforms', () => {
    const active = createActivePlatforms({ platform: 'quickapp-webview', subPlatform: 'quickapp-webview-huawei' })
    expect(active).toEqual(new Set(['quickapp-webview', 'quickapp-webview-huawei']))
  })
})

describe('matchesPlatform', () => {
  it('should match the mocked current platform', () => {
    expect(matchesPlatform(['mp-weixin'])).toBe(true)
    expect(matchesPlatform(['h5'])).toBe(false)
  })
})

describe('normalizeVueProps', () => {
  it('should normalize Vue props', () => {
    const props = [
      { type: 6, name: 'class.mp-weixin.once' },
      { type: 7, name: 'on', arg: { loc: { source: 'click' } }, modifiers: ['once', 'h5', 'mp-weixin'] },
    ]

    const result = normalizeVueProps(props as any)

    expect(result).toEqual([
      { name: 'class', modifiers: ['mp-weixin', 'once'] },
      { name: 'v-onclick', modifiers: ['once', 'h5', 'mp-weixin'] },
    ])
  })
})

describe('getRootTemplate', () => {
  it('should return the template node with type 1 and tag "template"', () => {
    const ast = {
      children: [
        { type: 1, tag: 'template', children: [] },
        { type: 2, tag: 'div', children: [] },
      ],
    }

    const result = getRootTemplate(ast as any) as TemplateNode

    expect(result.type).toBe(1)
    expect(result.tag).toBe('template')
  })

  it('should return undefined if no template node is found', () => {
    const ast = {
      children: [
        { type: 2, tag: 'div', children: [] },
        { type: 3, tag: 'script', children: [] },
      ],
    }

    const result = getRootTemplate(ast as any)

    expect(result).toBeUndefined()
  })
})

describe('groupPropsByName', () => {
  it('should group props by name', () => {
    const props = [
      { name: 'prop1', value: 'value1' },
      { name: 'prop2', value: 'value2' },
      { name: 'prop1', value: 'value3' },
    ]

    const result = groupPropsByName(props as any)

    expect(result).toEqual({
      prop1: [
        { name: 'prop1', value: 'value1' },
        { name: 'prop1', value: 'value3' },
      ],
      prop2: [{ name: 'prop2', value: 'value2' }],
    })
  })

  it('should handle empty input', () => {
    const props: Prop[] = []

    const result = groupPropsByName(props)

    expect(result).toEqual({})
  })

  it('should handle input with a single prop', () => {
    const props = [{ name: 'prop1', value: 'value1' }]

    const result = groupPropsByName(props as any)

    expect(result).toEqual({
      prop1: [{ name: 'prop1', value: 'value1' }],
    })
  })

  it('should handle prototype property names', () => {
    const location = {
      start: { line: 1, column: 1, offset: 0 },
      end: { line: 1, column: 1, offset: 0 },
    }
    const constructorProp: Prop = { ...location, source: 'constructor="x"', name: 'constructor', modifiers: [] }
    const protoProp: Prop = { ...location, source: '__proto__="y"', name: '__proto__', modifiers: [] }

    const result = groupPropsByName([constructorProp, protoProp])

    expect(result.constructor).toEqual([constructorProp])
    expect(Object.getOwnPropertyDescriptor(result, '__proto__')?.value).toEqual([protoProp])
  })
})

describe('hasMultiplePlatformProps', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it('should not log a warning if the props array is empty', () => {
    const props: Prop[] = []
    const id = 'testId'
    const spy = vi.spyOn(logger, 'warn')

    hasMultiplePlatformProps(props, id)

    expect(spy).not.toHaveBeenCalled()
  })

  it('should not log a warning for a single platform prop', () => {
    const props = [
      { start: { line: 1, column: 1 }, end: { column: 10 }, source: 'prop1' },
    ]
    const spy = vi.spyOn(logger, 'warn')

    hasMultiplePlatformProps(props as any, 'testId')

    expect(spy).not.toHaveBeenCalled()
  })

  it('should log a warning if the props array has more than one element', () => {
    const props = [
      { start: { line: 1, column: 1 }, end: { line: 1, column: 10 }, source: 'prop1' },
      { start: { line: 2, column: 1 }, end: { line: 2, column: 20 }, source: 'prop2' },
    ]
    const id = 'testId'
    const spy = vi.spyOn(logger, 'warn')

    hasMultiplePlatformProps(props as any, id)

    expect(spy).toHaveBeenCalledWith('testId:1:1-2:20 同一属性匹配到多个当前平台的修饰符，使用 `prop1`')
  })
})

describe('hasMultipleDefaultProps', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should not log a warning for a single default prop', () => {
    const props = [
      { start: { line: 1, column: 1 }, end: { column: 10 }, source: 'class="a"' },
    ]
    const spy = vi.spyOn(logger, 'warn')

    hasMultipleDefaultProps(props as any, 'testId')

    expect(spy).not.toHaveBeenCalled()
  })

  it('should log a warning if multiple default props exist', () => {
    const props = [
      { start: { line: 1, column: 1 }, end: { line: 1, column: 10 }, source: 'class="a"' },
      { start: { line: 2, column: 1 }, end: { line: 2, column: 20 }, source: 'class.foo="b"' },
    ]
    const spy = vi.spyOn(logger, 'warn')

    hasMultipleDefaultProps(props as any, 'testId')

    expect(spy).toHaveBeenCalledWith('testId:1:1-2:20 同一属性存在多个默认值，使用 `class="a"`')
  })
})

describe('computedPropSource', () => {
  it('should return defaultSource when platformSource is empty', () => {
    expect(computedPropSource('', 'default')).toBe('default')
  })

  it('should return empty string when platformSource is empty and defaultSource is empty', () => {
    expect(computedPropSource('')).toBe('')
  })

  it('should return platformSource with empty value when platformSource has a single attribute and no value', () => {
    expect(computedPropSource('attr')).toBe('attr')
  })

  it('should return platformSource with replaced attribute and value when platformSource has a single modifier and value', () => {
    expect(computedPropSource('attr.h5="h5"')).toBe('attr="h5"')
  })

  it('should return platformSource with replaced attribute and value when platformSource has multiple modifiers and values', () => {
    expect(computedPropSource('attr1.h5.mp-weixin=".app=.mp-weixin=.h5"')).toBe('attr1=".app=.mp-weixin=.h5"')
  })

  it('should keep non-platform modifiers that merely start with a platform name', () => {
    expect(computedPropSource('attr.h5x.h5="v"')).toBe('attr.h5x="v"')
  })

  it('should strip the longer platform when one platform name prefixes another', () => {
    expect(computedPropSource('attr.app-plus.h5="v"')).toBe('attr="v"')
  })

  it('should strip the bare web platform modifier', () => {
    expect(computedPropSource('attr.web="v"')).toBe('attr="v"')
  })

  it('should keep a non-platform modifier that starts with the web platform name', () => {
    expect(computedPropSource('attr.webview.web="v"')).toBe('attr.webview="v"')
  })

  it('should keep whitespace before the equals sign', () => {
    expect(computedPropSource('class.h5 = "h5-class"')).toBe('class = "h5-class"')
  })

  it('should keep dots inside a dynamic argument', () => {
    expect(computedPropSource(':[obj.h5.value].h5="x"')).toBe(':[obj.h5.value]="x"')
  })

  it('should keep non-platform event modifiers after a platform modifier', () => {
    expect(computedPropSource('@click.h5.stop="onClick"')).toBe('@click.stop="onClick"')
  })
})

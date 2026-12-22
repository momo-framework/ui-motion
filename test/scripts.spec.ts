import { describe, expect, it } from 'vitest'
import { known } from '../scripts/release-state.mjs'

describe('the release check', () => {
  const missing = /\bE404\b/

  it('tells a version that is out from one that is not', () => {
    expect(known({ status: 0, stdout: '0.21.0\n', stderr: '' }, missing)).toBe(true)
    expect(known({ status: 0, stdout: '', stderr: '' }, missing)).toBe(false)
    expect(known({ status: 1, stdout: '', stderr: 'npm error code E404' }, missing)).toBe(false)
  })

  it('stops on a timeout or a refused login instead of publishing', () => {
    expect(() => known({ status: 1, stdout: '', stderr: 'npm error code E401' }, missing)).toThrow('E401')
    expect(() => known({ status: 1, stdout: '', stderr: 'npm error code ETIMEDOUT' }, missing)).toThrow('ETIMEDOUT')
    expect(() => known({ status: null, stdout: '', stderr: '' }, missing)).toThrow('null')
  })
})

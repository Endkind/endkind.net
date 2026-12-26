import { describe, expect, it } from 'vitest'
import { siGit, siGithub, siGitlab } from 'simple-icons'
import { getRepositoryIcon } from '@ts/repositoryIcon'

describe('repository provider icons', () => {
  it('recognizes repository hosts without relying on license-specific metadata', () => {
    expect(getRepositoryIcon('https://github.com/vuejs/core')).toBe(siGithub)
    expect(getRepositoryIcon('https://gitlab.com/example/project')).toBe(siGitlab)
  })

  it('uses the generic Git icon for unknown or invalid repository URLs', () => {
    expect(getRepositoryIcon('https://git.example.org/team/project')).toBe(siGit)
    expect(getRepositoryIcon('not a url')).toBe(siGit)
  })
})

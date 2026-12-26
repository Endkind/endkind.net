import { siBitbucket, siCodeberg, siGit, siGitea, siGitee, siGithub, siGitlab } from 'simple-icons'
import type { SimpleIcon as SimpleIconData } from 'simple-icons'

const providerIcons: Record<string, Pick<SimpleIconData, 'title' | 'path' | 'hex'>> = {
  'bitbucket.org': siBitbucket,
  'codeberg.org': siCodeberg,
  'gitea.com': siGitea,
  'github.com': siGithub,
  'gitlab.com': siGitlab,
  'gitee.com': siGitee,
}

export function getRepositoryIcon(repositoryUrl: string) {
  try {
    const hostname = new URL(repositoryUrl).hostname.toLowerCase().replace(/^www\./u, '')

    return providerIcons[hostname] ?? siGit
  } catch {
    return siGit
  }
}

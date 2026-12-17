import { draft } from '../../../lib/draft.mjs'

export function POST(request) {
  return draft(request, process.env.GEMINI_API_KEY, process.env.GEMINI_MODEL || undefined)
}

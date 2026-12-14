export type InlineSpan =
    | { type: 'text'; text: string }
    | { type: 'strong'; text: string }

export type ArticleBlock =
    | { type: 'heading'; level: 2 | 3; text: string }
    | { type: 'list'; ordered: boolean; items: InlineSpan[][] }
    | { type: 'paragraph'; spans: InlineSpan[] }

function textSpan(text: string): InlineSpan[] {
    return [{ type: 'text', text }]
}

export function parseInline(text: string): InlineSpan[] {
    if (!text.includes('**')) return textSpan(text)

    const spans: InlineSpan[] = []
    let start = 0
    for (const match of text.matchAll(/\*\*(.+?)\*\*/g)) {
        if (match.index > start) spans.push({ type: 'text', text: text.slice(start, match.index) })
        spans.push({ type: 'strong', text: match[1] })
        start = match.index + match[0].length
    }
    if (start < text.length) spans.push({ type: 'text', text: text.slice(start) })

    return spans.length > 0 ? spans : textSpan(text)
}

function listBlock(paragraph: string, ordered: boolean): ArticleBlock {
    const marker = ordered ? /^\d+\. / : /^- /
    const lines: string[] = []
    for (const line of paragraph.split('\n')) {
        if (marker.test(line)) lines.push(line.replace(marker, ''))
        else if (lines.length && line.trim()) lines[lines.length - 1] += ' ' + line.trim()
    }
    return { type: 'list', ordered, items: lines.map(parseInline) }
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
    return content
        .split('\n\n')
        .filter((paragraph) => paragraph.length > 0)
        .map((paragraph): ArticleBlock => {
            if (/^###(?:\s|$)/.test(paragraph)) {
                return { type: 'heading', level: 3, text: paragraph.replace(/^###\s*/, '') }
            }
            if (/^##(?:\s|$)/.test(paragraph)) {
                return { type: 'heading', level: 2, text: paragraph.replace(/^##\s*/, '') }
            }
            if (paragraph.startsWith('- ')) {
                return listBlock(paragraph, false)
            }
            if (/^\d+\. /.test(paragraph)) {
                return listBlock(paragraph, true)
            }
            return { type: 'paragraph', spans: parseInline(paragraph) }
        })
}

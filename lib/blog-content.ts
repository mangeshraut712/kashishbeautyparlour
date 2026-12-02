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
    text.split('**').forEach((part, index) => {
        if (!part) return
        spans.push(index % 2 === 1 ? { type: 'strong', text: part } : { type: 'text', text: part })
    })

    return spans.length > 0 ? spans : textSpan(text)
}

function listBlock(paragraph: string, ordered: boolean): ArticleBlock {
    const marker = ordered ? /^\d+\. / : /^- /
    const items = paragraph
        .split('\n')
        .filter((line) => marker.test(line))
        .map((line) => parseInline(line.replace(marker, '')))
    return { type: 'list', ordered, items }
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
    return content
        .split('\n\n')
        .filter((paragraph) => paragraph.length > 0)
        .map((paragraph): ArticleBlock => {
            if (paragraph.startsWith('###')) {
                return { type: 'heading', level: 3, text: paragraph.replace(/^###\s*/, '') }
            }
            if (paragraph.startsWith('##')) {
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

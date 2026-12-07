/**
 * NeoTrends SEO Content Analyzer Utility
 * Real-time SEO, Readability, Google Discover & AI Search (GEO) Engine.
 */

function stripHtml(html) {
    if (!html) return '';
    const spaced = html.replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, '$&\n');
    const tmp = document.createElement('DIV');
    tmp.innerHTML = spaced;
    return (tmp.textContent || tmp.innerText || '').trim();
}

function extractParagraphs(html) {
    if (!html) return [];
    const paragraphs = [];
    const regex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
        const text = stripHtml(match[1]).trim();
        if (text.length > 0) {
            paragraphs.push(text);
        }
    }
    if (paragraphs.length === 0) {
        return stripHtml(html).split(/\n\n+/).map((p) => p.trim()).filter((p) => p.length > 0);
    }
    return paragraphs;
}

function extractHeadings(html) {
    const headings = [];
    const regex = /<h([2-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
        const rawText = stripHtml(match[2]).trim();
        headings.push({
            level: parseInt(match[1], 10),
            rawText,
            text: rawText.toLowerCase(),
        });
    }
    return headings;
}

function formatFaqAnswer(rawText) {
    const clean = (rawText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    const words = clean.split(/\s+/);
    if (words.length <= 60) return clean;
    const sliced = words.slice(0, 56).join(' ');
    const lastPeriod = Math.max(sliced.lastIndexOf('.'), sliced.lastIndexOf('!'));
    return lastPeriod > 50 ? sliced.slice(0, lastPeriod + 1) : `${sliced.replace(/[,;:]$/, '')}...`;
}

function extractMainSubject(postTitle = '', focusKeyword = '') {
    const cleanTitle = stripHtml(postTitle)
        .replace(/\(\d{4}\)/g, '')
        .split(/[:|—–-]\s+/)[0]
        .trim();
    if (cleanTitle.length >= 4 && cleanTitle.length <= 55) {
        return cleanTitle;
    }
    return focusKeyword.trim();
}

/**
 * Extract high-quality Q&A candidates from post content:
 * 1. Priority 10: Inline bold questions inside <p> tags (<p><strong>Question?</strong> Answer...</p>)
 * 2. Priority 9:  HTML5 <details><summary>Question?</summary>Answer</details>
 * 3. Priority 7:  Real question headings (<h2>/<h3>/<h4> ending with '?') + following paragraph
 */
export const extractFaqFromContent = (html, postTitle = '', focusKeyword = '') => {
    if (!html) return [];
    const candidates = [];
    const seenQuestions = new Set();
    const mainSubject = extractMainSubject(postTitle, focusKeyword);
    const subjectWords = mainSubject
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !/^(vs|versus|the|and|for|with|review|guide|best)$/i.test(w));

    const addCandidate = (rawQuestion, rawAnswer, priority) => {
        let question = stripHtml(rawQuestion).replace(/\s+/g, ' ').replace(/^[\d.)\s-]+/, '').trim();
        const answer = formatFaqAnswer(stripHtml(rawAnswer));

        if (!question || question.length < 8 || !answer || answer.split(/\s+/).length < 3) {
            return;
        }

        if (!question.endsWith('?')) {
            question += '?';
        }

        const qLower = question.toLowerCase();
        const mentionsEntity = subjectWords.length === 0 || subjectWords.some((w) => qLower.includes(w));
        if (!mentionsEntity && mainSubject) {
            question = `${mainSubject}: ${question}`;
        }

        const dedupeKey = question.toLowerCase();
        if (!seenQuestions.has(dedupeKey)) {
            seenQuestions.add(dedupeKey);
            candidates.push({ question, answer, priority });
        }
    };

    const inlineBoldRegex = /<p[^>]*>\s*<(?:strong|b)[^>]*>([\s\S]*?\?)<\/(?:strong|b)>([\s\S]*?)<\/p>(?:\s*<p[^>]*>([\s\S]*?)<\/p>)?/gi;
    let inlineMatch;
    while ((inlineMatch = inlineBoldRegex.exec(html)) !== null) {
        const qText = inlineMatch[1];
        const sameParaAnswer = stripHtml(inlineMatch[2] || '').replace(/^[:\s–—-]+/, '').trim();
        const nextParaAnswer = stripHtml(inlineMatch[3] || '').trim();
        const finalAnswer = sameParaAnswer.split(/\s+/).filter(Boolean).length >= 3 ? sameParaAnswer : nextParaAnswer;
        if (finalAnswer) {
            addCandidate(qText, finalAnswer, 10);
        }
    }

    const detailsRegex = /<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
    let detailsMatch;
    while ((detailsMatch = detailsRegex.exec(html)) !== null) {
        addCandidate(detailsMatch[1], detailsMatch[2], 9);
    }

    const sectionRegex = /<h([2-4])[^>]*>([\s\S]*?)<\/h\1>([\s\S]*?)(?=<h[2-4][^>]*>|$)/gi;
    let secMatch;
    while ((secMatch = sectionRegex.exec(html)) !== null) {
        const headingText = stripHtml(secMatch[2]).replace(/\s+/g, ' ').trim();
        const sectionBody = secMatch[3] || '';
        if (!headingText.endsWith('?')) {
            continue;
        }

        const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
        let pMatch;
        let answerText = '';
        while ((pMatch = pRegex.exec(sectionBody)) !== null) {
            if (/^\s*<(?:strong|b)[^>]*>[\s\S]*?\?<\/(?:strong|b)>/i.test(pMatch[1])) {
                continue;
            }
            const cleanP = stripHtml(pMatch[1]).replace(/\s+/g, ' ').trim();
            if (cleanP.split(/\s+/).length >= 6) {
                answerText = cleanP;
                break;
            }
        }

        if (answerText) {
            addCandidate(headingText, answerText, 7);
        }
    }

    return candidates
        .sort((a, b) => b.priority - a.priority)
        .slice(0, 8)
        .map(({ question, answer }) => ({ question, answer }));
};

function extractImages(html) {
    const images = [];
    const regex = /<img[^>]*alt=["']([^"']*)["'][^>]*>/gi;
    let match;
    while ((match = regex.exec(html)) !== null) {
        images.push({ alt: match[1].toLowerCase() });
    }
    const noAltRegex = /<img(?![^>]*alt=)[^>]*>/gi;
    while ((match = noAltRegex.exec(html)) !== null) {
        images.push({ alt: '' });
    }
    return images;
}

function extractLinks(html) {
    const links = { internal: [], external: [] };
    const regex = /<a[^>]*href=["']([^"']*)["'][^>]*>/gi;
    let match;
    const currentHost = window.location.hostname;
    while ((match = regex.exec(html)) !== null) {
        const href = match[1];
        if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
        try {
            const url = new URL(href, window.location.origin);
            if (url.hostname === currentHost || href.startsWith('/') || href.startsWith('./')) {
                links.internal.push(href);
            } else {
                links.external.push(href);
            }
        } catch {
            links.internal.push(href);
        }
    }
    return links;
}

function countSyllables(word) {
    let w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    w = w.replace(/^y/, '');
    const matches = w.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
}

function calculateReadability(text) {
    if (!text || text.length < 50) return { score: 50, avgSentenceLength: 0, avgWordLength: 0, level: 'N/A' };

    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const words = text.split(/\s+/).filter((w) => w.length > 0);
    const syllables = words.reduce((count, word) => count + countSyllables(word), 0);

    const avgSentenceLength = words.length / Math.max(sentences.length, 1);
    const avgSyllablesPerWord = syllables / Math.max(words.length, 1);

    let fleschScore = 206.835 - (1.015 * avgSentenceLength) - (84.6 * avgSyllablesPerWord);
    fleschScore = Math.max(0, Math.min(100, Math.round(fleschScore)));

    let level;
    if (fleschScore >= 80) level = 'Very Easy';
    else if (fleschScore >= 60) level = 'Easy';
    else if (fleschScore >= 40) level = 'Moderate';
    else if (fleschScore >= 20) level = 'Difficult';
    else level = 'Very Difficult';

    return {
        score: fleschScore,
        avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
        avgWordLength: Math.round(avgSyllablesPerWord * 10) / 10,
        level,
    };
}

export const analyzeContent = (title, content, focusKeyword, seoTitle, seoDescription, slug, extra = {}) => {
    if (!focusKeyword) {
        return {
            score: 0,
            results: [{ text: 'Enter a Focus Keyword above to start real-time SEO analysis.', status: 'info', category: 'seo' }],
            readability: { score: 0, level: 'N/A' },
        };
    }

    const keywordLower = focusKeyword.trim().toLowerCase().replace(/\s+/g, ' ');
    const titleLower = stripHtml(title || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const cleanContent = stripHtml(content || '');
    const contentLower = cleanContent.toLowerCase();
    const seoTitleValue = (seoTitle || stripHtml(title || '')).trim();
    const seoDescValue = seoDescription || '';
    const slugValue = (slug || '').toLowerCase().trim();
    const { discoverTitle = '', featuredImageWidth = 0, faqCount = 0 } = extra;

    let score = 0;
    const results = [];

    // 1. Keyword in Title (15 pts)
    if (titleLower.includes(keywordLower)) {
        if (titleLower.startsWith(keywordLower)) {
            score += 15;
            results.push({ text: 'Focus keyword is at the beginning of the title.', status: 'success', category: 'seo' });
        } else {
            score += 12;
            results.push({ text: 'Focus keyword appears in the title.', status: 'success', category: 'seo' });
        }
    } else {
        results.push({ text: 'Add the focus keyword to your title.', status: 'error', category: 'seo' });
    }

    // 2. Keyword Density (15 pts)
    const wordCount = cleanContent.split(/\s+/).filter((word) => word.length > 0).length;
    const regex = new RegExp(keywordLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const matches = contentLower.match(regex);
    const keywordCount = matches ? matches.length : 0;

    if (keywordCount > 0 && wordCount > 0) {
        const density = (keywordCount / wordCount) * 100;
        if (density >= 0.5 && density <= 2.5) {
            score += 15;
            results.push({ text: `Great keyword density (${density.toFixed(1)}%).`, status: 'success', category: 'seo' });
        } else if (density > 2.5) {
            score += 7;
            results.push({ text: `Keyword density is high (${density.toFixed(1)}%). Avoid keyword stuffing.`, status: 'warning', category: 'seo' });
        } else {
            score += 7;
            results.push({ text: `Keyword density is low (${density.toFixed(1)}%). Use it naturally a few more times.`, status: 'warning', category: 'seo' });
        }
    } else {
        results.push({ text: 'Focus keyword not found in your content.', status: 'error', category: 'seo' });
    }

    // 3. Keyword in Introduction (8 pts)
    const firstParagraph = contentLower.split(/\s+/).slice(0, 100).join(' ');
    if (firstParagraph.includes(keywordLower)) {
        score += 8;
        results.push({ text: 'Focus keyword appears in the opening paragraph.', status: 'success', category: 'seo' });
    } else {
        results.push({ text: 'Include the focus keyword in the first 100 words.', status: 'error', category: 'seo' });
    }

    // 4. Keyword in Headings (8 pts)
    const headings = extractHeadings(content || '');
    const keywordInHeading = headings.some((h) => h.text.includes(keywordLower));
    if (headings.length === 0) {
        results.push({ text: 'No subheadings found. Add H2/H3 headings to structure your content.', status: 'error', category: 'content' });
    } else if (keywordInHeading) {
        score += 8;
        results.push({ text: 'Focus keyword found in a subheading.', status: 'success', category: 'seo' });
    } else {
        score += 3;
        results.push({ text: 'Add the focus keyword to at least one H2 or H3 subheading.', status: 'warning', category: 'seo' });
    }

    // 5. Image Alt Text (7 pts)
    const images = extractImages(content || '');
    if (images.length === 0) {
        results.push({ text: 'No images found in content. Add relevant visuals.', status: 'warning', category: 'content' });
    } else {
        const imagesWithKeyword = images.filter((img) => img.alt.includes(keywordLower));
        const imagesWithoutAlt = images.filter((img) => img.alt === '');

        if (imagesWithoutAlt.length > 0) {
            results.push({ text: `${imagesWithoutAlt.length} image(s) missing alt text.`, status: 'error', category: 'content' });
        }

        if (imagesWithKeyword.length > 0) {
            score += 7;
            results.push({ text: 'Focus keyword found in image alt text.', status: 'success', category: 'seo' });
        } else {
            score += 2;
            results.push({ text: 'Add the focus keyword to at least one image alt attribute.', status: 'warning', category: 'seo' });
        }
    }

    // 6. Keyword in URL Slug (7 pts)
    if (slugValue && slugValue.includes(keywordLower.replace(/\s+/g, '-'))) {
        score += 7;
        results.push({ text: 'Focus keyword appears in the URL slug.', status: 'success', category: 'seo' });
    } else if (slugValue) {
        results.push({ text: 'Include the focus keyword in your URL slug.', status: 'warning', category: 'seo' });
    }

    // 7. Internal Links (5 pts)
    const links = extractLinks(content || '');
    if (links.internal.length > 0) {
        score += 5;
        results.push({ text: `${links.internal.length} internal link(s) found.`, status: 'success', category: 'content' });
    } else {
        results.push({ text: 'Add at least one internal link to another post or page.', status: 'warning', category: 'content' });
    }

    // 8. External Links (5 pts)
    if (links.external.length > 0) {
        score += 5;
        results.push({ text: `${links.external.length} external link(s) found (used for Schema citations).`, status: 'success', category: 'content' });
    } else {
        results.push({ text: 'Add at least one authoritative external reference link.', status: 'warning', category: 'content' });
    }

    // 9. SEO Title Length (5 pts)
    const titleLen = seoTitleValue.length;
    if (titleLen >= 45 && titleLen <= 60) {
        score += 5;
        results.push({ text: `SEO title length is optimal (${titleLen} chars).`, status: 'success', category: 'seo' });
    } else if (titleLen > 0 && titleLen < 45) {
        score += 2;
        results.push({ text: `SEO title is short (${titleLen}/45-60 chars).`, status: 'warning', category: 'seo' });
    } else if (titleLen > 60) {
        score += 2;
        results.push({ text: `SEO title is long (${titleLen}/45-60 chars) and may truncate in SERP.`, status: 'warning', category: 'seo' });
    }

    // 10. Meta Description Length (5 pts)
    const descLen = seoDescValue.length;
    if (descLen >= 120 && descLen <= 160) {
        score += 5;
        results.push({ text: `Meta description length is optimal (${descLen} chars).`, status: 'success', category: 'seo' });
    } else if (descLen > 0 && descLen < 120) {
        score += 2;
        results.push({ text: `Meta description is short (${descLen}/120-160 chars).`, status: 'warning', category: 'seo' });
    } else if (descLen > 160) {
        score += 2;
        results.push({ text: `Meta description is long (${descLen}/120-160 chars) and may truncate.`, status: 'warning', category: 'seo' });
    } else {
        results.push({ text: 'Add a meta description to improve search CTR.', status: 'error', category: 'seo' });
    }

    // 11. Content Length (10 pts)
    if (wordCount >= 1500) {
        score += 10;
        results.push({ text: `Excellent content depth (${wordCount} words).`, status: 'success', category: 'content' });
    } else if (wordCount >= 600) {
        score += 7;
        results.push({ text: `Good content length (${wordCount} words).`, status: 'success', category: 'content' });
    } else if (wordCount >= 300) {
        score += 4;
        results.push({ text: `Content length is moderate (${wordCount} words). Aim for 600+ words.`, status: 'warning', category: 'content' });
    } else {
        results.push({ text: `Content is too short (${wordCount} words). Write at least 300 words.`, status: 'error', category: 'content' });
    }

    // 12. Readability (10 pts)
    const readability = calculateReadability(cleanContent);
    if (readability.score >= 60) {
        score += 10;
        results.push({ text: `Great readability (${readability.level}).`, status: 'success', category: 'readability' });
    } else if (readability.score >= 40) {
        score += 5;
        results.push({ text: `Moderate readability (${readability.level}). Consider shorter sentences.`, status: 'warning', category: 'readability' });
    } else {
        score += 2;
        results.push({ text: `Content is dense (${readability.level}). Use shorter sentences.`, status: 'error', category: 'readability' });
    }

    if (readability.avgSentenceLength > 20) {
        results.push({ text: `Average sentence length is ${readability.avgSentenceLength} words (target under 20).`, status: 'warning', category: 'readability' });
    }

    const paragraphs = extractParagraphs(content || '');
    const longParagraphs = paragraphs.filter((p) => p.split(/\s+/).length > 150);
    if (longParagraphs.length > 0) {
        results.push({ text: `${longParagraphs.length} paragraph(s) exceed 150 words. Split them for better readability.`, status: 'warning', category: 'readability' });
    } else if (paragraphs.length > 0) {
        results.push({ text: `All ${paragraphs.length} paragraphs are concise and scannable.`, status: 'success', category: 'readability' });
    }

    if (wordCount > 300 && headings.length < Math.floor(wordCount / 300)) {
        results.push({ text: 'Add more subheadings (roughly one every 300 words).', status: 'warning', category: 'readability' });
    }

    // AI Search (GEO) & Google Discover Checks
    const rawHtml = content || '';
    const hasTable = /<table[\s>]/i.test(rawHtml);
    const hasList = /<(?:ul|ol)[\s>]/i.test(rawHtml);

    if (hasTable && hasList) {
        results.push({ text: 'AI/GEO: Contains both HTML tables and structured lists — ideal for AI Search citations.', status: 'success', category: 'ai' });
    } else if (hasTable || hasList) {
        results.push({ text: `AI/GEO: Contains ${hasTable ? 'HTML table(s)' : 'structured list(s)'}. Adding both boosts AI citation rates.`, status: 'success', category: 'ai' });
    } else {
        results.push({ text: 'AI/GEO: Add a comparison table or bulleted list so AI engines can extract structured facts.', status: 'warning', category: 'ai' });
    }

    const metricMatches = cleanContent.match(/\b\d+(?:\.\d+)?\s*(?:%|fps|gb|tb|mb|ghz|mhz|ms|watts?|w\b|wh|x\b|pts|points|hours?|hrs?|\$|usd)\b/gi) || [];
    if (metricMatches.length >= 5) {
        results.push({ text: `AI/GEO: Strong Information Gain (${metricMatches.length} concrete metrics detected).`, status: 'success', category: 'ai' });
    } else if (metricMatches.length >= 1) {
        results.push({ text: `AI/GEO: ${metricMatches.length} metric(s) found. Add more concrete data points for higher authority.`, status: 'warning', category: 'ai' });
    } else {
        results.push({ text: 'AI/GEO: Include concrete numbers, stats, or benchmarks to improve AI Search citations.', status: 'warning', category: 'ai' });
    }

    if (faqCount > 0) {
        results.push({ text: `AI/GEO: ${faqCount} FAQ Schema item(s) active.`, status: 'success', category: 'ai' });
    } else {
        results.push({ text: 'AI/GEO: No FAQ Schema items configured yet. Use "Auto-Extract FAQs from Post" below.', status: 'warning', category: 'ai' });
    }

    if (featuredImageWidth >= 1200) {
        results.push({ text: `Discover: Featured image is ${featuredImageWidth}px wide (meets 1200px+ requirement).`, status: 'success', category: 'ai' });
    } else if (featuredImageWidth > 0) {
        results.push({ text: `Discover Warning: Featured image is ${featuredImageWidth}px wide — must be at least 1200px for Discover large cards.`, status: 'error', category: 'ai' });
    } else {
        results.push({ text: 'Discover Warning: Set a Featured Image (1200px+ wide) for Google Discover eligibility.', status: 'warning', category: 'ai' });
    }

    if (discoverTitle && discoverTitle.trim().length > 15) {
        results.push({ text: 'Discover: Custom Dual-Title (og:title / twitter:title) is active.', status: 'success', category: 'ai' });
    } else {
        results.push({ text: 'Discover Tip: Add a custom Discover / OG Title to maximize feed CTR while keeping your SERP title concise.', status: 'info', category: 'ai' });
    }

    if (score > 100) score = 100;
    return { score, results, readability };
};

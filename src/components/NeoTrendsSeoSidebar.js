import { useState, useEffect, useCallback, useRef } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import {
    TextControl,
    Button,
    TextareaControl,
    CheckboxControl,
    SelectControl,
    PanelBody,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { analyzeContent, extractFaqFromContent } from '../utils/analyzer';

// Inline SVG Icons
const IconFire = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg>
);
const IconEdit = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
);
const IconFile = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>
);
const IconBook = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></svg>
);
const IconCheck = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);
const IconWarn = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
);
const IconX = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
);
const IconGlobe = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>
);
const IconLink = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
);
const IconSparkles = () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" /></svg>
);
const IconZap = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
);

const NeoTrendsSeoSidebar = () => {
    const { editPost } = useDispatch('core/editor');
    const { updateBlockAttributes } = useDispatch('core/block-editor');

    const currentPost = useSelect((select) => {
        const editor = select('core/editor');
        const core = select('core');
        const id = editor.getCurrentPostId();
        const title = editor.getEditedPostAttribute('title');
        const content = editor.getEditedPostAttribute('content');
        const meta = editor.getEditedPostAttribute('meta') || {};
        const slug = editor.getEditedPostAttribute('slug');
        const featuredMediaId = editor.getEditedPostAttribute('featured_media');
        const mediaObj = featuredMediaId ? core.getMedia(featuredMediaId) : null;

        return {
            id,
            title,
            content,
            meta,
            slug,
            featuredImageWidth: mediaObj?.media_details?.width || 0,
            featuredImageHeight: mediaObj?.media_details?.height || 0,
            featuredImageUrl: mediaObj?.source_url || '',
        };
    }, []);

    // Local meta states
    const [focusKeyword, setFocusKeyword] = useState(currentPost.meta._neotrends_seo_focus_keyword || '');
    const [seoTitle, setSeoTitle] = useState(currentPost.meta._neotrends_seo_title || '');
    const [discoverTitle, setDiscoverTitle] = useState(currentPost.meta._neotrends_seo_discover_title || '');
    const [seoDescription, setSeoDescription] = useState(currentPost.meta._neotrends_seo_description || '');
    const [canonicalUrl, setCanonicalUrl] = useState(currentPost.meta._neotrends_seo_canonical_url || '');
    const [robotsMeta, setRobotsMeta] = useState(currentPost.meta._neotrends_seo_robots || 'index,follow');
    const [previewMode, setPreviewMode] = useState('serp');

    const [analysis, setAnalysis] = useState({ score: 0, results: [], readability: { score: 0, level: 'N/A' } });
    const [activeTab, setActiveTab] = useState('all');
    const [internalLinks, setInternalLinks] = useState([]);
    const [isFetchingLinks, setIsFetchingLinks] = useState(false);
    const [injectedUrls, setInjectedUrls] = useState({});
    const [linkNotice, setLinkNotice] = useState(null);

    // Optional SoftwareApplication Schema State (blank by default)
    const [swEnabled, setSwEnabled] = useState(
        currentPost.meta._neotrends_seo_software_schema_enabled === '1' ||
        currentPost.meta._neotrends_seo_software_schema_enabled === 'true'
    );
    const [swName, setSwName] = useState(currentPost.meta._neotrends_seo_software_name || '');
    const [swPrice, setSwPrice] = useState(currentPost.meta._neotrends_seo_software_price || '');
    const [swCurrency, setSwCurrency] = useState(currentPost.meta._neotrends_seo_software_currency || 'USD');
    const [swOs, setSwOs] = useState(currentPost.meta._neotrends_seo_software_os || '');
    const [swCategory, setSwCategory] = useState(currentPost.meta._neotrends_seo_software_category || 'UtilitiesApplication');
    const [swRating, setSwRating] = useState(currentPost.meta._neotrends_seo_software_rating_value || '');
    const [swReviews, setSwReviews] = useState(currentPost.meta._neotrends_seo_software_review_count || '');

    // FAQ Schema State
    const parseFaqMeta = (raw) => {
        try {
            return JSON.parse(raw) || [];
        } catch {
            return [];
        }
    };
    const [faqItems, setFaqItems] = useState(parseFaqMeta(currentPost.meta._neotrends_seo_faq_items || '[]'));
    const [faqRenderHtml, setFaqRenderHtml] = useState(
        currentPost.meta._neotrends_seo_faq_render_html !== '0' &&
        currentPost.meta._neotrends_seo_faq_render_html !== 'false'
    );
    const [faqEditIndex, setFaqEditIndex] = useState(null);
    const [faqNewQ, setFaqNewQ] = useState('');
    const [faqNewA, setFaqNewA] = useState('');
    const [faqOpenIndex, setFaqOpenIndex] = useState(null);
    const [faqNotice, setFaqNotice] = useState(null);

    // Debounced content analysis
    useEffect(() => {
        const timer = setTimeout(() => {
            const result = analyzeContent(
                seoTitle || currentPost.title,
                currentPost.content,
                focusKeyword,
                seoTitle,
                seoDescription,
                currentPost.slug,
                {
                    discoverTitle,
                    featuredImageWidth: currentPost.featuredImageWidth,
                    faqCount: faqItems.length,
                }
            );
            setAnalysis(result);
        }, 250);

        return () => clearTimeout(timer);
    }, [
        currentPost.content,
        currentPost.title,
        currentPost.slug,
        currentPost.featuredImageWidth,
        focusKeyword,
        seoTitle,
        discoverTitle,
        seoDescription,
        faqItems.length,
    ]);

    // Sync meta values to Gutenberg only when sidebar state changes
    const isInitialMount = useRef(true);
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        editPost({
            meta: {
                ...currentPost.meta,
                _neotrends_seo_focus_keyword: focusKeyword,
                _neotrends_seo_title: seoTitle,
                _neotrends_seo_discover_title: discoverTitle,
                _neotrends_seo_description: seoDescription,
                _neotrends_seo_canonical_url: canonicalUrl,
                _neotrends_seo_robots: robotsMeta,
                _neotrends_seo_software_schema_enabled: swEnabled ? '1' : '0',
                _neotrends_seo_software_name: swName,
                _neotrends_seo_software_price: swPrice,
                _neotrends_seo_software_currency: swCurrency,
                _neotrends_seo_software_os: swOs,
                _neotrends_seo_software_category: swCategory,
                _neotrends_seo_software_rating_value: swRating,
                _neotrends_seo_software_review_count: swReviews,
                _neotrends_seo_faq_items: JSON.stringify(faqItems),
                _neotrends_seo_faq_render_html: faqRenderHtml ? '1' : '0',
            },
        });
    }, [
        focusKeyword,
        seoTitle,
        discoverTitle,
        seoDescription,
        canonicalUrl,
        robotsMeta,
        swEnabled,
        swName,
        swPrice,
        swCurrency,
        swOs,
        swCategory,
        swRating,
        swReviews,
        faqItems,
        faqRenderHtml,
    ]);

    // Fetch Internal Links
    const fetchInternalLinks = useCallback(async () => {
        if (!currentPost.content) return;
        setIsFetchingLinks(true);
        try {
            const formData = new FormData();
            formData.append('action', 'neotrends_seo_get_internal_links');
            formData.append('post_id', currentPost.id);
            formData.append('title', currentPost.title || '');
            formData.append('content', currentPost.content || '');
            formData.append('nonce', window.neotrendsSeoData ? window.neotrendsSeoData.nonce : '');

            const ajaxEndpoint = (window.neotrendsSeoData && window.neotrendsSeoData.ajaxUrl) || window.ajaxurl;
            const response = await fetch(ajaxEndpoint, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            if (data.success) {
                setInternalLinks(data.data.links || []);
            }
        } catch {
            // Silently ignore transient editor fetch errors.
        } finally {
            setIsFetchingLinks(false);
        }
    }, [currentPost.id, currentPost.content, currentPost.title]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchInternalLinks();
        }, 1500);
        return () => clearTimeout(timer);
    }, [currentPost.content, currentPost.id, fetchInternalLinks]);

    // Auto-extract FAQs from post content
    const handleAutoExtractFaq = () => {
        const extracted = extractFaqFromContent(currentPost.content, currentPost.title, focusKeyword);
        if (!extracted || extracted.length === 0) {
            setFaqNotice({
                type: 'warn',
                text: __('No Q&A pairs found. Add bold questions (<p><strong>Question?</strong> Answer</p>) or headings ending with "?".', 'neotrends-seo'),
            });
            return;
        }

        const existingQuestions = new Set(faqItems.map((item) => item.question.trim().toLowerCase()));
        const newItems = extracted.filter((item) => !existingQuestions.has(item.question.trim().toLowerCase()));

        if (newItems.length === 0) {
            setFaqNotice({ type: 'info', text: __('All detected Q&A items are already in your FAQ list.', 'neotrends-seo') });
            return;
        }

        setFaqItems((prev) => [...prev, ...newItems]);
        setFaqNotice({
            type: 'success',
            text: `${newItems.length} ${__('Q&A item(s) extracted from post content.', 'neotrends-seo')}`,
        });
        setTimeout(() => setFaqNotice(null), 5000);
    };

    // One-click inject internal link into Gutenberg block
    const handleInjectInternalLink = (link) => {
        const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const kwRegex = new RegExp(`\\b(${escapeRegExp(link.keyword)})\\b`, 'i');

        const injectIntoHtml = (htmlStr) => {
            if (!htmlStr || htmlStr.includes(link.url)) return null;
            const parts = htmlStr.split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/gi);
            let replaced = false;

            const newParts = parts.map((part, idx) => {
                if (idx % 2 === 1 || replaced) return part;
                if (kwRegex.test(part)) {
                    replaced = true;
                    return part.replace(kwRegex, `<a href="${link.url}">$1</a>`);
                }
                return part;
            });

            return replaced ? newParts.join('') : null;
        };

        const blockEditorSelect = window.wp?.data?.select('core/block-editor');
        const allBlocks = blockEditorSelect ? blockEditorSelect.getBlocks() : [];

        const findAndUpdateBlock = (blocks) => {
            for (const block of blocks) {
                if (block.name === 'core/paragraph' || block.name === 'core/list-item') {
                    const rawContent = block.attributes?.content ? String(block.attributes.content) : '';
                    const updatedHtml = injectIntoHtml(rawContent);
                    if (updatedHtml) {
                        updateBlockAttributes(block.clientId, { content: updatedHtml });
                        return true;
                    }
                }
                if (block.innerBlocks && block.innerBlocks.length > 0 && findAndUpdateBlock(block.innerBlocks)) {
                    return true;
                }
            }
            return false;
        };

        const blockUpdated = findAndUpdateBlock(allBlocks);

        if (!blockUpdated && currentPost.content) {
            const updatedContent = injectIntoHtml(currentPost.content);
            if (updatedContent) {
                editPost({ content: updatedContent });
                setInjectedUrls((prev) => ({ ...prev, [link.url]: true }));
                setLinkNotice(`"${link.keyword}" linked automatically!`);
                setTimeout(() => setLinkNotice(null), 4000);
                return;
            }
        }

        if (blockUpdated) {
            setInjectedUrls((prev) => ({ ...prev, [link.url]: true }));
            setLinkNotice(`"${link.keyword}" linked inside your Gutenberg block!`);
            setTimeout(() => setLinkNotice(null), 4000);
        } else {
            navigator.clipboard.writeText(link.url);
            setLinkNotice(__('Keyword not found in an editable block. URL copied to clipboard.', 'neotrends-seo'));
            setTimeout(() => setLinkNotice(null), 4000);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return '#22c55e';
        if (score >= 50) return '#eab308';
        return '#ef4444';
    };

    const getScoreLabel = (score) => {
        if (score >= 80) return __('Excellent', 'neotrends-seo');
        if (score >= 60) return __('Good', 'neotrends-seo');
        if (score >= 40) return __('Needs Work', 'neotrends-seo');
        return __('Poor', 'neotrends-seo');
    };

    const getCharColor = (len, min, max) => {
        if (len === 0) return '#94a3b8';
        if (len >= min && len <= max) return '#22c55e';
        if (len > max) return '#ef4444';
        return '#eab308';
    };

    const filteredResults = activeTab === 'all'
        ? analysis.results
        : analysis.results.filter((r) => r.category === activeTab);

    const countByStatus = (status) => analysis.results.filter((r) => r.status === status).length;

    const circumference = 2 * Math.PI * 45;
    const dashOffset = circumference - (analysis.score / 100) * circumference;

    const tabItems = [
        { key: 'all', label: __('All', 'neotrends-seo') },
        { key: 'seo', label: __('SEO', 'neotrends-seo') },
        { key: 'content', label: __('Content', 'neotrends-seo') },
        { key: 'readability', label: __('Read', 'neotrends-seo') },
        { key: 'ai', label: __('AI/GEO', 'neotrends-seo') },
    ];

    const effectiveTitleLen = (seoTitle || currentPost.title || '').length;

    return (
        <div className="neotrends-sidebar">
            {/* Focus Keyword */}
            <div className="neotrends-section">
                <TextControl
                    label={__('Focus Keyword', 'neotrends-seo')}
                    value={focusKeyword}
                    onChange={setFocusKeyword}
                    placeholder={__('e.g. best wireless headphones', 'neotrends-seo')}
                    className="neotrends-keyword-input"
                />
            </div>

            {/* Score Gauge */}
            <div className="neotrends-gauge-container">
                <svg width="120" height="120" viewBox="0 0 120 120" className="neotrends-gauge">
                    <circle cx="60" cy="60" r="45" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                    <circle
                        cx="60" cy="60" r="45" fill="none"
                        stroke={getScoreColor(analysis.score)}
                        strokeWidth="8"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                        style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
                    />
                    <text x="60" y="55" textAnchor="middle" className="gauge-score" fill={getScoreColor(analysis.score)}>
                        {analysis.score}
                    </text>
                    <text x="60" y="72" textAnchor="middle" className="gauge-label">
                        {getScoreLabel(analysis.score)}
                    </text>
                </svg>

                <div className="neotrends-quick-stats">
                    <span className="stat"><IconCheck /> {countByStatus('success')}</span>
                    <span className="stat"><IconWarn /> {countByStatus('warning')}</span>
                    <span className="stat"><IconX /> {countByStatus('error')}</span>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="neotrends-tabs">
                {tabItems.map((tab) => (
                    <button
                        type="button"
                        key={tab.key}
                        className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.key)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Results */}
            {filteredResults.length > 0 ? (
                <ul className="neotrends-results">
                    {filteredResults.map((result, i) => (
                        <li key={i} className={`result-item status-${result.status}`}>
                            <span className="bullet"></span>
                            <span>{result.text}</span>
                        </li>
                    ))}
                </ul>
            ) : (
                <div style={{ textAlign: 'center', padding: '12px', color: '#94a3b8', fontSize: '12px' }}>
                    {__('No checks to display in this tab.', 'neotrends-seo')}
                </div>
            )}

            <hr className="neotrends-divider" />

            {/* SEO Title */}
            <div className="neotrends-section">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <IconEdit /> {__('SEO Title (SERP)', 'neotrends-seo')}
                </h4>
                <TextControl
                    value={seoTitle}
                    onChange={setSeoTitle}
                    placeholder={currentPost.title || __('Enter SEO title (45-60 chars)...', 'neotrends-seo')}
                />
                <div className="char-counter" style={{ color: getCharColor(effectiveTitleLen, 45, 60) }}>
                    {effectiveTitleLen}/60
                    <div className="char-bar">
                        <div
                            className="char-bar-fill"
                            style={{
                                width: `${Math.min((effectiveTitleLen / 60) * 100, 100)}%`,
                                backgroundColor: getCharColor(effectiveTitleLen, 45, 60),
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Google Discover / Social Dual-Title & 1200px Image Validator */}
            <div className="neotrends-section neotrends-discover-box">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px', margin: 0 }}>
                        <IconFire /> {__('Discover / OG Title', 'neotrends-seo')}
                    </h4>
                    <span className="discover-pill">{__('Dual-Title', 'neotrends-seo')}</span>
                </div>
                <TextControl
                    value={discoverTitle}
                    onChange={setDiscoverTitle}
                    placeholder={__('High-CTR headline for Discover & social feeds...', 'neotrends-seo')}
                />
                <div style={{ fontSize: '10.5px', color: '#64748b', marginTop: '-4px', marginBottom: '8px', lineHeight: '1.35' }}>
                    {__('Outputs as og:title and twitter:title while keeping your concise SEO title in <title>.', 'neotrends-seo')}
                </div>

                {currentPost.featuredImageWidth >= 1200 ? (
                    <div className="discover-img-status status-ok">
                        <IconCheck />
                        <span>
                            <strong>{__('Discover Image Ready:', 'neotrends-seo')}</strong> {currentPost.featuredImageWidth}×{currentPost.featuredImageHeight}px (1200px+)
                        </span>
                    </div>
                ) : currentPost.featuredImageWidth > 0 ? (
                    <div className="discover-img-status status-err">
                        <IconX />
                        <span>
                            <strong>{__('Discover Warning:', 'neotrends-seo')}</strong> {__('Featured image is under 1200px', 'neotrends-seo')} ({currentPost.featuredImageWidth}×{currentPost.featuredImageHeight}px).
                        </span>
                    </div>
                ) : (
                    <div className="discover-img-status status-warn">
                        <IconWarn />
                        <span>
                            <strong>{__('Discover Warning:', 'neotrends-seo')}</strong> {__('No Featured Image selected. Upload a 1200px+ wide image.', 'neotrends-seo')}
                        </span>
                    </div>
                )}
            </div>

            {/* Meta Description */}
            <div className="neotrends-section">
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <IconFile /> {__('Meta Description', 'neotrends-seo')}
                </h4>
                <TextareaControl
                    value={seoDescription}
                    onChange={setSeoDescription}
                    rows={3}
                    placeholder={__('Write a compelling meta description...', 'neotrends-seo')}
                />
                <div className="char-counter" style={{ color: getCharColor(seoDescription.length, 120, 160) }}>
                    {seoDescription.length}/160
                    <div className="char-bar">
                        <div
                            className="char-bar-fill"
                            style={{
                                width: `${Math.min((seoDescription.length / 160) * 100, 100)}%`,
                                backgroundColor: getCharColor(seoDescription.length, 120, 160),
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* SERP & Discover Preview */}
            <div className="neotrends-section">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px', margin: 0 }}>
                        <IconGlobe /> {__('Preview', 'neotrends-seo')}
                    </h4>
                    <div className="preview-mode-switch">
                        <button
                            type="button"
                            className={previewMode === 'serp' ? 'active' : ''}
                            onClick={() => setPreviewMode('serp')}
                        >
                            {__('SERP', 'neotrends-seo')}
                        </button>
                        <button
                            type="button"
                            className={previewMode === 'discover' ? 'active' : ''}
                            onClick={() => setPreviewMode('discover')}
                        >
                            {__('Discover', 'neotrends-seo')}
                        </button>
                    </div>
                </div>

                {previewMode === 'serp' ? (
                    <div className="snippet-preview">
                        <div className="snippet-title">{seoTitle || currentPost.title || __('Post Title', 'neotrends-seo')}</div>
                        <div className="snippet-url">{window.location.hostname} › {currentPost.slug || 'post-slug'}</div>
                        <div className="snippet-desc">
                            {seoDescription || __('Add a meta description to preview your search snippet.', 'neotrends-seo')}
                        </div>
                    </div>
                ) : (
                    <div className="discover-card-preview">
                        {currentPost.featuredImageUrl ? (
                            <img src={currentPost.featuredImageUrl} alt={__('Discover card preview', 'neotrends-seo')} className="discover-card-img" />
                        ) : (
                            <div className="discover-card-img-placeholder">{__('1200×630px Featured Image', 'neotrends-seo')}</div>
                        )}
                        <div className="discover-card-body">
                            <div className="discover-card-title">
                                {discoverTitle || seoTitle || currentPost.title || __('Discover Card Headline', 'neotrends-seo')}
                            </div>
                            <div className="discover-card-meta">
                                <span>{window.location.hostname}</span>
                                <span>• {__('Just now', 'neotrends-seo')}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Readability */}
            {analysis.readability && (
                <div className="neotrends-section">
                    <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <IconBook /> {__('Readability', 'neotrends-seo')}
                    </h4>
                    <div className="readability-box">
                        <div className="readability-score" style={{ color: getScoreColor(analysis.readability.score) }}>
                            {analysis.readability.score}<small>/100</small>
                        </div>
                        <div className="readability-label">{analysis.readability.level}</div>
                    </div>
                </div>
            )}

            <hr className="neotrends-divider" />

            {/* FAQ Schema (People Also Ask) */}
            <PanelBody title={__('FAQ Schema (People Also Ask)', 'neotrends-seo')} initialOpen={false}>
                <div className="neotrends-section">
                    <Button
                        isSecondary
                        onClick={handleAutoExtractFaq}
                        style={{
                            width: '100%',
                            justifyContent: 'center',
                            marginBottom: '10px',
                            background: 'linear-gradient(135deg, #eff6ff, #f0fdf4)',
                            borderColor: '#93c5fd',
                            color: '#1d4ed8',
                            fontWeight: '700',
                            fontSize: '12px',
                        }}
                    >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <IconSparkles /> {__('Auto-Extract FAQs from Post', 'neotrends-seo')}
                        </span>
                    </Button>

                    {faqNotice && (
                        <div
                            style={{
                                fontSize: '11px',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                marginBottom: '10px',
                                background: faqNotice.type === 'success' ? '#dcfce7' : (faqNotice.type === 'warn' ? '#fef9c3' : '#e0f2fe'),
                                color: faqNotice.type === 'success' ? '#15803d' : (faqNotice.type === 'warn' ? '#a16207' : '#0369a1'),
                                fontWeight: '600',
                            }}
                        >
                            {faqNotice.text}
                        </div>
                    )}

                    {faqItems.length > 0 && (
                        <div style={{ marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <span style={{ fontSize: '11px', fontWeight: '600', color: '#475569', textTransform: 'uppercase' }}>
                                    {__('Saved Questions', 'neotrends-seo')} ({faqItems.length})
                                </span>
                                <button
                                    type="button"
                                    onClick={() => { setFaqItems([]); setFaqOpenIndex(null); }}
                                    style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '10.5px', fontWeight: '600', cursor: 'pointer', padding: 0 }}
                                >
                                    {__('Clear All', 'neotrends-seo')}
                                </button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {faqItems.map((item, idx) => (
                                    <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden', background: '#fff' }}>
                                        <div
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                padding: '8px 10px',
                                                cursor: 'pointer',
                                                background: faqOpenIndex === idx ? '#f0f9ff' : '#f8fafc',
                                                borderBottom: faqOpenIndex === idx ? '1px solid #bae6fd' : 'none',
                                            }}
                                            onClick={() => setFaqOpenIndex(faqOpenIndex === idx ? null : idx)}
                                        >
                                            <span style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b', flex: 1, marginRight: '8px', lineHeight: '1.3' }}>
                                                {idx + 1}. {item.question}
                                            </span>
                                            <span style={{ fontSize: '10px', color: '#94a3b8' }}>{faqOpenIndex === idx ? '▲' : '▼'}</span>
                                        </div>

                                        {faqOpenIndex === idx && (
                                            <div style={{ padding: '10px' }}>
                                                {faqEditIndex === idx ? (
                                                    <>
                                                        <TextControl label={__('Question', 'neotrends-seo')} value={faqNewQ} onChange={setFaqNewQ} />
                                                        <TextareaControl label={__('Answer', 'neotrends-seo')} value={faqNewA} onChange={setFaqNewA} rows={3} />
                                                        <div style={{ display: 'flex', gap: '6px' }}>
                                                            <Button
                                                                isPrimary
                                                                style={{ flex: 1, justifyContent: 'center' }}
                                                                onClick={() => {
                                                                    if (faqNewQ.trim() && faqNewA.trim()) {
                                                                        const updated = [...faqItems];
                                                                        updated[idx] = { question: faqNewQ.trim(), answer: faqNewA.trim() };
                                                                        setFaqItems(updated);
                                                                        setFaqEditIndex(null);
                                                                        setFaqNewQ('');
                                                                        setFaqNewA('');
                                                                    }
                                                                }}
                                                            >
                                                                {__('Save', 'neotrends-seo')}
                                                            </Button>
                                                            <Button
                                                                isSecondary
                                                                style={{ flex: 1, justifyContent: 'center' }}
                                                                onClick={() => { setFaqEditIndex(null); setFaqNewQ(''); setFaqNewA(''); }}
                                                            >
                                                                {__('Cancel', 'neotrends-seo')}
                                                            </Button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p style={{ fontSize: '11px', color: '#475569', margin: '0 0 10px', lineHeight: '1.5' }}>{item.answer}</p>
                                                        <div style={{ display: 'flex', gap: '6px' }}>
                                                            <Button
                                                                isSecondary
                                                                style={{ flex: 1, justifyContent: 'center', fontSize: '11px' }}
                                                                onClick={() => {
                                                                    setFaqEditIndex(idx);
                                                                    setFaqNewQ(item.question);
                                                                    setFaqNewA(item.answer);
                                                                }}
                                                            >
                                                                {__('Edit', 'neotrends-seo')}
                                                            </Button>
                                                            <Button
                                                                isDestructive
                                                                style={{ flex: 1, justifyContent: 'center', fontSize: '11px' }}
                                                                onClick={() => {
                                                                    setFaqItems((prev) => prev.filter((_, i) => i !== idx));
                                                                    setFaqOpenIndex(null);
                                                                }}
                                                            >
                                                                {__('Delete', 'neotrends-seo')}
                                                            </Button>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '6px', padding: '10px' }}>
                        <div style={{ fontSize: '11px', fontWeight: '600', color: '#475569', marginBottom: '8px' }}>
                            {__('Add New Question', 'neotrends-seo')}
                        </div>
                        <TextControl
                            label={__('Question', 'neotrends-seo')}
                            value={faqEditIndex === null ? faqNewQ : ''}
                            onChange={(val) => { setFaqEditIndex(null); setFaqNewQ(val); }}
                            placeholder={__('e.g. How does this feature work?', 'neotrends-seo')}
                        />
                        <TextareaControl
                            label={__('Answer', 'neotrends-seo')}
                            value={faqEditIndex === null ? faqNewA : ''}
                            onChange={(val) => { setFaqEditIndex(null); setFaqNewA(val); }}
                            rows={3}
                            placeholder={__('Write a concise 40-55 word answer...', 'neotrends-seo')}
                        />
                        <Button
                            isPrimary
                            style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
                            disabled={!faqNewQ.trim() || !faqNewA.trim() || faqEditIndex !== null}
                            onClick={() => {
                                if (faqNewQ.trim() && faqNewA.trim()) {
                                    setFaqItems((prev) => [...prev, { question: faqNewQ.trim(), answer: faqNewA.trim() }]);
                                    setFaqNewQ('');
                                    setFaqNewA('');
                                }
                            }}
                        >
                            {__('+ Add Question', 'neotrends-seo')}
                        </Button>
                    </div>

                    <div style={{ marginTop: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '8px 10px' }}>
                        <CheckboxControl
                            label={__('Auto-render visible HTML accordion (<details><summary>) at end of post', 'neotrends-seo')}
                            checked={faqRenderHtml}
                            onChange={setFaqRenderHtml}
                        />
                    </div>
                </div>
            </PanelBody>

            {/* Optional SoftwareApplication Schema */}
            <PanelBody title={__('Software Schema (Optional)', 'neotrends-seo')} initialOpen={false}>
                <div className="neotrends-section">
                    <CheckboxControl
                        label={__('Include SoftwareApplication JSON-LD on this post', 'neotrends-seo')}
                        checked={swEnabled}
                        onChange={setSwEnabled}
                    />
                    {swEnabled && (
                        <>
                            <TextControl label={__('Application Name', 'neotrends-seo')} value={swName} onChange={setSwName} />
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 2 }}>
                                    <TextControl label={__('Price', 'neotrends-seo')} value={swPrice} onChange={setSwPrice} placeholder="0.00" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <TextControl label={__('Currency', 'neotrends-seo')} value={swCurrency} onChange={setSwCurrency} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <TextControl label={__('OS', 'neotrends-seo')} value={swOs} onChange={setSwOs} placeholder="macOS, Windows" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <TextControl label={__('Category', 'neotrends-seo')} value={swCategory} onChange={setSwCategory} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <TextControl label={__('Rating (0-5)', 'neotrends-seo')} value={swRating} onChange={setSwRating} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <TextControl label={__('Review Count', 'neotrends-seo')} value={swReviews} onChange={setSwReviews} />
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </PanelBody>

            {/* Advanced SEO (Canonical & Robots) */}
            <PanelBody title={__('Advanced SEO (Canonical & Robots)', 'neotrends-seo')} initialOpen={false}>
                <div className="neotrends-section">
                    <TextControl
                        label={__('Canonical URL (Optional)', 'neotrends-seo')}
                        value={canonicalUrl}
                        onChange={setCanonicalUrl}
                        placeholder={__('Default: Post permalink', 'neotrends-seo')}
                    />
                    <SelectControl
                        label={__('Robots Meta Directive', 'neotrends-seo')}
                        value={robotsMeta}
                        options={[
                            { label: __('index, follow (Default + Discover Ready)', 'neotrends-seo'), value: 'index,follow' },
                            { label: __('noindex, follow', 'neotrends-seo'), value: 'noindex,follow' },
                            { label: __('noindex, nofollow', 'neotrends-seo'), value: 'noindex,nofollow' },
                        ]}
                        onChange={setRobotsMeta}
                    />
                </div>
            </PanelBody>

            {/* Internal Link Suggestions */}
            <div className="neotrends-section" style={{ marginTop: '12px' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <IconLink /> {__('Internal Links', 'neotrends-seo')}
                </h4>
                {isFetchingLinks && (
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                        {__('Scanning for internal link opportunities...', 'neotrends-seo')}
                    </div>
                )}

                {linkNotice && <div className="neotrends-link-notice">{linkNotice}</div>}

                {!isFetchingLinks && internalLinks.length === 0 && (
                    <div className="neotrends-info">{__('No internal link suggestions found.', 'neotrends-seo')}</div>
                )}

                {internalLinks.length > 0 && (
                    <div className="internal-links-list">
                        {internalLinks.map((link, i) => {
                            const isHigh = link.relevance.toLowerCase() === 'high';
                            const matchClass = isHigh ? 'link-high' : 'link-medium';
                            const isInjected = !!injectedUrls[link.url];
                            return (
                                <div key={i} className={`link-suggestion ${matchClass}`}>
                                    <span className="link-rel">{link.relevance} {__('Match', 'neotrends-seo')}</span>
                                    <div className="link-title-box">
                                        <strong>{link.title}</strong>
                                        <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                                            <button
                                                type="button"
                                                className="inject-link-btn"
                                                disabled={isInjected}
                                                onClick={() => handleInjectInternalLink(link)}
                                                title={__('Inject link directly into Gutenberg block', 'neotrends-seo')}
                                            >
                                                <IconZap /> {isInjected ? __('Linked', 'neotrends-seo') : __('Inject', 'neotrends-seo')}
                                            </button>
                                            <button
                                                type="button"
                                                className="copy-link-btn"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(link.url);
                                                    setLinkNotice(__('URL copied to clipboard.', 'neotrends-seo'));
                                                    setTimeout(() => setLinkNotice(null), 3000);
                                                }}
                                                title={__('Copy URL', 'neotrends-seo')}
                                            >
                                                <IconLink />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="link-keyword">
                                        {__('Matched:', 'neotrends-seo')} <em className="kw-match">&ldquo;{link.keyword}&rdquo;</em>
                                    </div>
                                    {link.context && <div className="link-context-snippet">{link.context}</div>}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NeoTrendsSeoSidebar;

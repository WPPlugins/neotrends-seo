/**
 * NeoTrends SEO — Local WebP Batch Optimizer UI Controller.
 * Uses safe DOM node creation (no innerHTML injection).
 */
(function () {
    'use strict';

    if (typeof window.neotrendsSeoWebp === 'undefined') {
        return;
    }

    var cfg = window.neotrendsSeoWebp;
    var pendingIds = [];
    var batchSize = 5;
    var totalSaved = 0;
    var processedCount = 0;

    function formatBytes(bytes) {
        if (!bytes || bytes <= 0) {
            return '0 B';
        }
        var k = 1024;
        var sizes = ['B', 'KB', 'MB', 'GB'];
        var i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    function appendLogLine(logEl, text, color) {
        var line = document.createElement('div');
        line.textContent = text;
        if (color) {
            line.style.color = color;
            line.style.fontWeight = '700';
        }
        logEl.appendChild(line);
        logEl.scrollTop = logEl.scrollHeight;
    }

    function scanImages() {
        var scanBtn = document.getElementById('neotrends-webp-scan-btn');
        var convertBtn = document.getElementById('neotrends-webp-convert-btn');
        var statusEl = document.getElementById('neotrends-webp-status');

        if (!scanBtn || !convertBtn || !statusEl) {
            return;
        }

        scanBtn.disabled = true;
        scanBtn.textContent = cfg.i18n.scanning;
        statusEl.textContent = cfg.i18n.scanningLibrary;
        statusEl.style.color = '#475569';

        var fd = new FormData();
        fd.append('action', 'neotrends_seo_scan_images');
        fd.append('nonce', cfg.nonce);

        fetch(cfg.ajaxUrl, { method: 'POST', body: fd })
            .then(function (r) { return r.json(); })
            .then(function (res) {
                scanBtn.disabled = false;
                scanBtn.textContent = cfg.i18n.scanImages;

                if (!res.success) {
                    statusEl.textContent = cfg.i18n.errorPrefix + ' ' + (res.data || 'Unknown');
                    statusEl.style.color = '#dc2626';
                    return;
                }

                var d = res.data;
                document.getElementById('neotrends-webp-total').textContent = d.total;
                document.getElementById('neotrends-webp-done').textContent = d.already_done;
                document.getElementById('neotrends-webp-remaining').textContent = d.remaining;
                document.getElementById('neotrends-webp-saved').textContent = d.total_saved_human;
                pendingIds = Array.isArray(d.ids) ? d.ids.slice() : [];

                if (d.remaining > 0 && d.supported) {
                    convertBtn.disabled = false;
                    statusEl.textContent = d.remaining + ' ' + cfg.i18n.readyToConvert;
                } else if (d.remaining === 0) {
                    convertBtn.disabled = true;
                    statusEl.textContent = cfg.i18n.allConverted;
                    statusEl.style.color = '#16a34a';
                }

                var listWrap = document.getElementById('neotrends-webp-converted-list');
                var tbody = document.getElementById('neotrends-webp-converted-tbody');
                tbody.textContent = '';

                if (d.converted_list && d.converted_list.length > 0) {
                    d.converted_list.forEach(function (item) {
                        var tr = document.createElement('tr');
                        var tdName = document.createElement('td');
                        tdName.textContent = item.filename;
                        var tdSize = document.createElement('td');
                        tdSize.className = 'text-right';
                        tdSize.textContent = item.size;
                        tr.appendChild(tdName);
                        tr.appendChild(tdSize);
                        tbody.appendChild(tr);
                    });
                    listWrap.style.display = 'block';
                } else {
                    listWrap.style.display = 'none';
                }
            })
            .catch(function () {
                scanBtn.disabled = false;
                scanBtn.textContent = cfg.i18n.scanImages;
                statusEl.textContent = cfg.i18n.networkError;
                statusEl.style.color = '#dc2626';
            });
    }

    function convertAll() {
        if (pendingIds.length === 0) {
            return;
        }

        var scanBtn = document.getElementById('neotrends-webp-scan-btn');
        var convertBtn = document.getElementById('neotrends-webp-convert-btn');
        var statusEl = document.getElementById('neotrends-webp-status');
        var progressWrap = document.getElementById('neotrends-webp-progress-wrap');
        var progressBar = document.getElementById('neotrends-webp-progress-bar');
        var logEl = document.getElementById('neotrends-webp-log');

        convertBtn.disabled = true;
        convertBtn.textContent = cfg.i18n.converting;
        scanBtn.disabled = true;
        progressWrap.style.display = 'block';
        logEl.style.display = 'block';
        logEl.textContent = '';

        processedCount = 0;
        totalSaved = 0;
        var totalCount = pendingIds.length;

        function processNextBatch() {
            if (pendingIds.length === 0) {
                progressBar.style.width = '100%';
                progressBar.textContent = '100%';
                progressBar.style.background = 'linear-gradient(90deg, #16a34a, #22c55e)';
                convertBtn.textContent = cfg.i18n.done;
                scanBtn.disabled = false;
                statusEl.textContent = cfg.i18n.done + ' ' + cfg.i18n.saved + ' ' + formatBytes(totalSaved);
                statusEl.style.color = '#16a34a';
                document.getElementById('neotrends-webp-remaining').textContent = '0';
                appendLogLine(logEl, cfg.i18n.done + ' ' + cfg.i18n.saved + ' ' + formatBytes(totalSaved), '#16a34a');
                return;
            }

            var batch = pendingIds.splice(0, batchSize);
            var fd = new FormData();
            fd.append('action', 'neotrends_seo_convert_batch');
            fd.append('nonce', cfg.nonce);
            fd.append('quality', '88');
            batch.forEach(function (id) {
                fd.append('ids[]', id);
            });

            fetch(cfg.ajaxUrl, { method: 'POST', body: fd })
                .then(function (r) { return r.json(); })
                .then(function (res) {
                    if (res.success) {
                        processedCount += batch.length;
                        totalSaved += (res.data.saved_bytes || 0);

                        var pct = Math.round((processedCount / totalCount) * 100);
                        progressBar.style.width = pct + '%';
                        progressBar.textContent = pct + '%';
                        statusEl.textContent = cfg.i18n.converting + ' ' + processedCount + '/' + totalCount + ' | ' + cfg.i18n.saved + ' ' + formatBytes(totalSaved);

                        (res.data.results || []).forEach(function (r) {
                            var tag = r.status === 'ok' ? '[OK]' : (r.status === 'skip' ? '[SKIP]' : '[FAIL]');
                            var label = r.filename ? r.filename : ('ID ' + r.id);
                            var detail = r.saved > 0 ? (' — saved ' + formatBytes(r.saved)) : (r.reason ? (' — ' + r.reason) : '');
                            appendLogLine(logEl, tag + ' ' + label + detail);
                        });

                        setTimeout(processNextBatch, 100);
                    } else {
                        appendLogLine(logEl, cfg.i18n.errorPrefix + ' ' + (res.data || 'Unknown'), '#dc2626');
                        setTimeout(processNextBatch, 500);
                    }
                })
                .catch(function () {
                    appendLogLine(logEl, cfg.i18n.networkError, '#dc2626');
                    scanBtn.disabled = false;
                });
        }

        processNextBatch();
    }

    document.addEventListener('DOMContentLoaded', function () {
        var scanBtn = document.getElementById('neotrends-webp-scan-btn');
        var convertBtn = document.getElementById('neotrends-webp-convert-btn');

        if (scanBtn) {
            scanBtn.addEventListener('click', scanImages);
        }
        if (convertBtn) {
            convertBtn.addEventListener('click', convertAll);
        }

        setTimeout(scanImages, 300);
    });
})();

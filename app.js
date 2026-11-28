/* BullionBidder UI & Logic Engine v45 (loads bb-database-v1.js) */
(() => {
    const f2 = v => '$' + Math.max(0, v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    function patchApp() {
        if (typeof window.render !== 'function') return;

        document.title = 'BullionBidder';
        const ver = document.querySelector('.ttl span');
        if (ver) ver.innerText = '.45';

        const origShwM = window.shwM;
        window.shwM = function(ttl, bdg, html) {
            const m = document.getElementById('lpm');
            if (m) m.classList.remove('bsk-m');
            origShwM(ttl, bdg, html);
        };

        const origClsM = window.clsM;
        window.clsM = function(e) {
            const m = document.getElementById('lpm');
            if (!e || e.target === m) {
                if (m) m.classList.remove('bsk-m');
            }
            origClsM(e);
        };

        /* TradingView 12M Spot Long-Press Charts */
        function opnChart(metal) {
            const isAu = metal === 'gold';
            const sym = isAu ? 'TVC:GOLD' : 'TVC:SILVER';
            const lbl = isAu ? 'Gold (XAU) · 12-Month Chart' : 'Silver (XAG) · 12-Month Chart';
            const url = `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(sym)}`;
            const cfg = encodeURIComponent(JSON.stringify({
                symbol: sym,
                width: '100%',
                height: '100%',
                locale: 'en',
                dateRange: '12M',
                colorTheme: 'dark',
                isTransparent: true,
                autosize: true,
                largeChartUrl: url
            }));
            const src = `https://s.tradingview.com/embed-widget/mini-symbol-overview/?locale=en#${cfg}`;
            window.shwM(lbl, 'TradingView 12M', `<div class="tv-wrap"><iframe src="${src}" style="width:100%;height:100%;border:0" allowtransparency="true" scrolling="no"></iframe></div><a href="${url}" target="_blank" rel="noopener noreferrer" onclick="clsM()"><div>Open Full Interactive Chart</div><span>TradingView →</span></a>`);
        }

        const agPill = document.querySelector('.sp.ag');
        const auPill = document.querySelector('.sp.au');
        if (typeof bindHold === 'function') {
            if (agPill) bindHold(agPill, () => opnChart('silver'), 460);
            if (auPill) bindHold(auPill, () => opnChart('gold'), 460);
        }

        /* Patched render with standardized .00 decimals & $1.00 face-value hook */
        window.render = function() {
            const tv = parseFloat(document.getElementById('tgt').value) || 0;
            const sm = Math.abs(tv - spot[curM]) >= 0.005;
            const shp = effShp(),
                cb = cbMult();
            document.getElementById('c3h').innerText = sm ? 'Melt / Bid / Mkt' : 'Max / Mkt';
            let fi = 0;
            document.getElementById('lst').innerHTML = BB.ch2.cat[curM][curS].map((grp, gi) => {
                const rows = grp.i.map((it, ii) => {
                    const i = fi++,
                        k = lKey(i),
                        isS = i === selI,
                        inB = !!bsk[k];
                    const lot = getLot(i, k),
                        q = getQty(i, k),
                        tp = lot * q;
                    const hm = Array.isArray(it[5]) && it[5].length > 0,
                        isO = hm && !!openA[i];
                    const [vr, fn] = it[1].split('|');
                    const vHtml = vr.replace(/\([^)]*\)/g, '<span class="nw">$&</span>');
                    const rail = `<td class="rail${hm ? ' hm' : ''}" onpointerdown="event.stopPropagation()" ontouchstart="event.stopPropagation()"${hm ? ` onclick="togAcc(event,${i})"` : ''}><div class="rbox">${rIcon(it[7], it[0])}</div></td>`;
                    const bdg = (lot > 1 ? `<span class="qbdg">${lot}pc</span>` : '') + (q > 1 ? `<span class="qbdg">${q}x</span>` : '');
                    const drw = isO ? `<tr class="adraw"><td colspan="4"><div class="dbox">${it[5].map(m => `<button type="button" class="mchip ${lot === m[0] ? 'am' : ''}" onclick="setMult(event,${i},${m[0]})">${m[1]} <span class="csub">(${(it[3] * m[0]).toFixed(4)} ozt)</span></button>`).join('')}</div></td></tr>` : '';

                    const oz = it[3] * tp;
                    let meltStr = '',
                        bidStr = '',
                        mktStr = '';
                    if (it[3] === 0) {
                        const fv = (typeof it[2] === 'number' ? it[2] : 1) * tp;
                        meltStr = f2(0);
                        bidStr = f2(Math.max(0, (fv - shp) * cb));
                        mktStr = `${f2(it[4][0] * tp)} – ${f2(it[4][1] * tp)}`;
                    } else {
                        meltStr = f2(oz * spot[curM]);
                        bidStr = f2(((oz * tv) - shp) * cb);
                        const base = oz * spot[curM];
                        mktStr = `${f2(base * (1 + it[4][0]))} – ${f2(base * (1 + it[4][1]))}`;
                    }

                    return `<tr class="ritem${isS ? ' sel' : ''}${inB ? ' inb' : ''}${isO ? ' exp' : ''}" oncontextmenu="return false" ontouchstart="rowS(event,${gi},${ii})" ontouchmove="rowM(event)" ontouchend="rowE('${k}')" ontouchcancel="lpC()" onpointerdown="rowS(event,${gi},${ii})" onpointermove="rowM(event)" onpointerup="rowE('${k}')" onpointercancel="lpC()" onclick="selRow(event,${i})">${rail}<td class="cn"><b>${it[0]}${bdg}</b><small>${vHtml}</small><i>${fn}</i></td><td class="cs"><small>${fmtTop(it[2], tp)}</small><b>${oz.toFixed(4)} ozt</b></td><td class="cb">${sm ? `<i>${meltStr}</i>` : ''}<b>${bidStr}</b><small>${mktStr}</small></td></tr>${drw}`;
                }).join('');
                return `<tr class="ghdr"><th colspan="4"><div>${grp.g}</div></th></tr>${rows}`;
            }).join('');
        };

        /* Standardized decimals & 4-tier emerald/green/orange/red grading in Auction Calc */
        window.updCalc = function(oz, sp, mb, shp, cb) {
            const el = document.getElementById('cres');
            if (!el) return;
            const raw = parseFloat(document.getElementById('aprc') ? .value);
            if (isNaN(raw) || raw <= 0) {
                el.innerHTML = '<div class="crow"><span>Enter a listing price above to evaluate net $/ozt.</span></div>';
                return;
            }
            if (oz === 0) {
                const net = (raw + shp) * cb;
                const spr = mb - raw;
                const sCls = spr >= 0 ? 'pos' : 'neg';
                el.innerHTML = `<div class="crow"><span>Effective Net Cost:</span><b>${f2(net)}</b></div><div class="crow"><span>vs. Your Max Bid (${f2(mb)}):</span><b class="${sCls}">${spr >= 0 ? 'Under by ' + f2(spr) : 'Over by ' + f2(-spr)}</b></div>`;
                return;
            }
            const net = (raw + shp) * cb,
                po = net / oz,
                df = po - sp,
                pct = (df / sp) * 100,
                spr = mb - raw;
            const spCls = pct <= -10 ? 'x-pos' : (df <= 0 ? 'pos' : (pct >= 15 ? 'x-neg' : 'neg'));
            const mbPct = mb > 0 ? ((raw - mb) / mb) * 100 : 0;
            const mbCls = mbPct <= -10 ? 'x-pos' : (spr >= 0 ? 'pos' : (mbPct >= 15 ? 'x-neg' : 'neg'));
            el.innerHTML = `<div class="crow"><span>Effective Net Cost / ozt:</span><b>${f2(po)} / ozt</b></div><div class="crow"><span>vs. Live Spot (${f2(sp)}):</span><b class="${spCls}">${df >= 0 ? '+' : '−'}${f2(Math.abs(df))} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%)</b></div><div class="crow"><span>vs. Your Max Bid (${f2(mb)}):</span><b class="${mbCls}">${spr >= 0 ? 'Under by ' + f2(spr) : 'Over by ' + f2(-spr)}</b></div>`;
        };

        function calcBsk() {
            const ks = Object.keys(bsk);
            let agOz = 0,
                auOz = 0,
                agMelt = 0,
                auMelt = 0,
                agBid = 0,
                auBid = 0,
                agRows = [],
                auRows = [];
            for (const k of ks) {
                const f = findItem(k);
                if (!f) { delete bsk[k]; continue; }
                const tp = getLot(f.i, k) * getQty(f.i, k);
                const oz = f.it[3] * tp;
                const tv = f.m === curM ? (parseFloat(document.getElementById('tgt').value) || 0) : tgt[f.m];
                const melt = oz * spot[f.m];
                const gross = oz === 0 ? ((typeof f.it[2] === 'number' ? f.it[2] : 1) * tp) : (oz * tv);
                const entry = { k, f, tp, oz, melt, gross };
                if (f.m === 'gold') { auOz += oz;
                    auMelt += melt;
                    auBid += gross;
                    auRows.push(entry); } else { agOz += oz;
                    agMelt += melt;
                    agBid += gross;
                    agRows.push(entry); }
            }
            const n = agRows.length + auRows.length;
            const shp = effShp(),
                cb = cbMult();
            const netBid = Math.max(0, ((agBid + auBid) - shp) * cb);
            return { n, agOz, auOz, agMelt, auMelt, agBid, auBid, agRows, auRows, shp, cb, netBid };
        }

        window.updBsk = function() {
            const b = calcBsk(),
                bar = document.getElementById('bbar');
            if (!bar) return;
            if (!b.n) { bar.classList.remove('on'); return; }
            bar.classList.add('on');
            document.getElementById('bblt').innerText = `Basket · ${b.n} Item${b.n > 1 ? 's' : ''}`;
            const pts = [];
            if (b.agOz > 0) pts.push(`<span class="oz-ag">${b.agOz.toFixed(4)} Ag</span>`);
            if (b.auOz > 0) pts.push(`<span class="oz-au">${b.auOz.toFixed(4)} Au</span>`);
            if (!pts.length) pts.push(`<span class="oz-au">0.0000 Au</span>`);
            document.getElementById('bbrt').innerHTML = `${pts.join(' <span class="bsep">/</span> ')} <span class="bsep">·</span> <span class="btot">${f2(b.netBid)}</span>`;
        };

        /* Tap-to-Jump from Basket Modal */
        window.jmpBsk = function(k) {
            const f = findItem(k);
            if (!f) return;
            window.clsM();
            if (curM !== f.m) setM(f.m);
            if (curS !== f.s) setS(f.s);
            selI = f.i;
            document.getElementById('qty').value = getQty(f.i, k);
            window.render();
            svSt();
            setTimeout(() => {
                const rows = document.querySelectorAll('#lst .ritem');
                if (rows[f.i]) rows[f.i].scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 40);
        };

        /* Copy Plain-Text Bid Sheet to Clipboard */
        window.cpyBsk = function(btn) {
            const b = calcBsk();
            if (!b.n) return;
            const lines = ['BullionBidder — Basket Summary'];
            [...b.agRows, ...b.auRows].forEach(e => {
                const tag = e.f.m === 'gold' ? 'Au' : 'Ag';
                const ib = Math.max(0, e.gross * b.cb);
                lines.push(`• ${e.tp}x ${e.f.it[0]} (${e.oz.toFixed(4)} ozt ${tag}) — Max ${f2(ib)}`);
            });
            lines.push('--------------------------------');
            if (b.agOz > 0) lines.push(`Pure Silver (Ag): ${b.agOz.toFixed(4)} ozt (${f2(b.agMelt)})`);
            if (b.auOz > 0) lines.push(`Pure Gold (Au):   ${b.auOz.toFixed(4)} ozt (${f2(b.auMelt)})`);
            lines.push(`Combined Melt:    ${f2(b.agMelt + b.auMelt)}`);
            lines.push(`Shipping / CB:    ${cmb ? 'Combined ($0.00)' : f2(b.shp)} · ${cbOn ? cbPct.toFixed(2) + '%' : 'Off'}`);
            lines.push(`Net Max Bid:      ${f2(b.netBid)}`);
            const txt = lines.join('\n');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).catch(() => {});
            }
            if (btn) {
                const orig = btn.innerText;
                btn.innerText = 'Copied ✓';
                setTimeout(() => { btn.innerText = orig; }, 1400);
            }
        };

        function rBskRow(e) {
            const ib = Math.max(0, e.gross * cbMult());
            const mc = e.f.m === 'gold' ? 'is-au' : 'is-ag';
            const ico = typeof rIcon === 'function' ? rIcon(e.f.it[7], e.f.it[0]) : '';
            return `<div class="birow ${mc}" onclick="jmpBsk('${e.k}')" ontouchstart="bRowS(event)" ontouchmove="bRowM(event)" ontouchend="bRowE('${e.k}')" onpointerdown="bRowS(event)" onpointermove="bRowM(event)" onpointerup="bRowE('${e.k}')"><div class="bi-l"><div class="bi-ico">${ico}</div><div><b>${e.f.it[0]} <span class="qbdg">${e.tp}x</span></b><small>${e.oz.toFixed(4)} ozt · Melt ${f2(e.melt)}</small></div></div><div class="bval"><b>${f2(ib)}</b><small>← rem · dup →</small></div></div>`;
        }

        window.opnBsk = function() {
            const b = calcBsk();
            if (!b.n) { window.clsM(); return; }
            const mixed = b.agRows.length > 0 && b.auRows.length > 0;
            let rowsHtml = '';
            if (mixed) {
                rowsHtml += `<div class="bgrp-hdr ag">Silver Items</div>` + b.agRows.map(rBskRow).join('');
                rowsHtml += `<div class="bgrp-hdr au">Gold Items</div>` + b.auRows.map(rBskRow).join('');
            } else {
                rowsHtml = (b.agRows.length ? b.agRows : b.auRows).map(rBskRow).join('');
            }
            const totMelt = b.agMelt + b.auMelt;
            const agPct = totMelt > 0 ? (b.agMelt / totMelt) * 100 : 0;
            const auPct = totMelt > 0 ? 100 - agPct : 0;
            let wHtml = '';
            if (b.agOz > 0) wHtml += `<div class="crow"><span>Pure Silver (Ag):</span><b class="ag-v">${b.agOz.toFixed(4)} ozt · ${f2(b.agMelt)}</b></div>`;
            if (b.auOz > 0) wHtml += `<div class="crow"><span>Pure Gold (Au):</span><b class="au-v">${b.auOz.toFixed(4)} ozt · ${f2(b.auMelt)}</b></div>`;
            const barHtml = totMelt > 0 ? `<div class="vbar" title="Melt Ratio: Ag ${agPct.toFixed(2)}% / Au ${auPct.toFixed(2)}%"><div class="vbar-ag" style="width:${agPct.toFixed(2)}%"></div><div class="vbar-au" style="width:${auPct.toFixed(2)}%"></div></div>` : '';
            origShwM(`Basket · ${b.n} Item${b.n > 1 ? 's' : ''}`, 'Tap Jump · Swipe ±', `${rowsHtml}<div class="cboxm">${wHtml}${barHtml}<div class="crow"><span>Combined Melt Value:</span><b>${f2(totMelt)}</b></div><div class="crow"><span>Shipping / Cash Back:</span><b>${cmb ? 'Combined ($0.00)' : f2(b.shp)} · ${cbOn ? cbPct.toFixed(2) + '%' : 'Off'}</b></div><div class="crow"><span>Net Combined Max Bid:</span><b class="pos">${f2(b.netBid)}</b></div><div class="bact"><button type="button" class="clr" onclick="clrBsk()">Clear</button><button type="button" onclick="cpyBsk(this)">Copy Summary</button><button type="button" onclick="clsM()">Done</button></div></div>`);
            const m = document.getElementById('lpm');
            if (m) m.classList.add('bsk-m');
        };

        if (typeof window.syncChrome === 'function') window.syncChrome();
        window.render();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchApp);
    else setTimeout(patchApp, 0);
})();

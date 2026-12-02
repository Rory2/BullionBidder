 /*==DATA & STATE==*/
    const $ = id => document.getElementById(id),
        { FL } = BB.ch1,
        { cat } = BB.ch2,
        { notes } = BB.ch3,
        SK = 'bb_v43_state',
        GLB = '<svg class="glb" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="8" cy="8" r="6.2"/><ellipse cx="8" cy="8" rx="2.9" ry="6.2"/><path d="M2 8h12M3.2 4.8h9.6M3.2 11.2h9.6"/></svg>',
        ICR = '<i class="ic r"></i>',
        ICB = '<i class="ic b"></i>';
    let curM = 'silver',
        curS = 0,
        selI = 0,
        spl = 0,
        cmb = 0,
        cbOn = 0,
        cbPct = 1.5,
        openA = {},
        lotM = {},
        qtyM = {},
        bsk = {},
        spot = { silver: 41.54, gold: 3580.76 },
        pSpot = { silver: 41.54, gold: 3580.76 },
        pGsr = 3580.76 / 41.54,
        tgt = { silver: 41.54, gold: 3580.76 },
        custT = { silver: 0, gold: 0 },
        lpT = null,
        lpF = 0,
        lpE = null;
    /*==STORE==*/
    function rSt() { let raw = null; try { raw = localStorage.getItem(SK) } catch (e) {} if (!raw) try { raw = sessionStorage.getItem(SK) } catch (e) {}
        if (!raw && window.name && window.name.startsWith(SK + ':')) raw = window.name.slice(SK.length + 1); return raw }

    function wSt(s) { try { localStorage.setItem(SK, s) } catch (e) {} try { sessionStorage.setItem(SK, s) } catch (e) {} try { window.name = SK + ':' + s } catch (e) {} }

    function svSt() { wSt(JSON.stringify({ curM, curS, selI, spl, cmb, cbOn, cbPct, lotM, qtyM, bsk, tgt, custT, spot, shp: $('shp').value })) }

    function ldSt() { let r = rSt(); if (!r) return; try { let d = JSON.parse(r); if (!d) return; if (d.spot) { spot = d.spot;
                pSpot = { ...spot };
                pGsr = spot.gold / spot.silver } if (d.tgt) tgt = d.tgt; if (d.custT) custT = d.custT; if (d.lotM) lotM = d.lotM; if (d.qtyM) qtyM = d.qtyM; if (d.bsk) bsk = d.bsk; if (typeof d.spl === 'number') spl = d.spl; if (typeof d.cmb === 'number') cmb = d.cmb; if (typeof d.cbOn === 'number') cbOn = d.cbOn; if (typeof d.cbPct === 'number') cbPct = d.cbPct; if (d.curM === 'gold' || d.curM === 'silver') curM = d.curM; if (d.curS === 0 || d.curS === 1) curS = d.curS; if (typeof d.selI === 'number') selI = d.selI; if (d.shp != null) $('shp').value = d.shp } catch (e) {} }
    /*==HELPERS==*/
    const rIcon = (cc, nm) => (cc ? `<span class="flg${cc==='SF'?' dbl':''}">${FL[cc]}</span>` : GLB) + (/Bar \/ Round/.test(nm) ? `${ICB}${ICR}` : (/Bar/.test(nm) ? ICB : ICR)),
        lKey = (i, m = curM, s = curS) => `${m}-${s}-${i}`,
        getLot = (i, k = lKey(i)) => lotM[k] || 1,
        getQty = (i, k = lKey(i)) => qtyM[k] || 1,
        effShp = () => cmb ? 0 : (parseFloat($('shp').value) || 0),
        cbMult = () => cbOn ? (1 - cbPct / 100) : 1,
        fUsd = (v) => { let x = Math.max(0, v),
                d = x >= 100 ? 0 : 2; return '$' + x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) },
        cMelt = (oz, p, m = curM) => fUsd(oz * p * spot[m], 0),
        cBid = (oz, p, m = curM, s = effShp()) => fUsd(((oz * p * (m === curM ? (parseFloat($('tgt').value) || 0) : tgt[m])) - s) * cbMult(), 0),
        cMkt = (oz, p, mr) => { let b = oz * p * spot[curM],
                lo = b * (1 + mr[0]),
                hi = b * (1 + mr[1]),
                tr = lo >= 100; return `${fUsd(lo,tr)} – ${fUsd(hi,tr)}` };

    function findItem(k) { let [m, s, idx] = k.split('-'), i = parseInt(idx, 10), fi = 0; for (let grp of cat[m][+s])
            for (let it of grp.i) { if (fi === i) return { m, s: +s, i, it };
                fi++ }
        return null }

    function flsEl(el) { el.classList.add('fls');
        setTimeout(() => el.classList.remove('fls'), 360) }
    /*==CHROME & CONTROLS==*/
    function syncChrome() { let g = curM === 'gold';
        document.body.classList.toggle('gm', g);
        $('mth').content = g ? '#080603' : '#04070d';
        $('tsil').className = g ? '' : 'as';
        $('tgld').className = g ? 'ag' : '';
        $('sub0').innerText = g ? 'Currencies & Coins' : 'U.S. & World Coins';
        $('sub1').innerText = g ? 'Fractional Grams & Bars' : 'Fractional & Bars';
        $('sub0').className = curS === 0 ? 'on' : '';
        $('sub1').className = curS === 1 ? 'on' : '';
        $('tw').classList.toggle('on', !!spl);
        $('cbp').classList.toggle('on', !!cbOn);
        $('cbl').innerText = `${cbPct}% CB`;
        document.body.classList.toggle('cbon', !!cbOn);
        $('shplbl').classList.toggle('cmb', !!cmb);
        $('shptxt').innerText = cmb ? 'Shipping · Combined' : 'Shipping';
        $('shp').classList.toggle('dim', !!cmb);
        $('qty').value = getQty(selI);
        $('sag').innerText = '$' + spot.silver.toFixed(2);
        $('sau').innerText = '$' + spot.gold.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        $('gsr').innerText = (spot.gold / spot.silver).toFixed(1);
        $('pnote').innerHTML = notes[curM][curS];
        updBsk() }

    function fmtTop(sp, p) { if (typeof sp === 'number') return '$' + (sp * p).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Face'; if (typeof sp === 'string') { if (sp.startsWith('o:')) { let v = +(parseFloat(sp.slice(2)) * p).toFixed(4); return Number.isInteger(v) ? `${v} Troy Ounce${v>1?'s':''}` : `${v} ozt` } if (sp.startsWith('g:')) { let v = parseFloat(sp.slice(2)) * p,
                    d = v < 1 ? 1 : (Number.isInteger(v) ? 0 : 2); return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: 2 }) + 'g' } } return p > 1 ? `${p} × ${sp}` : sp }
    const togSplit = () => { spl = spl ? 0 : 1;
            $('tw').classList.toggle('on', !!spl); if (!spl) clsM();
            svSt() },
        togCB = () => { cbOn = cbOn ? 0 : 1;
            syncChrome();
            render();
            svSt() },
        togCmb = () => { cmb = cmb ? 0 : 1;
            syncChrome();
            render();
            svSt() };

    function setM(m) { curM = m;
        curS = 0;
        selI = 0;
        openA = {};
        $('tgt').value = tgt[m].toFixed(2);
        syncChrome();
        render();
        svSt() }

    function setS(s) { curS = s;
        selI = 0;
        openA = {};
        syncChrome();
        render();
        svSt() }

    function selRow(e, i) { if (lpF || swF) { lpF = 0;
            swF = 0; return } if (selI === i) { if (spl) { if (e && e.clientX < window.innerWidth / 2) stpQty(-1);
                else stpQty(1) } } else { selI = i;
            $('qty').value = getQty(i);
            render();
            svSt() } }

    function togAcc(e, i) { e.stopPropagation();
        openA[i] = !openA[i];
        render() }

    function setMult(e, i, q) { e.stopPropagation(); let k = lKey(i);
        lotM[k] = q;
        selI = i;
        $('qty').value = getQty(i, k);
        syncChrome();
        render();
        svSt() }

    function saveT() { let v = parseFloat($('tgt').value);
        tgt[curM] = isNaN(v) ? 0 : v;
        custT[curM] = 1;
        svSt() }

    function useSpot() { tgt[curM] = spot[curM];
        custT[curM] = 0;
        $('tgt').value = spot[curM].toFixed(2);
        syncChrome();
        render();
        svSt() }

    function nrmUsd(e) { let v = parseFloat(e.value);
        e.value = (isNaN(v) ? 0 : v).toFixed(2); if (e.id === 'tgt') saveT();
        syncChrome();
        render();
        svSt() }

    function setQty(v) { let p = parseInt(v, 10);
        qtyM[lKey(selI)] = (isNaN(p) || p < 1) ? 1 : p;
        syncChrome();
        render();
        svSt() }

    function nrmQty() { let e = $('qty'),
            p = parseInt(e.value, 10); if (isNaN(p) || p < 1) { e.value = 1;
            qtyM[lKey(selI)] = 1;
            syncChrome();
            render() } svSt() }

    function stpQty(d) { let e = $('qty'),
            n = Math.max(1, (parseInt(e.value, 10) || 1) + d);
        e.value = n;
        qtyM[lKey(selI)] = n;
        syncChrome();
        render();
        svSt() }

    function rstAll() { tgt = { silver: spot.silver, gold: spot.gold };
        custT = { silver: 0, gold: 0 };
        $('tgt').value = spot[curM].toFixed(2);
        $('shp').value = '0.00';
        cmb = 0;
        cbOn = 0;
        spl = 0;
        openA = {};
        lotM = {};
        qtyM = {};
        bsk = {};
        $('qty').value = 1;
        clsM();
        syncChrome();
        render();
        svSt() }
    /*==BASKET==*/
    function addBsk(k) { let q = qtyM[k] || 1; if (bsk[k]) { qtyM[k] = q + 1; if (k === lKey(selI)) $('qty').value = qtyM[k] } else bsk[k] = 1;
        syncChrome();
        render();
        svSt() }

    function remBsk(k) { delete bsk[k];
        syncChrome();
        render();
        svSt() }

    function adjBsk(k, d) { let n = (qtyM[k] || 1) + d; if (n < 1) delete bsk[k];
        else { qtyM[k] = n;
            bsk[k] = 1; if (k === lKey(selI)) $('qty').value = n } syncChrome();
        render();
        svSt() }

    function clrBsk() { bsk = {};
        clsM();
        syncChrome();
        render();
        svSt() }
        window.clrBsk = clrBsk;
        window.setSpl = (v) => { spl = v ? 1 : 0; };
   

    function updBsk() { let ks = Object.keys(bsk),
            cnt = 0,
            toz = 0,
            tmelt = 0,
            tbid = 0; for (let k of ks) { let f = findItem(k); if (!f) { delete bsk[k]; continue } let tp = getLot(f.i, k) * getQty(f.i, k),
                oz = f.it[3] * tp;
            cnt += getQty(f.i, k);
            toz += oz;
            tmelt += oz * spot[f.m];
            tbid += oz * (f.m === curM ? (parseFloat($('tgt').value) || 0) : tgt[f.m]) } let bar = $('bbar'); if (!ks.length) { bar.classList.remove('on'); return } let netBid = Math.max(0, (tbid - effShp()) * cbMult());
        bar.classList.add('on');
        $('bblt').innerText = `Basket (${ks.length} lot${ks.length>1?'s':''} · ${cnt} pc)`;
        $('bbrt').innerText = `${toz.toFixed(4)} ozt · ${fUsd(netBid,0)}` }
    /*==GESTURES (HOLD & SWIPE)==*/
    let lpX = 0,
        lpY = 0,
        swF = 0,
        swE = null,
        swDx = 0;

    function bindHold(el, fn, ms = 460) { let t = null,
            sx = 0,
            sy = 0; const clr = () => { if (t) { clearTimeout(t);
                t = null } el.classList.remove('hld') };
        el.addEventListener('pointerdown', e => { if (e.button && e.button !== 0) return;
            lpF = 0;
            sx = e.clientX;
            sy = e.clientY;
            el.classList.add('hld');
            t = setTimeout(() => { lpF = 1;
                clr(); if (navigator.vibrate) try { navigator.vibrate(ms >= 900 ? [18, 45, 18] : 16) } catch (x) {} fn() }, ms) });
        el.addEventListener('pointermove', e => { if (t && (Math.abs(e.clientX - sx) > 9 || Math.abs(e.clientY - sy) > 9)) clr() });
        el.addEventListener('pointerup', clr);
        el.addEventListener('pointercancel', clr) }

    function rowS(e, gi, ii) { if (e.target.closest('td.rail')) return;
        lpC();
        lpF = 0;
        swF = 0;
        swDx = 0; let p = e.touches ? e.touches[0] : e;
        lpX = p.clientX;
        lpY = p.clientY;
        swE = e.currentTarget;
        swE.classList.add('hld');
        lpT = setTimeout(() => { lpF = 1; if (swE) { swE.classList.remove('hld');
                swE.style.transform = '' } if (navigator.vibrate) try { navigator.vibrate(18) } catch (x) {}
            if (spl) opnPcgs(gi, ii);
            else opnCalc(gi, ii) }, 460) }

    function rowM(e) { if (!swE) return; let p = e.touches ? e.touches[0] : e,
            dx = p.clientX - lpX,
            dy = p.clientY - lpY; if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { if (lpT) { clearTimeout(lpT);
                lpT = null } swE.classList.remove('hld') } if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) { swDx = dx;
            swE.style.transform = `translateX(${Math.max(-52,Math.min(52,dx*.45))}px)` } }

    function rowE(k) { if (lpT) { clearTimeout(lpT);
            lpT = null } if (swE) { swE.classList.remove('hld');
            swE.style.transform = '' } if (Math.abs(swDx) > 40) { swF = 1; if (navigator.vibrate) try { navigator.vibrate(14) } catch (x) {}
            if (swDx > 0) addBsk(k);
            else remBsk(k) } swDx = 0;
        swE = null }

    function lpC() { if (lpT) { clearTimeout(lpT);
            lpT = null } if (swE) { swE.classList.remove('hld');
            swE.style.transform = '';
            swE = null } swDx = 0 }
    let bSx = 0,
        bSy = 0,
        bDx = 0,
        bEl = null;

    function bRowS(e) { let p = e.touches ? e.touches[0] : e;
        bSx = p.clientX;
        bSy = p.clientY;
        bDx = 0;
        bEl = e.currentTarget }

    function bRowM(e) { if (!bEl) return; let p = e.touches ? e.touches[0] : e,
            dx = p.clientX - bSx,
            dy = p.clientY - bSy; if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { bDx = dx;
            bEl.style.transform = `translateX(${Math.max(-52,Math.min(52,dx*.45))}px)` } }

    function bRowE(k) { if (bEl) bEl.style.transform = ''; if (Math.abs(bDx) > 36) { if (navigator.vibrate) try { navigator.vibrate(14) } catch (x) {} adjBsk(k, bDx > 0 ? 1 : -1);
            opnBsk() } bDx = 0;
        bEl = null }
    /*==MODALS==*/
    function shwM(ttl, bdg, html) { window.getSelection()?.removeAllRanges();
        $('mtt').innerHTML = ttl;
        $('mbdg').innerText = bdg;
        $('mlst').innerHTML = html;
        $('lpm').classList.add('op') }

    function clsM(e) { if (e && e.target !== $('lpm')) return;
        $('lpm').classList.remove('op') }

    function opnPcgs(gi, ii) { let it = cat[curM][curS][gi].i[ii],
            lk = it[6]; if (!lk || !lk.length) return;
        shwM((it[7] ? FL[it[7]] + ' ' : '') + it[0], 'PCGS Guide', lk.map(l => `<a href="${l[1]}" target="_blank" rel="noopener noreferrer" onclick="clsM()"><div>${l[0]}</div><span>View →</span></a>`).join('')) }

    function opnCalc(gi, ii) { let fi = 0; for (let g = 0; g < gi; g++) fi += cat[curM][curS][g].i.length;
        fi += ii; let it = cat[curM][curS][gi].i[ii],
            k = lKey(fi),
            tp = getLot(fi, k) * getQty(fi, k),
            oz = it[3] * tp,
            sp = spot[curM],
            tv = parseFloat($('tgt').value) || 0,
            shp = effShp(),
            cb = cbMult(),
            mb = Math.max(0, ((oz * tv) - shp) * cb);
        shwM(`${it[0]} <span class="qbdg">${tp}x</span>`, 'Auction Calc', `<div class="cboxm"><div class="crow"><span>Pure ${curM==='gold'?'Gold':'Silver'} (${tp} pc):</span><b>${oz.toFixed(4)} ozt</b></div><div class="crow"><span>Live Melt / Your Max Bid:</span><b>${fUsd(oz*sp,0)} / ${fUsd(mb,0)}</b></div><div class="crow"><span>Active Shipping / CB:</span><b>${cmb?'Combined ($0)':fUsd(shp,0)} · ${cbOn?cbPct+'%':'Off'}</b></div><input type="number" id="aprc" placeholder="Enter Listing / Bid Price ($)" step="any" oninput="updCalc(${oz},${sp},${mb},${shp},${cb})"><div id="cres"></div></div>`);
        setTimeout(() => { let el = $('aprc'); if (el) { el.focus();
                updCalc(oz, sp, mb, shp, cb) } }, 40) }

    function updCalc(oz, sp, mb, shp, cb) { let raw = parseFloat($('aprc') ?.value); if (isNaN(raw) || raw <= 0) { $('cres').innerHTML = '<div class="crow"><span>Enter a listing price above to evaluate net $/ozt.</span></div>'; return } let net = (raw + shp) * cb,
            po = net / oz,
            df = po - sp,
            pct = (df / sp) * 100,
            spr = mb - raw;
        ($('cres')).innerHTML = `<div class="crow"><span>Effective Net Cost / ozt:</span><b>${fUsd(po,0)} / ozt</b></div><div class="crow"><span>vs. Live Spot ($${sp.toFixed(2)}):</span><b class="${df<=0?'pos':'neg'}">${df>=0?'+':'−'}${fUsd(Math.abs(df),0)} (${pct>=0?'+':''}${pct.toFixed(1)}%)</b></div><div class="crow"><span>vs. Your Max Bid (${fUsd(mb,0)}):</span><b class="${spr>=0?'pos':'neg'}">${spr>=0?'Under by '+fUsd(spr,0):'Over by '+fUsd(-spr,0)}</b></div>` }

    function opnOff() { let sp = spot[curM],
            opts = [-10, -7, -5, -3, -2, 0, 2, 5, 8, 10, 15, 20];
        shwM(`Target Offset (${curM==='gold'?'Au':'Ag'} $${sp.toFixed(2)})`, 'Profit / Premium', `<div class="mgrid">${opts.map(p=>{let v=sp*(1+p/100),cls=p<0?'neg':(p>0?'pos':'');return`<button type="button" class="mopt ${cls}" onclick="aplOff(${p})">${p>0?'+':''}${p}%<small>$${v.toFixed(2)}/ozt</small></button>`}).join('')}</div>`) }

    function aplOff(p) { let v = spot[curM] * (1 + p / 100);
        tgt[curM] = +v.toFixed(2);
        custT[curM] = p === 0 ? 0 : 1;
        $('tgt').value = tgt[curM].toFixed(2);
        clsM();
        syncChrome();
        render();
        svSt() }

    function opnCb() { let rates = [1, 1.5, 2, 2.5, 3, 5];
        shwM('Card Cash Back Rate', 'Discount %', `<div class="mgrid">${rates.map(r=>`<button type="button" class="mopt ${cbPct===r&&cbOn?'on':''}" onclick="aplCb(${r})">${r}%<small>Cash Back</small></button>`).join('')}</div>`) }

    function aplCb(r) { cbPct = r;
        cbOn = 1;
        clsM();
        syncChrome();
        render();
        svSt() }

    function opnBsk() { let ks = Object.keys(bsk); if (!ks.length) { clsM(); return } let toz = 0,
            tmelt = 0,
            tbid = 0,
            rows = ks.map(k => { let f = findItem(k); if (!f) return ''; let tp = getLot(f.i, k) * getQty(f.i, k),
                    oz = f.it[3] * tp,
                    tv = f.m === curM ? (parseFloat($('tgt').value) || 0) : tgt[f.m],
                    ib = Math.max(0, oz * tv * cbMult());
                toz += oz;
                tmelt += oz * spot[f.m];
                tbid += oz * tv; return `<div class="birow" ontouchstart="bRowS(event)" ontouchmove="bRowM(event)" ontouchend="bRowE('${k}')" onpointerdown="bRowS(event)" onpointermove="bRowM(event)" onpointerup="bRowE('${k}')"><div><b>${f.it[7]?FL[f.it[7]]+' ':''}${f.it[0]} <span class="qbdg">${tp}x</span></b><small>${oz.toFixed(4)} ozt · Melt ${fUsd(oz*spot[f.m],0)}</small></div><div class="bval"><b>${fUsd(ib,0)}</b><small>← rem · dup →</small></div></div>` }).join(''); let shp = effShp(),
            netBid = Math.max(0, (tbid - shp) * cbMult());
        shwM(`Mixed Bullion Basket (${ks.length})`, 'Swipe Row ±', `${rows}<div class="cboxm"><div class="crow"><span>Combined Pure Metal:</span><b>${toz.toFixed(4)} ozt</b></div><div class="crow"><span>Combined Melt Value:</span><b>${fUsd(tmelt,0)}</b></div><div class="crow"><span>Shipping / Cash Back:</span><b>${cmb?'Combined ($0)':fUsd(shp,0)} · ${cbOn?cbPct+'%':'Off'}</b></div><div class="crow"><span>Net Combined Max Bid:</span><b class="pos">${fUsd(netBid,0)}</b></div><div class="bact"><button type="button" class="clr" onclick="clrBsk()">Clear Basket</button><button type="button" onclick="clsM()">Done</button></div></div>`) }
    /*==RENDER==*/
    function render() { let tv = parseFloat($('tgt').value) || 0,
            sm = Math.abs(tv - spot[curM]) >= .005;
        $('c3h').innerText = sm ? 'Melt / Bid / Mkt' : 'Max / Mkt'; let fi = 0;
        $('lst').innerHTML = cat[curM][curS].map((grp, gi) => { let rows = grp.i.map((it, ii) => { let i = fi++,
                    k = lKey(i),
                    isS = i === selI,
                    inB = !!bsk[k],
                    lot = getLot(i, k),
                    q = getQty(i, k),
                    tp = lot * q,
                    hm = Array.isArray(it[5]) && it[5].length > 0,
                    isO = hm && !!openA[i],
                    [vr, fn] = it[1].split('|'),
                    vHtml = vr.replace(/\([^)]*\)/g, '<span class="nw">$&</span>'),
                    rail = `<td class="rail${hm?' hm':''}" onpointerdown="event.stopPropagation()" ontouchstart="event.stopPropagation()"${hm?` onclick="togAcc(event,${i})"`:''}><div class="rbox">${rIcon(it[7],it[0])}</div></td>`,
                    bdg = (lot > 1 ? `<span class="qbdg">${lot}pc</span>` : '') + (q > 1 ? `<span class="qbdg">${q}x</span>` : ''),
                    drw = isO ? `<tr class="adraw"><td colspan="4"><div class="dbox">${it[5].map(m=>`<button type="button" class="mchip ${lot===m[0]?'am':''}" onclick="setMult(event,${i},${m[0]})">${m[1]} <span class="csub">(${(it[3]*m[0]).toFixed(4)} ozt)</span></button>`).join('')}</div></td></tr>` : ''; return `<tr class="ritem${isS?' sel':''}${inB?' inb':''}${isO?' exp':''}" oncontextmenu="return false" ontouchstart="rowS(event,${gi},${ii})" ontouchmove="rowM(event)" ontouchend="rowE('${k}')" ontouchcancel="lpC()" onpointerdown="rowS(event,${gi},${ii})" onpointermove="rowM(event)" onpointerup="rowE('${k}')" onpointercancel="lpC()" onclick="selRow(event,${i})">${rail}<td class="cn"><b>${it[0]}${bdg}</b><small>${vHtml}</small><i>${fn}</i></td><td class="cs"><small>${fmtTop(it[2],tp)}</small><b>${(it[3]*tp).toFixed(4)} ozt</b></td><td class="cb">${sm?`<i>${cMelt(it[3],tp)}</i>`:''}<b>${cBid(it[3],tp)}</b><small>${cMkt(it[3],tp,it[4])}</small></td></tr>${drw}` }).join(''); return `<tr class="ghdr"><th colspan="4"><div>${grp.g}</div></th></tr>${rows}` }).join('') }
    /*==SYNC & INIT==*/
    function uDot(id, nv, ov) { let d = $(id);
        d.classList.remove('off');
        d.classList.toggle('dn', nv < ov) }

    function uGsr() { if (spot.silver > 0 && spot.gold > 0) { let g = spot.gold / spot.silver,
                e = $('gsr');
            e.innerText = g.toFixed(1); if (g < pGsr - .001) { e.classList.remove('gg');
                e.classList.add('gs') } else if (g > pGsr + .001) { e.classList.remove('gs');
                e.classList.add('gg') } pGsr = g } } async function syncSpot() { let b = $('sbtn');
        b.firstElementChild.innerText = '...'; try { let [ra, rg] = await Promise.all([fetch('https://api.gold-api.com/price/XAG'), fetch('https://api.gold-api.com/price/XAU')]); if (ra.ok && rg.ok) { let da = await ra.json(),
                    dg = await rg.json(); if (da.price) { let n = parseFloat(da.price);
                    uDot('dag', n, pSpot.silver);
                    pSpot.silver = spot.silver = n } if (dg.price) { let n = parseFloat(dg.price);
                    uDot('dau', n, pSpot.gold);
                    pSpot.gold = spot.gold = n } $('sag').innerText = '$' + spot.silver.toFixed(2);
                $('sau').innerText = '$' + spot.gold.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                uGsr(); if (!custT.silver) tgt.silver = spot.silver; if (!custT.gold) tgt.gold = spot.gold; if (!custT[curM]) $('tgt').value = tgt[curM].toFixed(2);
                syncChrome();
                render();
                svSt() } else throw 0 } catch (e) {
            ['dag', 'dau'].forEach(id => { $(id).classList.remove('dn');
                $(id).classList.add('off') }) } b.firstElementChild.innerText = 'Sync' }
    bindHold($('tw'), () => { rstAll();
        flsEl($('tw')) }, 650);
    bindHold($('cbp'), opnCb, 460);
    bindHold($('usbtn'), opnOff, 460);
    bindHold($('shplbl'), () => { $('shp').value = '0.00';
        cmb = 0;
        syncChrome();
        render();
        svSt();
        flsEl($('shplbl')) }, 550);
    bindHold($('qtylbl'), () => { qtyM[lKey(selI)] = 1;
        $('qty').value = 1;
        syncChrome();
        render();
        svSt();
        flsEl($('qtylbl')) }, 550);
    bindHold($('bbar'), clrBsk, 900);
    ldSt();
    $('tgt').value = tgt[curM].toFixed(2);
    syncChrome();
    render();
    syncSpot();
    setInterval(() => { if (!document.hidden) syncSpot() }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncSpot() });
    window.addEventListener('pageshow', e => { if (e.persisted) { clsM();
            ldSt();
            $('tgt').value = tgt[curM].toFixed(2);
            syncChrome();
            render();
            syncSpot() } });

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
        window.opnChart = opnChart;
     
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
            const raw = parseFloat(document.getElementById('aprc') ?.value);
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

/* === Mode Separation: Auction Mode (.tw) vs. Stacker Mode (.tw.on) === */
(() => {
  const tw = document.getElementById('tw');
  const isStacker = () => Boolean((tw && tw.classList.contains('on')) || document.body.classList.contains('logo-on'));

  const syncMode = () => {
    if (!tw) return;
    const on = tw.classList.contains('on');
    document.body.classList.toggle('logo-on', on);
    if (typeof window.setSpl === 'function') window.setSpl(on);
    try {
      const raw = localStorage.getItem('bb_v43_state');
      if (raw) {
        const d = JSON.parse(raw);
        d.spl = on ? 1 : 0;
        localStorage.setItem('bb_v43_state', JSON.stringify(d));
      }
    } catch (e) {}
  };

  if (tw) {
    new MutationObserver(syncMode).observe(tw, { attributes: true, attributeFilter: ['class'] });
    tw.addEventListener('click', () => setTimeout(syncMode, 0), true);
  }

  /* Standalone 12M Chart Opener (No external function dependency) */
  const open12MChart = (metal) => {
    const isAu = metal === 'gold';
    const sym = isAu ? 'TVC:GOLD' : 'TVC:SILVER';
    const lbl = isAu ? 'Gold (XAU) · 12-Month Chart' : 'Silver (XAG) · 12-Month Chart';
    const url = `https://tradingview.com{encodeURIComponent(sym)}`;
    const cfg = encodeURIComponent(JSON.stringify({
      symbol: sym, width: '100%', height: '100%', locale: 'en',
      dateRange: '12M', colorTheme: 'dark', isTransparent: true,
      autosize: true, largeChartUrl: url
    }));
    const src = `https://tradingview.com{cfg}`;
    if (typeof window.shwM === 'function') {
      window.shwM(lbl, 'TradingView 12M', `<div class="tv-wrap"><iframe src="${src}" style="width:100%;height:100%;border:0" allowtransparency="true" scrolling="no"></iframe></div><a href="${url}" target="_blank" rel="noopener noreferrer" onclick="clsM()"><div>Open Full Interactive Chart</div><span>TradingView →</span></a>`);
    }
  };

  /* Capture-phase Spot 12M Chart Hold (Overrides any older bindHold listeners) */
  const bindSpotChart = (selector, metal) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.style.touchAction = 'manipulation';
    el.style.userSelect = 'none';
    el.style.webkitUserSelect = 'none';
    el.addEventListener('contextmenu', (e) => e.preventDefault());

    let t = null, sx = 0, sy = 0;
    const clr = () => { if (t) { clearTimeout(t); t = null; } el.classList.remove('hld'); };
    const start = (e, x, y) => {
      if (!isStacker()) { e.stopImmediatePropagation(); return; }
      e.stopImmediatePropagation();
      clr();
      sx = x; sy = y;
      el.classList.add('hld');
      t = setTimeout(() => {
        clr();
        if (navigator.vibrate) try { navigator.vibrate(16); } catch (err) {}
        open12MChart(metal);
      }, 450);
    };

    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) start(e, e.touches[0].clientX, e.touches[0].clientY);
    }, { capture: true, passive: true });
    el.addEventListener('touchmove', (e) => {
      if (t && e.touches.length === 1 && (Math.abs(e.touches[0].clientX - sx) > 12 || Math.abs(e.touches[0].clientY - sy) > 12)) clr();
    }, { capture: true, passive: true });
    el.addEventListener('touchend', clr, true);
    el.addEventListener('touchcancel', clr, true);

    el.addEventListener('pointerdown', (e) => {
      if (!isStacker()) { e.stopImmediatePropagation(); return; }
      if (e.pointerType === 'mouse' && e.button === 0) start(e, e.clientX, e.clientY);
    }, true);
    el.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') clr(); }, true);
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') clr(); }, true);
  };
  bindSpotChart('.sp.ag', 'silver');
  bindSpotChart('.sp.au', 'gold');

  /* Block main-table row swipe-to-basket in Auction Mode */
  const tbl = document.getElementById('lst');
  if (tbl) {
    ['touchmove', 'pointermove'].forEach((evt) => {
      tbl.addEventListener(evt, (e) => {
        if (!isStacker()) e.stopImmediatePropagation();
      }, true);
    });
  }

  /* Ensure Left Flag Rail only toggles multiplier drawer (no long-press) */
  ['pointerdown', 'touchstart', 'mousedown'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      if (e.target.closest('td.rail')) e.stopImmediatePropagation();
    }, true);
  });

  /* Long-press Chrome Basket bar in Stacker Mode to empty basket */
  const bbar = document.getElementById('bbar');
  if (bbar) {
    let bTimer = null, bCleared = false;
    bbar.style.userSelect = 'none';
    bbar.style.webkitUserSelect = 'none';
    bbar.addEventListener('contextmenu', (e) => e.preventDefault());
    bbar.addEventListener('click', (e) => {
      if (bCleared) {
        bCleared = false;
        e.stopImmediatePropagation();
      }
    }, true);

    const startHold = (e) => {
      if (!isStacker()) return;
      const start = (e, x, y) => {
      alert('Touch hit! stacker=' + isStacker() + ' shwM=' + typeof window.shwM);
      if (!isStacker()) { e.stopImmediatePropagation(); return; }
      e.stopImmediatePropagation();
      bCleared = false;
      bTimer = setTimeout(() => {
        bCleared = true;
        if (navigator.vibrate) try { navigator.vibrate([18, 45, 18]); } catch (err) {}
        if (typeof window.clrBsk === 'function') {
          window.clrBsk();
        } else {
          try {
            const raw = localStorage.getItem('bb_v43_state');
            if (raw) { const d = JSON.parse(raw); d.bsk = {}; localStorage.setItem('bb_v43_state', JSON.stringify(d)); }
          } catch (err) {}
          bbar.classList.remove('on');
        }
      }, 550);
    };
    const clearHold = () => { if (bTimer) { clearTimeout(bTimer); bTimer = null; } };
    bbar.addEventListener('touchstart', startHold, { capture: true, passive: true });
    bbar.addEventListener('touchend', clearHold, true);
    bbar.addEventListener('touchcancel', clearHold, true);
    bbar.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') startHold(e); }, true);
    bbar.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') clearHold(); }, true);
    bbar.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') clearHold(); }, true);
  }

  syncMode();
})();

import * as THREE from 'three';
/**
 * Draws a crisp vector GHS hazard diamond (red border, white fill, black pictogram)
 * matching Êxodo Científica's 5-diamond bottom row.
 */
function drawGhsDiamond(ctx, cx, cy, halfSize, pictogram) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-halfSize, -halfSize, halfSize * 2, halfSize * 2);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 4.5;
    ctx.strokeRect(-halfSize, -halfSize, halfSize * 2, halfSize * 2);
    ctx.restore();
    if (!pictogram)
        return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#0F172A';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const s = halfSize * 0.72;
    if (pictogram === 'exclamation') {
        ctx.beginPath();
        ctx.roundRect(-s * 0.16, -s * 0.68, s * 0.32, s * 0.84, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, s * 0.44, s * 0.18, 0, Math.PI * 2);
        ctx.fill();
    }
    else if (pictogram === 'flame') {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.72);
        ctx.bezierCurveTo(s * 0.5, -s * 0.15, s * 0.55, s * 0.38, 0, s * 0.56);
        ctx.bezierCurveTo(-s * 0.55, s * 0.38, -s * 0.5, -s * 0.15, 0, -s * 0.72);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.12);
        ctx.bezierCurveTo(s * 0.18, s * 0.1, s * 0.18, s * 0.35, 0, s * 0.42);
        ctx.bezierCurveTo(-s * 0.18, s * 0.35, -s * 0.18, s * 0.1, 0, -s * 0.12);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-s * 0.52, s * 0.56, s * 1.04, s * 0.12);
    }
    else if (pictogram === 'corrosive') {
        // Two tilted test tubes dripping onto surface & hand
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, -s * 0.55);
        ctx.lineTo(-s * 0.16, -s * 0.25);
        ctx.moveTo(s * 0.55, -s * 0.55);
        ctx.lineTo(s * 0.16, -s * 0.25);
        ctx.stroke();
        // Drops
        ctx.beginPath();
        ctx.arc(-s * 0.28, s * 0.04, 3, 0, Math.PI * 2);
        ctx.arc(s * 0.28, s * 0.04, 3, 0, Math.PI * 2);
        ctx.fill();
        // Corroded bar & hand silhouette
        ctx.fillRect(-s * 0.62, s * 0.26, s * 0.48, s * 0.22);
        ctx.fillRect(s * 0.08, s * 0.32, s * 0.54, s * 0.18);
    }
    else if (pictogram === 'skull') {
        ctx.beginPath();
        ctx.arc(0, -s * 0.16, s * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-s * 0.18, s * 0.1, s * 0.36, s * 0.22);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-s * 0.13, -s * 0.18, s * 0.09, 0, Math.PI * 2);
        ctx.arc(s * 0.13, -s * 0.18, s * 0.09, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, s * 0.52);
        ctx.lineTo(s * 0.55, s * 0.15);
        ctx.moveTo(-s * 0.55, s * 0.15);
        ctx.lineTo(s * 0.55, s * 0.52);
        ctx.stroke();
    }
    else if (pictogram === 'health') {
        // Bust + internal star
        ctx.beginPath();
        ctx.arc(0, -s * 0.48, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-s * 0.48, s * 0.58);
        ctx.quadraticCurveTo(-s * 0.44, -s * 0.14, 0, -s * 0.18);
        ctx.quadraticCurveTo(s * 0.44, -s * 0.14, s * 0.48, s * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, s * 0.14, s * 0.16, 0, Math.PI * 2);
        ctx.fill();
    }
    else if (pictogram === 'env') {
        // Dead tree + fish over water line
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, s * 0.42);
        ctx.lineTo(-s * 0.3, -s * 0.42);
        ctx.moveTo(-s * 0.3, -s * 0.08);
        ctx.lineTo(-s * 0.54, -s * 0.34);
        ctx.moveTo(-s * 0.3, -s * 0.16);
        ctx.lineTo(-s * 0.04, -s * 0.44);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(s * 0.24, s * 0.26, s * 0.24, s * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-s * 0.62, s * 0.48);
        ctx.lineTo(s * 0.62, s * 0.48);
        ctx.stroke();
    }
    ctx.restore();
}
/**
 * Draws the classic 4-quadrant NFPA 704 safety diamond used on Dinâmica Química labels.
 */
function drawNfpaDiamond(ctx, cx, cy, quadSize, nfpa) {
    const drawQuad = (dx, dy, fill, text, textColor) => {
        ctx.save();
        ctx.translate(cx + dx, cy + dy);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = fill;
        ctx.fillRect(-quadSize, -quadSize, quadSize * 2, quadSize * 2);
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-quadSize, -quadSize, quadSize * 2, quadSize * 2);
        ctx.restore();
        if (text) {
            ctx.fillStyle = textColor;
            ctx.font = `900 ${Math.round(quadSize * 1.15)}px "Plus Jakarta Sans", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, cx + dx, cy + dy + 1);
        }
    };
    const diag = quadSize * Math.SQRT2;
    drawQuad(0, -diag, '#DC2626', String(nfpa.flammability), '#FFFFFF'); // Top: Flammability (Red)
    drawQuad(-diag, 0, '#2563EB', String(nfpa.health), '#FFFFFF'); // Left: Health (Blue)
    drawQuad(diag, 0, '#FACC15', String(nfpa.instability), '#0F172A'); // Right: Instability (Yellow)
    drawQuad(0, diag, '#FFFFFF', nfpa.special ?? '', '#0F172A'); // Bottom: Special (White)
}
/**
 * Draws Êxodo Científica's signature blue segmented hexagonal cube logo.
 */
function drawExodoHexLogo(ctx, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);
    const segColors = ['#38BDF8', '#0284C7', '#2563EB', '#0284C7', '#38BDF8', '#1D4ED8'];
    for (let i = 0; i < 6; i++) {
        const a0 = -Math.PI / 2 + (i * Math.PI) / 3;
        const a1 = a0 + Math.PI / 3;
        const inner = radius * 0.44;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
        ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
        ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
        ctx.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
        ctx.closePath();
        ctx.fillStyle = segColors[i];
        ctx.fill();
        ctx.strokeStyle = '#0F254E';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
    ctx.restore();
}
/**
 * Renders the Êxodo Científica full 360-degree wrap-around reagent bottle label
 * modeled closely on the user's attached front + back reference photos:
 * - u = 0.25 (x = 512): Front face (navy header w/ hex logo, COD, volume, CAS, bold name, formula, PM, 5 GHS diamonds, URL footer)
 * - u = 0.75 (x = 1536): Back technical datasheet (company address/CNPJ, LOTE/FAB/VAL, Especificações table, ONU/Risco/Classe/GE, CRQ)
 */
function drawExodoWrapLabel(ctx, sheet) {
    const W = 2048;
    const H = 768;
    // Clean archival matte-white label stock matching image_587a7661.png
    ctx.fillStyle = '#F3F5F8';
    ctx.fillRect(0, 0, W, H);
    // Signature deep navy top band & bottom footer band across entire wrap (#13264F)
    const NAVY = '#13264F';
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, 148);
    ctx.fillRect(0, H - 72, W, 72);
    // =========================================================================
    // FRONT PANEL (centered at x = 512, squarely front-facing arc x = 288 .. 736)
    // =========================================================================
    const fCx = 512;
    const fLeft = 288;
    const fRight = 736;
    const fWidth = fRight - fLeft;
    // Signature Êxodo blue segmented hexagon logo positioned so its bottom points extend cleanly past the navy band!
    drawExodoHexLogo(ctx, fCx - 118, 92, 58);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '800 68px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('êxodo', fCx - 46, 84);
    ctx.font = '400 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText('científica', fCx - 42, 128);
    // Top sub-bar: CÓD (left) & Volume (right) — exact formatting from image_587a7661.png
    ctx.fillStyle = '#000000';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`CÓD: ${sheet.catalogCode}`, fLeft, 204, 250);
    ctx.textAlign = 'right';
    ctx.fillText(sheet.volumeLabel, fRight, 204, 150);
    // CAS number centered (bold dark ink)
    ctx.textAlign = 'center';
    ctx.font = '800 32px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#000000';
    ctx.fillText(`CAS:[${sheet.casNumber}]`, fCx, 264, fWidth);
    // Main reagent name (bold uppercase black) + analytical grade
    ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.strokeText(sheet.chemicalNameLine1, fCx, 322, fWidth);
    ctx.fillText(sheet.chemicalNameLine1, fCx, 322, fWidth);
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(`${sheet.chemicalNameLine2} · ${sheet.gradeLabel}`, fCx, 364, fWidth);
    // Balanced Chemical Formula (left) & Molar Mass P.M. (right) matching image_587a7661.png proportions
    ctx.textAlign = 'left';
    const formulaSize = sheet.formulaDisplay.length > 8 ? 36 : 44;
    ctx.font = `800 ${formulaSize}px "IBM Plex Mono", monospace`;
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.strokeText(sheet.formulaDisplay, fLeft, 454, 215);
    ctx.fillText(sheet.formulaDisplay, fLeft, 454, 215);
    ctx.textAlign = 'right';
    ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#000000';
    ctx.fillText(sheet.molarMassLabel, fRight, 452, 210);
    // Row of 5 authentic red-bordered GHS hazard diamonds squarely inside front arc!
    const diamondY = 584;
    const diamondStep = 86;
    const diamondStartX = fCx - diamondStep * 2;
    for (let i = 0; i < 5; i++) {
        drawGhsDiamond(ctx, diamondStartX + i * diamondStep, diamondY, 32, sheet.ghsPictograms[i]);
    }
    // Navy footer website URL
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('www.exodocientifica.com.br', fCx, H - 36, fWidth);
    // =========================================================================
    // SIDE SAFETY MARGIN COLUMNS (left & right flanks of front label)
    // =========================================================================
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    const sideNotes = [
        'PRECAUÇÕES DE MANUSEIO:',
        'Usar EPI: óculos, luvas',
        'e avental de laboratório.',
        'Manipular em capela de',
        'exaustão química.',
        'Manter o frasco fechado',
        'em local seco e fresco.',
        'PROIBIDA VENDA A MENORES',
        'DE 18 ANOS. USO ANALÍTICO.',
    ];
    sideNotes.forEach((line, idx) => {
        ctx.fillText(line, 835, 224 + idx * 34, 290);
    });
    // =========================================================================
    // BACK TECHNICAL DATASHEET PANEL (centered at x = 1536, x = 1190 .. 1882)
    // Matches image_020a0e50.png faithfully!
    // =========================================================================
    const bLeft = 1196;
    const bRight = 1876;
    // Company header inside navy top band
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ÊXODO CIENTÍFICA QUÍMICA FINA INDÚSTRIA E COMÉRCIO LTDA', bLeft, 44, 680);
    ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText('END. ESTRADA MUNICIPAL MINEKO ITO, 2300', bLeft, 76, 680);
    ctx.fillText('PARQUE JATOBÁ - SUMARÉ/SP - CEP: 13175-695', bLeft, 106, 680);
    ctx.fillText('CNPJ: 10.399.413/0001-44   IE: 671.340.139.119', bLeft, 138, 680);
    // Batch / Mfg / Exp on left, Catalog Code + Name on right
    ctx.fillStyle = '#000000';
    ctx.font = '800 25px "IBM Plex Mono", monospace';
    ctx.fillText(`LOTE: ${sheet.batchCode}`, bLeft, 206);
    ctx.fillText(`FAB:  ${sheet.mfgDate}`, bLeft, 238);
    ctx.fillText(`VAL:  ${sheet.expDate}`, bLeft, 270);
    ctx.textAlign = 'right';
    ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`COD: ${sheet.catalogCode}`, bRight, 206);
    ctx.font = '900 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sheet.chemicalNameLine1, bRight, 246, 300);
    ctx.font = '800 24px "IBM Plex Mono", monospace';
    ctx.fillText(`${sheet.formulaDisplay}  ·  ${sheet.gradeLabel}`, bRight, 278, 300);
    // Especificações Table
    ctx.textAlign = 'left';
    ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#000000';
    ctx.fillText('Especificações', bLeft, 316);
    ctx.font = '700 19px "IBM Plex Mono", monospace';
    sheet.specifications.slice(0, 7).forEach((row, idx) => {
        const ry = 348 + idx * 29;
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'left';
        ctx.fillText(row.label, bLeft, ry, 340);
        ctx.fillStyle = '#000000';
        ctx.fillText(row.value, bLeft + 348, ry, 280);
    });
    // Transport / UN Risk Block
    ctx.fillStyle = '#000000';
    ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Nº RISCO: ${sheet.riskNumber}`, bLeft, 588);
    ctx.fillText(`CLASSE: ${sheet.hazardClass}`, bLeft, 616);
    ctx.fillText(`GRUPO DE EMBALAGEM: ${sheet.packingGroup}`, bLeft, 644);
    ctx.fillText(`Nº ONU: ${sheet.unNumber}`, bLeft + 340, 588);
    // Small GHS pictogram on bottom-right of back datasheet
    if (sheet.ghsPictograms[0]) {
        drawGhsDiamond(ctx, bRight - 46, 612, 28, sheet.ghsPictograms[0]);
    }
    // Bottom rule & Químico Responsável
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(bLeft, 662, bRight - bLeft, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Químico Responsável:  ${sheet.responsibleChemist}`, bLeft, H - 28, 680);
}
/**
 * Renders the Dinâmica Química Contemporânea full 360-degree wrap-around label
 * modeled closely on image_53d4ec2d.png and image_5af35ad6.png:
 * - Front face (x = 512): White paper stock, bold forest-green Dinâmica® wordmark,
 *   "Química Contemporânea Ltda.", green stripe "SOLUÇÕES & REAGENTES",
 *   CAS, uppercase name P.A - ACS, Formula + PM, "Conteúdo 500g", and 4-color NFPA 704 diamond.
 * - Back face (x = 1536): Full company header, batch/mfg/exp, Especificações table, UN/Risk, CRQ.
 */
function drawDinamicaWrapLabel(ctx, sheet) {
    const W = 2048;
    const H = 768;
    const GREEN = '#0E5A30';
    const DARK_GREEN = '#0A4624';
    // Crisp satin matte-white wrap-around paper stock
    ctx.fillStyle = '#F2F4F7';
    ctx.fillRect(0, 0, W, H);
    // Subtle top & bottom paper border rules
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, 0, W, 6);
    ctx.fillRect(0, H - 6, W, 6);
    // =========================================================================
    // FRONT PANEL (centered at x = 512, squarely front-facing arc x = 282 .. 742)
    // =========================================================================
    const fCx = 512;
    const fLeft = 288;
    const fRight = 736;
    const fWidth = fRight - fLeft;
    // Iconic tall forest-green "Dinâmica®" wordmark
    ctx.fillStyle = GREEN;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '900 112px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Dinâmica', fCx - 6, 134, fWidth - 20);
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('®', fRight - 6, 134);
    // Subtitle: Química Contemporânea Ltda.
    ctx.fillStyle = GREEN;
    ctx.font = '700 29px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Química Contemporânea Ltda.', fCx, 178, fWidth);
    // Solid forest-green horizontal stripe: SOLUÇÕES & REAGENTES
    ctx.fillStyle = DARK_GREEN;
    ctx.fillRect(fLeft - 10, 196, fWidth + 20, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 800 26px "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('S O L U Ç Õ E S  &  R E A G E N T E S', fCx, 220, fWidth);
    // CAS centered (jet-black)
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#000000';
    ctx.font = '900 32px "IBM Plex Mono", monospace';
    ctx.fillText(`CAS [${sheet.casNumber}]`, fCx, 304, fWidth);
    // Reagent Name P.A - ACS (bold jet-black)
    ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.strokeText(sheet.chemicalNameLine1, fCx, 370, fWidth);
    ctx.fillText(sheet.chemicalNameLine1, fCx, 370, fWidth);
    ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(sheet.chemicalNameLine2, fCx, 412, fWidth);
    // Large bold Formula (left) & PM (right)
    ctx.textAlign = 'left';
    const fSize = sheet.formulaDisplay.length > 9 ? 44 : 56;
    ctx.font = `900 ${fSize}px "IBM Plex Mono", monospace`;
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.strokeText(sheet.formulaDisplay, fLeft, 502, 260);
    ctx.fillText(sheet.formulaDisplay, fLeft, 502, 260);
    ctx.textAlign = 'right';
    ctx.font = '900 33px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#000000';
    ctx.fillText(sheet.molarMassLabel, fRight, 498, 190);
    // Bottom Conteúdo + Volume (left) & Iconic 4-color NFPA 704 Diamond (right inside front arc!)
    ctx.textAlign = 'left';
    ctx.fillStyle = GREEN;
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Conteúdo', fLeft + 14, 668);
    ctx.fillStyle = '#000000';
    ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sheet.volumeLabel, fLeft + 186, 668);
    drawNfpaDiamond(ctx, fRight - 56, 636, 28, sheet.nfpa);
    // =========================================================================
    // SIDE ACCENT BANDS (Green left & Amber-Orange right, matching Dinâmica photos!)
    // =========================================================================
    ctx.fillStyle = '#C2410C';
    ctx.fillRect(884, 58, 252, 84);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('LIMITES MÁXIMOS', 1010, 108);
    ctx.fillStyle = '#1E293B';
    ctx.textAlign = 'left';
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    sheet.specifications.slice(0, 6).forEach((row, idx) => {
        ctx.fillText(row.label, 892, 198 + idx * 54, 240);
        ctx.fillStyle = '#0F172A';
        ctx.fillText(row.value, 892, 222 + idx * 54, 240);
        ctx.fillStyle = '#334155';
    });
    // Compact LOTE / FAB / VAL block below Limites Máximos (matching Dinâmica reference bottles)
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(892, 536, 236, 2);
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillText(`LOTE: ${sheet.batchCode}`, 892, 574, 236);
    ctx.fillText(`FAB:  ${sheet.mfgDate}`, 892, 608, 236);
    ctx.fillText(`VAL:  ${sheet.expDate}`, 892, 642, 236);
    // Left green safety panel (x = 1890 .. 2048 & 0 .. 160)
    ctx.fillStyle = '#E6F4EC';
    ctx.fillRect(10, 60, 152, 648);
    ctx.fillStyle = GREEN;
    ctx.fillRect(10, 60, 152, 64);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SEGURANÇA', 86, 100);
    ctx.fillStyle = '#14532D';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ['Manter frasco', 'bem fechado', 'em local seco.', 'Uso técnico e', 'laboratorial.', 'Proibido a', '< 18 anos.'].forEach((ln, idx) => {
        ctx.fillText(ln, 86, 180 + idx * 42, 136);
    });
    // =========================================================================
    // BACK TECHNICAL DATASHEET PANEL (centered at x = 1536, x = 1196 .. 1876)
    // =========================================================================
    const bLeft = 1196;
    const bRight = 1876;
    ctx.fillStyle = DARK_GREEN;
    ctx.fillRect(bLeft - 14, 42, bRight - bLeft + 28, 120);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DINÂMICA QUÍMICA CONTEMPORÂNEA LTDA.', bLeft, 82, 670);
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#DCFCE7';
    ctx.fillText('RUA CRISOLITA, 145 · DISTR. INDUSTRIAL · INDAIATUBA/SP', bLeft, 114, 670);
    ctx.fillText('CNPJ: 68.210.657/0001-17  ·  www.dinamicaquimica.com.br', bLeft, 144, 670);
    // Stacked LOTE / FAB / VAL on left (280px max) & COD / Name / Formula on right (350px max) -> zero collision!
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'left';
    ctx.font = '800 24px "IBM Plex Mono", monospace';
    ctx.fillText(`LOTE: ${sheet.batchCode}`, bLeft, 204, 280);
    ctx.fillText(`FAB:  ${sheet.mfgDate}`, bLeft, 236, 280);
    ctx.fillText(`VAL:  ${sheet.expDate}`, bLeft, 268, 280);
    ctx.textAlign = 'right';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`COD: ${sheet.catalogCode}`, bRight, 204, 350);
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sheet.chemicalNameLine1, bRight, 236, 350);
    ctx.font = '800 22px "IBM Plex Mono", monospace';
    ctx.fillText(`${sheet.formulaDisplay}  ·  ${sheet.molarMassLabel}`, bRight, 268, 350);
    // Especificações table
    ctx.textAlign = 'left';
    ctx.fillStyle = GREEN;
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Especificações Analíticas (P.A. - ACS)', bLeft, 316);
    ctx.font = '600 20px "IBM Plex Mono", monospace';
    sheet.specifications.slice(0, 6).forEach((row, idx) => {
        const ry = 352 + idx * 33;
        ctx.fillStyle = '#334155';
        ctx.fillText(row.label, bLeft, ry, 340);
        ctx.fillStyle = '#0F172A';
        ctx.fillText(row.value, bLeft + 356, ry, 324);
    });
    // Transport & UN classification
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Nº ONU: ${sheet.unNumber}   ·   CLASSE: ${sheet.hazardClass}`, bLeft, 594);
    ctx.fillText(`Nº RISCO: ${sheet.riskNumber}   ·   G.E.: ${sheet.packingGroup}`, bLeft, 626);
    ctx.fillStyle = GREEN;
    ctx.fillRect(bLeft, 656, bRight - bLeft, 3);
    ctx.fillStyle = '#1E293B';
    ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Químico Responsável:  ${sheet.responsibleChemist}`, bLeft, 694, 670);
}
/**
 * Generates a high-DPI 2048x768 360-degree wrap-around reagent label texture
 * (front commercial face + back full analytical datasheet).
 */
export function createSupplierBottleLabelTexture(sheet, maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 768;
    const ctx = canvas.getContext('2d');
    if (sheet.brand === 'exodo') {
        drawExodoWrapLabel(ctx, sheet);
    }
    else {
        drawDinamicaWrapLabel(ctx, sheet);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
}
/**
 * Generates the signature glossy white tamper-evident shrink-sleeve cap wrap printed with
 * 2 stacked rows of bold dark-navy hexagon logo + "êxodo científica" as seen on image_587a7661.png.
 */
export function createExodoCapSealTexture(maxAnisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F7F8FA';
    ctx.fillRect(0, 0, 1024, 512);
    // Subtle sculpted horizontal shrink-wrap shadow crease between cap lid and lower tamper collar
    const seamGrad = ctx.createLinearGradient(0, 224, 0, 264);
    seamGrad.addColorStop(0, 'rgba(15, 23, 42, 0.0)');
    seamGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.14)');
    seamGrad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
    ctx.fillStyle = seamGrad;
    ctx.fillRect(0, 224, 1024, 40);
    const drawCapNavyHex = (cx, cy, radius) => {
        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < 6; i++) {
            const a0 = -Math.PI / 2 + (i * Math.PI) / 3;
            const a1 = a0 + Math.PI / 3;
            const inner = radius * 0.48;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
            ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
            ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
            ctx.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
            ctx.closePath();
            ctx.fillStyle = i % 2 === 0 ? '#0E245E' : '#16357E';
            ctx.fill();
            ctx.strokeStyle = '#F7F8FA';
            ctx.lineWidth = 4;
            ctx.stroke();
        }
        ctx.restore();
    };
    // Two stacked rows of large bold dark-navy hexagon + "êxodo científica" (3 repeats around perimeter)
    const repeats = 3;
    const step = 1024 / repeats;
    const rows = [
        { hexY: 120, titleY: 118, subY: 176, hexR: 84 },
        { hexY: 376, titleY: 374, subY: 432, hexR: 84 },
    ];
    for (let i = 0; i < repeats; i++) {
        const baseX = i * step + 108;
        for (const row of rows) {
            drawCapNavyHex(baseX, row.hexY, row.hexR);
            ctx.fillStyle = '#0E245E';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
            ctx.fillText('êxodo', baseX + 94, row.titleY);
            ctx.font = '500 44px "Plus Jakarta Sans", sans-serif';
            ctx.fillText('científica', baseX + 98, row.subY);
        }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
}
/**
 * Builds a real perforated metallic rack deck plate with physical circular holes cut
 * cleanly around each test tube position so looking straight down from above NEVER
 * shows rack geometry passing through the inside of any test tube.
 */
export function createPerforatedRackDeckGeometry(width, depth, thickness, holeXPositions, holeRadius) {
    const hw = width / 2;
    const hd = depth / 2;
    const corner = 0.14;
    const shape = new THREE.Shape();
    shape.moveTo(-hw + corner, -hd);
    shape.lineTo(hw - corner, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + corner);
    shape.lineTo(hw, hd - corner);
    shape.quadraticCurveTo(hw, hd, hw - corner, hd);
    shape.lineTo(-hw + corner, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - corner);
    shape.lineTo(-hw, -hd + corner);
    shape.quadraticCurveTo(-hw, -hd, -hw + corner, -hd);
    for (const hx of holeXPositions) {
        const hole = new THREE.Path();
        hole.absarc(hx, 0, holeRadius, 0, Math.PI * 2, true);
        shape.holes.push(hole);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
        depth: thickness,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 2,
        curveSegments: 32,
    });
    // Rotate so the 2D shape lies horizontally in XZ and extrudes vertically along Y
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -thickness / 2, 0);
    geo.computeVertexNormals();
    return geo;
}

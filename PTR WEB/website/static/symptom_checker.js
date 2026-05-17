/* ══════════════════════════════════════════════
   SYMPTOM CHECKER – CLIENT SIDE LOGIC
   Matches selections → returns a likely condition
══════════════════════════════════════════════ */

// ── Chip selection (single-select per group) ──
document.querySelectorAll('.chip-group').forEach(group => {
    group.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            // Deselect siblings
            group.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
        });
    });
});

// ── Pain slider live feedback ──
const slider  = document.getElementById('painSlider');
const painVal = document.getElementById('painVal');

function updateSliderFill(val) {
    const pct = ((val - 1) / 9) * 100;
    slider.style.background =
        `linear-gradient(to right, var(--green-light) 0%, var(--green-light) ${pct}%, #ddd ${pct}%, #ddd 100%)`;
}

slider.addEventListener('input', () => {
    painVal.textContent = slider.value;
    updateSliderFill(slider.value);
});
updateSliderFill(slider.value); // init

// ── Condition knowledge base ──
const CONDITIONS = [
    {
        location: ['Knee'],
        feelings: ['Sharp pain', 'Stiffness', 'Swelling'],
        timings:  ['While moving', 'Morning', 'After activity'],
        name:     'Knee Pain – Osteoarthritis / Meniscus Strain',
        detail:   'Characterised by joint degeneration or cartilage tears. Common in active adults and older patients.',
        minPain:  1,
    },
    {
        location: ['Back', 'Neck'],
        feelings: ['Sharp pain', 'Numbness', 'Stiffness'],
        timings:  ['While moving', 'After activity', 'Night'],
        name:     'Back / Neck Pain – Herniated Disc or Sciatica',
        detail:   'Disc herniation can compress nearby nerves, causing localised or radiating pain, numbness, or weakness.',
        minPain:  1,
    },
    {
        location: ['Head'],
        feelings: ['Dizziness', 'Numbness'],
        timings:  ['While moving', 'Morning', 'At rest'],
        name:     'Balance & Dizziness – Vertigo (BPPV) / Vestibular Weakness',
        detail:   'Inner-ear crystals displaced from their normal position can trigger brief episodes of intense spinning.',
        minPain:  1,
    },
    {
        location: ['Shoulder'],
        feelings: ['Sharp pain', 'Stiffness', 'Swelling'],
        timings:  ['Night', 'While moving', 'After activity'],
        name:     'Shoulder Pain – Rotator Cuff Tear / Frozen Shoulder',
        detail:   'Rotator cuff injuries limit overhead motion; frozen shoulder causes progressive stiffness and pain.',
        minPain:  1,
    },
    {
        location: ['Hand/Wrist'],
        feelings: ['Numbness', 'Sharp pain', 'Stiffness'],
        timings:  ['Night', 'While moving', 'At rest'],
        name:     'Hand & Wrist Pain – Carpal Tunnel Syndrome / Tendinitis',
        detail:   'Compression of the median nerve causes tingling, numbness, and grip weakness, often worse at night.',
        minPain:  1,
    },
    {
        location: ['Neck'],
        feelings: ['Dull ache', 'Stiffness'],
        timings:  ['Morning', 'Night', 'At rest'],
        name:     'Neck Pain – Cervicogenic Headache or Muscle Tension',
        detail:   'Sustained poor posture or stress can cause chronic neck stiffness and referred head pain.',
        minPain:  1,
    },
    {
        location: ['Back'],
        feelings: ['Dull ache', 'Stiffness'],
        timings:  ['Morning', 'After activity', 'At rest'],
        name:     'Lower Back Pain – Muscular Strain',
        detail:   'One of the most common causes of back pain; often resolves with guided exercise and mobilisation.',
        minPain:  1,
    },
];

function getSelected(groupName) {
    const group = document.querySelector(`.chip-group[data-group="${groupName}"]`);
    const sel   = group ? group.querySelector('.chip.selected') : null;
    return sel ? sel.dataset.value : null;
}

function score(condition, location, feeling, timing, pain) {
    let s = 0;
    if (location && condition.location.includes(location)) s += 4;
    if (feeling  && condition.feelings.includes(feeling))  s += 3;
    if (timing   && condition.timings.includes(timing))    s += 2;
    if (pain     >= condition.minPain)                     s += 1;
    return s;
}

// ── Check button ──
document.getElementById('checkBtn').addEventListener('click', () => {
    const location = getSelected('location');
    const feeling  = getSelected('feeling');
    const timing   = getSelected('timing');
    const pain     = parseInt(slider.value, 10);

    if (!location && !feeling && !timing) {
        showResult('Please select at least one option above.', '', false);
        return;
    }

    let best = null, bestScore = -1;
    CONDITIONS.forEach(c => {
        const s = score(c, location, feeling, timing, pain);
        if (s > bestScore) { bestScore = s; best = c; }
    });

    if (best && bestScore > 0) {
        showResult(best.name, best.detail, true);
    } else {
        showResult(
            'No strong match found',
            'Please try selecting different symptoms or consult a therapist directly.',
            false
        );
    }
});

function showResult(name, detail, showLearn) {
    const box    = document.getElementById('resultBox');
    const rName  = document.getElementById('resultName');
    const rDetail = document.getElementById('resultDetail');
    const learnBtn = document.getElementById('learnBtn');

    rName.textContent   = name;
    rDetail.textContent = detail;
    learnBtn.style.display = showLearn ? 'inline-block' : 'none';

    // Pulse animation
    box.style.transform = 'scale(1.02)';
    box.style.transition = 'transform 0.2s ease';
    setTimeout(() => { box.style.transform = 'scale(1)'; }, 200);

    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

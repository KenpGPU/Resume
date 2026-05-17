# ─────────────────────────────────────────────────────────────
# ADD THESE IMPORTS at the top of your views.py
# ─────────────────────────────────────────────────────────────
from flask import jsonify
from conditions import CONDITIONS


# ─────────────────────────────────────────────────────────────
# ADD THESE TWO ROUTES inside your views Blueprint
# ─────────────────────────────────────────────────────────────

@views.route('/api/search')
def search_api():
    """Returns JSON suggestions for the live search autocomplete."""
    query = request.args.get('q', '').lower().strip()
    if not query:
        return jsonify([])

    results = []
    for c in CONDITIONS:
        name_match    = query in c['name'].lower()
        keyword_match = any(query in kw.lower() for kw in c['keywords'])
        if name_match or keyword_match:
            results.append({
                'id':      c['id'],
                'name':    c['name'],
                'icon':    c['icon'],
                'summary': c['summary'],
            })

    return jsonify(results[:6])   # cap at 6 suggestions


@views.route('/condition/<condition_id>')
def condition_detail(condition_id):
    """Renders the full detail page for a condition."""
    condition = next((c for c in CONDITIONS if c['id'] == condition_id), None)
    if not condition:
        return "Condition not found", 404
    return render_template('condition.html', condition=condition, active='home')

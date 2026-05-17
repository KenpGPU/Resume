from flask import Blueprint, render_template, request, redirect, url_for, jsonify
from .conditions import CONDITIONS

views = Blueprint('views', __name__)

@views.route('/')
def homepage():
    q = request.args.get('q', '')
    return render_template('homepage.html', query=q, active='home')

@views.route('/services')
def services():
    return render_template('services.html', active='services')

@views.route('/symptom-checker')
def symptom_checker():
    return render_template('symptom_checker.html', active='symptom')

@views.route('/about')
def about():
    return render_template('about.html', active='about')

@views.route('/search')
def search():
    q = request.args.get('q', '')
    return redirect(url_for('views.homepage', q=q))

@views.route('/api/search')
def search_api():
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
                'detail':  c.get('detail', ''),
            })

    return jsonify(results[:6])


@views.route('/condition/<condition_id>')
def condition_detail(condition_id):
    condition = next((c for c in CONDITIONS if c['id'] == condition_id), None)
    if not condition:
        return "Condition not found", 404
    return render_template('condition.html', condition=condition, active='home')

from flask import Blueprint, render_template, request, redirect, url_for, flash, session

auth = Blueprint('auth', __name__)

USERS = {
    "admin": "password123",
    "staff": "therapy2026"
}

@auth.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        if USERS.get(username) == password:
            session['user'] = username
            flash('Logged in successfully!', 'success')
            return redirect(url_for('views.homepage'))
        else:
            flash('Invalid credentials.', 'error')
    return render_template('login.html', active='login')

@auth.route('/logout')
def logout():
    session.pop('user', None)
    return redirect(url_for('views.homepage'))
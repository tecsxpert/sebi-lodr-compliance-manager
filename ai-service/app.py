from flask import Flask, request, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import os
import requests
from functools import wraps

app = Flask(__name__)

# Rate limiting: 30 requests per minute
limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["30 per minute"]
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

def sanitize_input(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if request.is_json:
            data = request.get_json()
            # Simple sanitization: remove potential script tags
            for key, value in data.items():
                if isinstance(value, str):
                    data[key] = value.replace("<script>", "").replace("</script>", "")
        return f(*args, **kwargs)
    return decorated_function

def call_groq(prompt):
    if not GROQ_API_KEY:
        return {"is_fallback": True, "error": "API Key missing"}
    
    try:
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.7
        }
        response = requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=10)
        response.raise_for_status()
        return response.json()['choices'][0]['message']['content']
    except Exception as e:
        print(f"Error calling Groq: {e}")
        return {"is_fallback": True, "error": str(e)}

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy"})

@app.route('/describe', methods=['POST'])
@sanitize_input
def describe():
    data = request.get_json()
    title = data.get('title', 'Unknown Compliance')
    description = data.get('description', '')
    prompt = f"Describe the following SEBI LODR compliance requirement briefly: {title}. Description: {description}"
    result = call_groq(prompt)
    if isinstance(result, dict) and result.get('is_fallback'):
        return jsonify({"description": f"Fallback description for {title}", "is_fallback": True}), 200
    return jsonify({"description": result})

@app.route('/recommend', methods=['POST'])
@sanitize_input
def recommend():
    data = request.get_json()
    title = data.get('title', '')
    prompt = f"Provide 3-5 procedural recommendations for satisfying this SEBI LODR requirement: {title}"
    result = call_groq(prompt)
    if isinstance(result, dict) and result.get('is_fallback'):
        return jsonify({"recommendations": ["Ensure timely filing", "Maintain proper documentation"], "is_fallback": True}), 200
    return jsonify({"recommendations": result})

@app.route('/generate-report', methods=['POST'])
@sanitize_input
def generate_report():
    data = request.get_json()
    title = data.get('title', '')
    prompt = f"Generate a detailed executive compliance report for SEBI LODR requirement: {title}"
    result = call_groq(prompt)
    if isinstance(result, dict) and result.get('is_fallback'):
        return jsonify({"report": "Fallback executive report content.", "is_fallback": True}), 200
    return jsonify({"report": result})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
